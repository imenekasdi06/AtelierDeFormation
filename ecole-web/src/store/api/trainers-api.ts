import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/lib/api-client';
import type { Trainer, PaginatedResponse, ApiSuccessResponse } from '@/types';

interface TrainerFilters {
  page?: number;
  limit?: number;
  locale?: string;
  isPublished?: boolean;
  search?: string;
}

interface TrainerTranslationInput {
  locale: string;
  displayName: string;
  title: string;
  bio?: string | null;
}

interface CreateTrainerInput {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  photoUrl?: string | null;
  isPublished?: boolean;
  translations: TrainerTranslationInput[];
}

interface UpdateTrainerInput {
  photoUrl?: string | null;
  isPublished?: boolean;
  translations?: TrainerTranslationInput[];
}

export const trainersApi = createApi({
  reducerPath: 'trainersApi',
  baseQuery,
  tagTypes: ['Trainer'],
  endpoints: (builder) => ({
    getTrainers: builder.query<PaginatedResponse<Trainer>, TrainerFilters>({
      query: (params) => ({ url: '/trainers', params }),
      providesTags: (result) =>
        result
          ? [...result.data.items.map(({ id }) => ({ type: 'Trainer' as const, id })), 'Trainer']
          : ['Trainer'],
    }),

    getTrainerById: builder.query<ApiSuccessResponse<Trainer>, string>({
      query: (id) => `/trainers/${id}`,
      providesTags: (_, __, id) => [{ type: 'Trainer', id }],
    }),

    createTrainer: builder.mutation<ApiSuccessResponse<{ id: string }>, CreateTrainerInput>({
      query: (body) => ({ url: '/trainers', method: 'POST', body }),
      invalidatesTags: ['Trainer'],
    }),

    updateTrainer: builder.mutation<ApiSuccessResponse<{ id: string }>, { id: string; data: UpdateTrainerInput }>({
      query: ({ id, data }) => ({ url: `/trainers/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Trainer', id }, 'Trainer'],
    }),

    deleteTrainer: builder.mutation<void, string>({
      query: (id) => ({ url: `/trainers/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Trainer'],
    }),

    uploadTrainerPhoto: builder.mutation<ApiSuccessResponse<{ id: string }>, { id: string; file: File }>({
      query: ({ id, file }) => {
        const formData = new FormData();
        formData.append('file', file);
        return { url: `/trainers/${id}/photo`, method: 'POST', body: formData };
      },
      invalidatesTags: (_, __, { id }) => [{ type: 'Trainer', id }, 'Trainer'],
    }),
  }),
});

export const {
  useGetTrainersQuery,
  useGetTrainerByIdQuery,
  useLazyGetTrainerByIdQuery,
  useCreateTrainerMutation,
  useUpdateTrainerMutation,
  useDeleteTrainerMutation,
  useUploadTrainerPhotoMutation,
} = trainersApi;
