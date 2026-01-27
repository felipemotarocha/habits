# Data Query Contracts

**Feature**: 001-habit-management
**Pattern**: Functions in `data/` directory, called from Server Components and Server Actions

## `getHabits`

**File**: `data/get-habits.ts`

```typescript
interface GetHabitsInput {
  userId: string;
}

interface GetHabitsOutput {
  id: string;
  name: string;
  createdAt: Date;
}[]

// Query: prisma.habit.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } })
```

## `getHabitsWithCompletions`

**File**: `data/get-habits-with-completions.ts`

```typescript
interface GetHabitsWithCompletionsInput {
  userId: string;
  startDate: string; // YYYY-MM-DD (Monday of the week)
  endDate: string;   // YYYY-MM-DD (Sunday of the week)
}

interface GetHabitsWithCompletionsOutput {
  id: string;
  name: string;
  completions: {
    id: string;
    date: string;
    completedAt: Date;
  }[];
}[]

// Query: prisma.habit.findMany({
//   where: { userId },
//   include: {
//     completions: {
//       where: { date: { gte: startDate, lte: endDate } }
//     }
//   },
//   orderBy: { createdAt: 'asc' }
// })
```

## `getDashboardData`

**File**: `data/get-dashboard-data.ts`

```typescript
interface GetDashboardDataInput {
  userId: string;
  startDate: string; // YYYY-MM-DD (Monday of the week)
  endDate: string;   // YYYY-MM-DD (Sunday of the week)
}

interface DayMetric {
  date: string;         // YYYY-MM-DD
  completedCount: number;
  totalHabits: number;
}

type GetDashboardDataOutput = DayMetric[];

// Query: Aggregate completions per day within date range
// Also need total habits count to compute percentage
```

## `createHabit`

**File**: `data/create-habit.ts`

```typescript
interface CreateHabitInput {
  name: string;
  userId: string;
}

// Returns: Created Habit record
// Query: prisma.habit.create({ data: { name, userId } })
```

## `deleteHabit`

**File**: `data/delete-habit.ts`

```typescript
interface DeleteHabitInput {
  habitId: string;
  userId: string; // For ownership verification
}

// Returns: void
// Query: prisma.habit.delete({ where: { id: habitId, userId } })
// Cascade deletes all associated HabitCompletion records
```

## `toggleHabitCompletion`

**File**: `data/toggle-habit-completion.ts`

```typescript
interface ToggleHabitCompletionInput {
  habitId: string;
  date: string; // YYYY-MM-DD
}

interface ToggleHabitCompletionOutput {
  completed: boolean;
}

// Logic:
// 1. Try to find existing: prisma.habitCompletion.findUnique({
//      where: { habitId_date: { habitId, date } }
//    })
// 2. If found: prisma.habitCompletion.delete(...)  → return { completed: false }
// 3. If not found: prisma.habitCompletion.create(...)  → return { completed: true }
```
