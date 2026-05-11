'use client';

import { Bell, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { AuthUser, useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';

export function ParentTopbar({ user }: { user: AuthUser }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-ink-100">
      <div className="flex items-center justify-between px-4 md:px-6 lg:px-8 py-3">
        <Link href="/dashboard" className="lg:hidden font-display text-xl text-mint-600 flex items-center gap-2">
          <span aria-hidden>🦷</span> DentiBuddy
        </Link>

        <div className="hidden lg:block text-sm text-ink-600">
          Hi, <span className="font-bold text-ink-900">{user.fullName.split(' ')[0]}</span>!
        </div>

        <div className="flex items-center gap-2 ml-auto" ref={ref}>
          <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-coral-400 rounded-full" />
          </Button>

          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 p-1 pr-3 rounded-pill hover:bg-ink-50"
            aria-haspopup="menu"
            aria-expanded={open}
          >
            <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
            <span className="hidden md:inline text-sm font-bold text-ink-900">{user.fullName.split(' ')[0]}</span>
          </button>

          {open && (
            <div className="absolute right-4 top-14 w-56 bg-white border border-ink-100 rounded-2xl shadow-lg p-2" role="menu">
              <div className="px-3 py-2 border-b border-ink-50">
                <div className="text-sm font-bold text-ink-900 truncate">{user.fullName}</div>
                <div className="text-xs text-ink-600 truncate">{user.email}</div>
              </div>
              <Link href="/settings" className="block px-3 py-2 text-sm rounded-xl hover:bg-ink-50">
                Account settings
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm rounded-xl hover:bg-coral-50 text-coral-600"
              >
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
