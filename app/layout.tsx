import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vybout Business',
  description: 'Manage your Vybout listings, events, creator jobs and promotions.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">{children}</body>
    </html>
  );
}
