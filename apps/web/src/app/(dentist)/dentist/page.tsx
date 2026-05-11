'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { CalendarDays, Users, Clock, Video, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { formatTime, formatDate, ageInYears } from '@/lib/utils';

export default function DentistTodayPage() {
  const today = new Date().toISOString().slice(0, 10);

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['dentist-appointments', today],
    queryFn: async () => {
      const { data } = await api.get('/appointments/dentist', { params: { date: today } });
      return data.data.appointments as Array<{
        _id: string;
        type: string;
        status: string;
        scheduledStart: string;
        scheduledEnd: string;
        reason: string;
        isTeledentistry: boolean;
        childId: { _id: string; fullName: string; dateOfBirth: string; avatarUrl?: string };
        parentId: { _id: string; fullName: string; phone?: string };
      }>;
    },
  });

  const stats = {
    today: appointments?.length ?? 0,
    confirmed: appointments?.filter((a) => a.status === 'confirmed').length ?? 0,
    inProgress: appointments?.filter((a) => a.status === 'in_progress').length ?? 0,
    teledentistry: appointments?.filter((a) => a.isTeledentistry).length ?? 0,
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl text-ink-900">Today</h1>
        <p className="text-ink-600 mt-1">{formatDate(new Date(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat icon={CalendarDays} label="Appointments today" value={stats.today} tone="violet" />
        <Stat icon={Users} label="Confirmed" value={stats.confirmed} tone="mint" />
        <Stat icon={Clock} label="In progress" value={stats.inProgress} tone="sun" />
        <Stat icon={Video} label="Teledentistry" value={stats.teledentistry} tone="sky" />
      </section>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Today&apos;s schedule</CardTitle>
          <Link href="/dentist/appointments">
            <Button variant="ghost" size="sm">View all</Button>
          </Link>
        </CardHeader>
        <CardBody>
          {isLoading ? (
            <p className="text-ink-600 text-sm">Loading...</p>
          ) : !appointments?.length ? (
            <div className="text-center py-10 text-ink-600">
              <div className="text-4xl mb-2" aria-hidden>☕</div>
              <p>No appointments today. Enjoy a quiet day!</p>
            </div>
          ) : (
            <ul className="divide-y divide-ink-100">
              {appointments.map((a) => (
                <li key={a._id} className="py-3 flex items-center gap-3">
                  <div className="text-center shrink-0 w-16">
                    <div className="font-bold text-ink-900">{formatTime(a.scheduledStart)}</div>
                    <div className="text-xs text-ink-400">
                      {Math.round((new Date(a.scheduledEnd).getTime() - new Date(a.scheduledStart).getTime()) / 60000)} min
                    </div>
                  </div>
                  <Avatar name={a.childId.fullName} src={a.childId.avatarUrl} />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-ink-900 truncate">{a.childId.fullName}</div>
                    <div className="text-xs text-ink-600 truncate">
                      Age {ageInYears(a.childId.dateOfBirth)} · {a.reason}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {a.isTeledentistry && <Badge tone="sky">Video</Badge>}
                    <Badge tone={statusTone(a.status)}>{a.status.replace(/_/g, ' ')}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-sun-200" /> Recent reviews
          </CardTitle>
        </CardHeader>
        <CardBody>
          <p className="text-ink-600 text-sm">Reviews are populated as patients leave feedback.</p>
        </CardBody>
      </Card>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: number;
  tone: 'violet' | 'mint' | 'sun' | 'sky';
}) {
  const styles: Record<typeof tone, string> = {
    violet: 'bg-violet-50 text-violet-800',
    mint: 'bg-mint-50 text-mint-800',
    sun: 'bg-sun-50 text-sun-600',
    sky: 'bg-sky-50 text-sky-600',
  };
  return (
    <div className="card flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${styles[tone]}`}>
        <Icon className="w-5 h-5" aria-hidden />
      </div>
      <div>
        <div className="font-display text-2xl text-ink-900">{value}</div>
        <div className="text-xs text-ink-600">{label}</div>
      </div>
    </div>
  );
}

function statusTone(s: string): 'mint' | 'sky' | 'sun' | 'coral' | 'ink' | 'violet' {
  if (s === 'confirmed' || s === 'completed') return 'mint';
  if (s === 'checked_in' || s === 'in_progress') return 'sky';
  if (s === 'requested') return 'sun';
  if (s.startsWith('cancelled') || s === 'no_show') return 'coral';
  return 'ink';
}
