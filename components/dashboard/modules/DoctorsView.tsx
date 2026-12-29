"use client";

import { useState, type FormEvent } from "react";
import { CalendarPlus, Plus, AlertTriangle } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import {
    useAddDoctorScheduleMutation,
    useCreateDoctorMutation,
    useCreateDoctorScheduleExceptionMutation,
    useGetDoctorsQuery,
    type DayOfWeek,
    type ScheduleExceptionType,
    type TDoctor,
} from "@/redux/features/doctor/doctorApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { FilterBar } from "../shared/FilterBar";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { StatusBadge } from "../shared/StatusBadge";
import { Modal } from "../shared/Modal";
import { Pagination } from "../shared/Pagination";
import { paginateArray } from "../shared/paginate";
import { SelectField } from "../shared/SelectField";
import { formatCurrency, getTodayIso } from "../shared/format";

const DAYS: DayOfWeek[] = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];

export function DoctorsView() {
    const user = useAppSelector(currentUser);
    const isAdmin = user?.role === "SUPER_ADMIN" || user?.role === "ADMIN";
    const canManageExceptions = isAdmin || user?.role === "DOCTOR" || user?.role === "RECEPTIONIST";

    const [search, setSearch] = useState("");
    const [branchFilter, setBranchFilter] = useState("");
    const [page, setPage] = useState(1);
    const { data: branchesData } = useGetBranchesQuery();
    const { data, isLoading, isError } = useGetDoctorsQuery({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(branchFilter ? { branchId: branchFilter } : {}),
    });

    const [createDoctor, { isLoading: isCreating }] = useCreateDoctorMutation();
    const [addSchedule, { isLoading: isAddingSchedule }] = useAddDoctorScheduleMutation();
    const [createException, { isLoading: isCreatingException }] =
        useCreateDoctorScheduleExceptionMutation();

    const [feedback, setFeedback] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);

    // Create doctor modal
    const [createOpen, setCreateOpen] = useState(false);
    const [docName, setDocName] = useState("");
    const [docEmail, setDocEmail] = useState("");
    const [docPassword, setDocPassword] = useState("");
    const [docPhone, setDocPhone] = useState("");
    const [docBranchId, setDocBranchId] = useState("");
    const [specialization, setSpecialization] = useState("");
    const [qualification, setQualification] = useState("");
    const [consultationFee, setConsultationFee] = useState("1000");

    // Schedule modal
    const [scheduleDoctor, setScheduleDoctor] = useState<TDoctor | null>(null);
    const [schedBranchId, setSchedBranchId] = useState("");
    const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>("SUNDAY");
    const [startTime, setStartTime] = useState("09:00");
    const [endTime, setEndTime] = useState("13:00");
    const [slotDuration, setSlotDuration] = useState("15");
    const [roomNumber, setRoomNumber] = useState("");

    // Exception modal
    const [exceptionDoctor, setExceptionDoctor] = useState<TDoctor | null>(null);
    const [excBranchId, setExcBranchId] = useState("");
    const [exceptionDate, setExceptionDate] = useState(getTodayIso());
    const [exceptionType, setExceptionType] = useState<ScheduleExceptionType>("UNAVAILABLE");
    const [excStart, setExcStart] = useState("10:00");
    const [excEnd, setExcEnd] = useState("12:00");
    const [excReason, setExcReason] = useState("");

    const branches = branchesData?.data ?? [];

    const handleCreateDoctor = async (event: FormEvent) => {
        event.preventDefault();
        setFormError(null);
        setFeedback(null);
        try {
            await createDoctor({
                name: docName.trim(),
                email: docEmail.trim().toLowerCase(),
                password: docPassword,
                ...(docPhone.trim() ? { phone: docPhone.trim() } : {}),
                ...(docBranchId ? { branchId: docBranchId } : {}),
                specialization: specialization.trim(),
                ...(qualification.trim() ? { qualification: qualification.trim() } : {}),
                consultationFee: Number(consultationFee),
            }).unwrap();
            setFeedback(`Doctor "${docName.trim()}" added.`);
            setCreateOpen(false);
            setDocName("");
            setDocEmail("");
            setDocPassword("");
            setDocPhone("");
            setSpecialization("");
            setQualification("");
        } catch (err) {
            setFormError(parseApiError(err, "Unable to create doctor.").message);
        }
    };

    const handleAddSchedule = async (event: FormEvent) => {
        event.preventDefault();
        if (!scheduleDoctor) return;
        setFormError(null);
        setFeedback(null);
        try {
            await addSchedule({
                doctorId: scheduleDoctor.id,
                data: {
                    branchId: schedBranchId,
                    dayOfWeek,
                    startTime,
                    endTime,
                    slotDuration: Number(slotDuration),
                    ...(roomNumber.trim() ? { roomNumber: roomNumber.trim() } : {}),
                },
            }).unwrap();
            setFeedback(`Schedule added for ${scheduleDoctor.user?.name ?? "doctor"}.`);
            setScheduleDoctor(null);
        } catch (err) {
            setFormError(parseApiError(err, "Unable to add schedule.").message);
        }
    };

    const handleCreateException = async (event: FormEvent) => {
        event.preventDefault();
        if (!exceptionDoctor) return;
        setFormError(null);
        setFeedback(null);
        try {
            const res = await createException({
                doctorId: exceptionDoctor.id,
                data: {
                    branchId: excBranchId,
                    exceptionDate,
                    type: exceptionType,
                    ...(exceptionType === "MODIFIED_HOURS"
                        ? { overrideStartTime: excStart, overrideEndTime: excEnd }
                        : {}),
                    ...(excReason.trim() ? { reason: excReason.trim() } : {}),
                },
            }).unwrap();
            setFeedback(
                res.message ||
                    `Exception saved. ${res.data.notifiedPatients} patient(s) notified.`
            );
            setExceptionDoctor(null);
            setExcReason("");
        } catch (err) {
            setFormError(parseApiError(err, "Unable to create schedule exception.").message);
        }
    };

    const columns: DataColumn<TDoctor>[] = [
        {
            key: "name",
            header: "Doctor",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.user?.name ?? "—"}</p>
                    <p className="text-[12px] text-muted-foreground">{row.specialization}</p>
                </div>
            ),
        },
        {
            key: "qualification",
            header: "Qualification",
            cell: (row) => (
                <span className="text-muted-foreground">{row.qualification || "—"}</span>
            ),
        },
        {
            key: "fee",
            header: "Fee",
            cell: (row) => <span className="tabular-nums">{formatCurrency(row.consultationFee)}</span>,
        },
        {
            key: "schedules",
            header: "Schedules",
            cell: (row) => (
                <span className="tabular-nums text-muted-foreground">
                    {row.schedules?.length ?? 0} slot block(s)
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />,
        },
        ...(canManageExceptions
            ? [
                  {
                      key: "actions",
                      header: "Actions",
                      className: "text-right",
                      cell: (row: TDoctor) => {
                          const isOwnDoctor =
                              user?.role === "DOCTOR" &&
                              (row.userId === user.id || row.user?.id === user.id);
                          const canAddSchedule = isAdmin || isOwnDoctor;
                          const canAddException =
                              isAdmin || isOwnDoctor || user?.role === "RECEPTIONIST";

                          if (!canAddSchedule && !canAddException) return null;

                          return (
                              <div className="flex justify-end gap-2">
                                  {canAddSchedule && (
                                      <button
                                          type="button"
                                          onClick={() => {
                                              setFormError(null);
                                              setSchedBranchId(branches[0]?.id ?? "");
                                              setScheduleDoctor(row);
                                          }}
                                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-medium text-foreground hover:bg-muted"
                                      >
                                          <CalendarPlus className="size-3.5" aria-hidden="true" />
                                          <span>Schedule</span>
                                      </button>
                                  )}
                                  {canAddException && (
                                      <button
                                          type="button"
                                          onClick={() => {
                                              setFormError(null);
                                              setExcBranchId(branches[0]?.id ?? "");
                                              setExceptionDoctor(row);
                                          }}
                                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-warning/30 bg-warning-soft px-2.5 py-1.5 text-[12px] font-medium text-warning hover:opacity-90"
                                      >
                                          <AlertTriangle className="size-3.5" aria-hidden="true" />
                                          <span>Exception</span>
                                      </button>
                                  )}
                              </div>
                          );
                      },
                  },
              ]
            : []),
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Clinical"
                title="Doctors"
                description="Browse specialists, manage recurring chamber schedules, and trigger emergency schedule notifications."
                action={
                    isAdmin && (
                        <button
                            type="button"
                            onClick={() => {
                                setFormError(null);
                                setDocBranchId(branches[0]?.id ?? "");
                                setCreateOpen(true);
                            }}
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                        >
                            <Plus className="size-4" aria-hidden="true" />
                            <span>Add doctor</span>
                        </button>
                    )
                }
            />

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {isError && <FormAlert variant="error">Could not load doctors.</FormAlert>}

            <FilterBar
                search={search}
                onSearchChange={(val) => {
                    setSearch(val);
                    setPage(1);
                }}
                searchPlaceholder="Search by doctor or specialization..."
            >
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
            </FilterBar>

            {(() => {
                const paged = paginateArray(data?.data ?? [], page, 12);
                return (
                    <>
                        <DataTable
                            columns={columns}
                            data={paged.items}
                            rowKey={(row) => row.id}
                            loading={isLoading}
                            emptyMessage="No doctors match your filters."
                        />
                        <Pagination meta={paged.meta} page={paged.page} onPageChange={setPage} />
                    </>
                );
            })()}

            {/* Add doctor modal */}
            <Modal
                open={createOpen}
                title="Add doctor"
                description="Creates the doctor login account and specialist profile together."
                onClose={() => setCreateOpen(false)}
            >
                <form onSubmit={(e) => void handleCreateDoctor(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <FormField id="doc-name" label="Full name" required placeholder="Dr. Full Name" value={docName} onChange={(e) => setDocName(e.target.value)} />
                    <FormField id="doc-email" label="Email" type="email" required placeholder="doctor@mediflow.com" value={docEmail} onChange={(e) => setDocEmail(e.target.value)} />
                    <PasswordInput id="doc-pass" label="Password" required showStrength placeholder="Min. 8 characters" value={docPassword} onChange={(e) => setDocPassword(e.target.value)} />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="doc-phone" label="Phone (optional)" placeholder="+880 1XXX-XXXXXX" value={docPhone} onChange={(e) => setDocPhone(e.target.value)} />
                        <SelectField id="doc-branch" label="Primary branch" value={docBranchId} onChange={(e) => setDocBranchId(e.target.value)}>
                            <option value="">Select branch</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </SelectField>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="doc-spec" label="Specialization" required placeholder="e.g. Cardiology" value={specialization} onChange={(e) => setSpecialization(e.target.value)} />
                        <FormField id="doc-fee" label="Consultation fee" type="number" required min="0" value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} />
                    </div>
                    <FormField id="doc-qual" label="Qualification (optional)" placeholder="e.g. MBBS, FCPS" value={qualification} onChange={(e) => setQualification(e.target.value)} />
                    <div className="pt-2">
                        <AuthSubmitButton loading={isCreating} loadingText="Creating...">Create doctor</AuthSubmitButton>
                    </div>
                </form>
            </Modal>

            {/* Add schedule modal */}
            <Modal
                open={Boolean(scheduleDoctor)}
                title={`Add schedule · ${scheduleDoctor?.user?.name ?? ""}`}
                description="Define a recurring weekly consultation slot block."
                onClose={() => setScheduleDoctor(null)}
            >
                <form onSubmit={(e) => void handleAddSchedule(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <SelectField id="sched-branch" label="Branch" required value={schedBranchId} onChange={(e) => setSchedBranchId(e.target.value)}>
                        <option value="">Select branch</option>
                        {branches.map((b) => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </SelectField>
                    <SelectField id="sched-day" label="Day of week" value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}>
                        {DAYS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </SelectField>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="sched-start" label="Start time" type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                        <FormField id="sched-end" label="End time" type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="sched-dur" label="Slot duration (min)" type="number" required min="5" max="120" value={slotDuration} onChange={(e) => setSlotDuration(e.target.value)} />
                        <FormField id="sched-room" label="Room number" placeholder="e.g. 304" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} />
                    </div>
                    <AuthSubmitButton loading={isAddingSchedule} loadingText="Saving...">Save schedule</AuthSubmitButton>
                </form>
            </Modal>

            {/* Emergency schedule exception modal */}
            <Modal
                open={Boolean(exceptionDoctor)}
                title={`Schedule exception · ${exceptionDoctor?.user?.name ?? ""}`}
                description="Affected patients booked on this date are notified automatically."
                onClose={() => setExceptionDoctor(null)}
            >
                <form onSubmit={(e) => void handleCreateException(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <SelectField id="exc-branch" label="Branch" required value={excBranchId} onChange={(e) => setExcBranchId(e.target.value)}>
                        <option value="">Select branch</option>
                        {branches.map((b) => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </SelectField>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="exc-date" label="Date" type="date" required value={exceptionDate} onChange={(e) => setExceptionDate(e.target.value)} />
                        <SelectField id="exc-type" label="Exception type" value={exceptionType} onChange={(e) => setExceptionType(e.target.value as ScheduleExceptionType)}>
                            <option value="UNAVAILABLE">Unavailable</option>
                            <option value="EMERGENCY_BLOCK">Emergency block</option>
                            <option value="MODIFIED_HOURS">Modified hours</option>
                        </SelectField>
                    </div>
                    {exceptionType === "MODIFIED_HOURS" && (
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField id="exc-start" label="Override start" type="time" required value={excStart} onChange={(e) => setExcStart(e.target.value)} />
                            <FormField id="exc-end" label="Override end" type="time" required value={excEnd} onChange={(e) => setExcEnd(e.target.value)} />
                        </div>
                    )}
                    <FormField id="exc-reason" label="Reason (optional)" placeholder="e.g. Emergency surgery" value={excReason} onChange={(e) => setExcReason(e.target.value)} />
                    <AuthSubmitButton loading={isCreatingException} loadingText="Saving...">Save &amp; notify patients</AuthSubmitButton>
                </form>
            </Modal>
        </div>
    );
}
