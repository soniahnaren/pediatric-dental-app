'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, CalendarDays, Users, Video, Settings as SettingsIcon } from 'lucide-react';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { ParentTopbar } from '@/components/parent/Topbar';
import { cn } from '@/lib/utils';

const nav = [
  { href: '/dentist', label: 'Today', icon: LayoutDashboard },
  { href: '/dentist/appointments', label: 'Appointments', icon: CalendarDays },
  { href: '/dentist/patients', label: 'Patients', icon: Users },
  { href: '/dentist/teledentistry', label: 'Teledentistry', icon: Video },
  { href: '/dentist/settings', label: 'Settings', icon: SettingsIcon },
];

export default function DentistLayout({ children }: { children: ReactNode }) {
  const { user, checking } = useAuthGuard(['dentist']);
  const pathname = usePathname();

  if (checking || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="font-display text-xl text-mint-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50/40 flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-ink-100 sticky top-0 h-screen">
        <Link href="/dentist" className="font-display text-2xl text-violet-600 px-6 py-5 flex items-center gap-2">
          <span aria-hidden>🩺</span> DentiBuddy
        </Link>
        <div className="px-6 mb-2">
          <span className="inline-block text-xs font-bold uppercase tracking-wide text-violet-600 bg-violet-50 px-2 py-0.5 rounded-pill">
            Dentist portal
          </span>
        </div>
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-sm transition-colors',
                  active ? 'bg-violet-50 text-violet-800' : 'text-ink-600 hover:bg-ink-50'
                )}
              >
                <Icon className="w-5 h-5" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <ParentTopbar user={user} />
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
