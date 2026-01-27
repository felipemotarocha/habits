# Quickstart: Sistema de Gestão de Hábitos

**Feature**: 001-habit-management
**Date**: 2026-01-27

## Prerequisites

- Node.js 18+
- pnpm installed globally

## Setup Steps

### 1. Install dependencies

```bash
pnpm add prisma better-auth next-safe-action zod lucide-react
pnpm add -D @prisma/client
```

### 2. Initialize shadcn/ui

```bash
pnpm dlx shadcn@latest init
```

Select: New York style, Zinc base color, CSS variables enabled.

Install required components:

```bash
pnpm dlx shadcn@latest add button input card checkbox form label sheet separator tabs
```

### 3. Setup Prisma

```bash
pnpm dlx prisma init --datasource-provider sqlite
```

This creates `prisma/schema.prisma` and `.env` with `DATABASE_URL="file:./dev.db"`.

### 4. Configure Better Auth

Create `lib/auth.ts`:

```typescript
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "sqlite" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
})
```

Generate Better Auth schema into Prisma:

```bash
pnpm dlx @better-auth/cli@latest generate
```

### 5. Add custom models to Prisma schema

Add Habit and HabitCompletion models (see `data-model.md`), then:

```bash
pnpm dlx prisma migrate dev --name init
pnpm dlx prisma generate
```

### 6. Create auth API route

Create `app/api/auth/[...all]/route.ts`:

```typescript
import { auth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"

export const { POST, GET } = toNextJsHandler(auth)
```

### 7. Create auth client

Create `lib/auth-client.ts`:

```typescript
import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient()
```

### 8. Setup action client

Create `lib/action-client.ts`:

```typescript
import { createSafeActionClient } from "next-safe-action"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"

export const actionClient = createSafeActionClient()

export const protectedActionClient = actionClient.use(async ({ next }) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error("Not authenticated")
  }

  return next({
    ctx: { userId: session.user.id },
  })
})
```

### 9. Create Prisma client singleton

Create `lib/prisma.ts`:

```typescript
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```

### 10. Create directory structure

```bash
mkdir -p data actions components/ui
```

## Environment Variables

Create `.env`:

```env
DATABASE_URL="file:./dev.db"
BETTER_AUTH_SECRET="your-secret-key-here"
BETTER_AUTH_URL="http://localhost:3000"
```

## Verification

After setup, the project should have:

```
app/
├── api/auth/[...all]/route.ts
├── layout.tsx
├── page.tsx
└── globals.css
lib/
├── auth.ts
├── auth-client.ts
├── action-client.ts
└── prisma.ts
prisma/
└── schema.prisma (with Better Auth + custom models)
data/              (empty, ready for query functions)
actions/           (empty, ready for server actions)
components/ui/     (shadcn/ui components)
```
