'use client';

import { useState } from 'react';
import { useApp, apiFetch } from '@/context/AppContext';
import { SERVICES, CROPS } from '@/lib/constants';
import { VILLAGES } from '@/lib/geo';
import { validateRequest, hasErrors } from '@/lib/validation';
import { FormField, inputClass, Button, ErrorBanner } from './ui';

const EMPTY = {
  serviceType: '',
  crop: '',
  areaAcres: '',
  village: '',
  startDate: '',
  endDate: '',
  notes: '',
};

// Controlled form for a farmer's service request. Accepts initialValues so the
// AI intake page can prefill it. Validates on submit, then re-validates as the farmer edits.
export default function RequestForm({ initialValues = {}, submitLabel = 'Post request', onSaved }) {
  const { currentUser, userId, refresh } = useApp();
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const update = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (submitted) setErrors(validateRequest(next));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    setServerError('');
    const found = validateRequest(values);
    setErrors(found);
    if (hasErrors(found)) return;

    setSaving(true);
    const res = await apiFetch('/api/requests', { userId, method: 'POST', body: values });
    setSaving(false);
    if (!res.ok) {
      if (res.fields) setErrors(res.fields);
      setServerError(res.error);
      return;
    }
    refresh();
    setValues({ ...EMPTY });
    setSubmitted(false);
    setErrors({});
    onSaved?.(res.data.request);
  }

  if (currentUser && currentUser.role !== 'farmer') {
    return <p className="text-sm text-slate-600">Only farmers post service requests. Switch to a farmer user to continue.</p>;
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <ErrorBanner message={serverError} />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Service needed" htmlFor="serviceType" error={errors.serviceType}>
          <select
            id="serviceType"
            className={inputClass(errors.serviceType)}
            value={values.serviceType}
            onChange={(e) => update('serviceType', e.target.value)}
          >
            <option value="">Choose a service</option>
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Crop" htmlFor="crop" error={errors.crop}>
          <select id="crop" className={inputClass(errors.crop)} value={values.crop} onChange={(e) => update('crop', e.target.value)}>
            <option value="">Choose a crop</option>
            {CROPS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Plot size (acres)" htmlFor="areaAcres" error={errors.areaAcres} hint="Enter the area you need work done on.">
          <input
            id="areaAcres"
            type="number"
            min="0"
            step="0.1"
            inputMode="decimal"
            className={inputClass(errors.areaAcres)}
            value={values.areaAcres}
            onChange={(e) => update('areaAcres', e.target.value)}
          />
        </FormField>

        <FormField label="Your village" htmlFor="village" error={errors.village}>
          <select id="village" className={inputClass(errors.village)} value={values.village} onChange={(e) => update('village', e.target.value)}>
            <option value="">Choose a village</option>
            {VILLAGES.map((v) => (
              <option key={v.name} value={v.name}>{v.name} ({v.taluka})</option>
            ))}
          </select>
        </FormField>

        <FormField label="Needed from" htmlFor="startDate" error={errors.startDate}>
          <input id="startDate" type="date" className={inputClass(errors.startDate)} value={values.startDate} onChange={(e) => update('startDate', e.target.value)} />
        </FormField>

        <FormField label="Needed until" htmlFor="endDate" error={errors.endDate}>
          <input id="endDate" type="date" className={inputClass(errors.endDate)} value={values.endDate} onChange={(e) => update('endDate', e.target.value)} />
        </FormField>
      </div>

      <FormField label="Notes (optional)" htmlFor="notes" hint="Anything the provider should know, such as urgency or access to the field.">
        <textarea
          id="notes"
          rows={3}
          maxLength={500}
          className={inputClass()}
          value={values.notes}
          onChange={(e) => update('notes', e.target.value)}
        />
      </FormField>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
