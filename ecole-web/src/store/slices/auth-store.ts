/**
 * Auth Zustand store — single source of truth for auth state. The RTK Query
 * base query (`@/lib/api-client`) reads the access token from here.
 *
 * Token storage strategy:
 * - The **access token** is kept in memory only (never persisted) — it is
 *   short-lived and the higher-value secret.
 * - The **refresh token** is persisted to localStorage so a full page reload can
 *   silently mint a new access token instead of logging the user out. It rotates
 *   on every use (backend one-time-use), which bounds the exposure window. This
 *   is the deliberate tradeoff that makes session refresh survive reloads.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CurrentUser } from '@/types';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: CurrentUser | null;
  isAuthenticated: boolean;

  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: CurrentUser) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,

      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken, isAuthenticated: true }),

      setUser: (user) => set({ user }),

      clearAuth: () =>
        set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false }),
    }),
    {
      name: 'ecole-auth',
      storage: createJSONStorage(() => localStorage),
      // Persist ONLY the refresh token — never the access token or user.
      partialize: (state) => ({ refreshToken: state.refreshToken }),
    },
  ),
);
