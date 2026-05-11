'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore, AuthUser } from '@/store/auth.store';

export function useAuthGuard(allowedRoles?: AuthUser['role'][]) {
  const router = useRouter();
  const { user, accessToken, setUser, logout } = useAuthStore();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function verify() {
      try {
        if (!accessToken && !user) {
          await tryRefresh();
        }

        const { data } = await api.get('/auth/me');
        if (cancelled) return;

        const fetchedUser: AuthUser = data.data.user;
        setUser(fetchedUser);

        if (allowedRoles && !allowedRoles.includes(fetchedUser.role)) {
          router.replace('/login');
          return;
        }

        setChecking(false);
      } catch {
        if (cancelled) return;
        logout();
        router.replace('/login');
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [accessToken, allowedRoles, logout, router, setUser, user]);

  return { user, checking };
}

async function tryRefresh() {
  const { data } = await api.post('/auth/refresh', {});
  useAuthStore.getState().setAccessToken(data.data.accessToken);
}
