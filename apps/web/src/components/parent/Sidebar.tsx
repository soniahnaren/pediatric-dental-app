'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Stethoscope,
  Siren,
  MessageCircle,
  GraduationCap,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/children', label: 'My children', icon: Users },
  { href: '/appointments', label: 'Appointments', icon: CalendarDays },
  { href: '/find-dentist', label: 'Find dentist', icon: Stethoscope },
  { href: '/emergency', label: 'Emergency', icon: Siren, accent: 'coral' as const },
  { href: '/chat', label: 'Ask DentiBuddy', icon: MessageCircle },
  { href: '/learn', label: 'Learn zone', icon: GraduationCap },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function ParentSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-ink-100 sticky top-0 h-screen">
      <Link href="/dashboard" className="font-display text-2xl text-mint-600 px-6 py-5 flex items-center gap-2">
        <span aria-hidden>🦷</span> DentiBuddy
      </Link>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname?.startsWith(item.href + '/');
          const isAccent = item.accent === 'coral';
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-sm transition-colors',
                active
                  ? isAccent
                    ? 'bg-coral-50 text-coral-800'
                    : 'bg-mint-50 text-mint-800'
                  : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
              )}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-ink-100">
        <div className="text-xs text-ink-400">
          DentiBuddy v1.0 · <Link href="/help" className="hover:text-mint-600">Help</Link>
        </div>
      </div>
    </aside>
  );
}
