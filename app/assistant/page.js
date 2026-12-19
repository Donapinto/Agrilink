'use client';

import { useState } from 'react';
import RoleGate from '@/components/RoleGate';
import RequestForm from '@/components/RequestForm';
import { Badge, Button, Card, ErrorBanner, PageHeader, FormField, inputClass } from '@/components/ui';
import { apiFetch } from '@/context/AppContext';
import { serviceLabel } from '@/lib/constants';

const EXAMPLE = 'Udya 2 acre shetat fawarni karaychi aahe, draksha, Narayangaon madhe';

export default function AssistantPage() {
  return (
    <RoleGate roles={['farmer']}>
      <Assistant />
    </RoleGate>
  );
}

function Assistant() {
  const [text, setText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleParse(e) {
    e.preventDefault();
    setError('');
    setParsing(true);
    const res = await apiFetch('/api/assistant', { method: 'POST', body: { text } });
    setParsing(false);
    if (!res.ok) return setError(res.error);
    setResult(res.data.fields);
  }

  const f = result;
  const preview = f && [
    ['Service', f.serviceType ? serviceLabel(f.serviceType) : null],
    ['Crop', f.crop],
    ['Area (acres)', f.areaAcres],
    ['Village', f.village],
    ['Start', f.startDate],
    ['End', f.endDate],
  ];

  return (
    <>
      <PageHeader
        title="Describe your need"
        subtitle="Write in English, Marathi or Hindi. AI fills in the form, and you check it before posting."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <form onSubmit={handleParse} className="space-y-4">
            <FormField label="Your request" htmlFor="freeText" hint="Include the service, crop, area, village and when you need it.">
              <textarea
                id="freeText"
                rows={5}
                maxLength={1000}
                className={inputClass()}
                value={text}
                placeholder={EXAMPLE}
                onChange={(e) => setText(e.target.value)}
              />
            </FormField>
            <ErrorBanner message={error} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={() => setText(EXAMPLE)} className="text-sm text-field-700 hover:underline">
                Use an example
              </button>
              <Button type="submit" disabled={parsing || text.trim().length < 5}>
                {parsing ? 'Reading your request…' : 'Fill in the form'}
              </Button>
            </div>
          </form>

          {preview && (
            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">What the AI understood</h2>
                <Badge tone={f.source === 'rules' ? 'gray' : 'green'}>
                  {f.source === 'rules' ? 'Built-in rules' : `AI (${f.source})`}
                </Badge>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {preview.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-slate-500">{k}</dt>
                    <dd className={v ? 'font-medium text-slate-900' : 'text-amber-700'}>{v ?? 'Not found, please fill in'}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold text-slate-900">Check and post</h2>
          {result ? (
            <RequestForm
              key={JSON.stringify(result)}
              initialValues={{
                serviceType: f.serviceType ?? '',
                crop: f.crop ?? '',
                areaAcres: f.areaAcres ?? '',
                village: f.village ?? '',
                startDate: f.startDate ?? '',
                endDate: f.endDate ?? '',
                notes: text,
              }}
              submitLabel="Post request"
            />
          ) : (
            <p className="text-sm text-slate-500">Describe your need on the left. The form will appear here, ready for you to check.</p>
          )}
        </Card>
      </div>
    </>
  );
}
