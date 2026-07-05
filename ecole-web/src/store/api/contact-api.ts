import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/lib/api-client';
import type { ContactMessage, PaginatedResponse, ApiSuccessResponse } from '@/types';

interface ContactFilters {
  page?: number;
  limit?: number;
  isRead?: boolean;
  search?: string;
}

interface SubmitContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export const contactApi = createApi({
  reducerPath: 'contactApi',
  baseQuery,
  tagTypes: ['Contact'],
  endpoints: (builder) => ({
    getContactMessages: builder.query<PaginatedResponse<ContactMessage>, ContactFilters>({
      query: (params) => ({ url: '/contact', params }),
      providesTags: (result) =>
        result
          ? [...result.data.items.map(({ id }) => ({ type: 'Contact' as const, id })), 'Contact']
          : ['Contact'],
    }),

    getContactById: builder.query<ApiSuccessResponse<ContactMessage>, string>({
      query: (id) => `/contact/${id}`,
      providesTags: (_, __, id) => [{ type: 'Contact', id }],
    }),

    submitContact: builder.mutation<ApiSuccessResponse<{ id: string }>, SubmitContactInput>({
      query: (body) => ({ url: '/contact', method: 'POST', body }),
    }),

    markContactRead: builder.mutation<ApiSuccessResponse<{ id: string; isRead: boolean }>, { id: string; isRead: boolean }>({
      query: ({ id, isRead }) => ({ url: `/contact/${id}/read`, method: 'PATCH', body: { isRead } }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Contact', id }, 'Contact'],
    }),

    deleteContact: builder.mutation<void, string>({
      query: (id) => ({ url: `/contact/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Contact'],
    }),
  }),
});

export const {
  useGetContactMessagesQuery,
  useGetContactByIdQuery,
  useSubmitContactMutation,
  useMarkContactReadMutation,
  useDeleteContactMutation,
} = contactApi;
