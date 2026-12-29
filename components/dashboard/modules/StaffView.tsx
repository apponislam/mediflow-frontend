"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import {
    currentUser,
    type TUser,
    type UserRole,
    type UserStatus,
} from "@/redux/features/auth/authSlice";
import {
    useCreateStaffMutation,
    useDeleteUserByAdminMutation,
    useGetStaffQuery,
    type TStaffRole,
} from "@/redux/features/auth/authApi";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { FilterBar } from "../shared/FilterBar";
import { SelectField } from "../shared/SelectField";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { Pagination } from "../shared/Pagination";
import { StatusBadge } from "../shared/StatusBadge";
import { Modal } from "../shared/Modal";
import { formatDate } from "../shared/format";
import { ROLE_LABELS } from "../nav-config";

const CREATABLE_STAFF_ROLES: { value: TStaffRole; label: string; description: string }[] = [
    {
        value: "RECEPTIONIST",
        label: "Receptionist",
        description: "Check-ins, walk-in patients, queue control, and front-desk billing.",
    },
    {
        value: "LAB_TECHNICIAN",
        label: "Lab Technician",
        description: "Sample collection, processing status, and report result entry.",
    },
    {
        value: "LAB_MANAGER",
        label: "Lab Manager",
        description: "Test catalog management, sample oversight, and report approval.",
    },
    {
        value: "ACCOUNTANT",
        label: "Accountant",
        description: "Invoices, partial payments, refunds, and financial summaries.",
    },
    {
        value: "ADMIN",
        label: "Admin",
        description: "Full branch operations, staff creation, doctors, and audit logs.",
    },
];

const FILTER_ROLES: UserRole[] = [
    "SUPER_ADMIN",
    "ADMIN",
    "DOCTOR",
    "RECEPTIONIST",
    "LAB_TECHNICIAN",
    "LAB_MANAGER",
    "ACCOUNTANT",
];

const FILTER_STATUSES: { value: UserStatus; label: string }[] = [
    { value: "ACTIVE", label: "Active" },
    { value: "INACTIVE", label: "Inactive" },
    { value: "SUSPENDED", label: "Suspended" },
];

