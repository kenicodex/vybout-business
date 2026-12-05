'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  CalendarDays,
  CreditCard,
  FileText,
  LayoutDashboard,
  Megaphone,
  Settings,
  Store,
} from 'lucide-react';

export const dashboardLinks = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/listings', label: 'Listings', icon: Store },
  { href: '/events', label: 'Events', icon: CalendarDays },
  { href: '/jobs', label: 'Creator jobs', icon: Briefcase },
  { href: '/promotions', label: 'Promotions', icon: Megaphone },
  { href: '/posts', label: 'Posts', icon: FileText },
  { href: '/payments', label: 'Payments', icon: CreditCard },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function SideBarContent() {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-8 flex items-center gap-2">
        <Image src="/images/vybout-logo.svg" alt="Vybout" width={32} height={32} />
        <span className="text-lg font-bold text-gray-800">Vybout Business</span>
      </div>
      <nav className="flex flex-col gap-1">
        {dashboardLinks.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded px-3 py-2 text-gray-700 transition-colors hover:bg-gray-100 ${
                isActive ? 'bg-gray-200 font-medium text-gray-900' : ''
              }`}
            >
              <Icon size={20} className={isActive ? 'text-gray-900' : 'text-gray-500'} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-8 text-xs text-gray-400">&copy; {new Date().getFullYear()} Vybout</div>
    </div>
  );
}

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen bg-white shadow-sm md:flex md:w-64 md:flex-col">
      <SideBarContent />
    </aside>
  );
}
