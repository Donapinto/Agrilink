// AI intake: turns a farmer's free-text request (English, Marathi or Hindi, including
// transliterated text) into structured form fields. Uses Gemini or OpenAI when a key
// is configured, and otherwise falls back to a rule-based parser so the app still works.
import { SERVICES, CROPS } from './constants';
import { VILLAGES } from './geo';
import { addDays, todayISO } from './dates';

const SCHEMA_HINT = `Return ONLY a JSON object with these keys:
{
  "serviceType": one of ${SERVICES.map((s) => s.id).join(', ')} or null,
  "crop": one of ${CROPS.join(', ')} or null,
  "areaAcres": number or null,
  "village": one of ${VILLAGES.map((v) => v.name).join(', ')} or null,
  "startDate": "YYYY-MM-DD" or null,
  "endDate": "YYYY-MM-DD" or null,
  "missing": array of field names you could not determine
}
Resolve relative dates like "tomorrow" or "udya" from today's date. Do not invent values.`;

export async function parseRequestText(text, { today = todayISO() } = {}) {
  const provider = (process.env.AI_PROVIDER || '').toLowerCase();
  let parsed = null;
  let source = 'rules';

  try {
    if (provider === 'gemini' && process.env.GEMINI_API_KEY) {
      parsed = await callGemini(text, today);
      source = 'gemini';
    } else if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      parsed = await callOpenAI(text, today);
      source = 'openai';
    }
  } catch (err) {
    console.error('AI parse failed, using rules:', err.message);
  }

  if (!parsed) {
    parsed = parseWithRules(text, today);
    source = 'rules';
  }
  return { ...sanitize(parsed), source };
}

async function callGemini(text, today) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Today is ${today}.\n${SCHEMA_HINT}\n\nFarmer request:\n${text}` }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}

async function callOpenAI(text, today) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: `Today is ${today}.\n${SCHEMA_HINT}` },
        { role: 'user', content: text },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}

// Keeps only values that match the app's allowed lists, so bad AI output cannot reach the database.
function sanitize(p) {
  const serviceOk = SERVICES.some((s) => s.id === p.serviceType);
  const cropOk = CROPS.includes(p.crop);
  const villageOk = VILLAGES.some((v) => v.name === p.village);
  const area = Number(p.areaAcres);
  const isDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  const out = {
    serviceType: serviceOk ? p.serviceType : null,
    crop: cropOk ? p.crop : null,
    areaAcres: area > 0 ? area : null,
    village: villageOk ? p.village : null,
    startDate: isDate(p.startDate) ? p.startDate : null,
    endDate: isDate(p.endDate) ? p.endDate : null,
  };
  out.missing = Object.keys(out).filter((k) => out[k] === null);
  return out;
}

// Rule-based fallback. Covers common English, Marathi and Hindi words and transliterations.
const SERVICE_RULES = [
  { id: 'spraying_drone', re: /drone|ड्रोन/i },
  { id: 'spraying_sprayer', re: /spray|fawar|fawaar|फवार|छिड़क|chidkav/i },
  { id: 'land_prep', re: /tractor|nangar|nangaral|नांगर|जुताई|ploughing|plowing|land prep|jamin|mashagat/i },
  { id: 'sowing', re: /sow|perani|पेरणी|बुवाई|seed drill/i },
  { id: 'harvesting', re: /harvest|kapni|कापणी|kaapni|कटाई/i },
  { id: 'post_harvest', re: /trolley|transport|vahatuk|वाहतूक|ढुलाई/i },
];

const CROP_RULES = [
  { id: 'sugarcane', re: /sugarcane|ustaa|ऊस/i },
  { id: 'grapes', re: /grape|draksha|द्राक्ष|द्राक्षे/i },
  { id: 'onion', re: /onion|kanda|कांदा|कांद्या/i },
  { id: 'wheat', re: /wheat|gahu|गहू|गेहूं/i },
  { id: 'cotton', re: /cotton|kapus|कापूस/i },
  { id: 'jowar', re: /jowar|jwar|ज्वारी|ज्वार/i },
  { id: 'soybean', re: /soy|soyabean|सोयाबीन/i },
  { id: 'tur', re: /\btur\b|tooor|तूर/i },
];

export function parseWithRules(text, today = todayISO()) {
  const t = String(text || '');

  const services = SERVICE_RULES.filter((r) => r.re.test(t)).map((r) => r.id);
  const serviceType = services[0] ?? null;

  const crop = CROP_RULES.find((r) => r.re.test(t))?.id ?? null;

  // Ignore ISO dates so a year is not mistaken for the plot size.
  const withoutDates = t.replace(/\d{4}-\d{2}-\d{2}/g, ' ');
  const areaMatch =
    withoutDates.match(/(\d+(?:\.\d+)?)\s*(?:acre|acres|एकर|ekar)/i) ||
    withoutDates.match(/(\d+(?:\.\d+)?)/);
  const areaAcres = areaMatch ? Number(areaMatch[1]) : null;

  const village =
    VILLAGES.find((v) => new RegExp(v.name, 'i').test(t))?.name ?? null;

  let startDate = null;
  const iso = t.match(/\d{4}-\d{2}-\d{2}/);
  if (iso) startDate = iso[0];
  else if (/udya|kal|tomorrow|उद्या|कल/i.test(t)) startDate = addDays(today, 1);
  else if (/aaj|today|आज/i.test(t)) startDate = today;

  let endDate = null;
  const range = t.match(/(\d{1,2})\s*(?:to|-|ते|से)\s*(\d{1,2})/);
  if (startDate && range) {
    const days = Math.max(1, Number(range[2]) - Number(range[1]) + 1);
    endDate = addDays(startDate, days - 1);
  } else if (startDate) {
    endDate = startDate;
  }

  return { serviceType, crop, areaAcres, village, startDate, endDate, otherServices: services.slice(1) };
}
