'use client';

import { useState } from 'react';
import { Card, EmptyState, ErrorBanner, Loading, PageHeader, Badge } from '@/components/ui';
import ServiceFilter from '@/components/ServiceFilter';
import { useApiData, useApp } from '@/context/AppContext';
import { serviceLabel } from '@/lib/constants';
import { formatDate } from '@/lib/dates';

export default function DemandPage() {
  const { serviceFilter } = useApp();
  const [search, setSearch] = useState('');
  const path = `/api/demand${serviceFilter ? `?service=${serviceFilter}` : ''}`;
  const { loading, data, error } = useApiData(path, { needsUser: false });

  const groups = (data?.groups ?? []).filter((g) =>
    `${g.village} ${g.taluka} ${serviceLabel(g.serviceType)}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Demand board"
        subtitle="Open farmer requests grouped by village and service. Providers use this to plan routes and calendars."
        action={<ServiceFilter />}
      />
      <ErrorBanner message={error} />
      {loading && <Loading />}

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by village or service..."
        className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />

      {data && groups.length === 0 && (
        <EmptyState title="No open requests for this filter" />
      )}

      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <li key={`${g.village}-${g.serviceType}`}>
            <Card className="h-full">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm text-slate-500">{g.village} · {g.taluka} taluka</p>
                  <h2 className="font-semibold text-slate-900">{serviceLabel(g.serviceType)}</h2>
                </div>
                <Badge tone="blue">{g.requests} request{g.requests > 1 ? 's' : ''}</Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-slate-500">Total area</dt>
                  <dd className="font-medium text-slate-900">{g.totalAcres} acres</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Earliest start</dt>
                  <dd className="font-medium text-slate-900">{formatDate(g.earliestStart)}</dd>
                </div>
              </dl>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}