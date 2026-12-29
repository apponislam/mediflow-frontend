import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";

export type TBranch = {
    id: string;
    name: string;
    code: string;
    address: string;
    phone: string | null;
    email: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};

export type TCreateBranchRequest = {
    name: string;
    code?: string;
    address: string;
    phone?: string;
    email?: string;
};

export type TUpdateBranchRequest = {
    id: string;
    data: {
        name?: string;
        address?: string;
        phone?: string | null;
        email?: string | null;
        isActive?: boolean;
    };
};

export type TGetBranchesParams = {
    includeInactive?: boolean;
};

export type TGetBranchSummaryParams = {
    id: string;
    date?: string;
};

export type TBranchSummaryResponse = Record<string, unknown>;

export const branchApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getBranches: builder.query<CommonResponse<TBranch[]>, TGetBranchesParams | void>({
            query: (params) => ({
                url: "/branches",
                method: "GET",
                params: params?.includeInactive ? { includeInactive: "true" } : undefined,
            }),
            providesTags: ["Branch"],
        }),

        getBranchById: builder.query<CommonResponse<TBranch>, string>({
            query: (id) => ({
                url: `/branches/${encodeURIComponent(id)}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "Branch", id }],
        }),

        getBranchSummary: builder.query<CommonResponse<TBranchSummaryResponse>, TGetBranchSummaryParams>({
            query: ({ id, date }) => ({
                url: `/branches/${encodeURIComponent(id)}/summary`,
                method: "GET",
                params: date ? { date } : undefined,
            }),
            providesTags: (_result, _error, { id }) => [{ type: "Branch", id }],
        }),

        createBranch: builder.mutation<CommonResponse<TBranch>, TCreateBranchRequest>({
            query: (body) => ({
                url: "/branches",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Branch"],
        }),

        updateBranch: builder.mutation<CommonResponse<TBranch>, TUpdateBranchRequest>({
            query: ({ id, data }) => ({
                url: `/branches/${encodeURIComponent(id)}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => ["Branch", { type: "Branch", id }],
        }),
    }),
});

export const {
    useGetBranchesQuery,
    useLazyGetBranchesQuery,
    useGetBranchByIdQuery,
    useGetBranchSummaryQuery,
    useCreateBranchMutation,
    useUpdateBranchMutation,
} = branchApi;
