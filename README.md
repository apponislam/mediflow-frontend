# MediFlow Frontend

Frontend web application for **MediFlow** — a multi-branch healthcare and diagnostic center platform designed to streamline doctor appointments, real-time queue visibility, unified patient records, diagnostic lab reporting, and clinic operations.

Built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **Tailwind CSS v4**, and **Redux Toolkit (RTK Query)**.

---

## Key Features

- **Design System & Brand Identity**
  - Warm Alabaster (`#faf9f6`) and Deep Botanical Forest (`#134a42`) palette with semantic tokens in `app/globals.css` (light and dark modes).
  - Responsive sticky `Header` with active-route underline, mobile full-height sheet, signed-in account dropdown, and hydration-safe skeleton loading.
  - Full-width container-query `mediflow` wordmark in `Footer`.
  - Custom brand icons: `app/favicon.ico`, `app/icon.svg`, `app/icon.tsx`, and `app/apple-icon.tsx`.
- **Public Site (`app/(root)/`)**
  - Editorial home page composed from modular Server Components (`HeroSection`, `PillarsSection`, `SpecialtiesSection`, `BranchesSection`, `ProcessSection`).
  - `Terms & Conditions` (`/terms`) and `Privacy Policy` (`/privacy`) using a shared `LegalPage` component.
  - Project-wide custom `404` page (`app/not-found.tsx`).
- **Authentication (`app/(auth)/`)**
  - Split editorial `AuthShell` layout with reusable form primitives (`FormField`, `PasswordInput` with strength indicator, `OtpInput` 6-box pasteable input, `FormAlert`, `AuthSubmitButton`).
  - Full integration with `mediflow-backend` for registration (displays generated unified `patientCode`), login, forgot password, password reset, email verification, and resend verification.
  - Backend email link aliases supported at both `/auth/verify-email` ↔ `/verify-email` and `/auth/reset-password` ↔ `/reset-password`.
- **Complete RTK Query API Layer (`redux/features/`)**
  - Shared `baseApi` with automatic Bearer token injection, HttpOnly cookie credentials, single-flight token refresh on `401`, and typed `CommonResponse` / `TMeta` wrappers aligned with `mediflow-backend`.
  - Endpoints covering all 10 backend modules: `auth`, `branches`, `patients`, `doctors`, `appointments`, `queue`, `diagnostics`, `billing`, `notifications`, and `audit-logs`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16.5 (App Router, Turbopack, Cache Components) |
| UI | React 19, TypeScript 5, Tailwind CSS v4, shadcn (`@base-ui/react`), Lucide Icons |
| State & Data Fetching | Redux Toolkit, RTK Query, `redux-persist` |
| Tooling | ESLint 10 (`eslint-config-next`) |

---

## Project Structure

```text
mediflow-frontend/
├── app/
│   ├── (auth)/                  # Auth layout & routes (login, register, forgot/reset password, verify email/otp)
│   │   ├── auth/
│   │   ├── reset-password/      # Direct alias for backend reset links
│   │   └── verify-email/        # Direct alias for backend verification links
│   ├── (dashboard)/             # Reserved for role-based dashboards
│   ├── (root)/                  # Public layout (Header + Footer) & pages (/, /privacy, /terms)
│   ├── apple-icon.tsx
│   ├── favicon.ico
│   ├── globals.css              # Tailwind v4 theme & semantic color tokens
│   ├── icon.svg
│   ├── icon.tsx
│   ├── layout.tsx               # Root shell with fonts, metadata & ReduxProvider
│   └── not-found.tsx            # Global 404 page
├── components/
│   ├── auth/                    # Reusable auth shell, primitives, validators & forms
│   ├── home/                    # Landing page sections
│   ├── providers/               # Client providers (ReduxProvider)
│   ├── ui/                      # Shared UI primitives (button, skeleton)
│   ├── Footer.tsx
│   ├── Header.tsx
│   └── LegalPage.tsx
└── redux/
    ├── api/
    │   ├── baseApi.ts           # RTK Query base query with single-flight token refresh
    │   ├── getApiErrorMessage.ts
    │   └── types.ts             # CommonResponse & TMeta matching backend sendResponse
    ├── features/
    │   ├── appointment/appointmentApi.ts
    │   ├── auditLog/auditLogApi.ts
    │   ├── auth/
    │   │   ├── authApi.ts
    │   │   └── authSlice.ts
    │   ├── billing/billingApi.ts
    │   ├── branch/branchApi.ts
    │   ├── diagnostic/diagnosticApi.ts
    │   ├── doctor/doctorApi.ts
    │   ├── notification/notificationApi.ts
    │   ├── patient/patientApi.ts
    │   └── queue/queueApi.ts
    ├── hooks.ts
    ├── storage.ts
    └── store.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm** (comes with Node.js)
- Running instance of **`mediflow-backend`** (default: `http://localhost:5000`)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Base URL of the mediflow-backend server (with or without /api/v1)
NEXT_PUBLIC_API_URL=http://localhost:5000
```

> `baseApi.ts` normalizes trailing slashes and avoids duplicating `/api/v1`.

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

## Key Routes

| Route | Description |
| :--- | :--- |
| `/` | Public home page |
| `/auth/login` | Sign in with email and password |
| `/auth/register` | Patient registration (creates unified `patientCode`) |
| `/auth/forgot-password` | Request a password reset email link |
| `/auth/reset-password` *(and `/reset-password`)* | Reset password using `?token=` |
| `/auth/verify-email` *(and `/verify-email`)* | Verify email address using `?token=` |
| `/auth/verify-otp` | 6-box pasteable OTP UI (ready for future OTP backend routes) |
| `/terms` | Terms & Conditions |
| `/privacy` | Privacy Policy |

---

## Deployment Notes

- Set `NEXT_PUBLIC_API_URL` in your hosting platform to your deployed `mediflow-backend` URL.
- Ensure `CLIENT_URL` on the backend matches the deployed frontend origin for CORS and email verification/reset links.
- If frontend and backend are hosted on **different root domains** (for example, `vercel.app` and `onrender.com`), configure the backend refresh cookie with `sameSite: "none"` and `secure: true` over HTTPS.
- All sample patient data, branch addresses, and medical records shown in this application are fictional.

---

## Contact

- **Email:** mediflow@apponislam.com
- **Phone:** +8801722779803
