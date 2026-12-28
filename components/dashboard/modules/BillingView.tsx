"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { useGetPatientsQuery } from "@/redux/features/patient/patientApi";
import {
    useCreateInvoiceMutation,
    useGetInvoicesQuery,
    useRecordPaymentMutation,
    useRequestRefundMutation,
    type InvoiceStatus,
    type PaymentMethod,
    type TInvoice,
} from "@/redux/features/billing/billingApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { Pagination } from "../shared/Pagination";
import { StatusBadge } from "../shared/StatusBadge";
import { Modal } from "../shared/Modal";
import { SelectField } from "../shared/SelectField";
import { formatCurrency, formatDate } from "../shared/format";

const INVOICE_STATUSES: InvoiceStatus[] = [
    "UNPAID",
    "PARTIALLY_PAID",
    "PAID",
    "PARTIALLY_REFUNDED",
    "REFUNDED",
    "CANCELLED",
];

export function BillingView() {
    const user = useAppSelector(currentUser);
    const isPatient = user?.role === "PATIENT";
    const canManage =
        user?.role === "SUPER_ADMIN" ||
        user?.role === "ADMIN" ||
        user?.role === "ACCOUNTANT" ||
        user?.role === "RECEPTIONIST";

    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "">("");

    const { data, isLoading, isError } = useGetInvoicesQuery({
        page,
        limit: 15,
        ...(statusFilter ? { status: statusFilter } : {}),
    });

    const { data: branchesData } = useGetBranchesQuery(undefined, { skip: !canManage });
    const { data: patientsData } = useGetPatientsQuery({ limit: 50 }, { skip: !canManage });
    const branches = branchesData?.data ?? [];
    const patients = patientsData?.data ?? [];

    const [createInvoice, { isLoading: isCreating }] = useCreateInvoiceMutation();
    const [recordPayment, { isLoading: isPaying }] = useRecordPaymentMutation();
    const [requestRefund, { isLoading: isRefunding }] = useRequestRefundMutation();

    const [feedback, setFeedback] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);

    // Create invoice modal
    const [createOpen, setCreateOpen] = useState(false);
    const [patientId, setPatientId] = useState("");
    const [branchId, setBranchId] = useState("");
    const [description, setDescription] = useState("Consultation fee");
    const [unitPrice, setUnitPrice] = useState("1000");
    const [discount, setDiscount] = useState("0");

    // Payment modal
    const [payInvoice, setPayInvoice] = useState<TInvoice | null>(null);
    const [payAmount, setPayAmount] = useState("");
    const [payMethod, setPayMethod] = useState<PaymentMethod>("CASH");
    const [txnId, setTxnId] = useState("");

    // Refund modal
    const [refundInvoice, setRefundInvoice] = useState<TInvoice | null>(null);
    const [refundAmount, setRefundAmount] = useState("");
    const [refundReason, setRefundReason] = useState("");

    const handleCreateInvoice = async (event: FormEvent) => {
        event.preventDefault();
        setFormError(null);
        setFeedback(null);
        try {
            const res = await createInvoice({
                patientId,
                branchId,
                discount: Number(discount) || 0,
                items: [
                    {
                        description: description.trim(),
                        quantity: 1,
                        unitPrice: Number(unitPrice),
                    },
                ],
            }).unwrap();
            setFeedback(`Invoice ${res.data.invoiceNumber} created.`);
            setCreateOpen(false);
        } catch (err) {
            setFormError(parseApiError(err, "Unable to create invoice.").message);
        }
    };

    const handlePayment = async (event: FormEvent) => {
        event.preventDefault();
        if (!payInvoice) return;
        setFormError(null);
        setFeedback(null);
        try {
            await recordPayment({
                invoiceId: payInvoice.id,
                data: {
                    amount: Number(payAmount),
                    method: payMethod,
                    ...(txnId.trim() ? { transactionId: txnId.trim() } : {}),
                    version: payInvoice.version,
                },
            }).unwrap();
            setFeedback(`Payment recorded on ${payInvoice.invoiceNumber}.`);
            setPayInvoice(null);
            setTxnId("");
        } catch (err) {
            setFormError(parseApiError(err, "Unable to record payment.").message);
        }
    };

    const handleRefund = async (event: FormEvent) => {
        event.preventDefault();
        if (!refundInvoice) return;
        setFormError(null);
        setFeedback(null);
        try {
            await requestRefund({
                invoiceId: refundInvoice.id,
                data: {
                    amount: Number(refundAmount),
                    reason: refundReason.trim(),
                },
            }).unwrap();
            setFeedback(`Refund request submitted for ${refundInvoice.invoiceNumber}.`);
            setRefundInvoice(null);
            setRefundReason("");
        } catch (err) {
            setFormError(parseApiError(err, "Unable to submit refund request.").message);
        }
    };

    const columns: DataColumn<TInvoice>[] = [
        {
            key: "number",
            header: "Invoice",
            cell: (row) => (
                <div>
                    <p className="font-mono text-[12.5px] font-medium text-foreground">
                        {row.invoiceNumber}
                    </p>
                    <p className="text-[12px] tabular-nums text-muted-foreground">
                        {formatDate(row.createdAt)}
                    </p>
                </div>
            ),
        },
        {
            key: "total",
            header: "Total",
            cell: (row) => <span className="tabular-nums font-medium">{formatCurrency(row.total)}</span>,
        },
        {
            key: "paid",
            header: "Paid",
            cell: (row) => <span className="tabular-nums text-success">{formatCurrency(row.paidAmount)}</span>,
        },
        {
            key: "due",
            header: "Due",
            cell: (row) => <span className="tabular-nums text-foreground">{formatCurrency(row.dueAmount)}</span>,
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.status} />,
        },
        ...(canManage
            ? [
                  {
                      key: "actions",
                      header: "Actions",
                      className: "text-right",
                      cell: (row: TInvoice) => (
                          <div className="flex flex-wrap justify-end gap-1.5">
                              {Number(row.dueAmount) > 0 && row.status !== "CANCELLED" && (
                                  <button
                                      type="button"
                                      onClick={() => {
                                          setFormError(null);
                                          setPayAmount(String(row.dueAmount));
                                          setPayInvoice(row);
                                      }}
                                      className="cursor-pointer rounded-lg border border-primary/30 bg-accent px-2.5 py-1 text-[12px] font-medium text-primary"
                                  >
                                      Record payment
                                  </button>
                              )}
                              {Number(row.paidAmount) > 0 && (
                                  <button
                                      type="button"
                                      onClick={() => {
                                          setFormError(null);
                                          setRefundAmount(String(row.paidAmount));
                                          setRefundInvoice(row);
                                      }}
                                      className="cursor-pointer rounded-lg border border-border px-2.5 py-1 text-[12px] font-medium text-foreground hover:bg-muted"
                                  >
                                      Refund
                                  </button>
                              )}
                          </div>
                      ),
                  },
              ]
            : []),
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Operations"
                title={isPatient ? "Billing & invoices" : "Billing"}
                description={
                    isPatient
                        ? "View your consultation invoices, completed payments, and due balances."
                        : "Manage invoices, partial payments, outstanding balances, and refund requests."
                }
                action={
                    canManage && (
                        <button
                            type="button"
                            onClick={() => {
                                setFormError(null);
                                setPatientId(patients[0]?.id ?? "");
                                setBranchId(branches[0]?.id ?? "");
                                setCreateOpen(true);
                            }}
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                        >
                            <Plus className="size-4" aria-hidden="true" />
                            <span>New invoice</span>
                        </button>
                    )
                }
            />

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {isError && <FormAlert variant="error">Could not load invoices.</FormAlert>}

            <div>
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value as InvoiceStatus | "");
                        setPage(1);
                    }}
                    aria-label="Filter by invoice status"
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                >
                    <option value="">All statuses</option>
                    {INVOICE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                            {status.replaceAll("_", " ")}
                        </option>
                    ))}
                </select>
            </div>

            <DataTable
                columns={columns}
                data={data?.data ?? []}
                rowKey={(row) => row.id}
                loading={isLoading}
                emptyMessage="No invoices found."
            />

            <Pagination meta={data?.meta} page={page} onPageChange={setPage} />

            {/* Create invoice modal */}
            <Modal open={createOpen} title="Create invoice" onClose={() => setCreateOpen(false)}>
                <form onSubmit={(e) => void handleCreateInvoice(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <SelectField id="inv-patient" label="Patient" required value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                        <option value="">Select patient</option>
                        {patients.map((p) => (
                            <option key={p.id} value={p.id}>{p.name} ({p.patientCode})</option>
                        ))}
                    </SelectField>
                    <SelectField id="inv-branch" label="Branch" required value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                        <option value="">Select branch</option>
                        {branches.map((b) => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </SelectField>
                    <FormField id="inv-desc" label="Line item description" required value={description} onChange={(e) => setDescription(e.target.value)} />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="inv-price" label="Amount (৳)" type="number" required min="0" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
                        <FormField id="inv-disc" label="Discount (৳)" type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
                    </div>
                    <AuthSubmitButton loading={isCreating} loadingText="Creating...">Create invoice</AuthSubmitButton>
                </form>
            </Modal>

            {/* Record payment modal */}
            <Modal
                open={Boolean(payInvoice)}
                title={`Record payment · ${payInvoice?.invoiceNumber ?? ""}`}
                description={`Due balance: ${formatCurrency(payInvoice?.dueAmount)}`}
                onClose={() => setPayInvoice(null)}
            >
                <form onSubmit={(e) => void handlePayment(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="pay-amt" label="Amount (৳)" type="number" required min="1" step="0.01" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
                        <SelectField id="pay-method" label="Payment method" value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}>
                            <option value="CASH">Cash</option>
                            <option value="CARD">Card</option>
                            <option value="MOBILE_BANKING">Mobile banking</option>
                            <option value="BANK_TRANSFER">Bank transfer</option>
                            <option value="ONLINE_GATEWAY">Online gateway</option>
                        </SelectField>
                    </div>
                    <FormField id="pay-txn" label="Transaction reference (optional)" placeholder="e.g. TRX-9842" value={txnId} onChange={(e) => setTxnId(e.target.value)} />
                    <AuthSubmitButton loading={isPaying} loadingText="Recording...">Record payment</AuthSubmitButton>
                </form>
            </Modal>

            {/* Request refund modal */}
            <Modal
                open={Boolean(refundInvoice)}
                title={`Request refund · ${refundInvoice?.invoiceNumber ?? ""}`}
                description={`Paid amount: ${formatCurrency(refundInvoice?.paidAmount)}`}
                onClose={() => setRefundInvoice(null)}
            >
                <form onSubmit={(e) => void handleRefund(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <FormField id="ref-amt" label="Refund amount (৳)" type="number" required min="1" step="0.01" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} />
                    <FormField id="ref-reason" label="Reason" required placeholder="Explain why a refund is requested" value={refundReason} onChange={(e) => setRefundReason(e.target.value)} />
                    <AuthSubmitButton loading={isRefunding} loadingText="Submitting...">Submit refund request</AuthSubmitButton>
                </form>
            </Modal>
        </div>
    );
}
