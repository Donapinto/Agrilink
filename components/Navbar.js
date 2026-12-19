'use client';

import Link from 'next/link';
import { useApp } from '@/context/AppContext';

const ROLE_LINKS = {
  farmer: [
    { href: '/farmer/request/new', label: 'Post request' },
    { href: '/farmer/requests', label: 'My requests' },
  ],
  provider: [
    { href: '/provider/equipment', label: 'My equipment' },
    { href: '/provider/bookings', label: 'Bookings' },
  ],
  coordinator: [{ href: '/demand', label: 'Demand board' }],
};

const PUBLIC_LINKS = [
  { href: '/demand', label: 'Demand' },
  { href: '/rates', label: 'Rates' },
  { href: '/impact', label: 'Impact' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const { users, currentUser, userId, setUserId } = useApp();
  const roleLinks = currentUser ? ROLE_LINKS[currentUser.role] ?? [] : [];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="text-lg font-semibold text-field-700">
            AgriLink 🌾
          </Link>
          <Link href="/assistant" className="rounded-full bg-soil-100 px-3 py-1 text-xs font-medium text-soil-600 sm:hidden">
            AI intake
          </Link>
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {[...roleLinks, ...PUBLIC_LINKS].map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-slate-700 hover:text-field-700">
                {link.label}
              </Link>
            </li>
          ))}
          <li className="hidden sm:block">
            <Link href="/assistant" className="text-slate-700 hover:text-field-700">
              AI intake
            </Link>
          </li>
        </ul>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <span className="sr-only sm:not-sr-only">Signed in as</span>
          <select
            value={userId ?? ''}
            onChange={(e) => setUserId(e.target.value || null)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900"
          >
            <option value="">Choose a user (pilot)</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} · {u.role}
              </option>
            ))}
          </select>
        </label>
      </nav>
    </header>
  );
}