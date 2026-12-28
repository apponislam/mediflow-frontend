import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../store";

export type UserRole =
    | "SUPER_ADMIN"
    | "ADMIN"
    | "DOCTOR"
    | "RECEPTIONIST"
    | "LAB_TECHNICIAN"
    | "LAB_MANAGER"
    | "ACCOUNTANT"
    | "PATIENT";

export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export type TBranchSummary = {
    id: string;
    name: string;
    code: string;
};

export type TPatientSummary = {
    id: string;
    patientCode: string;
    dateOfBirth?: string | null;
    gender?: Gender | null;
    bloodGroup?: string | null;
};

export type TDoctorSummary = {
    id: string;
    specialization: string;
    qualification?: string | null;
    licenseNumber?: string | null;
    consultationFee?: string | number;
};

export type TUser = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: UserRole;
    status: UserStatus;
    branchId: string | null;
    isEmailVerified: boolean;
    lastLogin: string | null;
    createdAt: string;
    updatedAt: string;
    branch?: TBranchSummary | null;
    patient?: TPatientSummary | null;
    doctor?: TDoctorSummary | null;
};

type TAuthState = {
    user: TUser | null;
    token: string | null;
    redirectPath: string | null;
    justLoggedIn: boolean;
};

const initialState: TAuthState = {
    user: null,
    token: null,
    redirectPath: null,
    justLoggedIn: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setUser: (
            state,
            action: PayloadAction<{ user: TUser; token: string }>
        ) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.justLoggedIn = true;
        },
        updateUserState: (state, action: PayloadAction<Partial<TUser>>) => {
            if (state.user) {
                state.user = { ...state.user, ...action.payload };
            }
        },
        logOut: (state) => {
            state.user = null;
            state.token = null;
            state.justLoggedIn = false;
        },
        setRedirectPath: (state, action: PayloadAction<string | null>) => {
            state.redirectPath = action.payload;
        },
        clearJustLoggedIn: (state) => {
            state.justLoggedIn = false;
        },
    },
});

export const {
    setUser,
    updateUserState,
    logOut,
    setRedirectPath,
    clearJustLoggedIn,
} = authSlice.actions;

export default authSlice.reducer;

export const currentToken = (state: RootState) => state.auth.token;
export const currentUser = (state: RootState) => state.auth.user;
export const redirectPath = (state: RootState) => state.auth.redirectPath;
export const justLoggedIn = (state: RootState) => state.auth.justLoggedIn;
