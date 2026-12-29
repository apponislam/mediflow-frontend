"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import {
    useBookAppointmentMutation,
    useCancelAppointmentMutation,
    useCheckInAppointmentMutation,
    useGetAppointmentsQuery,
    useUpdateAppointmentStatusMutation,
    useUpsertMedicalRecordMutation,
    type AppointmentStatus,
    type QueuePriority,
    type TAppointment,
} from "@/redux/features/appointment/appointmentApi";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import {
    useGetDoctorAvailableSlotsQuery,
    useGetDoctorsQuery,
} from "@/redux/features/doctor/doctorApi";
import { useGetPatientsQuery } from "@/redux/features/patient/patientApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { Pagination } from "../shared/Pagination";
import { StatusBadge } from "../shared/StatusBadge";
import { Modal } from "../shared/Modal";
import { SelectField, TextAreaField } from "../shared/SelectField";
import { formatCurrency, formatDate, getTodayIso } from "../shared/format";

const STATUS_OPTIONS: AppointmentStatus[] = [
    "PENDING",
    "CONFIRMED",
    "CHECKED_IN",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
    "NO_SHOW",
    "RESCHEDULED",
];

export function AppointmentsView() {
    const user = useAppSelector(currentUser);
    const isPatient = user?.role === "PATIENT";
    const isStaff = !isPatient;
    const canBook =
        isPatient ||
        user?.role === "RECEPTIONIST" ||
        user?.role === "ADMIN" ||
        user?.role === "SUPER_ADMIN";
    const canCheckIn =
        user?.role === "RECEPTIONIST" ||
        user?.role === "ADMIN" ||
        user?.role === "SUPER_ADMIN";
    const canWriteRecord =
        user?.role === "DOCTOR" ||
        user?.role === "ADMIN" ||
        user?.role === "SUPER_ADMIN";

    const [page, setPage] = useState(1);
    const [branchFilter, setBranchFilter] = useState("");
    const [doctorFilter, setDoctorFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState<AppointmentStatus | "">("");
    const [dateFilter, setDateFilter] = useState("");

    const { data, isLoading, isError } = useGetAppointmentsQuery({
        page,
        limit: 15,
        ...(branchFilter ? { branchId: branchFilter } : {}),
        ...(doctorFilter ? { doctorId: doctorFilter } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(dateFilter ? { date: dateFilter } : {}),
    });

    const { data: branchesData } = useGetBranchesQuery();
    const { data: doctorsData } = useGetDoctorsQuery();
    const { data: patientsData } = useGetPatientsQuery({ limit: 50 }, { skip: isPatient });

    const [bookAppointment, { isLoading: isBooking }] = useBookAppointmentMutation();
    const [cancelAppointment] = useCancelAppointmentMutation();
    const [checkInAppointment, { isLoading: isCheckingIn }] = useCheckInAppointmentMutation();
    const [updateStatus] = useUpdateAppointmentStatusMutation();
    const [upsertRecord, { isLoading: isSavingRecord }] = useUpsertMedicalRecordMutation();

    const [feedback, setFeedback] = useState<string | null>(null);
    const [checkedInQueueUrl, setCheckedInQueueUrl] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    // Check-in modal state
    const [checkInAppt, setCheckInAppt] = useState<TAppointment | null>(null);
    const [checkInPriority, setCheckInPriority] = useState<QueuePriority>("NORMAL");

    // Book modal state
    const [bookOpen, setBookOpen] = useState(false);
    const [branchId, setBranchId] = useState("");
    const [doctorId, setDoctorId] = useState("");
    const [patientId, setPatientId] = useState("");
    const [appointmentDate, setAppointmentDate] = useState(getTodayIso());
    const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(
        null
    );
    const [reason, setReason] = useState("");
    const [formError, setFormError] = useState<string | null>(null);

    // Medical record modal
    const [recordAppt, setRecordAppt] = useState<TAppointment | null>(null);
    const [symptoms, setSymptoms] = useState("");
    const [diagnosis, setDiagnosis] = useState("");
    const [prescription, setPrescription] = useState("");
    const [notes, setNotes] = useState("");

    const branches = branchesData?.data ?? [];
    const doctors = doctorsData?.data ?? [];
    const patients = patientsData?.data ?? [];

    const { data: slotsData, isFetching: slotsLoading } = useGetDoctorAvailableSlotsQuery(
        { id: doctorId, branchId, date: appointmentDate },
        { skip: !bookOpen || !doctorId || !branchId || !appointmentDate }
    );

    const availableSlots = Array.isArray(slotsData?.data?.slots) ? slotsData.data.slots : [];

    const handleBook = async (event: FormEvent) => {
        event.preventDefault();
        setFormError(null);
        setFeedback(null);

        if (!selectedSlot) {
            setFormError("Please select an available time slot.");
            return;
        }

        try {
            const res = await bookAppointment({
                branchId,
                doctorId,
                ...(isStaff && patientId ? { patientId } : {}),
                appointmentDate,
                startTime: selectedSlot.startTime,
                endTime: selectedSlot.endTime,
                ...(reason.trim() ? { reason: reason.trim() } : {}),
            }).unwrap();
            setFeedback(`Appointment booked (${res.data.appointmentCode}).`);
            setBookOpen(false);
            setSelectedSlot(null);
            setReason("");
        } catch (err) {
            setFormError(parseApiError(err, "Unable to book appointment.").message);
        }
    };

    const runAction = async (fn: () => Promise<unknown>, successMsg: string) => {
        setActionError(null);
        setFeedback(null);
        setCheckedInQueueUrl(null);
        try {
            await fn();
            setFeedback(successMsg);
        } catch (err) {
            setActionError(parseApiError(err, "Action failed.").message);
        }
    };

    const handleConfirmCheckIn = async (event: FormEvent) => {
        event.preventDefault();
        if (!checkInAppt) return;
        setFormError(null);
        setActionError(null);
        setFeedback(null);
        setCheckedInQueueUrl(null);

        try {
            const res = await checkInAppointment({
                id: checkInAppt.id,
                data: { priority: checkInPriority },
            }).unwrap();

            const serial = res.data?.queueEntry?.serialNumber;
            const dateIso = checkInAppt.appointmentDate.slice(0, 10);
            const params = new URLSearchParams({
                branchId: checkInAppt.branchId,
                doctorId: checkInAppt.doctorId,
                date: dateIso,
            });

            setFeedback(
                serial != null
                    ? `Checked in ${checkInAppt.appointmentCode} — assigned Queue Serial #${serial}.`
                    : `Checked in ${checkInAppt.appointmentCode}.`
            );
            setCheckedInQueueUrl(`/dashboard/queue?${params.toString()}`);
            setCheckInAppt(null);
            setCheckInPriority("NORMAL");
        } catch (err) {
            setFormError(parseApiError(err, "Unable to check in patient.").message);
        }
    };

    const handleSaveRecord = async (event: FormEvent) => {
        event.preventDefault();
        if (!recordAppt) return;
        setFormError(null);
        setFeedback(null);
        try {
            await upsertRecord({
                id: recordAppt.id,
                data: {
                    ...(symptoms.trim() ? { symptoms: symptoms.trim() } : {}),
                    ...(diagnosis.trim() ? { diagnosis: diagnosis.trim() } : {}),
                    ...(prescription.trim() ? { prescription: prescription.trim() } : {}),
                    ...(notes.trim() ? { notes: notes.trim() } : {}),
                },
            }).unwrap();
            setFeedback(`Medical record saved for ${recordAppt.appointmentCode}.`);
            setRecordAppt(null);
        } catch (err) {
            setFormError(parseApiError(err, "Unable to save medical record.").message);
        }
    };

    const columns: DataColumn<TAppointment>[] = [
        {
            key: "code",
            header: "Code",
            cell: (row) => (
                <div>
                    <p className="font-mono text-[12.5px] font-medium text-foreground">
                        {row.appointmentCode}
                    </p>
                    {(row.queueEntry?.serialNumber ?? row.serialNumber) != null && (
                        <p className="text-[11.5px] tabular-nums text-primary">
                            Serial #{row.queueEntry?.serialNumber ?? row.serialNumber}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: "patient",
            header: "Patient",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.patient?.name ?? "—"}</p>
                    <p className="font-mono text-[11.5px] text-muted-foreground">
                        {row.patient?.patientCode ?? ""}
                    </p>
                </div>
            ),
        },
        {
            key: "doctor",
            header: "Doctor & branch",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">
                        {row.doctor?.user?.name ?? row.doctor?.specialization ?? "—"}
                    </p>
                    <p className="text-[12px] text-muted-foreground">{row.branch?.name ?? "—"}</p>
                </div>
            ),
        },
        {
            key: "schedule",
            header: "Date & slot",
            cell: (row) => (
                <div className="tabular-nums">
                    <p className="text-foreground">{formatDate(row.appointmentDate)}</p>
                    <p className="text-[12px] text-muted-foreground">
                        {row.startTime} – {row.endTime}
                    </p>
                </div>
            ),
        },
        {
            key: "fee",
            header: "Fee",
            cell: (row) => <span className="tabular-nums">{formatCurrency(row.feeSnapshot)}</span>,
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.status} />,
        },
        {
            key: "actions",
            header: "Actions",
            className: "text-right",
            cell: (row) => (
                <div className="flex flex-wrap justify-end gap-1.5">
                    {canCheckIn && (row.status === "PENDING" || row.status === "CONFIRMED") && (
                        <button
                            type="button"
                            onClick={() => {
                                setFormError(null);
                                setCheckInPriority("NORMAL");
                                setCheckInAppt(row);
                            }}
                            className="cursor-pointer rounded-lg border border-primary/30 bg-accent px-2.5 py-1 text-[12px] font-medium text-primary hover:opacity-90"
                        >
                            Check in
                        </button>
                    )}
                    {canWriteRecord && row.status !== "CANCELLED" && (
                        <button
                            type="button"
                            onClick={() => {
                                setFormError(null);
                                setSymptoms(row.medicalRecord?.symptoms ?? "");
                                setDiagnosis(row.medicalRecord?.diagnosis ?? "");
                                setPrescription(row.medicalRecord?.prescription ?? "");
                                setNotes(row.medicalRecord?.notes ?? "");
                                setRecordAppt(row);
                            }}
                            className="cursor-pointer rounded-lg border border-border px-2.5 py-1 text-[12px] font-medium text-foreground hover:bg-muted"
                        >
                            Record
                        </button>
                    )}
                    {isStaff && row.status === "IN_PROGRESS" && (
                        <button
                            type="button"
                            onClick={() =>
                                void runAction(
                                    () =>
                                        updateStatus({
                                            id: row.id,
                                            data: { status: "COMPLETED", version: row.version },
                                        }).unwrap(),
                                    `Completed ${row.appointmentCode}.`
                                )
                            }
                            className="cursor-pointer rounded-lg border border-success/30 bg-success-soft px-2.5 py-1 text-[12px] font-medium text-success"
                        >
                            Complete
                        </button>
                    )}
                    {(row.status === "PENDING" || row.status === "CONFIRMED") && (
                        <button
                            type="button"
                            onClick={() =>
                                void runAction(
                                    () =>
                                        cancelAppointment({
                                            id: row.id,
                                            data: { version: row.version },
                                        }).unwrap(),
                                    `Cancelled ${row.appointmentCode}. Slot is now open again.`
                                )
                            }
                            className="cursor-pointer rounded-lg border border-destructive/25 px-2.5 py-1 text-[12px] font-medium text-destructive hover:bg-destructive/5"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Clinical"
                title="Appointments"
                description="Conflict-free slot bookings guarded by atomic slot locks and optimistic versioning."
                action={
                    canBook && (
                        <button
                            type="button"
                            onClick={() => {
                                setFormError(null);
                                setBranchId(branches[0]?.id ?? "");
                                setDoctorId(doctors[0]?.id ?? "");
                                setPatientId(patients[0]?.id ?? "");
                                setSelectedSlot(null);
                                setBookOpen(true);
                            }}
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                        >
                            <Plus className="size-4" aria-hidden="true" />
                            <span>Book appointment</span>
                        </button>
                    )
                }
            />

            {feedback && (
                <FormAlert variant="success">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span>{feedback}</span>
                        {checkedInQueueUrl && (
                            <Link
                                href={checkedInQueueUrl}
                                className="font-medium underline underline-offset-4 hover:opacity-80"
                            >
                                View live queue
                            </Link>
                        )}
                    </div>
                </FormAlert>
            )}
            {(actionError || isError) && (
                <FormAlert variant="error">
                    {actionError || "Could not load appointments."}
                </FormAlert>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <select
                    value={branchFilter}
                    onChange={(e) => {
                        setBranchFilter(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter by branch"
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                >
                    <option value="">All branches</option>
                    {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                            {branch.name}
                        </option>
                    ))}
                </select>
                <select
                    value={doctorFilter}
                    onChange={(e) => {
                        setDoctorFilter(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter by doctor"
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                >
                    <option value="">All doctors</option>
                    {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                            {doctor.user?.name ?? doctor.specialization} ({doctor.specialization})
                        </option>
                    ))}
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value as AppointmentStatus | "");
                        setPage(1);
                    }}
                    aria-label="Filter by status"
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                >
                    <option value="">All statuses</option>
                    {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                            {status.replaceAll("_", " ")}
                        </option>
                    ))}
                </select>
                <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => {
                        setDateFilter(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter by date"
                    className="h-10 rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                />
                {(branchFilter || doctorFilter || statusFilter || dateFilter) && (
                    <button
                        type="button"
                        onClick={() => {
                            setBranchFilter("");
                            setDoctorFilter("");
                            setStatusFilter("");
                            setDateFilter("");
                            setPage(1);
                        }}
                        className="h-10 cursor-pointer rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        Clear
                    </button>
                )}
                {dateFilter && (
                    <button
                        type="button"
                        onClick={() => setDateFilter("")}
                        className="cursor-pointer text-[13px] font-medium text-primary hover:underline"
                    >
                        Clear date
                    </button>
                )}
            </div>

            <DataTable
                columns={columns}
                data={data?.data ?? []}
                rowKey={(row) => row.id}
                loading={isLoading}
                emptyMessage="No appointments found for these filters."
            />

            <Pagination meta={data?.meta} page={page} onPageChange={setPage} />

            {/* Book appointment modal */}
            <Modal
                open={bookOpen}
                title="Book appointment"
                description="Choose a branch, doctor, date, and open time slot."
                onClose={() => setBookOpen(false)}
                maxWidthClass="max-w-xl"
            >
                <form onSubmit={(e) => void handleBook(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    {isStaff && (
                        <SelectField
                            id="book-patient"
                            label="Patient"
                            required
                            value={patientId}
                            onChange={(e) => setPatientId(e.target.value)}
                        >
                            <option value="">Select patient</option>
                            {patients.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name} ({p.patientCode})
                                </option>
                            ))}
                        </SelectField>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <SelectField
                            id="book-branch"
                            label="Branch"
                            required
                            value={branchId}
                            onChange={(e) => {
                                setBranchId(e.target.value);
                                setSelectedSlot(null);
                            }}
                        >
                            <option value="">Select branch</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name}
                                </option>
                            ))}
                        </SelectField>
                        <SelectField
                            id="book-doctor"
                            label="Doctor"
                            required
                            value={doctorId}
                            onChange={(e) => {
                                setDoctorId(e.target.value);
                                setSelectedSlot(null);
                            }}
                        >
                            <option value="">Select doctor</option>
                            {doctors.map((d) => (
                                <option key={d.id} value={d.id}>
                                    {d.user?.name ?? d.specialization} ({d.specialization})
                                </option>
                            ))}
                        </SelectField>
                    </div>
                    <FormField
                        id="book-date"
                        label="Date"
                        type="date"
                        required
                        value={appointmentDate}
                        onChange={(e) => {
                            setAppointmentDate(e.target.value);
                            setSelectedSlot(null);
                        }}
                    />

                    <div className="space-y-2">
                        <p className="text-[13.5px] font-medium text-foreground">Available slots</p>
                        {slotsLoading ? (
                            <p className="text-[13px] text-muted-foreground">Loading slots...</p>
                        ) : availableSlots.length === 0 ? (
                            <p className="rounded-lg border border-dashed border-border px-3.5 py-3 text-[13px] text-muted-foreground">
                                {slotsData?.data?.reason || "No open slots for this doctor and date."}
                            </p>
                        ) : (
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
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
                                            className={`h-9 rounded-lg border text-[12.5px] font-medium tabular-nums transition-colors ${
                                                slot.isBooked
                                                    ? "cursor-not-allowed border-border bg-muted text-muted-foreground/60 line-through"
                                                    : active
                                                      ? "cursor-pointer border-primary bg-primary text-primary-foreground"
                                                      : "cursor-pointer border-input bg-card text-foreground hover:border-primary/40 hover:bg-accent"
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
                        id="book-reason"
                        label="Reason for visit (optional)"
                        placeholder="Brief symptom or follow-up note"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                    />
                    <AuthSubmitButton loading={isBooking} loadingText="Booking...">
                        Confirm booking
                    </AuthSubmitButton>
                </form>
            </Modal>

            {/* Check-in modal */}
            <Modal
                open={Boolean(checkInAppt)}
                title={checkInAppt ? `Check in · ${checkInAppt.appointmentCode}` : "Check in"}
                description="Adds the patient to the doctor's live queue with a serial number."
                onClose={() => setCheckInAppt(null)}
                maxWidthClass="max-w-md"
            >
                <form onSubmit={(e) => void handleConfirmCheckIn(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    {checkInAppt && (
                        <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-[13.5px]">
                            <p className="font-medium text-foreground">
                                {checkInAppt.patient?.name ?? "Patient"}
                            </p>
                            <p className="mt-0.5 text-muted-foreground tabular-nums">
                                {formatDate(checkInAppt.appointmentDate)} · {checkInAppt.startTime} –{" "}
                                {checkInAppt.endTime}
                            </p>
                        </div>
                    )}
                    <SelectField
                        id="checkin-priority"
                        label="Queue priority"
                        value={checkInPriority}
                        onChange={(e) => setCheckInPriority(e.target.value as QueuePriority)}
                    >
                        <option value="NORMAL">Normal</option>
                        <option value="FOLLOW_UP">Follow-up</option>
                        <option value="URGENT">Urgent</option>
                    </SelectField>
                    <AuthSubmitButton loading={isCheckingIn} loadingText="Checking in...">
                        Confirm check-in
                    </AuthSubmitButton>
                </form>
            </Modal>

            {/* Medical record modal */}
            <Modal
                open={Boolean(recordAppt)}
                title={`Medical record · ${recordAppt?.appointmentCode ?? ""}`}
                description={`Patient: ${recordAppt?.patient?.name ?? ""}`}
                onClose={() => setRecordAppt(null)}
            >
                <form onSubmit={(e) => void handleSaveRecord(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <TextAreaField id="rec-symptoms" label="Symptoms" placeholder="Reported symptoms" value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />
                    <TextAreaField id="rec-diagnosis" label="Diagnosis" placeholder="Clinical assessment" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
                    <TextAreaField id="rec-rx" label="Prescription" placeholder="Medication & dosage" value={prescription} onChange={(e) => setPrescription(e.target.value)} />
                    <TextAreaField id="rec-notes" label="Notes" placeholder="Additional advice or follow-up" value={notes} onChange={(e) => setNotes(e.target.value)} />
                    <AuthSubmitButton loading={isSavingRecord} loadingText="Saving...">
                        Save medical record
                    </AuthSubmitButton>
                </form>
            </Modal>
        </div>
    );
}
