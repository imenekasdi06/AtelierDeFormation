import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/lib/api-client';
import type { Application, ApplicationStatus, PaginatedResponse, ApiSuccessResponse } from '@/types';

interface ApplicationFilters {
  page?: number;
  limit?: number;
  courseId?: string;
  status?: ApplicationStatus;
  search?: string;
  locale?: string;
}

interface SubmitApplicationInput {
  courseId: string;
  sessionId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  message?: string | null;
}

interface UpdateStatusInput {
  status: 'REVIEWED' | 'ACCEPTED' | 'REJECTED';
  reviewNote?: string | null;
}

export const applicationsApi = createApi({
  reducerPath: 'applicationsApi',
  baseQuery,
  tagTypes: ['Application'],
  endpoints: (builder) => ({
    getApplications: builder.query<PaginatedResponse<Application>, ApplicationFilters>({
      query: (params) => ({ url: '/applications', params }),
      providesTags: (result) =>
        result
          ? [...result.data.items.map(({ id }) => ({ type: 'Application' as const, id })), 'Application']
          : ['Application'],
    }),

    getApplicationById: builder.query<ApiSuccessResponse<Application>, string>({
      query: (id) => `/applications/${id}`,
      providesTags: (_, __, id) => [{ type: 'Application', id }],
    }),

    submitApplication: builder.mutation<ApiSuccessResponse<{ id: string; status: string }>, SubmitApplicationInput>({
      query: (body) => ({ url: '/applications', method: 'POST', body }),
    }),

    updateApplicationStatus: builder.mutation<ApiSuccessResponse<{ id: string; status: string }>, { id: string; data: UpdateStatusInput }>({
      query: ({ id, data }) => ({ url: `/applications/${id}/status`, method: 'PATCH', body: data }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Application', id }, 'Application'],
    }),
  }),
});

export const {
  useGetApplicationsQuery,
  useGetApplicationByIdQuery,
  useSubmitApplicationMutation,
  useUpdateApplicationStatusMutation,
} = applicationsApi;
