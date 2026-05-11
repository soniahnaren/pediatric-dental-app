import Link from 'next/link';
import { CalendarDays, Siren, GraduationCap, Stethoscope, Shield, Heart } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ink-50/40">
      <header className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <Link href="/" className="font-display text-2xl text-mint-600 flex items-center gap-2">
          <span aria-hidden>🦷</span> DentiBuddy
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-bold text-ink-800 hover:text-mint-600 px-3 py-2">
            Sign in
          </Link>
          <Link href="/signup" className="btn-primary text-sm">
            Get started
          </Link>
        </nav>
      </header>

      <section className="max-w-7xl mx-auto px-6 pt-12 pb-20 text-center">
        <span className="inline-block bg-mint-50 text-mint-800 text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-pill mb-5">
          Pediatric dentistry · ages 0–18
        </span>
        <h1 className="font-display text-4xl md:text-6xl text-ink-900 max-w-3xl mx-auto leading-tight">
          Smart dental care{' '}
          <span className="text-mint-600">built for kids.</span>
        </h1>
        <p className="text-lg text-ink-600 max-w-2xl mx-auto mt-6">
          Find pediatric specialists, track milestones, get 24/7 emergency triage, and prepare your little one for stress-free visits — all in one place.
        </p>
        <div className="flex gap-3 justify-center mt-8">
          <Link href="/signup" className="btn-primary px-7 py-3 text-base">
            Start free
          </Link>
          <Link href="#features" className="btn-secondary px-7 py-3 text-base">
            See features
          </Link>
        </div>
      </section>

      <section id="features" className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Feature
            icon={CalendarDays}
            tone="mint"
            title="Smart appointments"
            desc="AI matches your child with the right pediatric dentist by age, history, and symptoms."
          />
          <Feature
            icon={Siren}
            tone="coral"
            title="24/7 emergency triage"
            desc="Step-by-step first aid and instant clinic finder when seconds count."
          />
          <Feature
            icon={GraduationCap}
            tone="violet"
            title="Age-specific learning"
            desc="Behavior tips, brushing trackers, and games kids actually want to play."
          />
          <Feature
            icon={Stethoscope}
            tone="sky"
            title="Teledentistry"
            desc="Video consults with specialists for non-emergency follow-ups, with secure image upload."
          />
          <Feature
            icon={Shield}
            tone="ink"
            title="HIPAA-aligned"
            desc="End-to-end encryption, audit logs, COPPA-safe child data handling."
          />
          <Feature
            icon={Heart}
            tone="bubblegum"
            title="Milestone tracker"
            desc="Log first teeth, lost teeth, braces journeys — never lose a memory."
          />
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="font-display text-3xl md:text-4xl text-ink-900">Ready to protect that smile?</h2>
        <p className="text-ink-600 mt-3 max-w-xl mx-auto">
          Join thousands of parents who trust DentiBuddy for their child&apos;s dental journey.
        </p>
        <Link href="/signup" className="btn-primary px-7 py-3 text-base mt-6 inline-flex">
          Create free account
        </Link>
      </section>

      <footer className="border-t border-ink-100 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-sm text-ink-600">
          <span>© {new Date().getFullYear()} DentiBuddy. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-mint-600">Privacy</Link>
            <Link href="/terms" className="hover:text-mint-600">Terms</Link>
            <Link href="/contact" className="hover:text-mint-600">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Feature({
  icon: Icon,
  tone,
  title,
  desc,
}: {
  icon: typeof CalendarDays;
  tone: 'mint' | 'coral' | 'violet' | 'sky' | 'ink' | 'bubblegum';
  title: string;
  desc: string;
}) {
  const styles: Record<typeof tone, string> = {
    mint: 'bg-mint-50 text-mint-800',
    coral: 'bg-coral-50 text-coral-800',
    violet: 'bg-violet-50 text-violet-800',
    sky: 'bg-sky-50 text-sky-600',
    ink: 'bg-ink-50 text-ink-800',
    bubblegum: 'bg-bubblegum-50 text-bubblegum-600',
  };
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className={`inline-flex p-3 rounded-2xl mb-4 ${styles[tone]}`}>
        <Icon className="w-6 h-6" aria-hidden />
      </div>
      <h3 className="font-display text-lg text-ink-900 mb-2">{title}</h3>
      <p className="text-sm text-ink-600 leading-relaxed">{desc}</p>
    </div>
  );
}
