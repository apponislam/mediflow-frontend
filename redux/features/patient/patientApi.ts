import { baseApi } from "../../api/baseApi";
import type { CommonResponse } from "../../api/types";
import type { Gender } from "../auth/authSlice";

export type TPatient = {
    id: string;
    patientCode: string;
    userId: string | null;
    name: string;
    phone: string;
    email: string | null;
    dateOfBirth: string | null;
    gender: Gender | null;
    bloodGroup: string | null;
    allergies: string | null;
    address: string | null;
    emergencyContact: string | null;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
};

export type TCreatePatientRequest = {
    name: string;
    phone: string;
    email?: string;
    dateOfBirth?: string; // YYYY-MM-DD
    gender?: Gender;
    bloodGroup?: string;
    allergies?: string;
    address?: string;
    emergencyContact?: string;
};

export type TUpdatePatientRequest = {
    id: string;
    data: Partial<TCreatePatientRequest>;
};

export type TGetPatientsParams = {
    search?: string;
    page?: number;
    limit?: number;
};

export const patientApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getMyPatientProfile: builder.query<CommonResponse<TPatient>, void>({
            query: () => ({
                url: "/patients/me",
                method: "GET",
            }),
            providesTags: ["Patient", "User"],
        }),

        getPatients: builder.query<CommonResponse<TPatient[]>, TGetPatientsParams | void>({
            query: (params) => ({
                url: "/patients",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: ["Patient"],
        }),

        getPatientById: builder.query<CommonResponse<TPatient>, string>({
            query: (id) => ({
                url: `/patients/${encodeURIComponent(id)}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "Patient", id }],
        }),

        createPatient: builder.mutation<CommonResponse<TPatient>, TCreatePatientRequest>({
            query: (body) => ({
                url: "/patients",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Patient"],
        }),

        updatePatient: builder.mutation<CommonResponse<TPatient>, TUpdatePatientRequest>({
            query: ({ id, data }) => ({
                url: `/patients/${encodeURIComponent(id)}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => ["Patient", { type: "Patient", id }, "User"],
        }),
    }),
});

export const {
    useGetMyPatientProfileQuery,
    useGetPatientsQuery,
    useLazyGetPatientsQuery,
    useGetPatientByIdQuery,
    useCreatePatientMutation,
    useUpdatePatientMutation,
} = patientApi;
