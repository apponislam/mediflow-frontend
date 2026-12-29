"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import {
    useCreateBranchMutation,
    useGetBranchesQuery,
    useUpdateBranchMutation,
    type TBranch,
} from "@/redux/features/branch/branchApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { StatusBadge } from "../shared/StatusBadge";
import { Modal } from "../shared/Modal";
import { Pagination } from "../shared/Pagination";
import { paginateArray } from "../shared/paginate";
import { formatDate } from "../shared/format";

export function BranchesView() {
    const user = useAppSelector(currentUser);
    const isAdmin = user?.role === "SUPER_ADMIN" || user?.role === "ADMIN";

    const [includeInactive, setIncludeInactive] = useState(isAdmin);
    const [page, setPage] = useState(1);
    const { data, isLoading, isError } = useGetBranchesQuery(
        isAdmin && includeInactive ? { includeInactive: true } : undefined
    );
    const [createBranch, { isLoading: isCreating }] = useCreateBranchMutation();
    const [updateBranch, { isLoading: isUpdating }] = useUpdateBranchMutation();

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<TBranch | null>(null);
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [formError, setFormError] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    const openCreate = () => {
        setEditing(null);
        setName("");
        setAddress("");
        setPhone("");
        setEmail("");
        setIsActive(true);
        setFormError(null);
        setModalOpen(true);
    };

    const openEdit = (branch: TBranch) => {
        setEditing(branch);
        setName(branch.name);
        setAddress(branch.address);
        setPhone(branch.phone ?? "");
        setEmail(branch.email ?? "");
        setIsActive(branch.isActive);
        setFormError(null);
        setModalOpen(true);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setFormError(null);
        setFeedback(null);

        try {
            if (editing) {
                await updateBranch({
                    id: editing.id,
                    data: {
                        name: name.trim(),
                        address: address.trim(),
                        phone: phone.trim() || null,
                        email: email.trim() || null,
                        isActive,
                    },
                }).unwrap();
                setFeedback(`Updated branch "${name.trim()}".`);
            } else {
                const res = await createBranch({
                    name: name.trim(),
                    address: address.trim(),
                    ...(phone.trim() ? { phone: phone.trim() } : {}),
                    ...(email.trim() ? { email: email.trim() } : {}),
                }).unwrap();
                setFeedback(`Created branch "${res.data.name}" (${res.data.code}).`);
            }
            setModalOpen(false);
        } catch (err) {
            setFormError(parseApiError(err, "Unable to save branch.").message);
        }
    };

    const columns: DataColumn<TBranch>[] = [
        {
            key: "name",
            header: "Branch",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.name}</p>
                    <p className="font-mono text-[12px] text-muted-foreground">{row.code}</p>
                </div>
            ),
        },
        {
            key: "address",
            header: "Address",
            cell: (row) => <span className="text-muted-foreground">{row.address}</span>,
        },
        {
            key: "contact",
            header: "Contact",
            cell: (row) => (
                <div className="space-y-0.5 text-[12.5px]">
                    <p className="tabular-nums">{row.phone || "—"}</p>
                    <p className="text-muted-foreground">{row.email || "—"}</p>
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />,
        },
        {
            key: "createdAt",
            header: "Added",
            cell: (row) => <span className="tabular-nums text-muted-foreground">{formatDate(row.createdAt)}</span>,
        },
        ...(isAdmin
            ? [
                  {
                      key: "actions",
                      header: "Action",
                      className: "text-right",
                      cell: (row: TBranch) => (
                          <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted"
                          >
                              Edit
                          </button>
                      ),
                  },
              ]
            : []),
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Operations"
                title="Branches"
                description="Manage clinic and diagnostic center locations across the MediFlow network."
                action={
                    isAdmin && (
                        <>
                            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted-foreground select-none">
                                <input
                                    type="checkbox"
                                    checked={includeInactive}
                                    onChange={(e) => {
                                        setIncludeInactive(e.target.checked);
                                        setPage(1);
                                    }}
                                    className="size-4 rounded accent-primary"
                                />
                                <span>Include inactive</span>
                            </label>
                            <button
                                type="button"
                                onClick={openCreate}
                                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                <span>Add branch</span>
                            </button>
                        </>
                    )
                }
            />

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {isError && (
                <FormAlert variant="error">Could not load branches from the server.</FormAlert>
            )}

            {(() => {
                const paged = paginateArray(data?.data ?? [], page, 12);
                return (
                    <>
                        <DataTable
                            columns={columns}
                            data={paged.items}
                            rowKey={(row) => row.id}
                            loading={isLoading}
                            emptyMessage="No branches found. Add your first branch to get started."
                        />
                        <Pagination meta={paged.meta} page={paged.page} onPageChange={setPage} />
                    </>
                );
            })()}

            <Modal
                open={modalOpen}
                title={editing ? "Edit branch" : "Add branch"}
                description={editing ? "Update branch contact details or active status." : "Create a new MediFlow diagnostic branch."}
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <FormField
                        id="branch-name"
                        label="Branch name"
                        required
                        placeholder="e.g. Dhanmondi Flagship"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <FormField
                        id="branch-address"
                        label="Address"
                        required
                        placeholder="Street, area, city"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            id="branch-phone"
                            label="Phone (optional)"
                            type="tel"
                            placeholder="+880 1XXX-XXXXXX"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                        <FormField
                            id="branch-email"
                            label="Email (optional)"
                            type="email"
                            placeholder="branch@mediflow.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    {editing && (
                        <label className="flex cursor-pointer items-center gap-2.5 text-[13.5px] text-foreground select-none">
                            <input
                                type="checkbox"
                                checked={isActive}
                                onChange={(e) => setIsActive(e.target.checked)}
                                className="size-4 rounded accent-primary"
                            />
                            <span>Branch is active and open for booking</span>
                        </label>
                    )}
                    <div className="pt-2">
                        <AuthSubmitButton
                            loading={isCreating || isUpdating}
                            loadingText={editing ? "Saving..." : "Creating..."}
                        >
                            {editing ? "Save changes" : "Create branch"}
                        </AuthSubmitButton>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
