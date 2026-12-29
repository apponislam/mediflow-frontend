import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";
import type { QueuePriority } from "../appointment/appointmentApi";

export type QueueStatus =
    | "WAITING"
    | "CALLED"
    | "IN_PROGRESS"
    | "SKIPPED"
    | "COMPLETED"
    | "LEFT_QUEUE";

export type TQueueEntry = {
    id: string;
    appointmentId?: string;
    branchId?: string;
    doctorId?: string;
    queueDate?: string;
    serialNumber: number;
    status: QueueStatus;
    priority: QueuePriority;
    estimatedWaitMinutes: number | null;
    calledAt: string | null;
    startedAt: string | null;
    completedAt: string | null;
    patientName?: string | null;
    appointmentCode?: string | null;
};

export type TLiveQueueResponse = {
    doctor: {
        id: string;
        name: string;
        specialization: string;
        avgConsultMinutes: number;
    };
    queueDate: string;
    currentServingSerial: number | null;
    totalWaiting: number;
    entries: TQueueEntry[];
};

export type TMyQueueStatus = {
    queueEntryId: string;
    branch: { id: string; name: string; code: string };
    doctor: { id: string; name: string };
    mySerial: number;
    currentServingSerial: number | null;
    patientsAhead: number;
    estimatedWaitMinutes: number;
    status: QueueStatus;
};

export type TGetLiveQueueParams = {
    branchId: string;
    doctorId: string;
    date?: string; // YYYY-MM-DD
};

export type TUpdateQueueStatusRequest = {
    id: string;
    status: QueueStatus;
};

export const queueApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getLiveQueue: builder.query<CommonResponse<TLiveQueueResponse>, TGetLiveQueueParams>({
            query: ({ branchId, doctorId, date }) => ({
                url: "/queue/live",
                method: "GET",
                params: { branchId, doctorId, ...(date ? { date } : {}) },
            }),
            providesTags: ["Queue"],
        }),

        getMyQueueStatus: builder.query<CommonResponse<TMyQueueStatus | null>, void>({
            query: () => ({
                url: "/queue/me",
                method: "GET",
            }),
            providesTags: ["Queue"],
        }),

        updateQueueEntryStatus: builder.mutation<CommonResponse<TQueueEntry>, TUpdateQueueStatusRequest>({
            query: ({ id, status }) => ({
                url: `/queue/${encodeURIComponent(id)}/status`,
                method: "PATCH",
                body: { status },
            }),
            invalidatesTags: ["Queue", "Appointment", "Notification"],
        }),
    }),
});

export const {
    useGetLiveQueueQuery,
    useLazyGetLiveQueueQuery,
    useGetMyQueueStatusQuery,
    useUpdateQueueEntryStatusMutation,
} = queueApi;
