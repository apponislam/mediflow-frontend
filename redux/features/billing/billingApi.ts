import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";

export type InvoiceStatus =
    | "UNPAID"
    | "PARTIALLY_PAID"
    | "PAID"
    | "PARTIALLY_REFUNDED"
    | "REFUNDED"
    | "CANCELLED";

export type PaymentMethod =
    | "CASH"
    | "CARD"
    | "MOBILE_BANKING"
    | "BANK_TRANSFER"
    | "ONLINE_GATEWAY";

export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REVERSED";

export type RefundStatus = "REQUESTED" | "APPROVED" | "PROCESSED" | "REJECTED";

export type TInvoiceItem = {
    id: string;
    diagnosticTestId: string | null;
    description: string;
    quantity: number;
    unitPrice: string | number;
    total: string | number;
};

export type TPayment = {
    id: string;
    paymentNumber: string;
    invoiceId: string;
    branchId: string;
    amount: string | number;
    method: PaymentMethod;
    status: PaymentStatus;
    transactionId: string | null;
    paidAt: string | null;
};

export type TRefund = {
    id: string;
    refundNumber: string;
    invoiceId: string;
    paymentId: string | null;
    branchId: string;
    amount: string | number;
    reason: string;
    status: RefundStatus;
    processedAt: string | null;
    createdAt: string;
};

export type TInvoice = {
    id: string;
    invoiceNumber: string;
    patientId: string;
    branchId: string;
    appointmentId: string | null;
    labOrderId: string | null;
    subtotal: string | number;
    discount: string | number;
    discountReason: string | null;
    total: string | number;
    paidAmount: string | number;
    refundedAmount: string | number;
    dueAmount: string | number;
    status: InvoiceStatus;
    version: number;
    items?: TInvoiceItem[];
    payments?: TPayment[];
    refunds?: TRefund[];
    createdAt: string;
    updatedAt: string;
};

export type TGetFinancialSummaryParams = {
    branchId?: string;
    from?: string;
    to?: string;
};

export type TGetInvoicesParams = {
    branchId?: string;
    patientId?: string;
    status?: InvoiceStatus;
    page?: number;
    limit?: number;
};

export type TCreateInvoiceRequest = {
    patientId: string;
    branchId: string;
    appointmentId?: string;
    labOrderId?: string;
    discount?: number;
    discountReason?: string;
    items: Array<{
        diagnosticTestId?: string;
        description: string;
        quantity?: number;
        unitPrice: number;
    }>;
};

export type TRecordPaymentRequest = {
    invoiceId: string;
    data: {
        amount: number;
        method: PaymentMethod;
        transactionId?: string;
        idempotencyKey?: string;
        version?: number;
    };
};

export type TRequestRefundRequest = {
    invoiceId: string;
    data: {
        paymentId?: string;
        amount: number;
        reason: string;
        idempotencyKey?: string;
    };
};

export type TReviewRefundRequest = {
    refundId: string;
    action: "APPROVE" | "REJECT";
};

export const billingApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getFinancialSummary: builder.query<
            CommonResponse<Record<string, unknown>>,
            TGetFinancialSummaryParams | void
        >({
            query: (params) => ({
                url: "/billing/summary",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: ["Invoice"],
        }),

        getInvoices: builder.query<CommonResponse<TInvoice[]>, TGetInvoicesParams | void>({
            query: (params) => ({
                url: "/billing/invoices",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: ["Invoice"],
        }),

        getInvoiceById: builder.query<CommonResponse<TInvoice>, string>({
            query: (id) => ({
                url: `/billing/invoices/${encodeURIComponent(id)}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "Invoice", id }],
        }),

        createInvoice: builder.mutation<CommonResponse<TInvoice>, TCreateInvoiceRequest>({
            query: (body) => ({
                url: "/billing/invoices",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Invoice"],
        }),

        recordPayment: builder.mutation<CommonResponse<TPayment>, TRecordPaymentRequest>({
            query: ({ invoiceId, data }) => ({
                url: `/billing/invoices/${encodeURIComponent(invoiceId)}/payments`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: (_result, _error, { invoiceId }) => [
                "Invoice",
                { type: "Invoice", id: invoiceId },
                "Notification",
            ],
        }),

        requestRefund: builder.mutation<CommonResponse<TRefund>, TRequestRefundRequest>({
            query: ({ invoiceId, data }) => ({
                url: `/billing/invoices/${encodeURIComponent(invoiceId)}/refunds`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: (_result, _error, { invoiceId }) => [
                "Invoice",
                { type: "Invoice", id: invoiceId },
            ],
        }),

        reviewRefund: builder.mutation<CommonResponse<TRefund>, TReviewRefundRequest>({
            query: ({ refundId, action }) => ({
                url: `/billing/refunds/${encodeURIComponent(refundId)}/review`,
                method: "PATCH",
                body: { action },
            }),
            invalidatesTags: ["Invoice", "Notification"],
        }),
    }),
});

export const {
    useGetFinancialSummaryQuery,
    useGetInvoicesQuery,
    useLazyGetInvoicesQuery,
    useGetInvoiceByIdQuery,
    useCreateInvoiceMutation,
    useRecordPaymentMutation,
    useRequestRefundMutation,
    useReviewRefundMutation,
} = billingApi;
