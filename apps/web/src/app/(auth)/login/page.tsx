'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api, extractError } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password required'),
  mfaToken: z.string().length(6).optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPwd, setShowPwd] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormData) => {
    try {
      const { data } = await api.post('/auth/login', {
        email: values.email,
        password: values.password,
        mfaToken: values.mfaToken || undefined,
      });

      setAuth({ user: data.data.user, accessToken: data.data.accessToken });
      toast.success(`Welcome back, ${data.data.user.fullName.split(' ')[0]}!`);

      const dest =
        data.data.user.role === 'parent'
          ? '/dashboard'
          : data.data.user.role === 'dentist'
          ? '/dentist'
          : '/admin';
      router.push(dest);
    } catch (err) {
      const msg = extractError(err);
      if (msg.toLowerCase().includes('mfa')) {
        setMfaRequired(true);
        toast.info('Enter your 6-digit MFA code');
      } else {
        toast.error(msg);
      }
    }
  };

  return (
    <div>
      <Link href="/" className="lg:hidden font-display text-2xl mb-8 inline-flex items-center gap-2">
        <span aria-hidden>🦷</span> DentiBuddy
      </Link>

      <h1 className="font-display text-3xl text-ink-900 mb-2">Welcome back</h1>
      <p className="text-ink-600 mb-8">Sign in to manage your child&apos;s dental care.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          icon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="space-y-1.5">
          <Input
            label="Password"
            type={showPwd ? 'text' : 'password'}
            autoComplete="current-password"
            icon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPwd((s) => !s)}
            className="text-xs text-ink-600 hover:text-mint-600 inline-flex items-center gap-1"
          >
            {showPwd ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            {showPwd ? 'Hide' : 'Show'} password
          </button>
        </div>

        {mfaRequired && (
          <Input
            label="MFA code"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            error={errors.mfaToken?.message}
            {...register('mfaToken')}
          />
        )}

        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm font-bold text-mint-600 hover:text-mint-800">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting} size="lg">
          Sign in
        </Button>
      </form>

      <p className="text-center text-sm text-ink-600 mt-6">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-bold text-mint-600 hover:text-mint-800">
          Create one
        </Link>
      </p>
    </div>
  );
}
