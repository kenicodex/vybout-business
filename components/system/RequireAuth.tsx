'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/context/AuthProvider';
import { LoadingBlock } from '@/components/business';

// Renders children only for a signed-in user; otherwise sends the visitor to /login.
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (status === 'anonymous') router.replace('/login');
  }, [status, router]);

  if (status !== 'authenticated') {
    return (
      <div className="p-8">
        <LoadingBlock />
      </div>
    );
  }
  return <>{children}</>;
}
