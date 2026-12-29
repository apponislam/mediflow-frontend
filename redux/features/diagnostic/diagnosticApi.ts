import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";

export type LabPriority = "ROUTINE" | "URGENT" | "STAT";

export type LabOrderStatus =
    | "PENDING"
    | "SAMPLE_COLLECTED"
    | "PROCESSING"
    | "PARTIALLY_READY"
    | "READY"
    | "DELIVERED"
    | "CANCELLED";

export type SampleStatus = "COLLECTED" | "RECEIVED" | "PROCESSING" | "STORED" | "REJECTED";

export type ReportStatus =
    | "DRAFT"
    | "PENDING_APPROVAL"
    | "REVISION_REQUESTED"
    | "APPROVED"
    | "PUBLISHED"
    | "REJECTED";

export type TDiagnosticTest = {
    id: string;
    code: string;
    name: string;
    category: string | null;
    sampleType: string | null;
    description: string | null;
    price: string | number;
    turnaroundHours: number;
    referenceRanges: Record<string, unknown> | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};

export type TDiagnosticReport = {
    id: string;
    reportCode: string;
    labOrderItemId: string;
    result: Record<string, unknown> | null;
    remarks: string | null;
    fileUrl: string | null;
    isAbnormal: boolean;
    isCritical: boolean;
    status: ReportStatus;
    rejectionReason: string | null;
    approvedAt: string | null;
    publishedAt: string | null;
    deliveredAt: string | null;
    version: number;
    createdAt: string;
    updatedAt: string;
};

export type TSample = {
    id: string;
    sampleCode: string;
    labOrderId: string;
    branchId: string;
    sampleType: string;
    status: SampleStatus;
    collectedAt: string | null;
    receivedAt: string | null;
    rejectionReason: string | null;
};

export type TLabOrderItem = {
    id: string;
    labOrderId: string;
    diagnosticTestId: string;
    sampleId: string | null;
    unitPrice: string | number;
    status: SampleStatus;
    diagnosticTest?: TDiagnosticTest;
    report?: TDiagnosticReport | null;
};

export type TLabOrder = {
    id: string;
    orderCode: string;
    patientId: string;
    branchId: string;
    doctorId: string | null;
    priority: LabPriority;
    status: LabOrderStatus;
    notes: string | null;
    expectedReadyAt: string | null;
    deliveredAt: string | null;
    items?: TLabOrderItem[];
    samples?: TSample[];
    createdAt: string;
    updatedAt: string;
};

export type TGetDiagnosticTestsParams = {
    category?: string;
    search?: string;
    includeInactive?: boolean;
};

export type TCreateDiagnosticTestRequest = {
    code?: string;
    name: string;
    category?: string;
    sampleType?: string;
    description?: string;
    price: number;
    turnaroundHours?: number;
    referenceRanges?: Record<string, unknown>;
};

export type TCreateLabOrderRequest = {
    patientId: string;
    branchId: string;
    doctorId?: string;
    priority?: LabPriority;
    notes?: string;
    testIds: string[];
};

export type TCreateSampleRequest = {
    orderId: string;
    data: {
        sampleType: string;
        orderItemIds: string[];
    };
};

export type TUpdateSampleStatusRequest = {
    sampleId: string;
    data: {
        status: SampleStatus;
        rejectionReason?: string;
    };
};

export type TUpsertReportRequest = {
    itemId: string;
    data: {
        result?: Record<string, unknown>;
        remarks?: string;
        isAbnormal?: boolean;
        isCritical?: boolean;
        submitForApproval?: boolean;
    };
};

export type TUploadReportFileRequest = {
    reportId: string;
    file: File;
};

export type TReviewReportRequest = {
    reportId: string;
    data: {
        action: "APPROVE" | "REVISION_REQUESTED" | "REJECT";
        rejectionReason?: string;
        version?: number;
    };
};

export const diagnosticApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getDiagnosticTests: builder.query<
            CommonResponse<TDiagnosticTest[]>,
            TGetDiagnosticTestsParams | void
        >({
            query: (params) => ({
                url: "/diagnostics/tests",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: ["DiagnosticTest"],
        }),

        createDiagnosticTest: builder.mutation<
            CommonResponse<TDiagnosticTest>,
            TCreateDiagnosticTestRequest
        >({
            query: (body) => ({
                url: "/diagnostics/tests",
                method: "POST",
                body,
            }),
            invalidatesTags: ["DiagnosticTest"],
        }),

        getMyReports: builder.query<CommonResponse<TDiagnosticReport[]>, void>({
            query: () => ({
                url: "/diagnostics/my-reports",
                method: "GET",
            }),
            providesTags: ["DiagnosticReport"],
        }),

        createLabOrder: builder.mutation<CommonResponse<TLabOrder>, TCreateLabOrderRequest>({
            query: (body) => ({
                url: "/diagnostics/orders",
                method: "POST",
                body,
            }),
            invalidatesTags: ["LabOrder"],
        }),

        getLabOrderById: builder.query<CommonResponse<TLabOrder>, string>({
            query: (orderId) => ({
                url: `/diagnostics/orders/${encodeURIComponent(orderId)}`,
                method: "GET",
            }),
            providesTags: (_result, _error, orderId) => [{ type: "LabOrder", id: orderId }],
        }),

        createSample: builder.mutation<CommonResponse<TSample>, TCreateSampleRequest>({
            query: ({ orderId, data }) => ({
                url: `/diagnostics/orders/${encodeURIComponent(orderId)}/samples`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: (_result, _error, { orderId }) => [
                "Sample",
                "LabOrder",
                { type: "LabOrder", id: orderId },
            ],
        }),

        updateSampleStatus: builder.mutation<CommonResponse<TSample>, TUpdateSampleStatusRequest>({
            query: ({ sampleId, data }) => ({
                url: `/diagnostics/samples/${encodeURIComponent(sampleId)}/status`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: ["Sample", "LabOrder"],
        }),

        upsertDiagnosticReport: builder.mutation<
            CommonResponse<TDiagnosticReport>,
            TUpsertReportRequest
        >({
            query: ({ itemId, data }) => ({
                url: `/diagnostics/order-items/${encodeURIComponent(itemId)}/report`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["DiagnosticReport", "LabOrder"],
        }),

        uploadReportFile: builder.mutation<
            CommonResponse<TDiagnosticReport>,
            TUploadReportFileRequest
        >({
            query: ({ reportId, file }) => {
                const formData = new FormData();
                formData.append("file", file);
                return {
                    url: `/diagnostics/reports/${encodeURIComponent(reportId)}/file`,
                    method: "POST",
                    body: formData,
                };
            },
            invalidatesTags: ["DiagnosticReport", "LabOrder"],
        }),

        reviewDiagnosticReport: builder.mutation<
            CommonResponse<TDiagnosticReport>,
            TReviewReportRequest
        >({
            query: ({ reportId, data }) => ({
                url: `/diagnostics/reports/${encodeURIComponent(reportId)}/review`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: ["DiagnosticReport", "LabOrder", "Notification"],
        }),
    }),
});

export const {
    useGetDiagnosticTestsQuery,
    useLazyGetDiagnosticTestsQuery,
    useCreateDiagnosticTestMutation,
    useGetMyReportsQuery,
    useCreateLabOrderMutation,
    useGetLabOrderByIdQuery,
    useLazyGetLabOrderByIdQuery,
    useCreateSampleMutation,
    useUpdateSampleStatusMutation,
    useUpsertDiagnosticReportMutation,
    useUploadReportFileMutation,
    useReviewDiagnosticReportMutation,
} = diagnosticApi;
