import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/lib/api-client';
import type { Group, PaginatedResponse, ApiSuccessResponse } from '@/types';

interface GroupFilters {
  page?: number;
  limit?: number;
  locale?: string;
  sessionId?: string;
}

interface CreateGroupInput {
  sessionId: string;
  name: string;
  capacity: number;
}

type UpdateGroupInput = Partial<Omit<CreateGroupInput, 'sessionId'>>;

interface EnrollStudentInput {
  applicationId: string;
}

export const groupsApi = createApi({
  reducerPath: 'groupsApi',
  baseQuery,
  tagTypes: ['Group'],
  endpoints: (builder) => ({
    getGroups: builder.query<PaginatedResponse<Group>, GroupFilters>({
      query: (params) => ({ url: '/groups', params }),
      providesTags: (result) =>
        result
          ? [...result.data.items.map(({ id }) => ({ type: 'Group' as const, id })), 'Group']
          : ['Group'],
    }),

    getGroupById: builder.query<ApiSuccessResponse<Group>, string>({
      query: (id) => `/groups/${id}`,
      providesTags: (_, __, id) => [{ type: 'Group', id }],
    }),

    createGroup: builder.mutation<ApiSuccessResponse<{ id: string }>, CreateGroupInput>({
      query: (body) => ({ url: '/groups', method: 'POST', body }),
      invalidatesTags: ['Group'],
    }),

    updateGroup: builder.mutation<ApiSuccessResponse<{ id: string }>, { id: string; data: UpdateGroupInput }>({
      query: ({ id, data }) => ({ url: `/groups/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Group', id }, 'Group'],
    }),

    deleteGroup: builder.mutation<void, string>({
      query: (id) => ({ url: `/groups/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Group'],
    }),

    enrollStudent: builder.mutation<
      ApiSuccessResponse<{ id: string; enrolledAt: string }>,
      { groupId: string; data: EnrollStudentInput }
    >({
      query: ({ groupId, data }) => ({ url: `/groups/${groupId}/enroll`, method: 'POST', body: data }),
      invalidatesTags: (_, __, { groupId }) => [{ type: 'Group', id: groupId }, 'Group'],
    }),
  }),
});

export const {
  useGetGroupsQuery,
  useGetGroupByIdQuery,
  useCreateGroupMutation,
  useUpdateGroupMutation,
  useDeleteGroupMutation,
  useEnrollStudentMutation,
} = groupsApi;
