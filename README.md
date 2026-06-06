# TaskFlow — Project & Task Management Dashboard

A modern, production-quality SaaS dashboard for managing projects and tasks. Built with Next.js 14, TypeScript, Tailwind CSS, and Redux Toolkit. **100% frontend — no backend, no database.**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 3.4 |
| State | Redux Toolkit + React-Redux |
| Forms | react-hook-form + Zod |
| Charts | Recharts |
| DnD | @hello-pangea/dnd |
| Animations | Framer Motion |
| Icons | Lucide React |
| Theme | next-themes |
| Utilities | clsx + tailwind-merge |

---

## Quick Start

```bash
# Clone / enter directory
cd task-management-app

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/login`.

### Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `tayyab@demo.com` | any password |
| Manager | `muhammad@demo.com` | any password |
| Member | `abdul@demo.com` | any password |

> Note: Any password works for demo accounts. New accounts can be registered via the Register page.

---

## Project Structure

```
task-management-app/
├── app/
│   ├── (auth)/               # Auth pages (login, register, forgot-password)
│   │   ├── layout.tsx        # Centered card layout
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (app)/                # Protected app pages
│   │   ├── layout.tsx        # Auth guard + MainLayout
│   │   ├── dashboard/page.tsx
│   │   ├── projects/
│   │   │   ├── page.tsx      # Projects grid + CRUD
│   │   │   └── [id]/page.tsx # Project detail + tasks
│   │   ├── tasks/page.tsx    # Board/table view
│   │   └── settings/page.tsx
│   ├── layout.tsx            # Root layout (Redux + ThemeProvider)
│   ├── page.tsx              # Redirect to /dashboard or /login
│   └── globals.css           # Tailwind + CSS variables
│
├── components/
│   ├── auth/                 # LoginForm, RegisterForm, ForgotPasswordForm
│   ├── common/               # EmptyState, ErrorBoundary, SearchInput, ThemeToggle
│   ├── dashboard/            # StatsCard, RecentActivity, charts
│   ├── layout/               # Sidebar, Navbar, MainLayout
│   ├── projects/             # ProjectCard, ProjectForm, ProjectFilters
│   ├── tasks/                # TaskCard, TaskForm, TaskTable, TaskBoard, TaskFilters
│   └── ui/                   # Button, Input, Select, Modal, Badge, Avatar, etc.
│
├── hooks/
│   ├── useAuth.ts            # Auth state + redirect + role helpers
│   ├── useProjects.ts        # Project selectors + filtered list
│   ├── useTasks.ts           # Task selectors + filtered/sorted list
│   └── useDebounce.ts        # Debounce hook for search
│
├── lib/
│   ├── cn.ts                 # clsx + tailwind-merge utility
│   ├── constants.ts          # Status/priority/role configs
│   ├── formatters.ts         # Date, truncate, initials helpers
│   ├── validators.ts         # Zod schemas
│   └── auth.ts               # localStorage + cookie token helpers
│
├── mock/
│   ├── users.json            # 8 demo users
│   ├── projects.json         # 10 projects (all statuses)
│   └── tasks.json            # 25 tasks (all statuses/priorities)
│
├── services/
│   ├── authService.ts        # Mock login/register/forgotPassword
│   ├── projectService.ts     # In-memory CRUD for projects
│   ├── taskService.ts        # In-memory CRUD for tasks
│   └── userService.ts        # User lookup
│
├── store/
│   ├── index.ts              # Redux store configuration
│   ├── hooks.ts              # Typed useAppDispatch/useAppSelector
│   ├── provider.tsx          # ReduxProvider client component
│   └── slices/
│       ├── authSlice.ts      # Auth state + thunks
│       ├── projectsSlice.ts  # Projects CRUD + filters
│       ├── tasksSlice.ts     # Tasks CRUD + filters/sort
│       └── uiSlice.ts        # Modal, sidebar state
│
├── types/
│   ├── user.ts
│   ├── project.ts
│   ├── task.ts
│   ├── auth.ts
│   └── index.ts              # Barrel export
│
└── middleware.ts              # Edge route protection
```

---

## Environment Variables

No environment variables are required. This is a fully frontend-only application with mock data.

If you extend this project with a real backend, create a `.env.local` file:

```env
# Example for future backend integration
NEXT_PUBLIC_API_URL=https://api.example.com
```

---

## Architecture Decisions

### 1. In-Memory Mock Services
Each service file keeps a module-level mutable array initialized from the JSON import. CRUD operations mutate this array and return Promises with `setTimeout` delays, simulating real network latency. Data persists within a browser session and resets on page reload.

### 2. Cookie Mirror for Middleware Auth
Next.js middleware runs on the Edge Runtime and cannot access `localStorage`. The auth token is written to both `localStorage` AND `document.cookie` on login. The middleware reads the cookie for route protection. Both are cleared on logout.

### 3. Dynamic Imports for Heavy Libraries
`TaskBoard` (DnD) and chart components are dynamically imported with `ssr: false` because `@hello-pangea/dnd` and Recharts use browser-only APIs unavailable during SSR.

### 4. Route Groups for Layout Isolation
- `(auth)/` — centered card layout, redirects to dashboard if logged in
- `(app)/` — Sidebar + Navbar shell with auth guard

### 5. Role-Based Access Control
- **Admin** — full access to everything
- **Manager** — can create/edit projects and all tasks
- **Member** — can only view and update their own assigned tasks

---

## Available Scripts

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Create production build
npm run start    # Start production server
npm run lint     # Run ESLint
```
