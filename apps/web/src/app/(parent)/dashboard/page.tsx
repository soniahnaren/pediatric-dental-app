'use client';

import Link from 'next/link';
import {
  CalendarDays,
  Stethoscope,
  Siren,
  GraduationCap,
  Plus,
  ArrowRight,
  Lightbulb,
} from 'lucide-react';
import { useMyChildren } from '@/hooks/useChildren';
import { useAppointments } from '@/hooks/useAppointments';
import { useAuthStore } from '@/store/auth.store';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { ToothMap } from '@/components/parent/ToothMap';
import { BrushingStreakCard } from '@/components/parent/BrushingStreakCard';
import { formatDate, formatTime, ageInYears, ageGroup } from '@/lib/utils';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: children, isLoading: loadingChildren } = useMyChildren();
  const { data: appointments } = useAppointments('upcoming');

  const primaryChild = children?.[0];
  const nextAppointment = appointments?.[0];

  if (loadingChildren) {
    return <div className="text-center py-20 text-ink-600">Loading dashboard...</div>;
  }

  if (!children || children.length === 0) {
    return <NoChildEmptyState parentName={user?.fullName ?? ''} />;
  }

  return (
    <div className="space-y-6">
      <section className="bg-gradient-to-br from-mint-400 to-mint-600 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full" />
        <div className="absolute bottom-4 right-24 w-24 h-24 bg-white/5 rounded-full" />

        <div className="relative z-10">
          <p className="text-mint-50 text-sm font-bold">Welcome back</p>
          <h1 className="font-display text-3xl md:text-4xl mt-1">
            Hi, {user?.fullName.split(' ')[0]}! 👋
          </h1>
          <p className="text-white/85 mt-2 max-w-md">
            {nextAppointment
              ? `${primaryChild?.fullName}'s next visit is coming up.`
              : `${primaryChild?.fullName} is all set for the week.`}
          </p>

          {nextAppointment && (
            <div className="mt-5 inline-flex items-center gap-3 bg-white/15 backdrop-blur rounded-2xl px-4 py-3">
              <CalendarDays className="w-6 h-6 shrink-0" aria-hidden />
              <div>
                <div className="text-xs text-white/80 uppercase tracking-wide font-bold">
                  Next appointment
                </div>
                <div className="font-bold">
                  {formatDate(nextAppointment.scheduledStart, { weekday: 'short', month: 'short', day: 'numeric' })}
                  {' · '}
                  {formatTime(nextAppointment.scheduledStart)}
                </div>
              </div>
              <Link href={`/appointments/${nextAppointment._id}`} className="ml-2">
                <Button variant="secondary" size="sm">View</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg text-ink-900 mb-3">Quick actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <QuickAction href="/appointments/book" tone="mint" icon={CalendarDays} label="Book visit" />
          <QuickAction href="/emergency" tone="coral" icon={Siren} label="Emergency" pulse />
          <QuickAction href="/find-dentist" tone="sky" icon={Stethoscope} label="Find dentist" />
          <QuickAction href="/learn" tone="violet" icon={GraduationCap} label="Learn zone" />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>{primaryChild!.fullName}&apos;s dental health</CardTitle>
              <p className="text-xs text-ink-600 mt-0.5">
                {ageInYears(primaryChild!.dateOfBirth)} years · {ageGroup(ageInYears(primaryChild!.dateOfBirth))}
              </p>
            </div>
            {children.length > 1 && (
              <Link href="/children" className="text-xs font-bold text-mint-600 hover:text-mint-800 flex items-center gap-1">
                Switch child <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </CardHeader>
          <CardBody>
            <ToothMap records={primaryChild!.toothMap || []} dateOfBirth={primaryChild!.dateOfBirth} />
          </CardBody>
        </Card>

        <BrushingStreakCard
          childId={primaryChild!._id}
          childName={primaryChild!.fullName.split(' ')[0]}
          streakDays={primaryChild!.brushingStreakDays}
          totalPoints={primaryChild!.totalPoints}
          lastBrushingLogAt={primaryChild!.lastBrushingLogAt}
        />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s tip</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="flex gap-3">
              <div className="shrink-0 w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <p className="text-sm text-ink-800 leading-relaxed">
                  For ages 5–7: a pea-sized amount of fluoride toothpaste twice daily is one of the best defenses against early cavities. Supervise brushing until your child can tie their own shoelaces.
                </p>
                <Link href="/learn" className="text-xs font-bold text-mint-600 hover:text-mint-800 inline-flex items-center gap-1 mt-3">
                  More age-specific tips <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Children</CardTitle>
            <Link href="/children/new">
              <Button size="sm" variant="ghost">
                <Plus className="w-4 h-4" /> Add
              </Button>
            </Link>
          </CardHeader>
          <CardBody>
            <ul className="space-y-2">
              {children.slice(0, 3).map((c) => (
                <li key={c._id}>
                  <Link
                    href={`/children/${c._id}`}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-ink-50 transition-colors"
                  >
                    <Avatar name={c.fullName} src={c.avatarUrl} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-ink-900 truncate">{c.fullName}</div>
                      <div className="text-xs text-ink-600">
                        {ageInYears(c.dateOfBirth)} years · {c.brushingStreakDays} day streak
                      </div>
                    </div>
                    <Badge tone="mint">{c.totalPoints} pts</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </section>
    </div>
  );
}

function QuickAction({
  href,
  tone,
  icon: Icon,
  label,
  pulse,
}: {
  href: string;
  tone: 'mint' | 'coral' | 'sky' | 'violet';
  icon: typeof CalendarDays;
  label: string;
  pulse?: boolean;
}) {
  const styles: Record<typeof tone, string> = {
    mint: 'bg-mint-50 text-mint-800 hover:bg-mint-100',
    coral: 'bg-coral-50 text-coral-800 hover:bg-coral-100',
    sky: 'bg-sky-50 text-sky-600 hover:bg-sky-100',
    violet: 'bg-violet-50 text-violet-800 hover:bg-violet-100',
  };
  return (
    <Link
      href={href}
      className={`relative p-5 rounded-2xl flex flex-col items-start gap-2 transition-colors ${styles[tone]}`}
    >
      <Icon className="w-6 h-6" aria-hidden />
      {pulse && (
        <span className="absolute top-3 right-3 inline-flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-coral-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-coral-400" />
        </span>
      )}
      <span className="font-bold text-sm">{label}</span>
    </Link>
  );
}

function NoChildEmptyState({ parentName }: { parentName: string }) {
  return (
    <div className="text-center py-20 max-w-md mx-auto">
      <div className="text-6xl mb-4" aria-hidden>🦷</div>
      <h1 className="font-display text-3xl text-ink-900 mb-2">Welcome, {parentName.split(' ')[0]}!</h1>
      <p className="text-ink-600 mb-6">
        Add your child&apos;s profile to start tracking dental milestones, booking visits, and getting personalized care.
      </p>
      <Link href="/children/new">
        <Button size="lg">
          <Plus className="w-5 h-5" /> Add my first child
        </Button>
      </Link>
    </div>
  );
}
