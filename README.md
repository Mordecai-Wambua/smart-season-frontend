# SmartSeason — Field Monitoring System (Frontend Client)

A role-driven **Next.js 16 (App Router)** web application written in **TypeScript** for monitoring agricultural fields, crop stages, and field-agent issue reports — powered by **TanStack Query v5**, **NextAuth.js**, and a typed Axios service layer.

> **Companion Backend:** [`smart-season-backend`](https://github.com/Mordecai-Wambua/smart-season-backend) (Django 6, DRF, PostgreSQL, SimpleJWT)

---

## System Architecture

```mermaid
flowchart LR
    User["Admin / Field Agent"] --> Next["Next.js 16 App Router\n(standalone build)"]
    Next --> NextAuth["NextAuth.js Credentials Provider\n/api/auth/[...nextauth]"]
    NextAuth -->|POST /auth/jwt/create/ + /users/me/| Django["SmartSeason Django API"]
    Next --> TQ["TanStack React Query v5\n(Cache · Pagination · Invalidation)"]
    TQ --> Services["Typed API Services\nlib/api/services/{auth,dashboard,fields,updates}"]
    Services -->|Axios + Bearer JWT| Django
```

---

## Architecture & Tech Design Decisions

1. **Server-Mediated JWT Sessions via NextAuth.js**
   - `app/api/auth/[...nextauth]/route.ts` uses a custom `CredentialsProvider` that exchanges credentials with Django's `/api/auth/jwt/create/`, fetches the user's `role` (`ADMIN` | `FIELD_AGENT`) from `/api/auth/users/me/`, and stores the JWT pair + role inside NextAuth's encrypted session token (`types/next-auth.d.ts` extends the session types safely).
   - Supports client-triggered session token updates (`trigger === "update"`) without forcing re-login.

2. **TanStack React Query v5 for Server State**
   - Replaces manual `useEffect` fetching and heavy global state stores with declarative caching, automatic background revalidation, and targeted `queryClient.invalidateQueries()` after field/update mutations.
   - Uses `keepPreviousData` during directory pagination and debounced search input to avoid UI flicker and redundant backend requests.

3. **Clean Typed API Service Layer**
   - All backend calls are isolated behind `lib/api/client.ts` (centralized Axios instance + `setAuthToken` helper) and domain-scoped service modules (`auth.ts`, `dashboard.ts`, `fields.ts`, `updates.ts`) with shared TypeScript interfaces (`lib/api/types.ts`), keeping UI components decoupled from HTTP details.

4. **Standalone Production Output**
   - Configured with `output: "standalone"` in `next.config.ts` for lean containerized deployments alongside the Django backend.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Data Fetching:** TanStack React Query v5, Axios
- **Authentication:** NextAuth.js v4 (custom JWT Credentials provider)

---

## Project Structure

```text
smart-season-frontend/
├── app/
│   ├── (auth)/               # Login & Registration route group
│   ├── api/auth/[...nextauth]/route.ts
│   ├── dashboard/            # Overview dashboard, fields directory, detail & creation pages
│   └── providers.tsx         # QueryClient & Session providers
├── components/
│   └── StatusBadge.tsx
├── lib/api/
│   ├── client.ts             # Axios instance + Bearer token helper
│   ├── types.ts              # Shared TypeScript API contracts
│   └── services/             # auth.ts, dashboard.ts, fields.ts, updates.ts
├── types/next-auth.d.ts      # Typed NextAuth JWT/Session augmentation
├── next.config.ts            # output: "standalone"
└── package.json
```

---

## Local Setup

### Prerequisites
- Node.js 20+
- Running instance of [`smart-season-backend`](https://github.com/Mordecai-Wambua/smart-season-backend)

### 1. Clone & Install
```bash
git clone https://github.com/Mordecai-Wambua/smart-season-frontend.git
cd smart-season-frontend
npm install
```

### 2. Configure `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-nextauth-key
```

### 3. Run Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.
