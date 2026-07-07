/**
 * RTK Query base configuration.
 *
 * - Attaches the current access token as a Bearer header.
 * - Transparently refreshes an expired access token: on a 401 the wrapper calls
 *   `/auth/refresh` once (guarded by a shared mutex so parallel 401s trigger a
 *   single refresh), updates the auth store with the rotated tokens, and retries
 *   the original request. If refresh fails, the session is cleared.
 */
import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { useAuthStore } from '@/store/slices/auth-store';
import type { AuthTokens } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
  credentials: 'include',
});

/** Endpoints that must never trigger a refresh-retry (they ARE the auth flow). */
const AUTH_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout'];

function pathOf(args: string | FetchArgs): string {
  return typeof args === 'string' ? args : args.url;
}

// Shared in-flight refresh so concurrent 401s wait on a single call.
let refreshPromise: Promise<boolean> | null = null;

async function refreshTokens(
  api: Parameters<BaseQueryFn>[1],
  extraOptions: Parameters<BaseQueryFn>[2],
): Promise<boolean> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) return false;

  const result = await rawBaseQuery(
    { url: '/auth/refresh', method: 'POST', body: { refreshToken } },
    api,
    extraOptions,
  );

  const data = (result.data as { success: true; data: AuthTokens } | undefined)?.data;
  if (data?.accessToken && data?.refreshToken) {
    useAuthStore.getState().setTokens(data.accessToken, data.refreshToken);
    return true;
  }

  // Refresh token is invalid/expired — end the session.
  useAuthStore.getState().clearAuth();
  return false;
}

export const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  const isAuthPath = AUTH_PATHS.includes(pathOf(args));
  if (result.error?.status === 401 && !isAuthPath && useAuthStore.getState().refreshToken) {
    // Coalesce concurrent refreshes into one.
    refreshPromise ??= refreshTokens(api, extraOptions).finally(() => {
      refreshPromise = null;
    });
    const refreshed = await refreshPromise;

    if (refreshed) {
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};
