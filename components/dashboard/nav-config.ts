import type { LucideIcon } from "lucide-react";
import {
    Activity,
    Bell,
    Building2,
    CalendarCheck,
    FileCheck2,
    FlaskConical,
    LayoutDashboard,
    ReceiptText,
    Settings,
    ShieldCheck,
    Stethoscope,
    TestTube2,
    UserPlus,
    Users,
} from "lucide-react";
import type { UserRole } from "@/redux/features/auth/authSlice";

export type DashboardNavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    roles: readonly UserRole[];
    exact?: boolean;
    badgeKey?: "notifications";
};

export type DashboardNavGroup = {
    title: string;
    items: readonly DashboardNavItem[];
};

const ALL_ROLES: readonly UserRole[] = [
    "SUPER_ADMIN",
    "ADMIN",
    "DOCTOR",
    "RECEPTIONIST",
    "LAB_TECHNICIAN",
    "LAB_MANAGER",
    "ACCOUNTANT",
    "PATIENT",
];

const STAFF_ROLES: readonly UserRole[] = [
    "SUPER_ADMIN",
    "ADMIN",
    "DOCTOR",
    "RECEPTIONIST",
    "LAB_TECHNICIAN",
    "LAB_MANAGER",
    "ACCOUNTANT",
];

export const ROLE_LABELS: Record<UserRole, string> = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Admin",
    DOCTOR: "Doctor",
    RECEPTIONIST: "Receptionist",
    LAB_TECHNICIAN: "Lab Technician",
    LAB_MANAGER: "Lab Manager",
    ACCOUNTANT: "Accountant",
    PATIENT: "Patient",
};

export const DASHBOARD_NAV_GROUPS: readonly DashboardNavGroup[] = [
    {
        title: "Overview",
        items: [
            {
                label: "Overview",
                href: "/dashboard",
                icon: LayoutDashboard,
                roles: ALL_ROLES,
                exact: true,
            },
            {
                label: "Notifications",
                href: "/dashboard/notifications",
                icon: Bell,
                roles: ALL_ROLES,
                badgeKey: "notifications",
            },
        ],
    },
    {
        title: "Clinical",
        items: [
            {
                label: "Appointments",
                href: "/dashboard/appointments",
                icon: CalendarCheck,
                roles: ["SUPER_ADMIN", "ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"],
            },
            {
                label: "Live queue",
                href: "/dashboard/queue",
                icon: Activity,
                roles: ["SUPER_ADMIN", "ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"],
            },
            {
                label: "Doctors",
                href: "/dashboard/doctors",
                icon: Stethoscope,
                roles: ["SUPER_ADMIN", "ADMIN", "DOCTOR", "RECEPTIONIST"],
            },
            {
                label: "Patients",
                href: "/dashboard/patients",
                icon: Users,
                roles: STAFF_ROLES,
            },
        ],
    },
    {
        title: "Diagnostics",
        items: [
            {
                label: "Test catalog",
                href: "/dashboard/diagnostics",
                icon: FlaskConical,
                roles: ["SUPER_ADMIN", "ADMIN", "LAB_MANAGER", "LAB_TECHNICIAN", "DOCTOR", "RECEPTIONIST"],
            },
            {
                label: "Lab orders",
                href: "/dashboard/lab-orders",
                icon: TestTube2,
                roles: ["SUPER_ADMIN", "ADMIN", "LAB_MANAGER", "LAB_TECHNICIAN", "DOCTOR", "RECEPTIONIST"],
            },
            {
                label: "My reports",
                href: "/dashboard/reports",
                icon: FileCheck2,
                roles: ["PATIENT"],
            },
        ],
    },
    {
        title: "Operations",
        items: [
            {
                label: "Billing",
                href: "/dashboard/billing",
                icon: ReceiptText,
                roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT", "RECEPTIONIST", "PATIENT"],
            },
            {
                label: "Branches",
                href: "/dashboard/branches",
                icon: Building2,
                roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
            },
            {
                label: "Staff",
                href: "/dashboard/staff",
                icon: UserPlus,
                roles: ["SUPER_ADMIN", "ADMIN"],
            },
            {
                label: "Audit logs",
                href: "/dashboard/audit-logs",
                icon: ShieldCheck,
                roles: ["SUPER_ADMIN", "ADMIN"],
            },
        ],
    },
    {
        title: "Account",
        items: [
            {
                label: "Settings",
                href: "/dashboard/settings",
                icon: Settings,
                roles: ALL_ROLES,
            },
        ],
    },
];

export function getNavGroupsForRole(role: UserRole): DashboardNavGroup[] {
    return DASHBOARD_NAV_GROUPS.map((group) => ({
        title: group.title,
        items: group.items.filter((item) => item.roles.includes(role)),
    })).filter((group) => group.items.length > 0);
}

export function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "MF";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
