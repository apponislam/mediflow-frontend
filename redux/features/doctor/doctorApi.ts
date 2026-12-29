import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";

export type DayOfWeek =
    | "SUNDAY"
    | "MONDAY"
    | "TUESDAY"
    | "WEDNESDAY"
    | "THURSDAY"
    | "FRIDAY"
    | "SATURDAY";

export type ScheduleExceptionType = "UNAVAILABLE" | "MODIFIED_HOURS" | "EMERGENCY_BLOCK";

export type TDoctorSchedule = {
    id: string;
    doctorId: string;
    branchId: string;
    dayOfWeek: DayOfWeek;
    startTime: string;
    endTime: string;
    slotDuration: number;
    consultationFee: string | number | null;
    roomNumber: string | null;
    isActive: boolean;
    branch?: {
        id: string;
        name: string;
        code: string;
    };
};

export type TDoctor = {
    id: string;
    userId: string;
    specialization: string;
    qualification: string | null;
    licenseNumber: string | null;
    consultationFee: string | number;
    avgConsultMinutes: number;
    isActive: boolean;
    user?: {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        branchId: string | null;
    };
    schedules?: TDoctorSchedule[];
    createdAt: string;
    updatedAt: string;
};

export type TDoctorSlot = {
    startTime: string;
    endTime: string;
    isBooked: boolean;
    fee: string;
    roomNumber: string | null;
};

export type TDoctorSlotsResponse = {
    date: string;
    available: boolean;
    reason?: string;
    slots: TDoctorSlot[];
};

export type TGetDoctorsParams = {
    branchId?: string;
    specialization?: string;
    search?: string;
    includeInactive?: boolean;
};

export type TGetDoctorSlotsParams = {
    id: string;
    branchId: string;
    date: string; // YYYY-MM-DD
};

export type TCreateDoctorRequest = {
    name: string;
    email: string;
    password: string;
    phone?: string;
    branchId?: string;
    specialization: string;
    qualification?: string;
    licenseNumber?: string;
    consultationFee: number;
    avgConsultMinutes?: number;
};

export type TUpdateDoctorRequest = {
    id: string;
    data: {
        specialization?: string;
        qualification?: string | null;
        licenseNumber?: string | null;
        consultationFee?: number;
        avgConsultMinutes?: number;
        isActive?: boolean;
    };
};

export type TCreateScheduleRequest = {
    doctorId: string;
    data: {
        branchId: string;
        dayOfWeek: DayOfWeek;
        startTime: string; // HH:mm
        endTime: string; // HH:mm
        slotDuration?: number;
        consultationFee?: number;
        roomNumber?: string;
    };
};

export type TCreateScheduleExceptionRequest = {
    doctorId: string;
    data: {
        branchId: string;
        exceptionDate: string; // YYYY-MM-DD
        type: ScheduleExceptionType;
        overrideStartTime?: string;
        overrideEndTime?: string;
        reason?: string;
    };
};

export type TScheduleExceptionResponse = {
    exception: Record<string, unknown>;
    notifiedPatients: number;
};

export const doctorApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getDoctors: builder.query<CommonResponse<TDoctor[]>, TGetDoctorsParams | void>({
            query: (params) => ({
                url: "/doctors",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: ["Doctor"],
        }),

        getDoctorById: builder.query<CommonResponse<TDoctor>, string>({
            query: (id) => ({
                url: `/doctors/${encodeURIComponent(id)}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "Doctor", id }],
        }),

        getDoctorAvailableSlots: builder.query<
            CommonResponse<TDoctorSlotsResponse>,
            TGetDoctorSlotsParams
        >({
            query: ({ id, branchId, date }) => ({
                url: `/doctors/${encodeURIComponent(id)}/slots`,
                method: "GET",
                params: { branchId, date },
            }),
            providesTags: (_result, _error, { id }) => [{ type: "Doctor", id }, "Appointment"],
        }),

        createDoctor: builder.mutation<CommonResponse<TDoctor>, TCreateDoctorRequest>({
            query: (body) => ({
                url: "/doctors",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Doctor"],
        }),

        updateDoctor: builder.mutation<CommonResponse<TDoctor>, TUpdateDoctorRequest>({
            query: ({ id, data }) => ({
                url: `/doctors/${encodeURIComponent(id)}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => ["Doctor", { type: "Doctor", id }],
        }),

        addDoctorSchedule: builder.mutation<CommonResponse<TDoctorSchedule>, TCreateScheduleRequest>({
            query: ({ doctorId, data }) => ({
                url: `/doctors/${encodeURIComponent(doctorId)}/schedules`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: (_result, _error, { doctorId }) => ["Doctor", { type: "Doctor", id: doctorId }],
        }),

        createDoctorScheduleException: builder.mutation<
            CommonResponse<TScheduleExceptionResponse>,
            TCreateScheduleExceptionRequest
        >({
            query: ({ doctorId, data }) => ({
                url: `/doctors/${encodeURIComponent(doctorId)}/exceptions`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: (_result, _error, { doctorId }) => [
                "Doctor",
                { type: "Doctor", id: doctorId },
                "Appointment",
                "Queue",
                "Notification",
            ],
        }),
    }),
});

export const {
    useGetDoctorsQuery,
    useLazyGetDoctorsQuery,
    useGetDoctorByIdQuery,
    useGetDoctorAvailableSlotsQuery,
    useLazyGetDoctorAvailableSlotsQuery,
    useCreateDoctorMutation,
    useUpdateDoctorMutation,
    useAddDoctorScheduleMutation,
    useCreateDoctorScheduleExceptionMutation,
} = doctorApi;
