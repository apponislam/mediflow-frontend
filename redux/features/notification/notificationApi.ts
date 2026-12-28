import { baseApi } from "../../api/baseApi";
import type { CommonResponse, TMeta } from "../../api/types";

export type NotificationType =
    | "APPOINTMENT_CONFIRMED"
    | "APPOINTMENT_CANCELLED"
    | "APPOINTMENT_RESCHEDULED"
    | "SCHEDULE_CHANGED"
    | "QUEUE_TURN_APPROACHING"
    | "QUEUE_CALLED"
    | "REPORT_READY"
    | "REPORT_CRITICAL"
    | "PAYMENT_RECEIVED"
    | "REFUND_PROCESSED"
    | "SYSTEM";

export type TNotification = {
    id: string;
    userId: string | null;
    patientId: string | null;
    type: NotificationType;
    title: string;
    message: string;
    isRead: boolean;
    readAt: string | null;
    createdAt: string;
};

export type TGetNotificationsParams = {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
};

export type TNotificationMeta = TMeta & {
    unreadCount: number;
};

export type TNotificationListResponse = Omit<CommonResponse<TNotification[]>, "meta"> & {
    meta?: TNotificationMeta;
};

export const notificationApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getMyNotifications: builder.query<
            TNotificationListResponse,
            TGetNotificationsParams | void
        >({
            query: (params) => ({
                url: "/notifications",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: ["Notification"],
        }),

        markNotificationAsRead: builder.mutation<CommonResponse<TNotification>, string>({
            query: (id) => ({
                url: `/notifications/${encodeURIComponent(id)}/read`,
                method: "PATCH",
            }),
            invalidatesTags: ["Notification"],
        }),

        markAllNotificationsAsRead: builder.mutation<
            CommonResponse<{ updatedCount: number }>,
            void
        >({
            query: () => ({
                url: "/notifications/read-all",
                method: "PATCH",
            }),
            invalidatesTags: ["Notification"],
        }),
    }),
});

export const {
    useGetMyNotificationsQuery,
    useMarkNotificationAsReadMutation,
    useMarkAllNotificationsAsReadMutation,
} = notificationApi;
