import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";
import type { TUser, UserRole, UserStatus } from "./authSlice";

export type { CommonResponse };

// Authentication response payload (User + Access Token)
export type TAuthResponseData = {
    user: TUser;
    accessToken: string;
};

// Core Auth Requests
export type TRegisterRequest = {
    name: string;
    email: string;
    password: string;
    phone?: string;
};

export type TLoginRequest = {
    email: string;
    password: string;
};

export type TRefreshTokenRequest = {
    refreshToken?: string;
};

// Email Verification & Password Reset Requests
export type TEmailOnlyRequest = {
    email: string;
};

export type TVerifyEmailRequest = {
    token: string;
};

export type TResetPasswordRequest = {
    token: string;
    newPassword: string;
};

// Profile & Account Management Requests
export type TUpdateProfileRequest = {
    name?: string;
    phone?: string | null;
};

export type TChangePasswordRequest = {
    currentPassword: string;
    newPassword: string;
};

export type TUpdateEmailRequest = {
    email: string;
    password: string;
};

export type TVerifyNewEmailParams = {
    token: string;
};

export type TStaffRole =
    | "ADMIN"
    | "RECEPTIONIST"
    | "LAB_TECHNICIAN"
    | "LAB_MANAGER"
    | "ACCOUNTANT";

export type TCreateStaffRequest = {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role: TStaffRole;
    branchId?: string;
};

export type TGetStaffParams = {
    role?: UserRole;
    branchId?: string;
    status?: UserStatus;
    search?: string;
    page?: number;
    limit?: number;
};

export const authApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        // === Public Auth ===
        register: builder.mutation<CommonResponse<TAuthResponseData>, TRegisterRequest>({
            query: (body) => ({
                url: "/auth/register",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["User"],
        }),

        login: builder.mutation<CommonResponse<TAuthResponseData>, TLoginRequest>({
            query: (body) => ({
                url: "/auth/login",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["User"],
        }),

        verifyEmail: builder.mutation<CommonResponse<null>, TVerifyEmailRequest>({
            query: (body) => ({
                url: "/auth/verify-email",
                method: "POST",
                body,
            }),
        }),

        verifyEmailByLink: builder.query<CommonResponse<null>, TVerifyEmailRequest>({
            query: ({ token }) => ({
                url: "/auth/verify-email",
                method: "GET",
                params: { token },
            }),
        }),

        resendVerificationEmail: builder.mutation<CommonResponse<null>, TEmailOnlyRequest>({
            query: (body) => ({
                url: "/auth/resend-verification",
                method: "POST",
                body,
            }),
        }),

        refreshToken: builder.mutation<CommonResponse<TAuthResponseData>, TRefreshTokenRequest | void>({
            query: (body) => ({
                url: "/auth/refresh-token",
                method: "POST",
                body: body ?? undefined,
                credentials: "include",
            }),
        }),

        forgotPassword: builder.mutation<CommonResponse<null>, TEmailOnlyRequest>({
            query: (body) => ({
                url: "/auth/forgot-password",
                method: "POST",
                body,
            }),
        }),

        resetPassword: builder.mutation<CommonResponse<null>, TResetPasswordRequest>({
            query: (body) => ({
                url: "/auth/reset-password",
                method: "POST",
                body,
            }),
        }),

        verifyNewEmail: builder.query<CommonResponse<TUser>, TVerifyNewEmailParams>({
            query: ({ token }) => ({
                url: "/auth/verify-new-email",
                method: "GET",
                params: { token },
            }),
            providesTags: ["User"],
        }),

        // === Protected Account Routes ===
        getMe: builder.query<CommonResponse<TUser>, void>({
            query: () => ({
                url: "/auth/me",
                method: "GET",
                credentials: "include",
            }),
            providesTags: ["User"],
        }),

        logout: builder.mutation<CommonResponse<null>, void>({
            query: () => ({
                url: "/auth/logout",
                method: "POST",
                credentials: "include",
            }),
            invalidatesTags: ["User"],
        }),

        updateProfile: builder.mutation<CommonResponse<TUser>, TUpdateProfileRequest>({
            query: (body) => ({
                url: "/auth/profile",
                method: "PATCH",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["User"],
        }),

        changePassword: builder.mutation<CommonResponse<null>, TChangePasswordRequest>({
            query: (body) => ({
                url: "/auth/change-password",
                method: "POST",
                body,
                credentials: "include",
            }),
        }),

        updateEmail: builder.mutation<CommonResponse<null>, TUpdateEmailRequest>({
            query: (body) => ({
                url: "/auth/update-email",
                method: "POST",
                body,
                credentials: "include",
            }),
        }),

        deleteAccount: builder.mutation<CommonResponse<null>, void>({
            query: () => ({
                url: "/auth/me",
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: ["User"],
        }),

        // === Admin Routes (SUPER_ADMIN / ADMIN) ===
        getStaff: builder.query<CommonResponse<TUser[]>, TGetStaffParams | void>({
            query: (params) => ({
                url: "/auth/staff",
                method: "GET",
                params: params ?? undefined,
                credentials: "include",
            }),
            providesTags: ["User"],
        }),

        createStaff: builder.mutation<CommonResponse<TUser>, TCreateStaffRequest>({
            query: (body) => ({
                url: "/auth/staff",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["User"],
        }),

        deleteUserByAdmin: builder.mutation<CommonResponse<null>, string>({
            query: (userId) => ({
                url: `/auth/${encodeURIComponent(userId)}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: ["User"],
        }),
    }),
});

export const {
    useRegisterMutation,
    useLoginMutation,
    useVerifyEmailMutation,
    useVerifyEmailByLinkQuery,
    useLazyVerifyEmailByLinkQuery,
    useResendVerificationEmailMutation,
    useRefreshTokenMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
    useVerifyNewEmailQuery,
    useLazyVerifyNewEmailQuery,
    useGetMeQuery,
    useLazyGetMeQuery,
    useLogoutMutation,
    useUpdateProfileMutation,
    useChangePasswordMutation,
    useUpdateEmailMutation,
    useDeleteAccountMutation,
    useGetStaffQuery,
    useLazyGetStaffQuery,
    useCreateStaffMutation,
    useDeleteUserByAdminMutation,
} = authApi;
