'use client';

import { useState } from 'react';
import RoleGate from '@/components/RoleGate';
import EquipmentForm from '@/components/EquipmentForm';
import { Badge, Button, Card, EmptyState, ErrorBanner, Loading, PageHeader } from '@/components/ui';
import { apiFetch, useApiData, useApp } from '@/context/AppContext';
import { rateUnitLabel, serviceLabel } from '@/lib/constants';

export default function ProviderEquipmentPage() {
  return (
    <RoleGate roles={['provider']}>
      <ProviderEquipment />
    </RoleGate>
  );
}

function ProviderEquipment() {
  const { userId, refresh } = useApp();
  const { loading, data, error } = useApiData(`/api/equipment?ownerId=${userId ?? ''}`);
  const [editing, setEditing] = useState(null); // null | 'new' | equipment id
  const [actionError, setActionError] = useState('');

  async function remove(id) {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    setActionError('');
    const res = await apiFetch(`/api/equipment/${id}`, { userId, method: 'DELETE' });
    if (!res.ok) return setActionError(res.error);
    refresh();
  }

  const editingItem = data?.equipment.find((e) => e.id === editing);

  return (
    <>
      <PageHeader
        title="My equipment"
        subtitle="Listings show farmers what you offer, where, and at what rate. Mark dates you are not free."
        action={editing ? null : <Button onClick={() => setEditing('new')}>List equipment</Button>}
      />
      <ErrorBanner message={actionError || error} />

      {editing && (
        <Card className="mb-6">
          <h2 className="mb-4 font-semibold text-slate-900">{editing === 'new' ? 'New listing' : 'Edit listing'}</h2>
          <EquipmentForm
            key={editing}
            initial={editing === 'new' ? undefined : editingItem}
            onSaved={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        </Card>
      )}

      {loading && <Loading />}
      {data && data.equipment.length === 0 && !editing && (
        <EmptyState title="You have not listed any equipment yet">Add your first listing so farmers can find you.</EmptyState>
      )}

      <ul className="grid gap-4 md:grid-cols-2">
        {data?.equipment.map((eq) => (
          <li key={eq.id}>
            <Card className="flex h-full flex-col justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">{eq.name}</h2>
                <p className="mt-1 text-sm text-slate-600">{eq.capacity}</p>
                <p className="mt-2 text-sm text-slate-700">
                  ₹{eq.rateAmount} {rateUnitLabel(eq.rateUnit)} · based in {eq.baseVillage}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {eq.services.map((s) => (
                    <Badge key={s} tone="blue">{serviceLabel(s)}</Badge>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">Serves: {eq.villagesServed.join(', ')}</p>
                {eq.unavailableDates?.length > 0 && (
                  <p className="text-xs text-slate-500">Unavailable: {eq.unavailableDates.join(', ')}</p>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" onClick={() => setEditing(eq.id)}>Edit</Button>
                <Button variant="danger" onClick={() => remove(eq.id)}>Delete</Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
