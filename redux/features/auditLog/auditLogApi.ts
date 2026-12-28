import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";

export type AuditAction =
    | "CREATE"
    | "UPDATE"
    | "DELETE"
    | "STATUS_CHANGE"
    | "APPROVE"
    | "REJECT"
    | "ACCESS_SENSITIVE"
    | "LOGIN"
    | "LOGOUT"
    | "PAYMENT"
    | "REFUND"
    | "SCHEDULE_OVERRIDE";

export type TAuditLog = {
    id: string;
    userId: string | null;
    branchId: string | null;
    action: AuditAction;
    entity: string;
    entityId: string | null;
    oldValues: Record<string, unknown> | null;
    newValues: Record<string, unknown> | null;
    reason: string | null;
    ipAddress: string | null;
    createdAt: string;
    user?: {
        id: string;
        name: string;
        email: string;
        role: string;
    } | null;
    branch?: {
        id: string;
        name: string;
        code: string;
    } | null;
};

export type TGetAuditLogsParams = {
    entity?: string;
    entityId?: string;
    action?: AuditAction;
    userId?: string;
    branchId?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
};

export const auditLogApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getAuditLogs: builder.query<CommonResponse<TAuditLog[]>, TGetAuditLogsParams | void>({
            query: (params) => ({
                url: "/audit-logs",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: ["AuditLog"],
        }),

        getAuditLogById: builder.query<CommonResponse<TAuditLog>, string>({
            query: (id) => ({
                url: `/audit-logs/${encodeURIComponent(id)}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "AuditLog", id }],
        }),
    }),
});

export const { useGetAuditLogsQuery, useLazyGetAuditLogsQuery, useGetAuditLogByIdQuery } = auditLogApi;
