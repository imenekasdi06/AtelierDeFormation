import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/lib/api-client';
import type {
  Category,
  CategoryListItem,
  PaginatedResponse,
  ApiSuccessResponse,
} from '@/types';

interface CategoryFilters {
  page?: number;
  limit?: number;
  locale?: string;
  search?: string;
}

interface CreateCategoryInput {
  slug: string;
  sortOrder?: number;
  translations: { locale: string; name: string }[];
}

interface UpdateCategoryInput {
  slug?: string;
  sortOrder?: number;
  translations?: { locale: string; name: string }[];
}

export const categoriesApi = createApi({
  reducerPath: 'categoriesApi',
  baseQuery,
  tagTypes: ['Category'],
  endpoints: (builder) => ({
    getCategories: builder.query<PaginatedResponse<CategoryListItem>, CategoryFilters>({
      query: (params) => ({ url: '/categories', params }),
      providesTags: (result) =>
        result
          ? [...result.data.items.map(({ id }) => ({ type: 'Category' as const, id })), 'Category']
          : ['Category'],
    }),

    getCategoryById: builder.query<ApiSuccessResponse<Category>, string>({
      query: (id) => `/categories/${id}`,
      providesTags: (_, __, id) => [{ type: 'Category', id }],
    }),

    createCategory: builder.mutation<ApiSuccessResponse<{ id: string }>, CreateCategoryInput>({
      query: (body) => ({ url: '/categories', method: 'POST', body }),
      invalidatesTags: ['Category'],
    }),

    updateCategory: builder.mutation<ApiSuccessResponse<{ id: string }>, { id: string; data: UpdateCategoryInput }>({
      query: ({ id, data }) => ({ url: `/categories/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Category', id }, 'Category'],
    }),

    deleteCategory: builder.mutation<void, string>({
      query: (id) => ({ url: `/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Category'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
  useLazyGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi;
