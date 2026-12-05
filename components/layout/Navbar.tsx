'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SideBarContent } from './Sidebar';
import { useBusiness } from '@/context/BusinessProvider';
import { useAuth } from '@/hooks/useAuth';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { business } = useBusiness();
  const { user, logout } = useAuth();
  const name = business?.name ?? 'your business';

  const onLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <header className="sticky top-0 z-40 flex w-full items-center justify-between bg-white px-4 py-3 shadow md:justify-end">
      <Button variant="ghost" size="md" onClick={() => setOpen(!open)} aria-label="Toggle sidebar" className="p-2 md:hidden">
        <Menu className="h-6 w-6 text-gray-700" />
      </Button>
      <p className="mr-auto hidden text-lg font-semibold text-gray-800 md:block">Welcome, {name}</p>
      <div className="flex items-center gap-3">
        <span className="hidden text-sm text-gray-500 sm:block">{user?.email}</span>
        <button type="button" onClick={onLogout} className="text-sm text-blue-600 hover:underline">
          Sign out
        </button>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
          {name.charAt(0).toUpperCase()}
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setOpen(false)}>
          <aside className="absolute left-0 top-0 h-full w-64 bg-white" onClick={(e) => e.stopPropagation()}>
            <SideBarContent />
          </aside>
        </div>
      )}
    </header>
  );
}
