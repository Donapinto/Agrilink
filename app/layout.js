import './globals.css';
import { AppProvider } from '@/context/AppContext';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: 'AgriLink · Farm machinery and service aggregation',
  description: 'Connecting farmers in Pune district with machinery owners and service providers.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        <AppProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-6 sm:py-10">{children}</main>
          <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-500">
            Pilot build. Rates and bookings shown here are sample data unless marked otherwise.
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