export function StaffView() {
    const actor = useAppSelector(currentUser);
    const isSuperAdmin = actor?.role === "SUPER_ADMIN";

    const availableCreateRoles = isSuperAdmin
        ? CREATABLE_STAFF_ROLES
        : CREATABLE_STAFF_ROLES.filter((item) => item.value !== "ADMIN");

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
    const [branchFilter, setBranchFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState<UserStatus | "">("");
    const [page, setPage] = useState(1);

    const { data: branchesData } = useGetBranchesQuery();
    const branches = branchesData?.data ?? [];

    const {
        data: staffData,
        isLoading,
        isError,
        error: loadError,
    } = useGetStaffQuery({
        page,
        limit: 20,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(roleFilter ? { role: roleFilter } : {}),
        ...(branchFilter ? { branchId: branchFilter } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
    });

    const staff = staffData?.data ?? [];

    const [createStaff, { isLoading: isCreating }] = useCreateStaffMutation();
    const [deleteUserByAdmin, { isLoading: isDeleting }] = useDeleteUserByAdminMutation();

    const [createOpen, setCreateOpen] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [role, setRole] = useState<TStaffRole>("RECEPTIONIST");
    const [branchId, setBranchId] = useState("");
    const [formError, setFormError] = useState<string | null>(null);

    const [deleteTarget, setDeleteTarget] = useState<TUser | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    const resetFilters = () => {
        setSearch("");
        setRoleFilter("");
        setBranchFilter("");
        setStatusFilter("");
        setPage(1);
    };

    const hasFilters = Boolean(search.trim() || roleFilter || branchFilter || statusFilter);

    const openCreateModal = () => {
        setFormError(null);
        setName("");
        setEmail("");
        setPassword("");
        setPhone("");
        setRole("RECEPTIONIST");
        setBranchId("");
        setCreateOpen(true);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError(null);
        setFeedback(null);

        try {
            const res = await createStaff({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                role,
                ...(phone.trim() ? { phone: phone.trim() } : {}),
                ...(branchId ? { branchId } : {}),
            }).unwrap();

            setFeedback(
                `${ROLE_LABELS[res.data.role] ?? res.data.role} account created for ${res.data.email}.`
            );
            setCreateOpen(false);
            setPage(1);
        } catch (err) {
            setFormError(parseApiError(err, "Unable to create staff account.").message);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleteError(null);
        setFeedback(null);

        try {
            await deleteUserByAdmin(deleteTarget.id).unwrap();
            setFeedback(`Deactivated account for ${deleteTarget.email}.`);
            setDeleteTarget(null);
        } catch (err) {
            setDeleteError(parseApiError(err, "Unable to remove staff account.").message);
        }
    };

    const canDelete = (row: TUser) => {
        if (row.id === actor?.id) return false;
        if (isSuperAdmin) return true;
        return row.role !== "SUPER_ADMIN" && row.role !== "ADMIN";
    };

    const selectedRoleInfo = availableCreateRoles.find((item) => item.value === role);

    const columns: DataColumn<TUser>[] = [
        {
            key: "name",
            header: "Staff member",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.name}</p>
                    <p className="text-[12px] text-muted-foreground">{row.email}</p>
                </div>
            ),
        },
        {
            key: "role",
            header: "Role",
            cell: (row) => (
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap text-primary">
                    {ROLE_LABELS[row.role] ?? row.role}
                </span>
            ),
        },
        {
            key: "branch",
            header: "Branch",
            cell: (row) => (
                <span className="text-muted-foreground">
                    {row.branch?.name ??
                        branches.find((b) => b.id === row.branchId)?.name ??
                        "All branches"}
                </span>
            ),
        },
        {
            key: "phone",
            header: "Phone",
            cell: (row) => (
                <span className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {row.phone || "—"}
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.status} />,
        },
        {
            key: "createdAt",
            header: "Joined",
            cell: (row) => (
                <span className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {formatDate(row.createdAt)}
                </span>
            ),
        },
        {
            key: "actions",
            header: "",
            className: "w-12 text-right",
            cell: (row) =>
                canDelete(row) ? (
                    <button
                        type="button"
                        onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(row);
                        }}
                        aria-label={`Remove ${row.name}`}
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                        <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                ) : null,
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Operations"
                title="Staff accounts"
                description="View and manage admins, doctors, receptionists, lab technicians, lab managers, and accountants across your branches."
                action={
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                        <span>Add staff</span>
                    </button>
                }
            />

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {isError && (
                <FormAlert variant="error">
                    {parseApiError(loadError, "Unable to load staff accounts.").message}
                </FormAlert>
            )}

            <FilterBar
                search={search}
                onSearchChange={(value) => {
                    setSearch(value);
                    setPage(1);
                }}
                searchPlaceholder="Search by name, email, or phone..."
            >
                <select
                    aria-label="Filter by role"
                    value={roleFilter}
                    onChange={(e) => {
                        setRoleFilter(e.target.value as UserRole | "");
                        setPage(1);
                    }}
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground transition-colors hover:border-foreground/30 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/15"
                >
                    <option value="">All roles</option>
                    {FILTER_ROLES.map((item) => (
                        <option key={item} value={item}>
                            {ROLE_LABELS[item] ?? item}
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Filter by branch"
                    value={branchFilter}
                    onChange={(e) => {
                        setBranchFilter(e.target.value);
                        setPage(1);
                    }}
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground transition-colors hover:border-foreground/30 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/15"
                >
                    <option value="">All branches</option>
                    {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                            {branch.name}
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value as UserStatus | "");
                        setPage(1);
                    }}
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground transition-colors hover:border-foreground/30 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/15"
                >
                    <option value="">All statuses</option>
                    {FILTER_STATUSES.map((item) => (
                        <option key={item.value} value={item.value}>
                            {item.label}
                        </option>
                    ))}
                </select>

                {hasFilters && (
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="h-10 cursor-pointer rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        Clear
                    </button>
                )}
            </FilterBar>

            <DataTable
                columns={columns}
                data={staff}
                rowKey={(row) => row.id}
                loading={isLoading}
                emptyMessage={
                    hasFilters
                        ? "No staff accounts match your current filters."
                        : "No staff accounts found yet."
                }
            />

            <Pagination meta={staffData?.meta} page={page} onPageChange={setPage} />

            {/* Create staff modal */}
            <Modal
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                title="Create staff account"
                description="Assign a role and optional branch. Doctors with specialist profiles are added under Doctors."
            >
                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}

                    <SelectField
                        id="staff-role"
                        label="Role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as TStaffRole)}
                    >
                        {availableCreateRoles.map((item) => (
                            <option key={item.value} value={item.value}>
                                {item.label}
                            </option>
                        ))}
                    </SelectField>
                    {selectedRoleInfo && (
                        <p className="-mt-2 text-[12.5px] text-muted-foreground">
                            {selectedRoleInfo.description}
                        </p>
                    )}

                    <FormField
                        id="staff-name"
                        label="Full name"
                        required
                        placeholder="Enter full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                    <FormField
                        id="staff-email"
                        label="Email address"
                        type="email"
                        required
                        placeholder="staff@mediflow.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <PasswordInput
                        id="staff-password"
                        label="Password"
                        required
                        showStrength
                        placeholder="Create a password (min. 8 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            id="staff-phone"
                            label="Phone (optional)"
                            type="tel"
                            placeholder="e.g. +880 1XXX-XXXXXX"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                        <SelectField
                            id="staff-branch"
                            label="Branch (optional)"
                            value={branchId}
                            onChange={(e) => setBranchId(e.target.value)}
                        >
                            <option value="">All branches</option>
                            {branches.map((branch) => (
                                <option key={branch.id} value={branch.id}>
                                    {branch.name}
                                </option>
                            ))}
                        </SelectField>
                    </div>

                    <div className="pt-2">
                        <AuthSubmitButton loading={isCreating} loadingText="Creating account...">
                            Create {ROLE_LABELS[role]} account
                        </AuthSubmitButton>
                    </div>
                </form>
            </Modal>

            {/* Deactivate confirmation modal */}
            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Remove staff account"
                description="This deactivates the user account and removes their dashboard access."
                maxWidthClass="max-w-md"
            >
                <div className="space-y-5">
                    {deleteError && <FormAlert variant="error">{deleteError}</FormAlert>}
                    {deleteTarget && (
                        <p className="text-[14px] leading-relaxed text-foreground">
                            Are you sure you want to remove{" "}
                            <span className="font-medium">{deleteTarget.name}</span> (
                            {deleteTarget.email})?
                        </p>
                    )}
                    <div className="flex items-center justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={() => setDeleteTarget(null)}
                            className="h-10 cursor-pointer rounded-full border border-border bg-card px-5 text-[13.5px] font-medium text-foreground transition-colors hover:bg-muted"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => void handleConfirmDelete()}
                            className="h-10 cursor-pointer rounded-full bg-destructive px-5 text-[13.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isDeleting ? "Removing..." : "Remove account"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
