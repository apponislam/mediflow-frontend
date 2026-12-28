"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser, type TUser, type UserRole } from "@/redux/features/auth/authSlice";
import { useGetAppointmentsQuery } from "@/redux/features/appointment/appointmentApi";
import { useGetAuditLogsQuery } from "@/redux/features/auditLog/auditLogApi";
import { useGetFinancialSummaryQuery, useGetInvoicesQuery } from "@/redux/features/billing/billingApi";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { useGetDiagnosticTestsQuery, useGetMyReportsQuery } from "@/redux/features/diagnostic/diagnosticApi";
import { useGetDoctorsQuery } from "@/redux/features/doctor/doctorApi";
import { useGetMyNotificationsQuery } from "@/redux/features/notification/notificationApi";
import { useGetPatientsQuery } from "@/redux/features/patient/patientApi";
import { useGetMyQueueStatusQuery } from "@/redux/features/queue/queueApi";
import { Skeleton } from "@/components/ui/skeleton";
import { getDisplayFirstName } from "@/lib/formatName";
import { ROLE_LABELS } from "./nav-config";

type KpiCardProps = {
    label: string;
    value: string | number;
    hint?: string;
    loading?: boolean;
};

type QuickAction = {
    title: string;
    description: string;
    href: string;
};

function KpiCard({ label, value, hint, loading }: KpiCardProps) {
    return (
        <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-[12.5px] font-medium text-muted-foreground">{label}</p>
            {loading ? (
                <Skeleton className="mt-3 h-8 w-20 rounded-md" />
            ) : (
                <p className="mt-2.5 text-3xl leading-none font-medium tracking-[-0.03em] tabular-nums text-foreground">
                    {value}
                </p>
            )}
            {hint && <p className="mt-2 text-[12px] text-muted-foreground">{hint}</p>}
        </div>
    );
}

