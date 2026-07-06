import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/lib/api-client';
import type { Session, PaginatedResponse, ApiSuccessResponse } from '@/types';

interface SessionFilters {
  page?: number;
  limit?: number;
  locale?: string;
  courseId?: string;
  trainerId?: string;
  isPublished?: boolean;
  upcoming?: boolean;
}

interface CreateSessionInput {
  courseId: string;
  trainerId?: string | null;
  startDate: string;
  endDate: string;
  capacity: number;
  location?: string | null;
  isPublished?: boolean;
}

type UpdateSessionInput = Omit<Partial<CreateSessionInput>, 'courseId'>;

export const sessionsApi = createApi({
  reducerPath: 'sessionsApi',
  baseQuery,
  tagTypes: ['Session'],
  endpoints: (builder) => ({
    getSessions: builder.query<PaginatedResponse<Session>, SessionFilters>({
      query: (params) => ({ url: '/sessions', params }),
      providesTags: (result) =>
        result
          ? [...result.data.items.map(({ id }) => ({ type: 'Session' as const, id })), 'Session']
          : ['Session'],
    }),

    getSessionById: builder.query<ApiSuccessResponse<Session>, string>({
      query: (id) => `/sessions/${id}`,
      providesTags: (_, __, id) => [{ type: 'Session', id }],
    }),

    createSession: builder.mutation<ApiSuccessResponse<{ id: string }>, CreateSessionInput>({
      query: (body) => ({ url: '/sessions', method: 'POST', body }),
      invalidatesTags: ['Session'],
    }),

    updateSession: builder.mutation<ApiSuccessResponse<{ id: string }>, { id: string; data: UpdateSessionInput }>({
      query: ({ id, data }) => ({ url: `/sessions/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Session', id }, 'Session'],
    }),

    deleteSession: builder.mutation<void, string>({
      query: (id) => ({ url: `/sessions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Session'],
    }),
  }),
});

export const {
  useGetSessionsQuery,
  useGetSessionByIdQuery,
  useLazyGetSessionByIdQuery,
  useCreateSessionMutation,
  useUpdateSessionMutation,
  useDeleteSessionMutation,
} = sessionsApi;
