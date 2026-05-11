'use client';

import { useState } from 'react';
import { Siren, AlertTriangle, MapPin, Phone, Loader2, CheckCircle2 } from 'lucide-react';
import { useMyChildren } from '@/hooks/useChildren';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { api, extractError } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface TriageResult {
  triageId: string;
  triageLevel: 'EMERGENCY' | 'URGENT' | 'ROUTINE' | 'SELF_CARE';
  confidence: number;
  summary: string;
  firstAid: string[];
  redFlags: string[];
  recommendation: string;
  shouldEscalate: boolean;
  nearbyClinics?: Array<{
    _id: string;
    clinic: { name: string; addressLine1: string; city: string };
    rating: number;
    userId?: { fullName: string; phone?: string };
  }>;
}

const SYMPTOMS = [
  'Toothache', 'Bleeding gums', 'Knocked-out tooth', 'Loose tooth',
  'Swelling', 'Broken tooth', 'Lost filling', 'Sensitivity',
  'Mouth ulcer', 'Object stuck', 'Jaw pain', 'Fever',
];

export default function EmergencyPage() {
  const { data: children } = useMyChildren();
  const [step, setStep] = useState<'select' | 'symptoms' | 'describe' | 'result'>('select');
  const [childId, setChildId] = useState<string>('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [hasFever, setHasFever] = useState<boolean | undefined>();
  const [hasBleeding, setHasBleeding] = useState<boolean | undefined>();
  const [hasSwelling, setHasSwelling] = useState<boolean | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TriageResult | null>(null);

  async function submit() {
    if (!childId || symptoms.length === 0 || description.length < 10) {
      toast.error('Please complete all required fields');
      return;
    }
    setSubmitting(true);
    try {
      const location = await getLocation();
      const { data } = await api.post('/emergency/triage', {
        childId,
        symptoms,
        description,
        hasFever,
        hasBleeding,
        hasSwelling,
        location,
      });
      setResult(data.data);
      setStep('result');
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setStep('select');
    setChildId('');
    setSymptoms([]);
    setDescription('');
    setHasFever(undefined);
    setHasBleeding(undefined);
    setHasSwelling(undefined);
    setResult(null);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-coral-50 text-coral-600 flex items-center justify-center">
          <Siren className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-2xl text-ink-900">Emergency dental triage</h1>
          <p className="text-sm text-ink-600">
            Quick guidance for urgent dental concerns. <strong className="text-coral-600">For breathing difficulty or severe trauma, call emergency services now.</strong>
          </p>
        </div>
      </header>

      {step === 'select' && (
        <Card>
          <CardHeader>
            <CardTitle>Which child needs help?</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2">
            {!children?.length ? (
              <p className="text-ink-600">No children added yet.</p>
            ) : (
              children.map((c) => (
                <button
                  key={c._id}
                  onClick={() => {
                    setChildId(c._id);
                    setStep('symptoms');
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-ink-100 hover:border-coral-400 hover:bg-coral-50 transition-colors text-left"
                >
                  <Avatar name={c.fullName} src={c.avatarUrl} />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-ink-900 truncate">{c.fullName}</div>
                  </div>
                </button>
              ))
            )}
          </CardBody>
        </Card>
      )}

      {step === 'symptoms' && (
        <Card>
          <CardHeader>
            <CardTitle>What&apos;s happening?</CardTitle>
            <p className="text-sm text-ink-600 mt-1">Pick all that apply.</p>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
              {SYMPTOMS.map((s) => {
                const on = symptoms.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() => setSymptoms((prev) => (on ? prev.filter((x) => x !== s) : [...prev, s]))}
                    className={cn(
                      'px-3 py-2.5 rounded-xl text-sm font-bold border-2 transition-all',
                      on
                        ? 'bg-coral-50 border-coral-400 text-coral-800'
                        : 'bg-white border-ink-100 text-ink-800 hover:border-ink-100'
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 mb-5">
              <YesNo label="Fever?" value={hasFever} onChange={setHasFever} />
              <YesNo label="Bleeding?" value={hasBleeding} onChange={setHasBleeding} />
              <YesNo label="Swelling?" value={hasSwelling} onChange={setHasSwelling} />
            </div>

            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setStep('select')}>Back</Button>
              <Button disabled={symptoms.length === 0} onClick={() => setStep('describe')}>
                Continue
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {step === 'describe' && (
        <Card>
          <CardHeader>
            <CardTitle>Describe what happened</CardTitle>
            <p className="text-sm text-ink-600 mt-1">When did it start? What did you notice?</p>
          </CardHeader>
          <CardBody>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              minLength={10}
              maxLength={2000}
              placeholder="Example: My 5-year-old fell on the playground 30 minutes ago and chipped a front tooth. There was a little bleeding but it stopped..."
              className="input-base resize-y"
            />
            <p className="text-xs text-ink-400 mt-1">{description.length} / 2000</p>

            <div className="flex gap-3 justify-end mt-5">
              <Button variant="secondary" onClick={() => setStep('symptoms')}>Back</Button>
              <Button disabled={description.length < 10} loading={submitting} onClick={submit}>
                Get triage
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {step === 'result' && result && <ResultView result={result} onReset={reset} />}
    </div>
  );
}

function YesNo({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | undefined;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="border border-ink-100 rounded-xl p-3">
      <div className="text-xs font-bold text-ink-600 mb-2">{label}</div>
      <div className="flex gap-2">
        <button
          onClick={() => onChange(true)}
          className={cn(
            'flex-1 py-1.5 rounded-lg text-sm font-bold transition',
            value === true ? 'bg-coral-400 text-white' : 'bg-ink-50 text-ink-600 hover:bg-ink-100'
          )}
        >
          Yes
        </button>
        <button
          onClick={() => onChange(false)}
          className={cn(
            'flex-1 py-1.5 rounded-lg text-sm font-bold transition',
            value === false ? 'bg-mint-400 text-white' : 'bg-ink-50 text-ink-600 hover:bg-ink-100'
          )}
        >
          No
        </button>
      </div>
    </div>
  );
}

function ResultView({ result, onReset }: { result: TriageResult; onReset: () => void }) {
  const config = {
    EMERGENCY: { tone: 'coral' as const, label: 'Emergency — seek care now', icon: AlertTriangle, ring: 'ring-coral-400' },
    URGENT: { tone: 'sun' as const, label: 'Urgent — within 24 hours', icon: AlertTriangle, ring: 'ring-sun-200' },
    ROUTINE: { tone: 'sky' as const, label: 'Routine — book a visit', icon: CheckCircle2, ring: 'ring-sky-200' },
    SELF_CARE: { tone: 'mint' as const, label: 'Self-care at home', icon: CheckCircle2, ring: 'ring-mint-200' },
  };
  const c = config[result.triageLevel];
  const Icon = c.icon;

  return (
    <>
      <Card className={cn('border-2', c.ring)}>
        <CardBody>
          <div className="flex items-start gap-4">
            <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center shrink-0', `bg-${c.tone}-50 text-${c.tone}-600`)}>
              <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <Badge tone={c.tone} className="mb-2">{c.label}</Badge>
              <h2 className="font-display text-xl text-ink-900">{result.summary}</h2>
              <p className="text-ink-600 mt-2">{result.recommendation}</p>
              <p className="text-xs text-ink-400 mt-3">AI confidence: {Math.round(result.confidence * 100)}%</p>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>First aid steps</CardTitle>
        </CardHeader>
        <CardBody>
          <ol className="space-y-3">
            {result.firstAid.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="shrink-0 w-7 h-7 rounded-full bg-mint-50 text-mint-800 flex items-center justify-center text-sm font-bold">
                  {i + 1}
                </span>
                <p className="text-ink-800 leading-relaxed pt-0.5">{step}</p>
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>

      {result.redFlags.length > 0 && (
        <Card className="border-coral-200 bg-coral-50/50">
          <CardHeader>
            <CardTitle className="text-coral-800 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Watch for
            </CardTitle>
          </CardHeader>
          <CardBody>
            <ul className="space-y-1.5 text-sm text-coral-800">
              {result.redFlags.map((rf, i) => (
                <li key={i}>• {rf}</li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      {result.nearbyClinics && result.nearbyClinics.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-mint-600" /> Nearby emergency dentists
            </CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            {result.nearbyClinics.map((c) => (
              <div key={c._id} className="flex items-start gap-3 p-3 border border-ink-100 rounded-xl">
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-ink-900">{c.clinic.name}</div>
                  <div className="text-sm text-ink-600">
                    {c.clinic.addressLine1}, {c.clinic.city}
                  </div>
                  <div className="text-xs text-ink-400 mt-0.5">
                    Dr. {c.userId?.fullName} · ⭐ {c.rating.toFixed(1)}
                  </div>
                </div>
                {c.userId?.phone && (
                  <a
                    href={`tel:${c.userId.phone}`}
                    className="btn-primary"
                    aria-label={`Call ${c.clinic.name}`}
                  >
                    <Phone className="w-4 h-4" /> Call
                  </a>
                )}
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      <div className="flex justify-center">
        <Button variant="secondary" onClick={onReset}>Start over</Button>
      </div>
    </>
  );
}

async function getLocation(): Promise<{ latitude: number; longitude: number } | undefined> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !navigator.geolocation) return resolve(undefined);

    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(undefined),
      { timeout: 5000, enableHighAccuracy: false }
    );
  });
}
