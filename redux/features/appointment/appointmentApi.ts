import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";

export type AppointmentStatus =
    | "PENDING"
    | "CONFIRMED"
    | "CHECKED_IN"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CANCELLED"
    | "NO_SHOW"
    | "RESCHEDULED";

export type QueuePriority = "NORMAL" | "FOLLOW_UP" | "URGENT";

export type TMedicalRecord = {
    id: string;
    appointmentId: string | null;
    patientId: string;
    doctorId: string;
    branchId: string;
    vitals: Record<string, unknown> | null;
    symptoms: string | null;
    diagnosis: string | null;
    prescription: string | null;
    followUpDate: string | null;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
};

export type TAppointment = {
    id: string;
    appointmentCode: string;
    patientId: string;
    doctorId: string;
    branchId: string;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    serialNumber: number | null;
    status: AppointmentStatus;
    feeSnapshot: string | number;
    reason: string | null;
    notes: string | null;
    cancellationReason: string | null;
    version: number;
    createdAt: string;
    updatedAt: string;
    patient?: {
        id: string;
        name: string;
        patientCode: string;
        phone?: string;
    };
    doctor?: {
        id: string;
        specialization: string;
        user?: { name: string };
    };
    branch?: {
        id: string;
        name: string;
        code: string;
    };
    medicalRecord?: TMedicalRecord | null;
    queueEntry?: {
        id: string;
        serialNumber: number;
        status: string;
        priority: QueuePriority;
    } | null;
};

export type TBookAppointmentRequest = {
    patientId?: string;
    doctorId: string;
    branchId: string;
    appointmentDate: string; // YYYY-MM-DD
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    reason?: string;
};

export type TGetAppointmentsParams = {
    branchId?: string;
    doctorId?: string;
    patientId?: string;
    status?: AppointmentStatus;
    date?: string;
    page?: number;
    limit?: number;
};

export type TCancelAppointmentRequest = {
    id: string;
    data?: {
        reason?: string;
        version?: number;
    };
};

export type TRescheduleAppointmentRequest = {
    id: string;
    data: {
        appointmentDate: string;
        startTime: string;
        endTime: string;
        reason?: string;
    };
};

export type TCheckInAppointmentRequest = {
    id: string;
    data?: {
        priority?: QueuePriority;
    };
};

export type TUpdateAppointmentStatusRequest = {
    id: string;
    data: {
        status: "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "NO_SHOW";
        notes?: string;
        version?: number;
    };
};

export type TUpsertMedicalRecordRequest = {
    id: string;
    data: {
        vitals?: Record<string, unknown>;
        symptoms?: string;
        diagnosis?: string;
        prescription?: string;
        followUpDate?: string; // YYYY-MM-DD
        notes?: string;
    };
};

export const appointmentApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        bookAppointment: builder.mutation<CommonResponse<TAppointment>, TBookAppointmentRequest>({
            query: (body) => ({
                url: "/appointments",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Appointment", "Doctor", "Queue", "Notification"],
        }),

        getAppointments: builder.query<CommonResponse<TAppointment[]>, TGetAppointmentsParams | void>({
            query: (params) => ({
                url: "/appointments",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: ["Appointment"],
        }),

        getAppointmentById: builder.query<CommonResponse<TAppointment>, string>({
            query: (id) => ({
                url: `/appointments/${encodeURIComponent(id)}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "Appointment", id }],
        }),

        cancelAppointment: builder.mutation<CommonResponse<TAppointment>, TCancelAppointmentRequest>({
            query: ({ id, data }) => ({
                url: `/appointments/${encodeURIComponent(id)}/cancel`,
                method: "PATCH",
                body: data ?? {},
            }),
            invalidatesTags: (_result, _error, { id }) => [
                "Appointment",
                { type: "Appointment", id },
                "Doctor",
                "Queue",
            ],
        }),

        rescheduleAppointment: builder.mutation<CommonResponse<TAppointment>, TRescheduleAppointmentRequest>({
            query: ({ id, data }) => ({
                url: `/appointments/${encodeURIComponent(id)}/reschedule`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                "Appointment",
                { type: "Appointment", id },
                "Doctor",
                "Queue",
            ],
        }),

        checkInAppointment: builder.mutation<
            CommonResponse<{ appointment: TAppointment; queueEntry: { id: string; serialNumber: number } }>,
            TCheckInAppointmentRequest
        >({
            query: ({ id, data }) => ({
                url: `/appointments/${encodeURIComponent(id)}/check-in`,
                method: "PATCH",
                body: data ?? { priority: "NORMAL" },
            }),
            invalidatesTags: (_result, _error, { id }) => [
                "Appointment",
                { type: "Appointment", id },
                "Queue",
            ],
        }),

        updateAppointmentStatus: builder.mutation<CommonResponse<TAppointment>, TUpdateAppointmentStatusRequest>({
            query: ({ id, data }) => ({
                url: `/appointments/${encodeURIComponent(id)}/status`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                "Appointment",
                { type: "Appointment", id },
                "Queue",
            ],
        }),

        upsertMedicalRecord: builder.mutation<CommonResponse<TMedicalRecord>, TUpsertMedicalRecordRequest>({
            query: ({ id, data }) => ({
                url: `/appointments/${encodeURIComponent(id)}/medical-record`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => ["Appointment", { type: "Appointment", id }],
        }),
    }),
});

export const {
    useBookAppointmentMutation,
    useGetAppointmentsQuery,
    useLazyGetAppointmentsQuery,
    useGetAppointmentByIdQuery,
    useCancelAppointmentMutation,
    useRescheduleAppointmentMutation,
    useCheckInAppointmentMutation,
    useUpdateAppointmentStatusMutation,
    useUpsertMedicalRecordMutation,
} = appointmentApi;
