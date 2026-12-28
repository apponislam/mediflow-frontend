import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";
import type { AuditAction } from "../auditLog/auditLogApi";

export type TDashboardOverviewParams = {
    branchId?: string;
    date?: string; // YYYY-MM-DD
};

export type TDashboardBranchBreakdown = {
    branchId: string;
    name: string;
    code: string;
    appointmentsToday: number;
    pendingLabOrders: number;
    revenueToday: string;
    outstandingBalance: string;
};

export type TDashboardRecentAuditLog = {
    id: string;
    action: AuditAction;
    entity: string;
    entityId: string | null;
    reason: string | null;
    createdAt: string;
    user: {
        id: string;
        name: string;
        role: string;
    } | null;
    branch: {
        id: string;
        name: string;
        code: string;
    } | null;
};

export type TDashboardOverview = {
    date: string;
    totals: {
        activeBranches: number;
        doctors: number;
        patients: number;
        staff: number;
        auditEvents: number;
    };
    today: {
        appointments: number;
        activeQueue: number;
        pendingLabOrders: number;
        readyLabOrders: number;
        pendingReports: number;
        pendingRefunds: number;
        revenueToday: string;
    };
    finance: {
        totalCollected: string;
        totalRefunded: string;
        netRevenue: string;
        outstandingBalance: string;
    };
    branchBreakdown: TDashboardBranchBreakdown[];
    recentAuditLogs: TDashboardRecentAuditLog[];
};

export const dashboardApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getDashboardOverview: builder.query<
            CommonResponse<TDashboardOverview>,
            TDashboardOverviewParams | void
        >({
            query: (params) => ({
                url: "/dashboard/overview",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: [
                "Branch",
                "Doctor",
                "Patient",
                "Appointment",
                "Queue",
                "LabOrder",
                "DiagnosticReport",
                "Invoice",
                "AuditLog",
            ],
        }),
    }),
});

export const { useGetDashboardOverviewQuery, useLazyGetDashboardOverviewQuery } = dashboardApi;
