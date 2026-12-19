import Link from 'next/link';
import { Card } from '@/components/ui';

const steps = [
  { title: 'Farmers post a need', text: 'Choose the service, crop, plot size, village and dates. Or describe it in your own words with AI intake.' },
  { title: 'Providers see demand', text: 'Tractor owners, Custom Hiring Centres and drone pilots see open requests grouped by village.' },
  { title: 'Match and book', text: 'The app ranks available providers and explains why. The provider confirms, and the job is tracked to completion.' },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-field-700 px-6 py-10 text-white sm:px-10">
        <p className="text-sm font-medium uppercase tracking-wide text-field-100">Pune district pilot</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-semibold sm:text-4xl">
          Get tractors, sprayers and drones when your crop needs them.
        </h1>
        <p className="mt-4 max-w-2xl text-field-50">
          Small farmers often cannot afford machinery, and providers sit idle in quiet weeks. AgriLink brings farmer
          demand and provider capacity together in one place.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/farmer/request/new" className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-field-700 hover:bg-field-50">
            Post a request
          </Link>
          <Link href="/demand" className="rounded-lg border border-white/50 px-4 py-2 text-sm font-medium text-white hover:bg-white/10">
            See the demand board
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <Card key={s.title}>
            <p className="text-sm font-semibold text-field-600">Step {i + 1}</p>
            <h2 className="mt-1 font-semibold text-slate-900">{s.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{s.text}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
