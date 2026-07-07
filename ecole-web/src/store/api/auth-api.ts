/**
 * Auth RTK Query API slice.
 * Handles login, refresh, logout, and me endpoints.
 */
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/lib/api-client';
import type { AuthTokens, CurrentUser } from '@/types';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,
  tagTypes: ['Me'],
  endpoints: (builder) => ({
    login: builder.mutation<{ success: true; data: AuthTokens }, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      invalidatesTags: ['Me'],
    }),

    refresh: builder.mutation<{ success: true; data: AuthTokens }, { refreshToken: string }>({
      query: (body) => ({ url: '/auth/refresh', method: 'POST', body }),
    }),

    logout: builder.mutation<void, { refreshToken: string }>({
      query: (body) => ({ url: '/auth/logout', method: 'POST', body }),
      invalidatesTags: ['Me'],
    }),

    getMe: builder.query<{ success: true; data: CurrentUser }, void>({
      query: () => '/auth/me',
      providesTags: ['Me'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRefreshMutation,
  useLogoutMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
} = authApi;
