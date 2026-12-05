import type { Metadata } from 'next';
import { AuthProvider } from '@/context/AuthProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vybout Business',
  description: 'Manage your Vybout locations, events, creator campaigns and wallet.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
