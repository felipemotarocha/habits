# Tasks: Sistema de Gestão de Hábitos

**Input**: Design documents from `/specs/001-habit-management/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, dependencies, and basic configuration

- [x] T001 Install core dependencies: `pnpm add prisma better-auth next-safe-action zod lucide-react` and `pnpm add -D @prisma/client`
- [x] T002 Initialize shadcn/ui with `pnpm dlx shadcn@latest init` (New York style, Zinc, CSS variables)
- [x] T003 Install shadcn/ui components: `pnpm dlx shadcn@latest add button input card checkbox form label sheet separator tabs`
- [x] T004 Initialize Prisma with SQLite: `pnpm dlx prisma init --datasource-provider sqlite`
- [x] T005 Configure environment variables in `.env` (DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T006 Create Prisma client singleton in `lib/prisma.ts`
- [x] T007 Configure Better Auth server in `lib/auth.ts` with Prisma adapter, SQLite provider, and email/password enabled (minPasswordLength: 8)
- [x] T008 Create Better Auth client in `lib/auth-client.ts` using `createAuthClient()` from `better-auth/react`
- [x] T009 Generate Better Auth schema into Prisma with `pnpm dlx @better-auth/cli@latest generate`
- [x] T010 Add Habit and HabitCompletion models to `prisma/schema.prisma` per data-model.md (include relation to User, indexes, unique constraints, cascade delete)
- [x] T011 Run Prisma migration: `pnpm dlx prisma migrate dev --name init` and `pnpm dlx prisma generate`
- [x] T012 Create Better Auth catch-all API route in `app/api/auth/[...all]/route.ts` using `toNextJsHandler(auth)`
- [x] T013 Create action client with protected middleware in `lib/action-client.ts` (base client + protectedActionClient with Better Auth session validation)
- [x] T014 Create date utility helpers in `lib/date-utils.ts` (getWeekBoundaries: Monday–Sunday, formatDate: YYYY-MM-DD, isDateInCurrentWeek, isFutureDate)
- [x] T015 Create directory structure: `mkdir -p data actions`

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Cadastro de Conta (Priority: P1) 🎯 MVP

**Goal**: A new user can create an account with email and password, get authenticated automatically, and access the application.

**Independent Test**: Fill in the signup form with a valid email and password. Verify the user is authenticated and redirected to the main page. Try duplicate email and verify error. Try invalid inputs and verify validation.

### Implementation for User Story 1

- [x] T016 [US1] Create signup form component in `components/signup-form.tsx` (email, password, name fields using shadcn/ui Form, Input, Button; calls `authClient.signUp.email()`; handles errors; redirects on success)
- [x] T017 [US1] Create signup page in `app/(auth)/signup/page.tsx` (renders SignupForm, link to login)

**Checkpoint**: User Story 1 — users can create accounts and are authenticated

---

## Phase 4: User Story 2 — Login do Usuário (Priority: P1)

**Goal**: An existing user can log in with email and password, and log out to end the session.

**Independent Test**: Log in with valid credentials and verify redirect to main page. Try invalid credentials and verify generic error. Log out and verify redirect to login page.

### Implementation for User Story 2

- [x] T018 [US2] Create login form component in `components/login-form.tsx` (email, password fields using shadcn/ui Form, Input, Button; calls `authClient.signIn.email()`; handles errors; redirects on success)
- [x] T019 [US2] Create login page in `app/(auth)/login/page.tsx` (renders LoginForm, link to signup)
- [x] T020 [US2] Create authenticated layout in `app/(main)/layout.tsx` (server component with auth guard: redirect unauthenticated users to /login; renders a client component `components/user-nav.tsx` for the navigation bar with logout button using `authClient.signOut()`)

**Checkpoint**: User Story 2 — users can log in, access authenticated pages, and log out

---

## Phase 5: User Story 3 — Criar Hábitos (Priority: P2)

**Goal**: An authenticated user can create habits with a name and view their list of habits, including deleting habits they no longer want to track.

**Independent Test**: Create a new habit and verify it appears in the list. Create multiple habits and verify all are displayed. Delete a habit and verify it is removed. Try creating a habit without a name and verify validation error.

### Implementation for User Story 3

- [x] T021 [P] [US3] Create data function `getHabits` in `data/get-habits.ts` (fetches user habits ordered by createdAt asc)
- [x] T022 [P] [US3] Create data function `createHabit` in `data/create-habit.ts` (creates habit with name and userId)
- [x] T023 [P] [US3] Create data function `deleteHabit` in `data/delete-habit.ts` (deletes habit verifying userId ownership, cascades completions)
- [x] T024 [US3] Create server action `createHabit` in `actions/create-habit.ts` (protectedActionClient, Zod schema: name string trim min 1, calls data/create-habit, revalidates path)
- [x] T025 [US3] Create server action `deleteHabit` in `actions/delete-habit.ts` (protectedActionClient, Zod schema: habitId string min 1, verifies ownership, calls data/delete-habit, revalidates path)
- [x] T026 [US3] Create habit list component in `components/habit-list.tsx` (displays habits with delete button per habit, uses `useAction` for deleteHabit, empty state when no habits)
- [x] T027 [US3] Create create-habit form component in `components/create-habit-form.tsx` (shadcn/ui Form, Input, Button; uses `useAction` for createHabit; validation feedback)
- [x] T028 [US3] Create main habits page in `app/(main)/page.tsx` (server component; calls getHabits; renders CreateHabitForm and HabitList)

**Checkpoint**: User Story 3 — users can create, view, and delete habits

---

## Phase 6: User Story 4 — Registro Diário de Hábitos (Priority: P2)

**Goal**: An authenticated user can view a specific day of the week, check/uncheck habits as completed for that day, and navigate between days of the current week.

**Independent Test**: Select a day, mark a habit as completed and verify the checkbox persists. Unmark it and verify removal. Navigate to a different day and verify independent completion state. Verify future dates are disabled.

### Implementation for User Story 4

- [ ] T029 [P] [US4] Create data function `getHabitsWithCompletions` in `data/get-habits-with-completions.ts` (fetches habits with completions filtered by date range)
- [ ] T030 [P] [US4] Create data function `toggleHabitCompletion` in `data/toggle-habit-completion.ts` (toggle logic: find existing → delete or create; returns completed boolean)
- [ ] T031 [US4] Create server action `toggleHabitCompletion` in `actions/toggle-habit-completion.ts` (protectedActionClient, Zod schema: habitId + date YYYY-MM-DD, verifies ownership, validates date not future and within current week, calls data function, revalidates path)
- [ ] T032 [US4] Create day selector component in `components/day-selector.tsx` (displays Mon–Sun for current week using shadcn/ui Tabs or Buttons, highlights today, disables future dates, calls onSelect callback with date string)
- [ ] T033 [US4] Create weekly tracker component in `components/weekly-tracker.tsx` (renders DaySelector + habit list with shadcn/ui Checkbox per habit per day; uses `useAction` for toggleHabitCompletion; shows completion state from server data)
- [ ] T034 [US4] Update main page `app/(main)/page.tsx` to integrate WeeklyTracker (pass habits with completions for current week, use date-utils for week boundaries)

**Checkpoint**: User Story 4 — users can track daily habit completions with weekly navigation

---

## Phase 7: User Story 5 — Dashboard de Hábitos (Priority: P3)

**Goal**: An authenticated user can view a dashboard showing completion metrics per day for the current week.

**Independent Test**: Complete habits on various days, navigate to dashboard, verify accurate completion counts per day. Verify empty state with zero completions displays correctly. Complete a habit, return to dashboard, verify updated metrics.

### Implementation for User Story 5

- [ ] T035 [US5] Create data function `getDashboardData` in `data/get-dashboard-data.ts` (aggregates completions per day within date range, includes totalHabits count)
- [ ] T036 [US5] Create dashboard chart component in `components/dashboard-chart.tsx` (displays daily completion metrics using shadcn/ui Card; shows completedCount/totalHabits per day; empty state when no data)
- [ ] T037 [US5] Create dashboard page in `app/(main)/dashboard/page.tsx` (server component; calls getDashboardData with current week boundaries; renders DashboardChart)

**Checkpoint**: User Story 5 — users can view completion metrics on the dashboard

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T038 [P] Add proper empty states across all pages (no habits created, no completions, dashboard with no data)
- [ ] T039 [P] Add loading states and optimistic updates for toggle and create/delete actions
- [ ] T040 Verify auth guard redirects unauthenticated users to login from all `(main)` routes
- [ ] T041 Run ESLint and fix all errors across modified files
- [ ] T042 Validate full user flow: signup → create habits → track completions → view dashboard → logout → login → verify data persists

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US1 Signup (Phase 3)**: Depends on Phase 2
- **US2 Login (Phase 4)**: Depends on Phase 2 (can run in parallel with US1)
- **US3 Habits CRUD (Phase 5)**: Depends on Phase 2 (can run in parallel with US1/US2)
- **US4 Daily Tracking (Phase 6)**: Depends on Phase 5 (needs habit data functions and models)
- **US5 Dashboard (Phase 7)**: Depends on Phase 5 (needs habit data, can run in parallel with US4)
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1) Signup**: No dependency on other stories — standalone
- **US2 (P1) Login**: No dependency on other stories — standalone (shares auth infrastructure from Phase 2)
- **US3 (P2) Habits CRUD**: No dependency on US1/US2 for implementation (auth infra from Phase 2)
- **US4 (P2) Daily Tracking**: Depends on US3 (needs habit data functions and create-habit to have data to track)
- **US5 (P3) Dashboard**: Depends on US3 (needs habit data), can run in parallel with US4

### Within Each User Story

- Data functions before server actions
- Server actions before UI components
- UI components before page integration
- Core implementation before integration

### Parallel Opportunities

- T021, T022, T023 can run in parallel (different data files, no dependencies)
- T029, T030 can run in parallel (different data files)
- US1 and US2 can be implemented in parallel (separate auth flows)
- US4 and US5 can be implemented in parallel after US3 completes
- T038, T039 can run in parallel (different concerns)

---

## Parallel Example: User Story 3

```bash
# Launch all data functions for US3 together:
Task: "Create data function getHabits in data/get-habits.ts"
Task: "Create data function createHabit in data/create-habit.ts"
Task: "Create data function deleteHabit in data/delete-habit.ts"
```

## Parallel Example: User Story 4

```bash
# Launch data functions for US4 together:
Task: "Create data function getHabitsWithCompletions in data/get-habits-with-completions.ts"
Task: "Create data function toggleHabitCompletion in data/toggle-habit-completion.ts"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 + 3)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: US1 Signup
4. Complete Phase 4: US2 Login
5. Complete Phase 5: US3 Habits CRUD
6. **STOP and VALIDATE**: Users can sign up, log in, create/delete habits

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 + US2 → Auth flow works → Deploy/Demo
3. Add US3 → Habit management works → Deploy/Demo (MVP!)
4. Add US4 → Daily tracking works → Deploy/Demo
5. Add US5 → Dashboard works → Deploy/Demo
6. Polish → Production-ready

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: US1 Signup + US2 Login (auth flows)
   - Developer B: US3 Habits CRUD
3. After US3 completes:
   - Developer A: US4 Daily Tracking
   - Developer B: US5 Dashboard
4. Both complete → Polish phase together

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- All colors from theme variables only (no hard-coded Tailwind colors)
- All measurements in rem (no px)
- All Prisma calls in `data/` directory only
- All server actions in `actions/` directory using `protectedActionClient`
- No code comments per constitution
