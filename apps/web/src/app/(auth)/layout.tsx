import { ReactNode } from 'react';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-between p-10 bg-mint-400 text-white relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full" />
        <div className="absolute bottom-10 right-32 w-40 h-40 bg-white/5 rounded-full" />

        <Link href="/" className="font-display text-3xl flex items-center gap-2 z-10">
          <span aria-hidden>🦷</span> DentiBuddy
        </Link>

        <div className="z-10 max-w-md">
          <h2 className="font-display text-4xl mb-4">Smiles start early.</h2>
          <p className="text-white/90 leading-relaxed">
            The dental care platform built for parents and pediatric dentists. Track milestones, book visits, and get 24/7 emergency guidance — designed exclusively for kids.
          </p>
          <div className="grid grid-cols-3 gap-4 mt-8 text-center">
            <Stat n="0–18" label="age range" />
            <Stat n="24/7" label="emergency triage" />
            <Stat n="HIPAA" label="aligned" />
          </div>
        </div>

        <p className="text-xs text-white/70 z-10">© {new Date().getFullYear()} DentiBuddy</p>
      </aside>

      <main className="flex flex-col items-center justify-center p-6 lg:p-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div className="bg-white/15 rounded-2xl p-3 backdrop-blur">
      <div className="font-display text-xl">{n}</div>
      <div className="text-xs text-white/80 mt-0.5">{label}</div>
    </div>
  );
}
