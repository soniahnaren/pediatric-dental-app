'use client';

import { cn, ageInYears } from '@/lib/utils';

type ToothStatus = 'healthy' | 'watch' | 'cavity' | 'treated' | 'missing' | 'erupting';

interface ToothRecord {
  toothId: string;
  status: ToothStatus;
}

interface Props {
  records: ToothRecord[];
  dateOfBirth: string;
  compact?: boolean;
}

const PRIMARY_TEETH = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

const statusStyle: Record<ToothStatus, string> = {
  healthy: 'bg-mint-50 text-mint-800 border-mint-200',
  watch: 'bg-sun-50 text-sun-600 border-sun-200',
  cavity: 'bg-coral-50 text-coral-800 border-coral-200',
  treated: 'bg-sky-50 text-sky-600 border-sky-200',
  missing: 'bg-ink-50 text-ink-400 border-ink-100',
  erupting: 'bg-violet-50 text-violet-800 border-violet-200',
};

export function ToothMap({ records, dateOfBirth, compact }: Props) {
  const age = ageInYears(dateOfBirth);
  const recordMap = new Map(records.map((r) => [r.toothId, r.status]));

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-display text-lg text-ink-900">Tooth map</h3>
          <p className="text-xs text-ink-600">Age {age} · primary dentition</p>
        </div>
      </div>

      <div className="flex justify-center gap-1 mb-3">
        {PRIMARY_TEETH.slice(0, 5).map((id) => (
          <Tooth key={id} id={id} status={recordMap.get(id) ?? 'healthy'} compact={compact} />
        ))}
        <div className="w-3" />
        {PRIMARY_TEETH.slice(5).map((id) => (
          <Tooth key={id} id={id} status={recordMap.get(id) ?? 'healthy'} compact={compact} />
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-ink-600">
        <Legend dot="bg-mint-200" label="Healthy" />
        <Legend dot="bg-sun-200" label="Watch" />
        <Legend dot="bg-coral-400" label="Needs care" />
        <Legend dot="bg-sky-200" label="Treated" />
      </div>
    </div>
  );
}

function Tooth({ id, status, compact }: { id: string; status: ToothStatus; compact?: boolean }) {
  return (
    <div
      title={`Tooth ${id} — ${status}`}
      className={cn(
        'rounded-lg rounded-b-xl border-2 flex items-center justify-center font-bold transition-transform hover:scale-110 cursor-pointer',
        statusStyle[status],
        compact ? 'w-6 h-7 text-[10px]' : 'w-8 h-10 text-xs'
      )}
    >
      {id}
    </div>
  );
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('w-2.5 h-2.5 rounded-full', dot)} aria-hidden /> {label}
    </span>
  );
}
