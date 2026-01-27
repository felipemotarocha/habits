# Habit Server Action Contracts

**Feature**: 001-habit-management
**Pattern**: next-safe-action with protectedActionClient

All actions require authentication via `protectedActionClient`.

## `createHabit`

**File**: `actions/create-habit.ts`
**Client**: `protectedActionClient`

```typescript
// Input Schema (Zod)
const inputSchema = z.object({
  name: z.string().trim().min(1),
});

// Context (from middleware)
interface Ctx {
  userId: string;
}

// Output
interface CreateHabitOutput {
  habit: {
    id: string;
    name: string;
    userId: string;
    createdAt: Date;
  };
}

// Behavior:
// 1. Validate input (name must be non-empty after trim)
// 2. Create Habit in DB via data/create-habit.ts
// 3. Return created habit

// Errors:
// - Validation: empty name
// - Auth: not authenticated (middleware rejects)
```

## `deleteHabit`

**File**: `actions/delete-habit.ts`
**Client**: `protectedActionClient`

```typescript
// Input Schema (Zod)
const inputSchema = z.object({
  habitId: z.string().min(1),
});

// Context (from middleware)
interface Ctx {
  userId: string;
}

// Output
interface DeleteHabitOutput {
  success: boolean;
}

// Behavior:
// 1. Verify habit belongs to authenticated user
// 2. Delete habit (cascades to all completions)
// 3. Return success

// Errors:
// - Habit not found or not owned by user
// - Auth: not authenticated
```

## `toggleHabitCompletion`

**File**: `actions/toggle-habit-completion.ts`
**Client**: `protectedActionClient`

```typescript
// Input Schema (Zod)
const inputSchema = z.object({
  habitId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // YYYY-MM-DD
});

// Context (from middleware)
interface Ctx {
  userId: string;
}

// Output
interface ToggleHabitCompletionOutput {
  completed: boolean; // true if completion was created, false if removed
}

// Behavior:
// 1. Verify habit belongs to authenticated user
// 2. Validate date is not in the future
// 3. Validate date is within the current week
// 4. Check if HabitCompletion exists for (habitId, date)
//    - If exists: delete it → return { completed: false }
//    - If not exists: create it → return { completed: true }

// Errors:
// - Habit not found or not owned by user
// - Date is in the future
// - Date is outside current week
// - Auth: not authenticated
```
