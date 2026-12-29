"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { currentUser, setRedirectPath } from "@/redux/features/auth/authSlice";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import {
    useGetDoctorAvailableSlotsQuery,
    useGetDoctorsQuery,
} from "@/redux/features/doctor/doctorApi";
import { useBookAppointmentMutation } from "@/redux/features/appointment/appointmentApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { SelectField } from "@/components/dashboard/shared/SelectField";
import { formatCurrency, getTodayIso } from "@/components/dashboard/shared/format";

const emptySubscribe = () => () => {};
function useIsHydrated() {
    return useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
}

export function BookAppointmentView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dispatch = useAppDispatch();
    const user = useAppSelector(currentUser);
    const isHydrated = useIsHydrated();

    const { data: branchesData } = useGetBranchesQuery();
    const { data: doctorsData } = useGetDoctorsQuery();
    const branches = branchesData?.data ?? [];
    const doctors = doctorsData?.data ?? [];

    const [branchId, setBranchId] = useState(searchParams.get("branchId") ?? "");
    const [doctorId, setDoctorId] = useState(searchParams.get("doctorId") ?? "");
    const [appointmentDate, setAppointmentDate] = useState(getTodayIso());
    const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(
        null
    );
    const [reason, setReason] = useState("");
    const [formError, setFormError] = useState<string | null>(null);
    const [bookedCode, setBookedCode] = useState<string | null>(null);
    const [bookedSerial, setBookedSerial] = useState<number | null>(null);
    const [bookedMeta, setBookedMeta] = useState<{
        branchId: string;
        doctorId: string;
        date: string;
    } | null>(null);

    const activeBranchId = branchId || branches[0]?.id || "";
    const activeDoctorId = doctorId || doctors[0]?.id || "";
    const selectedDoctor = doctors.find((d) => d.id === activeDoctorId);

    const { data: slotsData, isFetching: slotsLoading } = useGetDoctorAvailableSlotsQuery(
        { id: activeDoctorId, branchId: activeBranchId, date: appointmentDate },
        { skip: !activeDoctorId || !activeBranchId || !appointmentDate }
    );
    const availableSlots = Array.isArray(slotsData?.data?.slots) ? slotsData.data.slots : [];

    const [bookAppointment, { isLoading: isBooking }] = useBookAppointmentMutation();

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setFormError(null);

        if (!user) {
            dispatch(setRedirectPath("/appointments/book"));
            router.push("/auth/login");
            return;
        }

        if (!selectedSlot) {
            setFormError("Please pick an available time slot.");
            return;
        }

        try {
            const res = await bookAppointment({
                branchId: activeBranchId,
                doctorId: activeDoctorId,
                appointmentDate,
                startTime: selectedSlot.startTime,
                endTime: selectedSlot.endTime,
                ...(reason.trim() ? { reason: reason.trim() } : {}),
            }).unwrap();
            setBookedCode(res.data.appointmentCode);
            setBookedSerial(res.data.serialNumber ?? null);
            setBookedMeta({
                branchId: activeBranchId,
                doctorId: activeDoctorId,
                date: appointmentDate,
            });
        } catch (err) {
            setFormError(parseApiError(err, "Unable to book appointment.").message);
        }
    };

    if (bookedCode) {
        return (
            <div className="mx-auto w-full max-w-2xl px-5 py-20 sm:px-8">
                <div className="rounded-2xl border border-border bg-card p-8 sm:p-10">
                    <p className="text-xs font-medium tracking-[0.08em] text-success uppercase">
                        Booking confirmed
                    </p>
                    <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-foreground">
                        Your appointment is reserved.
                    </h1>
                    <div className="mt-4 space-y-1 text-[15px] text-muted-foreground">
                        <p>
                            Reference code:{" "}
                            <span className="font-mono font-semibold text-foreground">
                                {bookedCode}
                            </span>
                        </p>
                        {bookedSerial != null && (
                            <p>
                                Appointment serial:{" "}
                                <span className="font-mono font-semibold text-primary tabular-nums">
                                    #{bookedSerial}
                                </span>
                            </p>
                        )}
                    </div>
                    <p className="mt-3 text-[13.5px] text-muted-foreground">
                        Your serial will appear on the live queue board once Reception checks you in on the appointment date.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-4">
                        <Link
                            href="/dashboard/appointments"
                            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-brand-hover"
                        >
                            <span>View appointments</span>
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                        <Link
                            href={
                                bookedMeta
                                    ? `/queue?branchId=${encodeURIComponent(bookedMeta.branchId)}&doctorId=${encodeURIComponent(bookedMeta.doctorId)}&date=${encodeURIComponent(bookedMeta.date)}`
                                    : "/queue"
                            }
                            className="border-b border-border pb-0.5 text-sm font-medium text-foreground hover:border-primary hover:text-primary"
                        >
                            Track live queue
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
            <header className="border-b border-border pb-8">
                <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Appointment booking
                </p>
                <h1 className="mt-3 text-3xl leading-[1.08] font-medium tracking-[-0.035em] text-foreground sm:text-4xl">
                    Reserve a consultation slot.
                </h1>
                <p className="mt-3 text-[15.5px] text-muted-foreground">
                    Live slot availability is locked atomically when you book to prevent double-booking.
                </p>
            </header>

            <form
                onSubmit={(e) => void handleSubmit(e)}
                className="mt-8 space-y-6 rounded-2xl border border-border bg-card p-6 sm:p-8"
            >
                {formError && <FormAlert variant="error">{formError}</FormAlert>}

                {isHydrated && !user && (
                    <FormAlert variant="info">
                        You can browse open slots now. Sign in when ready to confirm your booking.
                    </FormAlert>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                        id="pub-book-branch"
                        label="Branch"
                        required
                        value={activeBranchId}
                        onChange={(e) => {
                            setBranchId(e.target.value);
                            setSelectedSlot(null);
                        }}
                    >
                        {branches.length === 0 && <option value="">No branches available</option>}
                        {branches.map((branch) => (
                            <option key={branch.id} value={branch.id}>
                                {branch.name}
                            </option>
                        ))}
                    </SelectField>

                    <SelectField
                        id="pub-book-doctor"
                        label="Doctor"
                        required
                        value={activeDoctorId}
                        onChange={(e) => {
                            setDoctorId(e.target.value);
                            setSelectedSlot(null);
                        }}
                    >
                        {doctors.length === 0 && <option value="">No doctors available</option>}
                        {doctors.map((doctor) => (
                            <option key={doctor.id} value={doctor.id}>
                                {doctor.user?.name ?? doctor.specialization} ({doctor.specialization})
                            </option>
                        ))}
                    </SelectField>
                </div>

                {selectedDoctor && (
                    <p className="text-[13.5px] text-muted-foreground">
                        Consultation fee:{" "}
                        <span className="font-medium tabular-nums text-foreground">
                            {formatCurrency(selectedDoctor.consultationFee)}
                        </span>
                    </p>
                )}

                <FormField
                    id="pub-book-date"
                    label="Preferred date"
                    type="date"
                    required
                    value={appointmentDate}
                    onChange={(e) => {
                        setAppointmentDate(e.target.value);
                        setSelectedSlot(null);
                    }}
                />

                <div className="space-y-2">
                    <p className="text-[13.5px] font-medium text-foreground">Available time slots</p>
                    {slotsLoading ? (
                        <p className="text-[13px] text-muted-foreground">Loading live slots...</p>
                    ) : availableSlots.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-border px-4 py-4 text-[13.5px] text-muted-foreground">
                            {slotsData?.data?.reason ||
                                "No open slots found for this doctor, branch, and date."}
                        </p>
                    ) : (
                        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                            {availableSlots.map((slot) => {
                                const active =
                                    selectedSlot?.startTime === slot.startTime &&
                                    selectedSlot?.endTime === slot.endTime;
                                return (
                                    <button
                                        key={`${slot.startTime}-${slot.endTime}`}
                                        type="button"
                                        disabled={slot.isBooked}
                                        onClick={() =>
                                            setSelectedSlot({
                                                startTime: slot.startTime,
                                                endTime: slot.endTime,
                                            })
                                        }
                                        className={`h-10 rounded-lg border text-[13px] font-medium tabular-nums transition-colors ${
                                            slot.isBooked
                                                ? "cursor-not-allowed border-border bg-muted text-muted-foreground/60 line-through"
                                                : active
                                                  ? "cursor-pointer border-primary bg-primary text-primary-foreground"
                                                  : "cursor-pointer border-input bg-background text-foreground hover:border-primary/40 hover:bg-accent"
                                        }`}
                                    >
                                        {slot.startTime}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <FormField
                    id="pub-book-reason"
                    label="Reason for visit (optional)"
                    placeholder="Briefly describe symptoms or follow-up"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                />

                <AuthSubmitButton loading={isBooking} loadingText="Confirming booking...">
                    {isHydrated && !user ? "Sign in to confirm booking" : "Confirm appointment"}
                </AuthSubmitButton>
            </form>
        </div>
    );
}
