# MediFlow Frontend

Frontend web application for **MediFlow** — a multi-branch healthcare and diagnostic center platform for doctor appointments, live queue visibility, unified patient records, diagnostic lab workflows, billing, audit trails, and role-based clinic operations.

Built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **Tailwind CSS v4**, and **Redux Toolkit (RTK Query)**.

---

## Live Links

| Service | URL |
| :--- | :--- |
| **Frontend App** | https://mediflow.apponislam.top |
| **Backend API** | https://mediflowapi.apponislam.top |
| **API Docs (Swagger)** | https://mediflowapi.apponislam.top/api/docs |
| **Health Check** | https://mediflowapi.apponislam.top/health |

---

## Key Features

### Design System & Brand Identity
- Warm Alabaster (`#faf9f6`) and Deep Botanical Forest (`#134a42`) editorial palette with semantic CSS tokens in `app/globals.css` (including matte pine footer tokens and dark mode support).
- Responsive sticky `Header` with fixed height (no scroll-shrink flicker), active-route underline, full-height mobile sheet, signed-in account dropdown (`UserMenu`), formatted display names (`Md. Appon Islam` → `Md. Appon`, `Appon Islam` → `Appon`), and hydration-safe skeleton loading.
- Full-width container-query `mediflow` wordmark in `Footer`.
- Custom brand icons: `app/favicon.ico`, `app/icon.svg`, `app/icon.tsx`, and `app/apple-icon.tsx`.
- Global `cursor: pointer` styling on enabled interactive elements, plus custom accessible modals and inline alerts (no browser `alert()`, `confirm()`, or `prompt()` dialogs).

### Public Site (`app/(root)/`)
- Modular editorial landing page (`HeroSection`, `PillarsSection`, `SpecialtiesSection`, `BranchesSection`, `ProcessSection`).
- Live backend-connected public pages:
  - **Doctors directory** (`/doctors`) — search and filter specialists by branch, view fees, and jump straight to booking.
  - **Appointment booking** (`/appointments/book`) — patient-facing slot booking connected to branch and doctor schedules.
  - **Diagnostics catalog** (`/diagnostics`) — searchable lab test catalog with sample type, turnaround hours, and transparent pricing.
  - **Live queue board** (`/queue`) — real-time branch queue tracking.
  - **Branches** (`/branches`) — multi-branch locations, contact details, and quick booking links.
  - **Lab reports** (`/reports`) — patient report access and guidance.
- Legal pages (`Terms & Conditions` at `/terms`, `Privacy Policy` at `/privacy`) using a shared `LegalPage` component.
- Project-wide custom `404` page (`app/not-found.tsx`).

### Authentication (`app/(auth)/`)
- Split editorial `AuthShell` with reusable form primitives (`FormField`, `PasswordInput` with strength bar, pasteable 6-box `OtpInput`, `FormAlert`, `AuthSubmitButton`, and `validation.ts`).
- Full `mediflow-backend` integration:
  - Patient registration (`/auth/register`) displaying the generated unified `patientCode` and resend-verification action.
  - Sign in (`/auth/login`) with HttpOnly refresh cookie + Bearer access token hydration.
  - Forgot password (`/auth/forgot-password`) and password reset (`/auth/reset-password` and alias `/reset-password`).
  - Email verification (`/auth/verify-email` and alias `/verify-email`).
  - 6-box pasteable OTP UI (`/auth/verify-otp`) ready for future OTP endpoints.

