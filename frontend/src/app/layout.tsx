import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FleetPulse – Real-Time Vehicle Health & Predictive Maintenance',
  description: 'Streaming predictive maintenance platform powered by Condense.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 antialiased selection:bg-blue-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
