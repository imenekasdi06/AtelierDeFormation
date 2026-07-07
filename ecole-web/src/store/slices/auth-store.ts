/**
 * Auth Zustand store — manages tokens and current user in UI state.
 * Tokens are stored in memory (not localStorage) for security.
 * This is the single source of truth for auth state — the RTK Query
 * base query (`@/lib/api-client`) reads the access token from here.
 */
import { create } from 'zustand';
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

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,

  setTokens: (accessToken, refreshToken) =>
    set({ accessToken, refreshToken, isAuthenticated: true }),

  setUser: (user) => set({ user }),

  clearAuth: () =>
    set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false }),
}));
