'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import { RequireAuth } from '@/components/system/RequireAuth';
import { BusinessProvider, useBusiness } from '@/context/BusinessProvider';
import { ErrorBlock, LoadingBlock } from '@/components/business';

// Dashboard pages need a signed-in user who belongs to a business.
// Users without a business are sent to onboarding.
function BusinessGate({ children }: { children: React.ReactNode }) {
  const { status, business, error, reload } = useBusiness();
  const router = useRouter();

  useEffect(() => {
    if (status === 'ready' && !business) router.replace('/onboarding');
  }, [status, business, router]);

  if (status === 'loading') return <LoadingBlock />;
  if (status === 'error') return <ErrorBlock message={error ?? 'Could not load your business.'} onRetry={reload} />;
  if (!business) return <LoadingBlock />;
  return <>{children}</>;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <BusinessProvider>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-h-screen flex-1 flex-col md:ml-64">
            <Navbar />
            <main className="flex-1 bg-gray-50 p-4 md:p-8">
              <BusinessGate>{children}</BusinessGate>
            </main>
          </div>
        </div>
      </BusinessProvider>
    </RequireAuth>
  );
}
