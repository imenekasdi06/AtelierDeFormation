'use client';

import { useEffect, useRef, useState } from 'react';
import { useLazyGetMeQuery } from '@/store/api/auth-api';
import { useAuthStore } from '@/store/slices/auth-store';
import { useRouter } from '@/i18n/navigation';
import { PageLoader } from '@/components/common/loading-spinner';

/**
 * Restores the admin session after a full page reload.
 *
 * The access token lives only in memory, so on reload it's gone — but the
 * refresh token is persisted. This calls `/auth/me`, which transparently
 * triggers a token refresh (via the base query) using that persisted refresh
 * token, then repopulates the current user. If there's no session (or refresh
 * fails), it redirects to the login page.
 */
export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [fetchMe] = useLazyGetMeQuery();
  const [ready, setReady] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const { user, refreshToken, setUser, clearAuth } = useAuthStore.getState();

    // Already hydrated in-session (client-side nav) — nothing to restore.
    if (user) {
      setReady(true);
      return;
    }

    // No refresh token → not logged in.
    if (!refreshToken) {
      router.replace('/admin/login');
      return;
    }

    fetchMe()
      .unwrap()
      .then((me) => setUser(me.data))
      .catch(() => {
        clearAuth();
        router.replace('/admin/login');
      })
      .finally(() => setReady(true));
  }, [fetchMe, router]);

  if (!ready) return <PageLoader />;
  return <>{children}</>;
}
