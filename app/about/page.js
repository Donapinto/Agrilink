import { Card, PageHeader } from '@/components/ui';

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About AgriLink"
        subtitle="Connecting farmers in Pune district with machinery owners and service providers."
      />
      <Card>
        <p className="text-slate-700">
          Small farmers often cannot afford tractors, sprayers or drones, and
          providers sit idle in quiet weeks. AgriLink brings farmer demand and
          provider capacity together in one place.
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Built as a team project. Pilot build with sample data.
        </p>
      </Card>
    </>
  );
}