function QuickActionGrid({ actions }: { actions: QuickAction[] }) {
    return (
        <section className="space-y-3">
            <h2 className="text-xs font-medium tracking-[0.07em] text-muted-foreground uppercase">
                Quick actions
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {actions.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-[15px] font-medium text-foreground group-hover:text-primary">
                                {item.title}
                            </h3>
                            <ArrowUpRight
                                className="size-4 text-muted-foreground/70 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                            {item.description}
                        </p>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function OverviewHeader({ user, subtitle }: { user: TUser; subtitle: string }) {
    const firstName = getDisplayFirstName(user.name, "there");
    return (
        <header className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    {ROLE_LABELS[user.role] ?? user.role} overview
                </p>
                <h1 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-foreground">
                    Welcome back, {firstName}
                </h1>
                <p className="mt-1.5 max-w-2xl text-[14.5px] text-muted-foreground">
                    {subtitle}
                </p>
            </div>
            {user.patient?.patientCode && (
                <div className="w-fit rounded-xl border border-border bg-card px-4 py-2.5">
                    <p className="text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                        Patient ID
                    </p>
                    <p className="mt-0.5 font-mono text-[14px] font-semibold tabular-nums text-foreground">
                        {user.patient.patientCode}
                    </p>
                </div>
            )}
            {user.branch?.name && (
                <div className="w-fit rounded-xl border border-border bg-card px-4 py-2.5">
                    <p className="text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                        Assigned branch
                    </p>
                    <p className="mt-0.5 text-[14px] font-medium text-foreground">
                        {user.branch.name}
                    </p>
                </div>
            )}
        </header>
    );
}

function PatientOverview({ user }: { user: TUser }) {
    const { data: appointments, isLoading: apptLoading } = useGetAppointmentsQuery({ limit: 5 });
    const { data: reports, isLoading: reportsLoading } = useGetMyReportsQuery();
    const { data: queueStatus, isLoading: queueLoading } = useGetMyQueueStatusQuery();
    const { data: notifications, isLoading: notifLoading } = useGetMyNotificationsQuery({
        unreadOnly: true,
        limit: 1,
    });

    const totalAppointments = appointments?.meta?.total ?? appointments?.data?.length ?? 0;
    const totalReports = reports?.data?.length ?? 0;
    const readyReports =
        reports?.data?.filter((r) => r.status === "APPROVED" || r.status === "PUBLISHED").length ?? 0;
    const unreadCount = notifications?.meta?.unreadCount ?? 0;
    const activeSerial =
        queueStatus?.data && typeof queueStatus.data === "object" && "serialNumber" in queueStatus.data
            ? String((queueStatus.data as { serialNumber?: unknown }).serialNumber ?? "—")
            : "None";

    return (
        <div className="space-y-8">
            <OverviewHeader
                user={user}
                subtitle="Track your upcoming consultations, live queue serial, and verified lab reports across all branches."
            />

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    label="Appointments"
                    value={apptLoading ? "—" : totalAppointments}
                    hint="Total bookings on file"
                    loading={apptLoading}
                />
                <KpiCard
                    label="Active serial"
                    value={queueLoading ? "—" : activeSerial}
                    hint={activeSerial === "None" ? "Not currently in queue" : "Live queue entry"}
                    loading={queueLoading}
                />
                <KpiCard
                    label="Lab reports"
                    value={reportsLoading ? "—" : `${readyReports}/${totalReports}`}
                    hint="Ready / total reports"
                    loading={reportsLoading}
                />
                <KpiCard
                    label="Unread alerts"
                    value={notifLoading ? "—" : unreadCount}
                    hint="Schedule & report updates"
                    loading={notifLoading}
                />
            </section>

            <QuickActionGrid
                actions={[
                    {
                        title: "Appointments",
                        description: "View upcoming visits, reschedule, or cancel bookings.",
                        href: "/dashboard/appointments",
                    },
                    {
                        title: "Live queue",
                        description: "Monitor current serial progress and estimated wait time.",
                        href: "/dashboard/queue",
                    },
                    {
                        title: "My reports",
                        description: "Access and download verified diagnostic reports.",
                        href: "/dashboard/reports",
                    },
                    {
                        title: "Billing",
                        description: "Check invoices, paid amounts, and remaining balances.",
                        href: "/dashboard/billing",
                    },
                ]}
            />
        </div>
    );
}

function ClinicalOverview({ user }: { user: TUser }) {
    const isReceptionist = user.role === "RECEPTIONIST";
    const { data: appointments, isLoading: apptLoading } = useGetAppointmentsQuery({ limit: 1 });
    const { data: patients, isLoading: patientsLoading } = useGetPatientsQuery({ limit: 1 });
    const { data: doctors, isLoading: doctorsLoading } = useGetDoctorsQuery();
    const { data: notifications, isLoading: notifLoading } = useGetMyNotificationsQuery({
        unreadOnly: true,
        limit: 1,
    });

    return (
        <div className="space-y-8">
            <OverviewHeader
                user={user}
                subtitle={
                    isReceptionist
                        ? "Coordinate check-ins, live queue flow, patient registration, and front-desk billing."
                        : "Manage your consultation schedule, live patient queue, medical records, and diagnostic follow-ups."
                }
            />

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    label="Appointments"
                    value={appointments?.meta?.total ?? appointments?.data?.length ?? 0}
                    hint="Scheduled across records"
                    loading={apptLoading}
                />
                <KpiCard
                    label="Registered patients"
                    value={patients?.meta?.total ?? patients?.data?.length ?? 0}
                    hint="Unified cross-branch profiles"
                    loading={patientsLoading}
                />
                <KpiCard
                    label="Active doctors"
                    value={doctors?.data?.length ?? 0}
                    hint="Available directory"
                    loading={doctorsLoading}
                />
                <KpiCard
                    label="Unread alerts"
                    value={notifications?.meta?.unreadCount ?? 0}
                    hint="Updates & schedule notices"
                    loading={notifLoading}
                />
            </section>

            <QuickActionGrid
                actions={[
                    {
                        title: "Appointments",
                        description: isReceptionist
                            ? "Book walk-ins, check in arrivals, and update statuses."
                            : "View today's consultations and update clinical records.",
                        href: "/dashboard/appointments",
                    },
                    {
                        title: "Live queue",
                        description: "Call next serial, skip, or mark consultations complete.",
                        href: "/dashboard/queue",
                    },
                    {
                        title: "Patients",
                        description: "Search unified patient records across all branches.",
                        href: "/dashboard/patients",
                    },
                    {
                        title: isReceptionist ? "Billing" : "Lab orders",
                        description: isReceptionist
                            ? "Create invoices and record consultation payments."
                            : "Track patient lab orders and review completed results.",
                        href: isReceptionist ? "/dashboard/billing" : "/dashboard/lab-orders",
                    },
                ]}
            />
        </div>
    );
}

function LabOverview({ user }: { user: TUser }) {
    const { data: tests, isLoading: testsLoading } = useGetDiagnosticTestsQuery();
    const { data: patients, isLoading: patientsLoading } = useGetPatientsQuery({ limit: 1 });
    const { data: notifications, isLoading: notifLoading } = useGetMyNotificationsQuery({
        unreadOnly: true,
        limit: 1,
    });

    return (
        <div className="space-y-8">
            <OverviewHeader
                user={user}
                subtitle={
                    user.role === "LAB_MANAGER"
                        ? "Oversee diagnostic tests, sample pipelines, and report approvals."
                        : "Track collected samples, enter lab results, and submit reports for approval."
                }
            />

            <section className="grid gap-4 sm:grid-cols-3">
                <KpiCard
                    label="Diagnostic tests"
                    value={tests?.data?.length ?? 0}
                    hint="Active lab catalog items"
                    loading={testsLoading}
                />
                <KpiCard
                    label="Patients in directory"
                    value={patients?.meta?.total ?? patients?.data?.length ?? 0}
                    hint="Unified patient profiles"
                    loading={patientsLoading}
                />
                <KpiCard
                    label="Unread alerts"
                    value={notifications?.meta?.unreadCount ?? 0}
                    hint="Lab & critical value notices"
                    loading={notifLoading}
                />
            </section>

            <QuickActionGrid
                actions={[
                    {
                        title: "Lab orders",
                        description: "Track sample collection, processing, and report reviews.",
                        href: "/dashboard/lab-orders",
                    },
                    {
                        title: "Test catalog",
                        description: "Inspect diagnostic tests, prices, and turnaround hours.",
                        href: "/dashboard/diagnostics",
                    },
                    {
                        title: "Patients",
                        description: "Look up patient profiles and global MRN codes.",
                        href: "/dashboard/patients",
                    },
                    {
                        title: "Notifications",
                        description: "Review pending lab actions and system alerts.",
                        href: "/dashboard/notifications",
                    },
                ]}
            />
        </div>
    );
}

function AccountantOverview({ user }: { user: TUser }) {
    const { data: invoices, isLoading: invoicesLoading } = useGetInvoicesQuery({ limit: 1 });
    const { data: branches, isLoading: branchesLoading } = useGetBranchesQuery();
    const { data: summary, isLoading: summaryLoading } = useGetFinancialSummaryQuery();
    const { data: notifications, isLoading: notifLoading } = useGetMyNotificationsQuery({
        unreadOnly: true,
        limit: 1,
    });

    const totalRevenue =
        summary?.data && typeof summary.data === "object" && "totalCollected" in summary.data
            ? String(summary.data.totalCollected ?? "0")
            : summaryLoading
              ? "—"
              : "0";

    return (
        <div className="space-y-8">
            <OverviewHeader
                user={user}
                subtitle="Monitor invoices, partial payments, outstanding balances, refunds, and branch-wise financial summaries."
            />

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    label="Invoices"
                    value={invoices?.meta?.total ?? invoices?.data?.length ?? 0}
                    hint="Total billing records"
                    loading={invoicesLoading}
                />
                <KpiCard
                    label="Collected"
                    value={totalRevenue}
                    hint="Financial summary total"
                    loading={summaryLoading}
                />
                <KpiCard
                    label="Active branches"
                    value={branches?.data?.length ?? 0}
                    hint="Operating locations"
                    loading={branchesLoading}
                />
                <KpiCard
                    label="Unread alerts"
                    value={notifications?.meta?.unreadCount ?? 0}
                    hint="Payment & refund updates"
                    loading={notifLoading}
                />
            </section>

            <QuickActionGrid
                actions={[
                    {
                        title: "Billing",
                        description: "Review invoices, record payments, and approve refunds.",
                        href: "/dashboard/billing",
                    },
                    {
                        title: "Branches",
                        description: "Inspect branch-wise summaries and operational status.",
                        href: "/dashboard/branches",
                    },
                    {
                        title: "Patients",
                        description: "Look up patient accounts and billing references.",
                        href: "/dashboard/patients",
                    },
                    {
                        title: "Notifications",
                        description: "Check refund approvals and finance alerts.",
                        href: "/dashboard/notifications",
                    },
                ]}
            />
        </div>
    );
}

function AdminOverview({ user }: { user: TUser }) {
    const { data: branches, isLoading: branchesLoading } = useGetBranchesQuery();
    const { data: doctors, isLoading: doctorsLoading } = useGetDoctorsQuery();
    const { data: patients, isLoading: patientsLoading } = useGetPatientsQuery({ limit: 1 });
    const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({ limit: 5 });

    const recentLogs = auditLogs?.data ?? [];

    return (
        <div className="space-y-8">
            <OverviewHeader
                user={user}
                subtitle="Monitor branch performance, staff activity, doctors, unified patients, and system audit logs."
            />

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    label="Active branches"
                    value={branches?.data?.length ?? 0}
                    hint="Multi-branch network"
                    loading={branchesLoading}
                />
                <KpiCard
                    label="Doctors"
                    value={doctors?.data?.length ?? 0}
                    hint="Registered specialists"
                    loading={doctorsLoading}
                />
                <KpiCard
                    label="Patients"
                    value={patients?.meta?.total ?? patients?.data?.length ?? 0}
                    hint="Unified patient profiles"
                    loading={patientsLoading}
                />
                <KpiCard
                    label="Audit events"
                    value={auditLogs?.meta?.total ?? recentLogs.length}
                    hint="Immutable activity log"
                    loading={auditLoading}
                />
            </section>

            <section className="rounded-2xl border border-border bg-card">
                <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
                    <div>
                        <h2 className="text-[15px] font-medium text-foreground">
                            Recent audit activity
                        </h2>
                        <p className="text-[12.5px] text-muted-foreground">
                            Latest recorded actions across branches
                        </p>
                    </div>
                    <Link
                        href="/dashboard/audit-logs"
                        className="text-[13px] font-medium text-primary hover:text-brand-hover"
                    >
                        View all
                    </Link>
                </div>

                {auditLoading ? (
                    <div className="space-y-3 p-5">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Skeleton key={index} className="h-10 w-full rounded-lg" />
                        ))}
                    </div>
                ) : recentLogs.length === 0 ? (
                    <p className="px-5 py-8 text-center text-[13.5px] text-muted-foreground">
                        No audit events recorded yet.
                    </p>
                ) : (
                    <ul className="divide-y divide-border">
                        {recentLogs.map((log) => (
                            <li
                                key={log.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-[13.5px]"
                            >
                                <div className="min-w-0">
                                    <p className="truncate font-medium text-foreground">
                                        {log.action.replaceAll("_", " ")} · {log.entity}
                                    </p>
                                    <p className="truncate text-[12.5px] text-muted-foreground">
                                        {log.user?.name || "System"}
                                        {log.branch?.name ? ` · ${log.branch.name}` : ""}
                                        {log.reason ? ` — ${log.reason}` : ""}
                                    </p>
                                </div>
                                <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
                                    {log.createdAt.slice(0, 10)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <QuickActionGrid
                actions={[
                    {
                        title: "Branches",
                        description: "Manage locations and inspect branch summaries.",
                        href: "/dashboard/branches",
                    },
                    {
                        title: "Doctors",
                        description: "Manage specialist profiles, schedules, and exceptions.",
                        href: "/dashboard/doctors",
                    },
                    {
                        title: "Billing",
                        description: "Track invoices, payments, refunds, and revenue.",
                        href: "/dashboard/billing",
                    },
                    {
                        title: "Audit logs",
                        description: "Review immutable records of critical system changes.",
                        href: "/dashboard/audit-logs",
                    },
                ]}
            />
        </div>
    );
}

const ROLE_VIEWS: Record<UserRole, (props: { user: TUser }) => React.JSX.Element> = {
    PATIENT: PatientOverview,
    DOCTOR: ClinicalOverview,
    RECEPTIONIST: ClinicalOverview,
    LAB_TECHNICIAN: LabOverview,
    LAB_MANAGER: LabOverview,
    ACCOUNTANT: AccountantOverview,
    ADMIN: AdminOverview,
    SUPER_ADMIN: AdminOverview,
};

export function OverviewContent() {
    const user = useAppSelector(currentUser);
    if (!user) return null;

    const RoleView = ROLE_VIEWS[user.role] ?? PatientOverview;
    return <RoleView user={user} />;
}
