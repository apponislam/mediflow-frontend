"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import {
    useCreateStaffMutation,
    type TStaffRole,
} from "@/redux/features/auth/authApi";
import type { TUser } from "@/redux/features/auth/authSlice";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { SelectField } from "../shared/SelectField";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { StatusBadge } from "../shared/StatusBadge";
import { ROLE_LABELS } from "../nav-config";

const STAFF_ROLES: { value: TStaffRole; label: string; description: string }[] = [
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

export function StaffView() {
    const { data: branchesData } = useGetBranchesQuery();
    const branches = branchesData?.data ?? [];

    const [createStaff, { isLoading }] = useCreateStaffMutation();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [role, setRole] = useState<TStaffRole>("RECEPTIONIST");
    const [branchId, setBranchId] = useState("");

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [createdAccounts, setCreatedAccounts] = useState<TUser[]>([]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        setSuccess(null);

        try {
            const res = await createStaff({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                role,
                ...(phone.trim() ? { phone: phone.trim() } : {}),
                ...(branchId ? { branchId } : {}),
            }).unwrap();

            setCreatedAccounts((prev) => [res.data, ...prev]);
            setSuccess(
                `${ROLE_LABELS[res.data.role] ?? res.data.role} account created for ${res.data.email}.`
            );
            setName("");
            setEmail("");
            setPassword("");
            setPhone("");
        } catch (err) {
            setError(parseApiError(err, "Unable to create staff account.").message);
        }
    };

    const selectedRoleInfo = STAFF_ROLES.find((item) => item.value === role);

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
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11.5px] font-medium text-primary">
                    {ROLE_LABELS[row.role] ?? row.role}
                </span>
            ),
        },
        {
            key: "branch",
            header: "Branch",
            cell: (row) => {
                const branch = branches.find((b) => b.id === row.branchId);
                return (
                    <span className="text-muted-foreground">
                        {branch?.name ?? row.branch?.name ?? "All branches"}
                    </span>
                );
            },
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.status} />,
        },
    ];

    return (
        <div className="space-y-8">
            <PageHeader
                eyebrow="Operations"
                title="Staff accounts"
                description="Create accounts for admins, receptionists, lab technicians, lab managers, and accountants. Doctors are created under Doctors, and patients register at /auth/register."
            />

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Create staff form */}
                <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-6">
                    <div className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
                            <UserPlus className="size-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="text-[17px] font-medium text-foreground">
                                Create staff account
                            </h2>
                            <p className="text-[12.5px] text-muted-foreground">
                                Assign a role and optional branch
                            </p>
                        </div>
                    </div>

                    <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
                        {error && <FormAlert variant="error">{error}</FormAlert>}
                        {success && <FormAlert variant="success">{success}</FormAlert>}

                        <SelectField
                            id="staff-role"
                            label="Role"
                            value={role}
                            onChange={(e) => setRole(e.target.value as TStaffRole)}
                        >
                            {STAFF_ROLES.map((item) => (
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
                            <AuthSubmitButton loading={isLoading} loadingText="Creating account...">
                                Create {ROLE_LABELS[role]} account
                            </AuthSubmitButton>
                        </div>
                    </form>
                </section>

                {/* Created in this session */}
                <section className="space-y-4 lg:col-span-6">
                    <div>
                        <h2 className="text-[16px] font-medium text-foreground">
                            Recently created
                        </h2>
                        <p className="mt-1 text-[13px] text-muted-foreground">
                            Accounts created during this session appear here immediately.
                        </p>
                    </div>
                    <DataTable
                        columns={columns}
                        data={createdAccounts}
                        rowKey={(row) => row.id}
                        emptyMessage="No staff accounts created in this session yet."
                    />
                </section>
            </div>
        </div>
    );
}
