'use client';

import { Card, EmptyState, ErrorBanner, Loading, PageHeader } from '@/components/ui';
import ServiceFilter from '@/components/ServiceFilter';
import { useApiData, useApp } from '@/context/AppContext';
import { rateUnitLabel, serviceLabel } from '@/lib/constants';

export default function RatesPage() {
  const { serviceFilter } = useApp();
  const path = `/api/rates${serviceFilter ? `?service=${serviceFilter}` : ''}`;
  const { loading, data, error } = useApiData(path, { needsUser: false });

  return (
    <>
      <PageHeader
        title="Rate reference"
        subtitle="Posted rates from providers, by service and taluka. Use this to spot unusually high quotes before you book."
        action={<ServiceFilter />}
      />
      <p className="mb-4 text-xs text-slate-500">Rates are sample values for the pilot, not market prices.</p>
      <ErrorBanner message={error} />
      {loading && <Loading />}
      {data && data.summary.length === 0 && <EmptyState title="No rates for this filter" />}

      {data && data.summary.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Taluka</th>
                <th className="px-4 py-3 font-medium">Unit</th>
                <th className="px-4 py-3 text-right font-medium">Providers</th>
                <th className="px-4 py-3 text-right font-medium">Lowest</th>
                <th className="px-4 py-3 text-right font-medium">Average</th>
                <th className="px-4 py-3 text-right font-medium">Highest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.summary.map((row) => (
                <tr key={`${row.serviceType}-${row.rateUnit}-${row.taluka}`}>
                  <td className="px-4 py-3 text-slate-900">{serviceLabel(row.serviceType)}</td>
                  <td className="px-4 py-3 text-slate-700">{row.taluka}</td>
                  <td className="px-4 py-3 text-slate-700">{rateUnitLabel(row.rateUnit)}</td>
                  <td className="px-4 py-3 text-right text-slate-700">{row.providers}</td>
                  <td className="px-4 py-3 text-right text-slate-700">₹{row.min}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900">₹{row.avg}</td>
                  <td className="px-4 py-3 text-right text-slate-700">₹{row.max}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
