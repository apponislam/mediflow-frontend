"use client";

import { useState, type FormEvent } from "react";
import { Plus, Search } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { useGetPatientsQuery } from "@/redux/features/patient/patientApi";
import {
    useCreateLabOrderMutation,
    useCreateSampleMutation,
    useGetDiagnosticTestsQuery,
    useLazyGetLabOrderByIdQuery,
    useReviewDiagnosticReportMutation,
    useUpdateSampleStatusMutation,
    useUpsertDiagnosticReportMutation,
    type LabPriority,
    type SampleStatus,
    type TLabOrder,
} from "@/redux/features/diagnostic/diagnosticApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { StatusBadge } from "../shared/StatusBadge";
import { EmptyState } from "../shared/EmptyState";
import { Modal } from "../shared/Modal";
import { SelectField, TextAreaField } from "../shared/SelectField";
import { formatCurrency } from "../shared/format";

export function LabOrdersView() {
    const user = useAppSelector(currentUser);
    const canLabWork =
        user?.role === "SUPER_ADMIN" ||
        user?.role === "ADMIN" ||
        user?.role === "LAB_TECHNICIAN" ||
        user?.role === "LAB_MANAGER";
    const canApprove =
        user?.role === "SUPER_ADMIN" ||
        user?.role === "ADMIN" ||
        user?.role === "LAB_MANAGER";

    const { data: branchesData } = useGetBranchesQuery();
    const { data: patientsData } = useGetPatientsQuery({ limit: 50 });
    const { data: testsData } = useGetDiagnosticTestsQuery();
    const branches = branchesData?.data ?? [];
    const patients = patientsData?.data ?? [];
    const tests = testsData?.data ?? [];

    const [orderIdInput, setOrderIdInput] = useState("");
    const [activeOrder, setActiveOrder] = useState<TLabOrder | null>(null);
    const [fetchOrder, { isFetching: isLookingUp }] = useLazyGetLabOrderByIdQuery();
    const [createOrder, { isLoading: isCreating }] = useCreateLabOrderMutation();
    const [createSample, { isLoading: isSampling }] = useCreateSampleMutation();
    const [updateSampleStatus] = useUpdateSampleStatusMutation();
    const [upsertReport, { isLoading: isSavingReport }] = useUpsertDiagnosticReportMutation();
    const [reviewReport] = useReviewDiagnosticReportMutation();

    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Create order modal
    const [createOpen, setCreateOpen] = useState(false);
    const [patientId, setPatientId] = useState("");
    const [branchId, setBranchId] = useState("");
    const [priority, setPriority] = useState<LabPriority>("ROUTINE");
    const [selectedTestIds, setSelectedTestIds] = useState<string[]>([]);
    const [notes, setNotes] = useState("");

    // Report entry modal
    const [reportItemId, setReportItemId] = useState<string | null>(null);
    const [remarks, setRemarks] = useState("");
    const [isAbnormal, setIsAbnormal] = useState(false);
    const [isCritical, setIsCritical] = useState(false);

    const loadOrder = async (id: string) => {
        if (!id.trim()) return;
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchOrder(id.trim()).unwrap();
            setActiveOrder(res.data);
        } catch (err) {
            setActiveOrder(null);
            setError(parseApiError(err, "Lab order not found.").message);
        }
    };

    const handleCreateOrder = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        setFeedback(null);
        if (selectedTestIds.length === 0) {
            setError("Select at least one diagnostic test.");
            return;
        }
        try {
            const res = await createOrder({
                patientId,
                branchId,
                priority,
                testIds: selectedTestIds,
                ...(notes.trim() ? { notes: notes.trim() } : {}),
            }).unwrap();
            setActiveOrder(res.data);
            setOrderIdInput(res.data.id);
            setFeedback(`Lab order ${res.data.orderCode} created.`);
            setCreateOpen(false);
            setSelectedTestIds([]);
            setNotes("");
        } catch (err) {
            setError(parseApiError(err, "Unable to create lab order.").message);
        }
    };

    const toggleTest = (id: string) => {
        setSelectedTestIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleCollectSample = async () => {
        if (!activeOrder || !activeOrder.items?.length) return;
        setError(null);
        try {
            await createSample({
                orderId: activeOrder.id,
                data: {
                    sampleType: activeOrder.items[0].diagnosticTest?.sampleType || "Blood",
                    orderItemIds: activeOrder.items.map((item) => item.id),
                },
            }).unwrap();
            setFeedback("Sample barcode generated and linked.");
            await loadOrder(activeOrder.id);
        } catch (err) {
            setError(parseApiError(err, "Unable to collect sample.").message);
        }
    };

    const handleSampleTransition = async (sampleId: string, status: SampleStatus) => {
        if (!activeOrder) return;
        setError(null);
        try {
            await updateSampleStatus({ sampleId, data: { status } }).unwrap();
            setFeedback(`Sample status updated to ${status}.`);
            await loadOrder(activeOrder.id);
        } catch (err) {
            setError(parseApiError(err, "Unable to update sample status.").message);
        }
    };

    const handleSaveReport = async (event: FormEvent) => {
        event.preventDefault();
        if (!reportItemId || !activeOrder) return;
        setError(null);
        try {
            await upsertReport({
                itemId: reportItemId,
                data: {
                    remarks: remarks.trim() || undefined,
                    isAbnormal,
                    isCritical,
                    submitForApproval: true,
                },
            }).unwrap();
            setFeedback("Report submitted for approval.");
            setReportItemId(null);
            await loadOrder(activeOrder.id);
        } catch (err) {
            setError(parseApiError(err, "Unable to save report.").message);
        }
    };

    const handleReviewReport = async (
        reportId: string,
        action: "APPROVE" | "REVISION_REQUESTED" | "REJECT",
        version: number
    ) => {
        if (!activeOrder) return;
        setError(null);
        try {
            await reviewReport({ reportId, data: { action, version } }).unwrap();
            setFeedback(`Report review recorded (${action}).`);
            await loadOrder(activeOrder.id);
        } catch (err) {
            setError(parseApiError(err, "Unable to review report.").message);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Diagnostics"
                title="Lab orders"
                description="Create orders, generate sample barcodes, enter results, and approve diagnostic reports."
                action={
                    <button
                        type="button"
                        onClick={() => {
                            setError(null);
                            setPatientId(patients[0]?.id ?? "");
                            setBranchId(branches[0]?.id ?? "");
                            setCreateOpen(true);
                        }}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                        <span>New lab order</span>
                    </button>
                }
            />

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {error && <FormAlert variant="error">{error}</FormAlert>}

            {/* Lookup bar */}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    void loadOrder(orderIdInput);
                }}
                className="flex flex-col gap-2.5 sm:flex-row"
            >
                <div className="relative flex-1 sm:max-w-md">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <input
                        type="text"
                        value={orderIdInput}
                        onChange={(e) => setOrderIdInput(e.target.value)}
                        placeholder="Paste Lab Order UUID to inspect..."
                        className="h-10 w-full rounded-lg border border-input bg-card pr-3 pl-9 font-mono text-[13px] text-foreground placeholder:font-sans placeholder:text-muted-foreground/70"
                    />
                </div>
                <button
                    type="submit"
                    disabled={isLookingUp || !orderIdInput.trim()}
                    className="h-10 cursor-pointer rounded-lg border border-border bg-card px-4 text-[13.5px] font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isLookingUp ? "Loading..." : "Open order"}
                </button>
            </form>

            {!activeOrder ? (
                <EmptyState
                    title="No lab order loaded"
                    description="Create a new lab order or enter an existing lab order ID above to track samples and reports. (Note: backend provides GET /diagnostics/orders/:orderId; a list endpoint can be added later.)"
                />
            ) : (
                <div className="space-y-6">
                    <section className="rounded-2xl border border-border bg-card p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                            <div>
                                <p className="font-mono text-sm font-semibold text-foreground">
                                    {activeOrder.orderCode}
                                </p>
                                <p className="mt-0.5 font-mono text-[12px] text-muted-foreground">
                                    ID: {activeOrder.id}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <StatusBadge status={activeOrder.priority} />
                                <StatusBadge status={activeOrder.status} />
                                {canLabWork && (activeOrder.items?.length ?? 0) > 0 && (
                                    <button
                                        type="button"
                                        disabled={isSampling}
                                        onClick={() => void handleCollectSample()}
                                        className="cursor-pointer rounded-lg border border-primary/30 bg-accent px-3 py-1.5 text-[12.5px] font-medium text-primary"
                                    >
                                        {isSampling ? "Creating..." : "Collect sample"}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Samples */}
                        {(activeOrder.samples?.length ?? 0) > 0 && (
                            <div className="mt-5 space-y-2">
                                <h3 className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                                    Samples
                                </h3>
                                <div className="divide-y divide-border rounded-xl border border-border">
                                    {activeOrder.samples!.map((sample) => (
                                        <div
                                            key={sample.id}
                                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13.5px]"
                                        >
                                            <div>
                                                <p className="font-mono font-medium text-foreground">
                                                    {sample.sampleCode}
                                                </p>
                                                <p className="text-[12px] text-muted-foreground">
                                                    {sample.sampleType}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <StatusBadge status={sample.status} />
                                                {canLabWork && sample.status === "COLLECTED" && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            void handleSampleTransition(sample.id, "RECEIVED")
                                                        }
                                                        className="cursor-pointer rounded-lg border border-border px-2.5 py-1 text-[12px] hover:bg-muted"
                                                    >
                                                        Mark received
                                                    </button>
                                                )}
                                                {canLabWork && sample.status === "RECEIVED" && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            void handleSampleTransition(sample.id, "PROCESSING")
                                                        }
                                                        className="cursor-pointer rounded-lg border border-border px-2.5 py-1 text-[12px] hover:bg-muted"
                                                    >
                                                        Start processing
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Order Items & Reports */}
                        <div className="mt-5 space-y-2">
                            <h3 className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                                Ordered tests &amp; reports
                            </h3>
                            <div className="divide-y divide-border rounded-xl border border-border">
                                {(activeOrder.items ?? []).map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-[13.5px]"
                                    >
                                        <div>
                                            <p className="font-medium text-foreground">
                                                {item.diagnosticTest?.name ?? item.diagnosticTestId}
                                            </p>
                                            <p className="text-[12px] tabular-nums text-muted-foreground">
                                                {formatCurrency(item.unitPrice)}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <StatusBadge status={item.report?.status ?? item.status} />
                                            {canLabWork && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setRemarks(item.report?.remarks ?? "");
                                                        setIsAbnormal(item.report?.isAbnormal ?? false);
                                                        setIsCritical(item.report?.isCritical ?? false);
                                                        setReportItemId(item.id);
                                                    }}
                                                    className="cursor-pointer rounded-lg border border-border px-2.5 py-1 text-[12px] font-medium hover:bg-muted"
                                                >
                                                    {item.report ? "Update result" : "Enter result"}
                                                </button>
                                            )}
                                            {canApprove &&
                                                item.report?.status === "PENDING_APPROVAL" && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            void handleReviewReport(
                                                                item.report!.id,
                                                                "APPROVE",
                                                                item.report!.version
                                                            )
                                                        }
                                                        className="cursor-pointer rounded-lg border border-success/30 bg-success-soft px-2.5 py-1 text-[12px] font-medium text-success"
                                                    >
                                                        Approve
                                                    </button>
                                                )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {/* Create lab order modal */}
            <Modal
                open={createOpen}
                title="Create lab order"
                description="Select a patient, branch, priority, and one or more diagnostic tests."
                onClose={() => setCreateOpen(false)}
                maxWidthClass="max-w-xl"
            >
                <form onSubmit={(e) => void handleCreateOrder(e)} className="space-y-4">
                    <SelectField id="order-patient" label="Patient" required value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                        <option value="">Select patient</option>
                        {patients.map((p) => (
                            <option key={p.id} value={p.id}>{p.name} ({p.patientCode})</option>
                        ))}
                    </SelectField>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <SelectField id="order-branch" label="Branch" required value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                            <option value="">Select branch</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </SelectField>
                        <SelectField id="order-priority" label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as LabPriority)}>
                            <option value="ROUTINE">Routine</option>
                            <option value="URGENT">Urgent</option>
                            <option value="STAT">STAT</option>
                        </SelectField>
                    </div>
                    <div className="space-y-2">
                        <p className="text-[13.5px] font-medium text-foreground">Diagnostic tests</p>
                        <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-border p-3">
                            {tests.length === 0 ? (
                                <p className="text-[13px] text-muted-foreground">No tests in catalog yet.</p>
                            ) : (
                                tests.map((t) => (
                                    <label key={t.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5 text-[13.5px] hover:bg-muted">
                                        <span className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedTestIds.includes(t.id)}
                                                onChange={() => toggleTest(t.id)}
                                                className="size-4 rounded accent-primary"
                                            />
                                            <span>{t.name}</span>
                                        </span>
                                        <span className="tabular-nums text-muted-foreground">{formatCurrency(t.price)}</span>
                                    </label>
                                ))
                            )}
                        </div>
                    </div>
                    <FormField id="order-notes" label="Notes (optional)" placeholder="Clinical notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
                    <AuthSubmitButton loading={isCreating} loadingText="Creating...">Create order</AuthSubmitButton>
                </form>
            </Modal>

            {/* Report entry modal */}
            <Modal
                open={Boolean(reportItemId)}
                title="Enter diagnostic result"
                description="Saves the report and submits it for authorized approval."
                onClose={() => setReportItemId(null)}
            >
                <form onSubmit={(e) => void handleSaveReport(e)} className="space-y-4">
                    <TextAreaField id="rep-remarks" label="Findings / remarks" required placeholder="Summary of diagnostic findings" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                    <div className="flex flex-wrap gap-6">
                        <label className="flex cursor-pointer items-center gap-2 text-[13.5px]">
                            <input type="checkbox" checked={isAbnormal} onChange={(e) => setIsAbnormal(e.target.checked)} className="size-4 rounded accent-primary" />
                            <span>Abnormal flag</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 text-[13.5px]">
                            <input type="checkbox" checked={isCritical} onChange={(e) => setIsCritical(e.target.checked)} className="size-4 rounded accent-destructive" />
                            <span>Critical alert</span>
                        </label>
                    </div>
                    <AuthSubmitButton loading={isSavingReport} loadingText="Submitting...">Submit for approval</AuthSubmitButton>
                </form>
            </Modal>
        </div>
    );
}
