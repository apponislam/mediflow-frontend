# Cloudflare Tunnel Setup — MediFlow

This guide documents how to expose the **MediFlow frontend** and **backend** locally through Cloudflare Tunnel (`cloudflared`) using:

- **Frontend:** `https://mediflow.apponislam.top` → `http://localhost:3000`
- **Backend API:** `https://mediflowapi.apponislam.top` → `http://localhost:5000`

---

## 1. Architecture Overview

```text
Browser (HTTPS)
 ├── https://mediflow.apponislam.top    ──┐
 │                                        ├── Cloudflare Edge ── cloudflared ──┬── http://localhost:3000  (Next.js frontend)
 └── https://mediflowapi.apponislam.top ──┘                                     └── http://localhost:5000  (Express API)
```

Because both hostnames share the same registrable domain (`apponislam.top`) and use HTTPS at Cloudflare's edge, cookies and cross-subdomain API calls work cleanly once environment variables match the public URLs.

---

## 2. Cloudflare Tunnel Configuration (`config.yml`)

Edit your `cloudflared` config file (typically `%USERPROFILE%\.cloudflared\config.yml` on Windows or `~/.cloudflared/config.yml` on Linux/macOS):

```yaml
tunnel: <YOUR_TUNNEL_ID>
credentials-file: <PATH_TO_CREDENTIALS_JSON>

ingress:
  - hostname: mediflow.apponislam.top
    service: http://localhost:3000

  - hostname: mediflowapi.apponislam.top
    service: http://localhost:5000

  # Required catch-all rule at the end
  - service: http_status:404
```

### Validate & Route DNS

```powershell
# Validate config syntax
cloudflared tunnel ingress validate

# Create CNAME DNS records (only needed once per hostname)
cloudflared tunnel route dns <TUNNEL_NAME_OR_ID> mediflow.apponislam.top
cloudflared tunnel route dns <TUNNEL_NAME_OR_ID> mediflowapi.apponislam.top
```

### Start the Tunnel

```powershell
cloudflared tunnel run <TUNNEL_NAME_OR_ID>
```

> **Note:** `cloudflared` supports WebSocket upgrades automatically (both Socket.IO and Next.js HMR). No extra `Upgrade`/`Connection` header rules are required in `config.yml`.

---

## 3. Environment Variables

### Frontend (`mediflow-frontend/.env.local`)

Update `NEXT_PUBLIC_API_URL` so the browser calls the public API tunnel instead of `http://localhost:5000` (which fails for remote visitors and triggers HTTPS mixed-content blocks):

```env
# Base URL of the mediflow-backend server (without trailing /api/v1)
NEXT_PUBLIC_API_URL=https://mediflowapi.apponislam.top
```

> `redux/api/baseApi.ts` strips trailing slashes and appends `/api/v1` automatically.
> **Important:** In production mode (`next build && next start`), `NEXT_PUBLIC_*` values are baked in at **build time**. Rebuild after changing `.env.local`.

### Backend (`mediflow-backend/.env`)

Update the public URL variables to match the tunnel hostnames:

```env
PORT=5000
NODE_ENV=production   # or development while actively coding

SERVER_URL=https://mediflowapi.apponislam.top
CLIENT_URL=https://mediflow.apponislam.top
```

Why each variable matters:
- `CLIENT_URL` is added to CORS `allowedOrigins` in `mediflow-backend/src/app.ts` (`[config.client_url, "http://localhost:3000"]` with `credentials: true`).
- `CLIENT_URL` is also used when generating email verification and password reset links.
- `SERVER_URL` represents the backend's public origin.

### Cookie Behavior (`refreshToken`)

`mediflow-backend/src/app/modules/auth/auth.controllers.ts` configures the `refreshToken` cookie as:

```ts
const COOKIE_BASE_OPTIONS = {
    httpOnly: true,
    secure: config.node_env === "production",
    sameSite: (config.node_env === "production" ? "none" : "lax") as "none" | "lax",
};
```

- Because `mediflow.apponislam.top` and `mediflowapi.apponislam.top` are **same-site** (`apponislam.top`) and served over **HTTPS**, cookies work in both `development` (`sameSite: "lax"`) and `production` (`secure: true`, `sameSite: "none"`).
- Always restart the backend after editing `.env`.

---

## 4. Next.js Dev Origin Config (`next.config.ts`)

Next.js 16 blocks cross-origin requests to dev endpoints (including `/_next/hmr` WebSocket upgrades) unless the hostname is explicitly allowed.

`mediflow-frontend/next.config.ts` already includes:

```ts
const nextConfig: NextConfig = {
  allowedDevOrigins: ["mediflow.apponislam.top"],
  // ...
};
```

Enter **hostnames only** — no `https://` and no port. Restart `next dev` after editing `next.config.ts`.

---

## 5. Recommended Run Modes

### Option A: Production / Demo Mode (Recommended for Live Tunnel)

Best for sharing the tunnel URL with others, avoiding HMR WebSocket noise, and getting fast page loads.

