'use client';

import { Badge, Button } from './ui';

// Shows ranked providers for one request. Each card explains its ranking in plain words.
export default function MatchList({ matches, onBook, busyEquipmentId }) {
  if (matches.length === 0) {
    return <p className="text-sm text-slate-600">No providers list this service yet. Your coordinator can help find one.</p>;
  }
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {matches.map((m) => (
        <li key={m.equipment.id} className="flex flex-col justify-between rounded-lg border border-slate-200 p-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-slate-900">{m.equipment.name}</p>
                <p className="text-sm text-slate-600">{m.providerName}</p>
              </div>
              {m.available ? <Badge tone="green">Available</Badge> : <Badge tone="gray">Unavailable</Badge>}
            </div>
            <p className="mt-2 text-sm text-slate-700">
              ₹{m.equipment.rateAmount} {m.equipment.rateUnit === 'acre' ? 'per acre' : `per ${m.equipment.rateUnit}`}
              {m.estimate ? ` · estimated total ₹${m.estimate.toLocaleString('en-IN')}` : ''}
            </p>
            <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-slate-500">
              {m.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            {m.estimate && (
              <p className="mt-2 text-xs text-slate-400">Hourly rates assume 4 working hours a day.</p>
            )}
          </div>
          {onBook && (
            <div className="mt-4">
              <Button
                onClick={() => onBook(m.equipment.id)}
                disabled={!m.available || busyEquipmentId === m.equipment.id}
                className="w-full"
              >
                {busyEquipmentId === m.equipment.id ? 'Booking…' : 'Request booking'}
              </Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
