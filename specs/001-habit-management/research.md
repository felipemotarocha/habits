# Research: Sistema de Gestão de Hábitos

**Feature**: 001-habit-management
**Date**: 2026-01-27

## 1. Authentication: Better Auth with Prisma + SQLite

**Decision**: Use Better Auth with Prisma adapter for SQLite, email/password authentication enabled.

**Rationale**: Better Auth is the mandated authentication library per the constitution. It provides a Prisma adapter that works natively with SQLite, generates the required auth tables (user, session, account, verification) via CLI, and offers a React client (`createAuthClient` from `better-auth/react`) with hooks like `useSession()`. The Next.js integration uses a catch-all route handler at `app/api/auth/[...all]/route.ts`.

**Alternatives considered**:
- NextAuth/Auth.js: Not chosen; constitution mandates Better Auth.
- Custom auth: Violates Simplicity & YAGNI principle.

**Key implementation details**:
- Auth server config: `lib/auth.ts` using `betterAuth()` with `prismaAdapter(prisma, { provider: "sqlite" })` and `emailAndPassword: { enabled: true, minPasswordLength: 8 }`.
- Auth client: `lib/auth-client.ts` using `createAuthClient()` from `better-auth/react`.
- API route: `app/api/auth/[...all]/route.ts` using `toNextJsHandler(auth)`.
- Schema generation: `pnpm dlx @better-auth/cli@latest generate` adds user/session/account/verification models to Prisma schema.

## 2. ORM & Database: Prisma 7 with SQLite

**Decision**: Use Prisma 7 with SQLite as the database, following the Data Access Layer pattern.

**Rationale**: Prisma is the mandated ORM per constitution. SQLite is specified in prompt.md. All database queries must be encapsulated in the `data/` directory per Principle III (Data Access Layer). Prisma 7 uses `prisma-client` generator (not `prisma-client-js`).

**Alternatives considered**:
- Drizzle ORM: Not chosen; constitution mandates Prisma.
- Direct SQLite: Violates the ORM mandate.

**Key implementation details**:
- Schema at `prisma/schema.prisma` with `provider = "sqlite"` and `url = env("DATABASE_URL")`.
- Generator: `prisma-client` with output to `./generated/prisma`.
- Data functions in `data/` directory (e.g., `data/get-habits.ts`, `data/create-habit.ts`).
- Prisma client singleton in `lib/prisma.ts`.

## 3. Server Actions: next-safe-action

**Decision**: Use next-safe-action with Zod validation, protected action client with Better Auth middleware.

**Rationale**: Mandated by constitution Principle IV. Provides type-safe server actions with Zod input validation. The `createSafeActionClient` supports middleware chaining, enabling auth checks via Better Auth session.

**Alternatives considered**:
- Raw server actions: Violates Server Action Discipline principle.
- tRPC: Not part of the mandated stack.

**Key implementation details**:
- Base client: `lib/action-client.ts` with `createSafeActionClient()`.
- Protected client: Extends base client with `.use()` middleware that validates Better Auth session via `auth.api.getSession({ headers: await headers() })`.
- Actions in `actions/` directory, each using `protectedActionClient.inputSchema(schema).action(handler)`.
- Client consumption via `useAction` hook from `next-safe-action/hooks`.

## 4. UI Components: shadcn/ui

**Decision**: Use shadcn/ui with Tailwind CSS 4, lucide-react for icons, theme-only colors.

**Rationale**: Mandated by constitution Principles I and II. shadcn/ui provides accessible, customizable components. All colors must reference theme variables from `globals.css`. All measurements in rem.

**Alternatives considered**:
- MUI/Chakra: Not chosen; constitution mandates shadcn/ui.
- Custom components: Prohibited before checking shadcn/ui.

**Key implementation details**:
- Init via `pnpm dlx shadcn@latest init`.
- Components needed: Button, Input, Card, Checkbox, Form, Label, Sheet, Separator, Tabs.
- Icons from `lucide-react`.
- Page layout components from `components/ui/page.tsx`.

## 5. Weekly Navigation & Date Handling

**Decision**: Use native JavaScript `Date` with ISO date strings (YYYY-MM-DD) for habit completion tracking. Week starts on Monday.

**Rationale**: The spec requires weekly navigation showing the current week's days. Users can only mark habits for today and past days within the current week. Native Date API is sufficient for this simple date logic; adding a date library violates Simplicity & YAGNI.

**Alternatives considered**:
- date-fns: Adds unnecessary dependency for simple week calculation.
- dayjs/moment: Over-engineered for the use case.

**Key implementation details**:
- Store completion dates as ISO strings (`YYYY-MM-DD`) in SQLite.
- Calculate week boundaries (Monday-Sunday) on the server.
- Disable future dates in the UI.
- Dashboard shows current week metrics by default.

## 6. Database Schema Design

**Decision**: Three custom models (Habit, HabitCompletion) plus Better Auth generated models (User, Session, Account, Verification). Use composite unique constraint on HabitCompletion for (habitId + date).

**Rationale**: Maps directly to the spec's three core entities. The composite unique constraint prevents duplicate completions per habit per day. Cascade delete on Habit ensures completions are removed when a habit is deleted (per spec edge case).

**Alternatives considered**:
- Single habits table with JSON completions: Violates normalization, harder to query.
- Separate daily_records table: Over-engineered; completions per habit per day is sufficient.

**Key implementation details**:
- `Habit`: id, name, userId (FK to User), createdAt.
- `HabitCompletion`: id, habitId (FK to Habit), date (String, ISO format), completedAt (DateTime).
- Unique constraint: `@@unique([habitId, date])`.
- Cascade: `onDelete: Cascade` on Habit → HabitCompletion.
- User relation via Better Auth's User model.