### Role-Based Dashboard (`app/(dashboard)/dashboard/`)
- Supports all **8 roles**: `SUPER_ADMIN`, `ADMIN`, `DOCTOR`, `RECEPTIONIST`, `LAB_TECHNICIAN`, `LAB_MANAGER`, `ACCOUNTANT`, and `PATIENT`.
- **Collapsible sidebar (`app-sidebar.tsx`)** with smooth desktop rail collapse (`w-64` ↔ `w-18`), custom 3-line toggle icon, mobile drawer, role-filtered navigation groups, unread notification badge, and bottom account card.
- **Role protection (`role-guard.tsx`)** and **dashboard-scoped 404** (`app/(dashboard)/dashboard/not-found.tsx` + `[...slug]/page.tsx`).
- **Role-tailored overview (`overview-content.tsx`)** powered by `GET /dashboard/overview` for management (`SUPER_ADMIN`, `ADMIN`, `ACCOUNTANT`), plus dedicated views for patients, clinical staff, and lab teams.
- **13 operational modules:**
  - **Appointments** (`/dashboard/appointments`) — booking, status updates, filtering, and pagination.
  - **Live queue** (`/dashboard/queue`) — queue check-in, calling, and real-time status flow.
  - **Doctors** (`/dashboard/doctors`) — create doctor accounts and specialist profiles, manage recurring chamber schedules, and trigger emergency schedule exceptions with patient notifications.
  - **Patients** (`/dashboard/patients`) — unified MRN directory, walk-in registration, edit profiles, search, and pagination.
  - **Test catalog** (`/dashboard/diagnostics`) — browse and create shared diagnostic tests.
  - **Lab orders** (`/dashboard/lab-orders`) — create orders, look up by order ID, manage samples, and update processing stages.
  - **My reports** (`/dashboard/reports`) — patient report viewing and authenticated PDF blob downloads.
  - **Billing** (`/dashboard/billing`) — invoices, partial/full payments, status filtering, and pagination.
  - **Branches** (`/dashboard/branches`) — create and update branches (branch codes such as `DHA-01` are auto-generated by the backend) with active/inactive toggle.
  - **Staff** (`/dashboard/staff`) — live staff directory (`GET /auth/staff`) with search (`name`, `email`, `phone`), role/branch/status filters, pagination, role-restricted account creation (`ADMIN` creation limited to `SUPER_ADMIN`), and soft-delete with confirmation modal.
  - **Audit logs** (`/dashboard/audit-logs`) — read-only trail with action/entity filters, detail inspection modal, and pagination.
  - **Notifications** (`/dashboard/notifications`) — unread counts, mark-as-read, mark-all-read, and pagination.
  - **Settings** (`/dashboard/settings`) — profile editing, password change, email update request, and account deactivation.

### Scalable O(1) Pagination (`components/dashboard/shared/`)
- **`Pagination.tsx`** engineered for datasets from 2 pages to **1,000,000+ rows**:
  - Automatically hides when `total <= 0` or `totalPages <= 1`.
  - Constant **7-slot sliding window** with ellipses (e.g., `1 … 24,999 25,000 25,001 … 50,000`) running in O(1) time and memory.
  - Direct **`Go to`** numeric page jump input shown when `totalPages > 7`, safely clamped to `[1, totalPages]`.
  - Locale-formatted range summary (`Showing 1–20 of 1,000,000`), mobile-compact indicator, `tabular-nums`, and accessible ARIA labels.
- **`paginate.ts`** (`paginateArray`) mirrors the backend `TMeta` contract so catalog and public directories (`doctors`, `branches`, `diagnostics`) use the exact same `<Pagination>` component.

### RTK Query API Layer (`redux/`)
- Shared `baseApi` with automatic Bearer token injection, `credentials: "include"`, single-flight refresh token rotation on `401`, forced-revocation handling, and `parseApiError` error normalization.
- Typed `CommonResponse<T>` and `TMeta` aligned verbatim with `mediflow-backend`'s `sendResponse`.
- **11 feature API modules:** `auth`, `branch`, `patient`, `doctor`, `appointment`, `queue`, `diagnostic`, `billing`, `notification`, `auditLog`, and `dashboard`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16.5 (App Router, Turbopack, Cache Components, Partial Prefetching) |
| UI | React 19, TypeScript 5, Tailwind CSS v4, shadcn (`@base-ui/react`), Lucide Icons |
| State & Data Fetching | Redux Toolkit, RTK Query, `redux-persist` |
| Tooling | ESLint 10 (`eslint-config-next`) |

---

## Dashboard Role Access Matrix

| Route | Allowed Roles |
| :--- | :--- |
| `/dashboard` | All roles |
| `/dashboard/notifications` | All roles |
| `/dashboard/settings` | All roles |
| `/dashboard/appointments` | `SUPER_ADMIN`, `ADMIN`, `DOCTOR`, `RECEPTIONIST`, `PATIENT` |
| `/dashboard/queue` | `SUPER_ADMIN`, `ADMIN`, `DOCTOR`, `RECEPTIONIST`, `PATIENT` |
| `/dashboard/doctors` | `SUPER_ADMIN`, `ADMIN`, `DOCTOR`, `RECEPTIONIST` |
| `/dashboard/patients` | All staff roles (excludes `PATIENT`) |
| `/dashboard/diagnostics` | `SUPER_ADMIN`, `ADMIN`, `LAB_MANAGER`, `LAB_TECHNICIAN`, `DOCTOR`, `RECEPTIONIST` |
| `/dashboard/lab-orders` | `SUPER_ADMIN`, `ADMIN`, `LAB_MANAGER`, `LAB_TECHNICIAN`, `DOCTOR`, `RECEPTIONIST` |
| `/dashboard/reports` | `PATIENT` |
| `/dashboard/billing` | `SUPER_ADMIN`, `ADMIN`, `ACCOUNTANT`, `RECEPTIONIST`, `PATIENT` |
| `/dashboard/branches` | `SUPER_ADMIN`, `ADMIN`, `ACCOUNTANT` |
| `/dashboard/staff` | `SUPER_ADMIN`, `ADMIN` |
| `/dashboard/audit-logs` | `SUPER_ADMIN`, `ADMIN` |

