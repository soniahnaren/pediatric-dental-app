'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, User, Phone, Stethoscope, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api, extractError } from '@/lib/api';
import { cn } from '@/lib/utils';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Needs an uppercase letter')
    .regex(/[a-z]/, 'Needs a lowercase letter')
    .regex(/\d/, 'Needs a number'),
  fullName: z.string().min(2, 'Enter your full name').max(100),
  phone: z.string().regex(/^\+?[1-9]\d{6,14}$/, 'Enter a valid phone').optional().or(z.literal('')),
  role: z.enum(['parent', 'dentist']),
});

type FormData = z.infer<typeof schema>;

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<'parent' | 'dentist'>('parent');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'parent' },
  });

  const password = watch('password') ?? '';
  const checks = [
    { ok: password.length >= 8, label: '8+ characters' },
    { ok: /[A-Z]/.test(password), label: 'uppercase' },
    { ok: /[a-z]/.test(password), label: 'lowercase' },
    { ok: /\d/.test(password), label: 'number' },
  ];

  const onSubmit = async (values: FormData) => {
    try {
      await api.post('/auth/signup', {
        ...values,
        phone: values.phone || undefined,
      });
      toast.success('Account created! Check your email to verify.');
      router.push('/login');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div>
      <Link href="/" className="lg:hidden font-display text-2xl mb-8 inline-flex items-center gap-2">
        <span aria-hidden>🦷</span> DentiBuddy
      </Link>

      <h1 className="font-display text-3xl text-ink-900 mb-2">Create your account</h1>
      <p className="text-ink-600 mb-6">Start protecting little smiles today.</p>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <RoleCard
          active={role === 'parent'}
          onClick={() => {
            setRole('parent');
            setValue('role', 'parent');
          }}
          icon={<Heart className="w-5 h-5" />}
          label="Parent"
          desc="Care for my child"
        />
        <RoleCard
          active={role === 'dentist'}
          onClick={() => {
            setRole('dentist');
            setValue('role', 'dentist');
          }}
          icon={<Stethoscope className="w-5 h-5" />}
          label="Dentist"
          desc="I treat children"
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <input type="hidden" {...register('role')} />

        <Input
          label="Full name"
          icon={<User className="w-4 h-4" />}
          autoComplete="name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          icon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Phone (optional)"
          type="tel"
          icon={<Phone className="w-4 h-4" />}
          placeholder="+91 98765 43210"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <div>
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            icon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
            {checks.map((c) => (
              <span
                key={c.label}
                className={cn(
                  'text-xs flex items-center gap-1',
                  c.ok ? 'text-mint-600' : 'text-ink-400'
                )}
              >
                <span aria-hidden>{c.ok ? '✓' : '○'}</span> {c.label}
              </span>
            ))}
          </div>
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting} size="lg">
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-ink-600 mt-6">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-mint-600 hover:text-mint-800">
          Sign in
        </Link>
      </p>
    </div>
  );
}

function RoleCard({
  active,
  onClick,
  icon,
  label,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'p-4 rounded-2xl border-2 text-left transition-all',
        active
          ? 'border-mint-400 bg-mint-50 ring-2 ring-mint-200'
          : 'border-ink-100 bg-white hover:border-ink-100 hover:bg-ink-50'
      )}
    >
      <div className={cn('inline-flex p-2 rounded-xl mb-2', active ? 'bg-mint-200 text-mint-800' : 'bg-ink-50 text-ink-600')}>
        {icon}
      </div>
      <div className="font-bold text-ink-900">{label}</div>
      <div className="text-xs text-ink-600">{desc}</div>
    </button>
  );
}
