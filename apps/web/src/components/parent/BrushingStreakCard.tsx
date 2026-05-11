'use client';

import { Sparkles, Sparkle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLogBrushing } from '@/hooks/useChildren';
import { isSameDay } from 'date-fns';

interface Props {
  childId: string;
  childName: string;
  streakDays: number;
  totalPoints: number;
  lastBrushingLogAt?: string;
}

export function BrushingStreakCard({ childId, childName, streakDays, totalPoints, lastBrushingLogAt }: Props) {
  const log = useLogBrushing();
  const loggedToday = lastBrushingLogAt
    ? isSameDay(new Date(lastBrushingLogAt), new Date())
    : false;

  const weekProgress = Math.min(streakDays, 7);

  return (
    <div className="card bg-gradient-to-br from-mint-50 to-white relative overflow-hidden">
      <div className="absolute -top-6 -right-6 text-6xl opacity-10" aria-hidden>🦷</div>

      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-mint-600">Brushing streak</p>
          <h3 className="font-display text-2xl text-ink-900 mt-1">
            {streakDays} {streakDays === 1 ? 'day' : 'days'}
          </h3>
          <p className="text-sm text-ink-600 mt-0.5">{childName} is doing great!</p>
        </div>
        <div className="flex items-center gap-1 bg-violet-50 text-violet-800 px-2.5 py-1 rounded-pill text-xs font-bold">
          <Sparkles className="w-3 h-3" /> {totalPoints} pts
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-xs text-ink-600 mb-1.5">
          <span>This week</span>
          <span className="font-bold">{weekProgress}/7 days</span>
        </div>
        <div className="h-2 bg-ink-50 rounded-full overflow-hidden">
          <div
            className="h-full bg-mint-400 transition-all"
            style={{ width: `${(weekProgress / 7) * 100}%` }}
          />
        </div>
      </div>

      <Button
        onClick={() => log.mutate(childId)}
        disabled={loggedToday}
        loading={log.isPending}
        className="w-full"
        variant={loggedToday ? 'secondary' : 'primary'}
        size="md"
      >
        <Sparkle className="w-4 h-4" />
        {loggedToday ? 'Logged today ✓' : 'Log today\'s brushing'}
      </Button>
    </div>
  );
}
