/**
 * Auth Zustand store — manages access token and current user in UI state.
 * The access token is stored in memory (not localStorage) for security.
 */
import { create } from 'zustand';
import type { CurrentUser } from '@/types';

interface AuthState {
  accessToken: string | null;
  user: CurrentUser | null;
  isAuthenticated: boolean;

  setTokens: (accessToken: string) => void;
  setUser: (user: CurrentUser) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isAuthenticated: false,

  setTokens: (accessToken) =>
    set({ accessToken, isAuthenticated: true }),

  setUser: (user) => set({ user }),

  clearAuth: () =>
    set({ accessToken: null, user: null, isAuthenticated: false }),
}));