---

## Project Structure

```text
mediflow-frontend/
├── app/
│   ├── (auth)/
│   │   ├── auth/                # login, register, forgot-password, reset-password, verify-email, verify-otp
│   │   ├── reset-password/      # Direct alias for backend reset links
│   │   └── verify-email/        # Direct alias for backend verification links
│   ├── (dashboard)/
│   │   ├── dashboard/           # 13 role-based modules + overview + scoped not-found + [...slug]
│   │   └── layout.tsx
│   ├── (root)/
│   │   ├── appointments/book/
│   │   ├── branches/
│   │   ├── diagnostics/
│   │   ├── doctors/
│   │   ├── privacy/
│   │   ├── queue/
│   │   ├── reports/
│   │   ├── terms/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── apple-icon.tsx
│   ├── favicon.ico
│   ├── globals.css
│   ├── icon.svg
│   ├── icon.tsx
│   ├── layout.tsx
│   └── not-found.tsx
├── components/
│   ├── auth/                    # AuthShell, primitives, validation.ts & forms/ (no barrel index.ts)
│   ├── dashboard/
│   │   ├── modules/             # 13 feature views (Appointments, AuditLogs, Billing, Branches, etc.)
│   │   ├── shared/              # DataTable, Pagination, paginate.ts, Modal, FilterBar, PageHeader, etc.
│   │   ├── app-sidebar.tsx
│   │   ├── dashboard-shell.tsx
│   │   ├── nav-config.ts
│   │   ├── overview-content.tsx
│   │   └── role-guard.tsx
│   ├── home/                    # Landing page sections
│   ├── providers/               # ReduxProvider
│   ├── public/                  # Public Doctors, Diagnostics, Queue, Branches, Reports & Booking views
│   ├── ui/                      # button, skeleton
│   ├── Footer.tsx
│   ├── Header.tsx
│   └── LegalPage.tsx
├── lib/
│   └── formatName.ts
├── redux/
│   ├── api/                     # baseApi.ts, getApiErrorMessage.ts, types.ts
│   ├── features/                # 11 RTK Query *Api.ts modules + auth/authSlice.ts
│   ├── hooks.ts
│   ├── storage.ts
│   └── store.ts
├── CLOUDFLARE_TUNNEL.md         # Full Cloudflare Tunnel setup, CORS, env & troubleshooting guide
├── LICENSE                      # MIT License
└── next.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+
- **npm**
- Running instance of **`mediflow-backend`** (default: `http://localhost:5000`)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and set the backend API URL (without trailing `/api/v1`):

```env
# Local development
NEXT_PUBLIC_API_URL=http://localhost:5000

# Example with Cloudflare Tunnel / deployed API
# NEXT_PUBLIC_API_URL=https://mediflowapi.apponislam.top
```

> `redux/api/baseApi.ts` strips trailing slashes and appends `/api/v1` automatically. Restart `next dev` (or rebuild for `next start`) after changing `.env.local`.

### 3. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server with Turbopack |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the project |

---

## Cloudflare Tunnel & Deployment

For running MediFlow behind Cloudflare Tunnel (including exact `config.yml`, CORS, cookies, `allowedDevOrigins`, `trust proxy`, and troubleshooting), see **[CLOUDFLARE_TUNNEL.md](./CLOUDFLARE_TUNNEL.md)**.

Key deployment checks:
- Set `NEXT_PUBLIC_API_URL` to your deployed `mediflow-backend` URL (baked in at build time for `next build`).
- Set `CLIENT_URL` on the backend to match the deployed frontend origin for CORS and email verification/reset links.
- Add any custom remote dev hostname to `allowedDevOrigins` in `next.config.ts` (hostname only, without `https://` or port).
- If frontend and backend use different root domains, configure backend refresh cookies with `sameSite: "none"` and `secure: true` over HTTPS.
- All sample patient data, branch addresses, and medical records are fictional demonstration data.

---

## License

Licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 Appon Islam.

---

## Contact

- **Email:** mediflow@apponislam.com
- **Phone:** +8801722779803
