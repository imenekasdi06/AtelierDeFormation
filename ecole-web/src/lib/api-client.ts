/**
 * RTK Query base configuration.
 * Adds the Authorization header to all requests using the stored access token.
 */
import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '@/store';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

export const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
  credentials: 'include', // Include cookies for refresh token
});