```powershell
# Terminal 1 — Backend (in mediflow-backend/)
npm run build
npm run start

# Terminal 2 — Frontend (in mediflow-frontend/)
npm run build
npm run start

# Terminal 3 — Cloudflare Tunnel
cloudflared tunnel run <TUNNEL_NAME_OR_ID>
```

> In production mode, Next.js does **not** open `/_next/hmr` WebSockets at all.

### Option B: Development Mode (Live Editing via Tunnel)

Use this only when you want live reload over `https://mediflow.apponislam.top`:

```powershell
# Terminal 1 — Backend (in mediflow-backend/)
npm run dev

# Terminal 2 — Frontend (in mediflow-frontend/)
npm run dev

# Terminal 3 — Cloudflare Tunnel
cloudflared tunnel run <TUNNEL_NAME_OR_ID>
```

Make sure `allowedDevOrigins: ["mediflow.apponislam.top"]` is present in `next.config.ts` and `next dev` was restarted after adding it.

---

## 6. Cloudflare Dashboard Checklist

In the Cloudflare dashboard for `apponislam.top`:

1. **SSL/TLS → Overview:** Set mode to **Full** or **Full (strict)** (avoid *Flexible*, which can cause redirect loops or insecure cookie issues).
2. **Network → WebSockets:** Keep **ON** (enabled by default on Cloudflare).
3. **Caching (optional):** Bypass cache for API requests on `mediflowapi.apponislam.top` so authenticated responses are never cached at the edge (add a Cache Rule matching hostname `mediflowapi.apponislam.top` → *Bypass cache*).
4. **Access / Bot Fight Mode (if enabled):** Make sure API calls from `mediflow.apponislam.top` to `mediflowapi.apponislam.top` are not challenged by CAPTCHAs or bot challenges.

---

## 7. Backend Rate Limiting & Proxy Note

Currently, `mediflow-backend/src/app.ts` does not enable `trust proxy`, and `src/app/middlewares/rateLimit.ts` keys limits by:

```ts
const key = req.ip || req.socket.remoteAddress || "unknown";
```

When running behind Cloudflare Tunnel, every request reaches Express from `127.0.0.1`, so **all users share one rate-limit bucket** (`15` auth requests / `15` min, `300` API requests / `15` min).

If multiple users test the tunnel simultaneously and hit `429 Too Many Requests`, add this to `mediflow-backend/src/app.ts` before registering routes:

```ts
app.set("trust proxy", 1);
```

---

## 8. Verification Commands

Run these checks after starting backend, frontend, and `cloudflared`:

```powershell
# 1. Backend health endpoint
curl https://mediflowapi.apponislam.top/health

# 2. Backend Swagger docs (open in browser)
#    https://mediflowapi.apponislam.top/api/docs

# 3. Verify CORS allows the frontend origin
curl -i -X OPTIONS https://mediflowapi.apponislam.top/api/v1/auth/login `
  -H "Origin: https://mediflow.apponislam.top" `
  -H "Access-Control-Request-Method: POST" `
  -H "Access-Control-Request-Headers: Content-Type"

# 4. Frontend responds
curl -I https://mediflow.apponislam.top
```

Expected on step 3: `Access-Control-Allow-Origin: https://mediflow.apponislam.top` and `Access-Control-Allow-Credentials: true`.

---

## 9. Troubleshooting

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| `wss://mediflow.apponislam.top/_next/hmr` failed | Running `next dev` without `allowedDevOrigins` or without restarting after editing `next.config.ts`; or stale browser tab | Confirm `allowedDevOrigins: ["mediflow.apponislam.top"]` in `next.config.ts`, restart `next dev`, and hard-refresh. Or switch to `npm run build && npm run start` (removes HMR completely). |
| Browser blocks API calls (CORS error) | Backend `CLIENT_URL` doesn't match `https://mediflow.apponislam.top` | Set `CLIENT_URL=https://mediflow.apponislam.top` in `mediflow-backend/.env` and restart the backend. |
| Frontend still calls `http://localhost:5000` | `NEXT_PUBLIC_API_URL` not updated or frontend wasn't rebuilt | Set `NEXT_PUBLIC_API_URL=https://mediflowapi.apponislam.top` in `mediflow-frontend/.env.local`, then restart `dev` or re-run `npm run build && npm run start`. |
| Logged out on page refresh | Cookie blocked or Cloudflare SSL/TLS set incorrectly | Use Cloudflare SSL/TLS **Full** / **Full (strict)**, confirm `credentials: "include"` and matching `https://` URLs. |
| Email verify/reset links open `localhost:3000` | Backend `CLIENT_URL` still set to localhost | Update `CLIENT_URL=https://mediflow.apponislam.top` and restart the backend. |
| `429 Too Many Requests` for everyone | `trust proxy` not enabled on Express behind `cloudflared` | Add `app.set("trust proxy", 1);` in `mediflow-backend/src/app.ts` and restart. |
| `502 Bad Gateway` from Cloudflare | Local service on port `3000` or `5000` isn't running or crashed | Start the backend (`5000`) and frontend (`3000`) and verify locally with `curl http://localhost:5000/health` and `curl -I http://localhost:3000`. |
