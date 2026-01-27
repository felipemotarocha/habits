# Implementation Plan: Sistema de Gestão de Hábitos

**Branch**: `001-habit-management` | **Date**: 2026-01-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-habit-management/spec.md`

## Summary

Build a full-stack habit management system with user authentication (email/password via Better Auth), habit CRUD operations, daily completion tracking with weekly navigation, and a dashboard showing completion metrics. The stack uses Next.js 16 (App Router) with React 19, Prisma 7 with SQLite, shadcn/ui components, and next-safe-action for type-safe server actions. All data access is isolated in the `data/` directory, all server actions in `actions/`, and all UI leverages shadcn/ui components with theme-only colors.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 18+ with React 19
**Primary Dependencies**: Next.js 16, Prisma 7, Better Auth, next-safe-action, shadcn/ui, lucide-react, Zod
**Storage**: SQLite via Prisma 7 ORM (`file:./dev.db`)
**Testing**: Manual verification (no test framework specified in constitution)
**Target Platform**: Web application (server-rendered with Next.js App Router)
**Project Type**: Web (single Next.js project with App Router)
**Performance Goals**: Dashboard loads in <2s (CS-004), single-click habit toggle (CS-003), no perceptible delay on navigation (CS-006)
**Constraints**: Theme-only colors (no hard-coded Tailwind), rem units only (no px), no Prisma in components, no server actions outside `actions/`, no code comments, ESLint clean
**Scale/Scope**: Single-user focus per session, ~5 screens (signup, login, habits list, weekly tracker, dashboard), weekly data scope

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Check

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Component-Library-First | PASS | All UI will use shadcn/ui (Button, Input, Card, Checkbox, Form, Label, Sheet, Tabs). Icons from lucide-react. Images via next/image. |
| II | Theme-Only Styling | PASS | All colors from `globals.css` theme variables. All measurements in rem. |
| III | Data Access Layer | PASS | All Prisma queries in `data/` directory. No direct Prisma calls from components. |
| IV | Server Action Discipline | PASS | All actions in `actions/` using `protectedActionClient` from `lib/action-client.ts`. `useAction` hook for client consumption. |
| V | Clean Code & DRY | PASS | TypeScript throughout. Kebab-case files. Descriptive names. No comments. ESLint clean. |
| VI | Simplicity & YAGNI | PASS | Native Date API (no date library). Simple toggle for completions. No categories, frequencies, or other unspecified features. |

### Post-Design Re-Check

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Component-Library-First | PASS | Components identified: Button, Input, Card, Checkbox, Form, Label, Tabs, Separator. All from shadcn/ui. |
| II | Theme-Only Styling | PASS | `globals.css` already has background/foreground variables. shadcn/ui init will add full theme palette. |
| III | Data Access Layer | PASS | 6 data functions defined in contracts: getHabits, getHabitsWithCompletions, getDashboardData, createHabit, deleteHabit, toggleHabitCompletion. |
| IV | Server Action Discipline | PASS | 3 server actions defined: createHabit, deleteHabit, toggleHabitCompletion. All use protectedActionClient with Zod schemas. |
| V | Clean Code & DRY | PASS | Shared action client with auth middleware. Reusable data functions. TypeScript interfaces for all contracts. |
| VI | Simplicity & YAGNI | PASS | No date library. No extra features. Simple string dates (YYYY-MM-DD). Toggle = create/delete pattern. |

**Gate Result**: PASS — No violations. Proceeding with implementation.

## Project Structure

### Documentation (this feature)

```text
specs/001-habit-management/
├── plan.md              # This file
├── research.md          # Phase 0: Technology decisions
├── data-model.md        # Phase 1: Entity definitions and Prisma schema
├── quickstart.md        # Phase 1: Setup instructions
├── contracts/           # Phase 1: API and data contracts
│   ├── auth.md          # Better Auth API contracts
│   ├── habits.md        # Server action contracts
│   └── data-queries.md  # Data layer query contracts
└── tasks.md             # Phase 2 output (NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
app/
├── api/auth/[...all]/
│   └── route.ts                 # Better Auth catch-all handler
├── (auth)/                      # Route group for auth pages (no layout nesting)
│   ├── login/
│   │   └── page.tsx             # Login page
│   └── signup/
│       └── page.tsx             # Signup page
├── (main)/                      # Route group for authenticated pages
│   ├── layout.tsx               # Authenticated layout (sidebar/nav, auth guard)
│   ├── page.tsx                 # Habits weekly tracker (main page)
│   └── dashboard/
│       └── page.tsx             # Dashboard with completion metrics
├── layout.tsx                   # Root layout (fonts, providers)
└── globals.css                  # Theme variables

components/
├── ui/                          # shadcn/ui components (auto-generated)
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   ├── checkbox.tsx
│   ├── form.tsx
│   ├── label.tsx
│   ├── sheet.tsx
│   ├── separator.tsx
│   └── tabs.tsx
├── user-nav.tsx                 # Client component: navigation bar with logout
├── signup-form.tsx              # Signup form component
├── login-form.tsx               # Login form component
├── habit-list.tsx               # List of habits with delete
├── create-habit-form.tsx        # Create habit form
├── weekly-tracker.tsx           # Weekly day navigation + habit checkboxes
├── day-selector.tsx             # Day navigation within current week
└── dashboard-chart.tsx          # Daily completion metrics display

data/
├── get-habits.ts                # Fetch user's habits
├── get-habits-with-completions.ts # Fetch habits + completions for date range
├── get-dashboard-data.ts        # Fetch aggregated completion metrics
├── create-habit.ts              # Create a new habit
├── delete-habit.ts              # Delete habit (cascade completions)
└── toggle-habit-completion.ts   # Toggle completion for habit+date

actions/
├── create-habit.ts              # Server action: create habit
├── delete-habit.ts              # Server action: delete habit
└── toggle-habit-completion.ts   # Server action: toggle completion

lib/
├── auth.ts                      # Better Auth server config
├── auth-client.ts               # Better Auth React client
├── action-client.ts             # next-safe-action clients (base + protected)
├── prisma.ts                    # Prisma client singleton
└── date-utils.ts                # Week boundary calculation helpers

prisma/
├── schema.prisma                # Database schema (Better Auth + custom models)
└── migrations/                  # Prisma migrations
```

**Structure Decision**: Next.js App Router single-project structure. Route groups `(auth)` and `(main)` separate public and authenticated pages. This follows the standard Next.js pattern with no custom directory structure beyond what the constitution prescribes (`app/`, `components/`, `data/`, `actions/`, `lib/`, `prisma/`).

## Complexity Tracking

> No constitution violations detected. Table left empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none)    | —          | —                                   |
