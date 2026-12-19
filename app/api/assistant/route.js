import { parseRequestText } from '@/lib/ai';
import { ok, fail } from '@/lib/http';

// Turns free text into prefilled request fields. The farmer still reviews before submitting.
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const text = String(body?.text || '').trim();
  if (text.length < 5) return fail('Please describe what you need in a sentence or two.', 422);
  if (text.length > 1000) return fail('That message is too long. Keep it under 1000 characters.', 422);

  const fields = await parseRequestText(text);
  return ok({ fields });
}
