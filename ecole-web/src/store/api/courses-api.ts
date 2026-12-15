import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/lib/api-client';
import type {
  Course,
  CourseListItem,
  CourseLevel,
  PaginatedResponse,
  ApiSuccessResponse,
} from '@/types';

interface CourseFilters {
  page?: number;
  limit?: number;
  locale?: string;
  categoryId?: string;
  level?: CourseLevel;
  isPublished?: boolean;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

interface CourseTranslationInput {
  locale: string;
  title: string;
  description: string;
  objectives?: string | null;
  prerequisites?: string | null;
}

interface CreateCourseInput {
  slug: string;
  categoryId?: string | null;
  durationHours?: number | null;
  price?: number | null;
  level?: CourseLevel | null;
  isPublished?: boolean;
  translations: CourseTranslationInput[];
}

type UpdateCourseInput = Partial<CreateCourseInput>;

export const coursesApi = createApi({
  reducerPath: 'coursesApi',
  baseQuery,
  tagTypes: ['Course'],
  endpoints: (builder) => ({
    getCourses: builder.query<PaginatedResponse<CourseListItem>, CourseFilters>({
      query: (params) => ({ url: '/courses', params }),
      providesTags: (result) =>
        result
          ? [...result.data.items.map(({ id }) => ({ type: 'Course' as const, id })), 'Course']
          : ['Course'],
    }),

    getCourseBySlug: builder.query<ApiSuccessResponse<Course>, { slug: string; locale?: string }>({
      query: ({ slug, locale }) => ({ url: `/courses/slug/${slug}`, params: { locale } }),
      providesTags: (result) =>
        result ? [{ type: 'Course', id: result.data.id }] : [],
    }),

    getCourseById: builder.query<ApiSuccessResponse<Course>, { id: string; locale?: string }>({
      query: ({ id, locale }) => ({ url: `/courses/${id}`, params: { locale } }),
      providesTags: (_, __, { id }) => [{ type: 'Course', id }],
    }),

    createCourse: builder.mutation<ApiSuccessResponse<{ id: string; slug: string }>, CreateCourseInput>({
      query: (body) => ({ url: '/courses', method: 'POST', body }),
      invalidatesTags: ['Course'],
    }),

    updateCourse: builder.mutation<ApiSuccessResponse<{ id: string }>, { id: string; data: UpdateCourseInput }>({
      query: ({ id, data }) => ({ url: `/courses/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Course', id }, 'Course'],
    }),

    deleteCourse: builder.mutation<void, string>({
      query: (id) => ({ url: `/courses/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Course'],
    }),
  }),
});

export const {
  useGetCoursesQuery,
  useGetCourseBySlugQuery,
  useGetCourseByIdQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
} = coursesApi;
