'use client';

import { useState } from 'react';
import { useApp, apiFetch } from '@/context/AppContext';
import { SERVICES, RATE_UNITS } from '@/lib/constants';
import { VILLAGES } from '@/lib/geo';
import { validateEquipment, hasErrors } from '@/lib/validation';
import { FormField, inputClass, Button, ErrorBanner } from './ui';

const EMPTY = {
  name: '',
  services: [],
  capacity: '',
  rateUnit: 'acre',
  rateAmount: '',
  baseVillage: '',
  villagesServed: [],
  unavailableDates: '',
};

// Controlled form for listing or editing equipment. Dates are entered as YYYY-MM-DD, comma-separated.
export default function EquipmentForm({ initial, onSaved, onCancel }) {
  const { userId, refresh } = useApp();
  const seed = initial
    ? { ...initial, unavailableDates: (initial.unavailableDates || []).join(', ') }
    : EMPTY;
  const [values, setValues] = useState({ ...EMPTY, ...seed });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const toPayload = (v) => ({
    ...v,
    rateAmount: Number(v.rateAmount),
    unavailableDates: v.unavailableDates
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean),
  });

  const update = (name, value) => setValues((v) => ({ ...v, [name]: value }));

  const toggle = (name, id) =>
    setValues((v) => ({
      ...v,
      [name]: v[name].includes(id) ? v[name].filter((x) => x !== id) : [...v[name], id],
    }));

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const payload = toPayload(values);
    const found = validateEquipment(payload);
    setErrors(found);
    if (hasErrors(found)) return;

    setSaving(true);
    const path = initial ? `/api/equipment/${initial.id}` : '/api/equipment';
    const res = await apiFetch(path, { userId, method: initial ? 'PATCH' : 'POST', body: payload });
    setSaving(false);
    if (!res.ok) {
      if (res.fields) setErrors(res.fields);
      setServerError(res.error);
      return;
    }
    refresh();
    onSaved?.(res.data.equipment);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <ErrorBanner message={serverError} />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Equipment name" htmlFor="eqName" error={errors.name}>
          <input id="eqName" className={inputClass(errors.name)} value={values.name} onChange={(e) => update('name', e.target.value)} />
        </FormField>

        <FormField label="Capacity or power" htmlFor="capacity" hint="For example, 45 HP or 10 L payload.">
          <input id="capacity" className={inputClass()} value={values.capacity} onChange={(e) => update('capacity', e.target.value)} />
        </FormField>

        <FormField label="Rate unit" htmlFor="rateUnit" error={errors.rateUnit}>
          <select id="rateUnit" className={inputClass(errors.rateUnit)} value={values.rateUnit} onChange={(e) => update('rateUnit', e.target.value)}>
            {RATE_UNITS.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Rate (₹)" htmlFor="rateAmount" error={errors.rateAmount} hint="Your posted rate. Farmers can compare it with others.">
          <input id="rateAmount" type="number" min="0" className={inputClass(errors.rateAmount)} value={values.rateAmount} onChange={(e) => update('rateAmount', e.target.value)} />
        </FormField>

        <FormField label="Base village" htmlFor="baseVillage" error={errors.baseVillage}>
          <select id="baseVillage" className={inputClass(errors.baseVillage)} value={values.baseVillage} onChange={(e) => update('baseVillage', e.target.value)}>
            <option value="">Choose a village</option>
            {VILLAGES.map((v) => (
              <option key={v.name} value={v.name}>{v.name} ({v.taluka})</option>
            ))}
          </select>
        </FormField>

        <FormField label="Unavailable dates (optional)" htmlFor="unavailableDates" hint="YYYY-MM-DD, separated by commas.">
          <input id="unavailableDates" className={inputClass()} value={values.unavailableDates} onChange={(e) => update('unavailableDates', e.target.value)} />
        </FormField>
      </div>

      <fieldset>
        <legend className="block text-sm font-medium text-slate-700">Services offered</legend>
        {errors.services && <p className="text-sm text-red-600">{errors.services}</p>}
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {SERVICES.map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={values.services.includes(s.id)} onChange={() => toggle('services', s.id)} className="h-4 w-4 accent-field-600" />
              {s.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="block text-sm font-medium text-slate-700">Villages you serve</legend>
        {errors.villagesServed && <p className="text-sm text-red-600">{errors.villagesServed}</p>}
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {VILLAGES.map((v) => (
            <label key={v.name} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={values.villagesServed.includes(v.name)} onChange={() => toggle('villagesServed', v.name)} className="h-4 w-4 accent-field-600" />
              {v.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'List equipment'}
        </Button>
      </div>
    </form>
  );
}
