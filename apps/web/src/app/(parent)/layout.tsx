'use client';

import { ReactNode } from 'react';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { ParentSidebar } from '@/components/parent/Sidebar';
import { ParentTopbar } from '@/components/parent/Topbar';

export default function ParentLayout({ children }: { children: ReactNode }) {
  const { user, checking } = useAuthGuard(['parent']);

  if (checking || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="font-display text-xl text-mint-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50/40 flex">
      <ParentSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ParentTopbar user={user} />
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
