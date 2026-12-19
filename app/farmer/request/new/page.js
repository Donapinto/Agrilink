'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import RequestForm from '@/components/RequestForm';
import RoleGate from '@/components/RoleGate';
import { Card, PageHeader } from '@/components/ui';

export default function NewRequestPage() {
  const router = useRouter();
  return (
    <RoleGate roles={['farmer']}>
      <PageHeader
        title="Post a service request"
        subtitle="Tell providers what you need and when. Providers in your area will see it on the demand board."
        action={
          <Link href="/assistant" className="text-sm font-medium text-field-700 hover:underline">
            Describe it instead (AI intake)
          </Link>
        }
      />
      <div className="mx-auto max-w-3xl">
        <Card>
          <RequestForm submitLabel="Post request" onSaved={() => router.push('/farmer/requests')} />
        </Card>
      </div>
    </RoleGate>
  );
}
