<!--
  Sync Impact Report
  ====================
  Version change: N/A → 1.0.0 (initial constitution)

  Added Principles:
  - I. Component-Library-First (shadcn/ui mandate)
  - II. Theme-Only Styling (no hard-coded colors)
  - III. Data Access Layer (Prisma isolation via @data)
  - IV. Server Action Discipline (next-safe-action + @actions)
  - V. Clean Code & DRY (naming, structure, no comments)
  - VI. Simplicity & YAGNI (rem units, no over-engineering)

  Added Sections:
  - Technology Stack & Constraints
  - Development Workflow
  - Governance

  Templates requiring updates:
  - .specify/templates/plan-template.md ✅ no changes needed
    (Constitution Check section is generic and will be filled
    per-feature against these principles)
  - .specify/templates/spec-template.md ✅ no changes needed
    (requirements structure is generic)
  - .specify/templates/tasks-template.md ✅ no changes needed
    (task structure is generic)
  - .specify/templates/checklist-template.md ✅ no changes needed
  - .specify/templates/agent-file-template.md ✅ no changes needed

  Follow-up TODOs: None
-->

# Habits Constitution

## Core Principles

### I. Component-Library-First

Every UI element MUST use shadcn/ui components before considering
custom implementations. Creating components from scratch is
prohibited unless no shadcn/ui component achieves the goal.
The Sheet component's built-in close button MUST NOT be
manually recreated. All icons MUST come from the lucide-react
library. All images MUST use the Next.js Image component.

### II. Theme-Only Styling

Hard-coded Tailwind colors are prohibited. All color values
MUST reference theme variables defined in `app/globals.css`.
All measurements MUST use rem units; px is never allowed.
This ensures consistent theming and accessibility scaling.

### III. Data Access Layer

Prisma MUST NEVER be called directly from React components or
pages. All database queries MUST be encapsulated in functions
within the `data/` directory, following the pattern established
in `app/page.tsx`. This enforces separation of concerns and
makes data access testable and reusable.

### IV. Server Action Discipline

All Server Actions MUST use the `next-safe-action` library.
Actions MUST be created in the `actions/` directory.
Protected actions MUST use `protectedActionClient` from
`lib/action-client.ts`. The `useAction` hook from
`next-safe-action` MUST be used to invoke actions on the
client. Authentication and authorization checks are mandatory
in every action. The pattern in `actions/create-booking.ts`
serves as the canonical reference.

### V. Clean Code & DRY

Code MUST be clean, concise, and maintainable following SOLID
and Clean Code principles. Comments in code are prohibited.
Variable names MUST be descriptive (e.g., `isLoading`,
`hasError`). Code duplication MUST be avoided; reusable
functions and components MUST be extracted when patterns
repeat. Kebab-case MUST be used for all folder and file names.
All code MUST be written in TypeScript. All ESLint errors MUST
be resolved before completion.

### VI. Simplicity & YAGNI

Start with the simplest viable solution. Do not build for
hypothetical future requirements. Avoid unnecessary
abstractions, feature flags, and backward-compatibility shims.
Three similar lines of code are preferable to a premature
abstraction. Only add error handling and validation at system
boundaries (user input, external APIs).

## Technology Stack & Constraints

The project uses a fixed technology stack that MUST NOT be
deviated from without a constitution amendment:

- **Runtime**: Node.js with pnpm as package manager
- **Framework**: Next.js 16 with React 19 (App Router)
- **Database ORM**: Prisma 7
- **UI Components**: shadcn/ui (with Tailwind CSS 4)
- **Icons**: lucide-react
- **Authentication**: Better Auth
- **Server Actions**: next-safe-action
- **Language**: TypeScript (mandatory for all files)

Key constraints:

- The `npm run dev` command MUST NEVER be run by the agent
  to verify changes.
- The footer MUST be checked in `layout.tsx` files before
  being added to avoid duplication.
- Context7 MCP MUST be used for documentation lookups.
- Serena MCP MUST be used for semantic code retrieval and
  editing.

## Development Workflow

### File Organization

- `app/` — Next.js pages and layouts (App Router)
- `components/ui/` — shadcn/ui and shared UI components;
  page-level components live in `components/ui/page.tsx`
- `data/` — Prisma query functions (data access layer)
- `actions/` — Server Actions (next-safe-action)
- `lib/` — Shared utilities (e.g., `action-client.ts`)
- `prisma/` — Prisma schema and migrations

### Code Review Gates

Every change MUST satisfy:

1. No ESLint errors.
2. No hard-coded colors or px units.
3. No Prisma calls outside `data/`.
4. No Server Actions outside `actions/`.
5. No comments in source code.
6. All UI uses shadcn/ui components where applicable.
7. Descriptive variable names in TypeScript.

## Governance

This constitution is the authoritative source of development
standards for the Habits project. It supersedes all other
practices and informal conventions.

**Amendment procedure**: Any change to this constitution MUST
be documented with a version bump, rationale, and migration
plan for affected code. Amendments require explicit user
approval.

**Versioning policy**: MAJOR for principle removals or
redefinitions, MINOR for new principles or material expansions,
PATCH for clarifications and wording fixes.

**Compliance**: All code changes, reviews, and pull requests
MUST verify compliance with every principle listed above.
Violations MUST be justified in a Complexity Tracking table
(see plan template) and approved before merging.

**Version**: 1.0.0 | **Ratified**: 2026-01-27 | **Last Amended**: 2026-01-27
