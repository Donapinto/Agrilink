'use client';

import { useApp } from '@/context/AppContext';
import { SERVICES } from '@/lib/constants';

// Shared service filter. The choice is kept in context, so the demand and rates pages stay in sync.
export default function ServiceFilter() {
  const { serviceFilter, setServiceFilter } = useApp();
  return (
    <label className="flex items-center gap-2 text-sm text-slate-600">
      <span>Service</span>
      <select
        value={serviceFilter}
        onChange={(e) => setServiceFilter(e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900"
      >
        <option value="">All services</option>
        {SERVICES.map((s) => (
          <option key={s.id} value={s.id}>{s.label}</option>
        ))}
      </select>
    </label>
  );
}
