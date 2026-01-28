"use client"

import { useState, useOptimistic, useTransition } from "react"
import { useAction } from "next-safe-action/hooks"
import { toggleHabitCompletionAction } from "@/actions/toggle-habit-completion"
import { DaySelector } from "@/components/day-selector"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

interface HabitWithCompletions {
  id: string
  name: string
  completions: {
    id: string
    date: string
    completedAt: Date
  }[]
}

interface WeeklyTrackerProps {
  habits: HabitWithCompletions[]
  weekDates: string[]
  today: string
}

export function WeeklyTracker({
  habits,
  weekDates,
  today,
}: WeeklyTrackerProps) {
  const [selectedDate, setSelectedDate] = useState(today)
  const [pendingToggles, setPendingToggles] = useState<Set<string>>(new Set())

  const [optimisticCompletions, toggleOptimistic] = useOptimistic(
    habits,
    (
      state: HabitWithCompletions[],
      { habitId, date }: { habitId: string; date: string }
    ) =>
      state.map((habit) => {
        if (habit.id !== habitId) return habit
        const hasCompletion = habit.completions.some((c) => c.date === date)
        return {
          ...habit,
          completions: hasCompletion
            ? habit.completions.filter((c) => c.date !== date)
            : [
                ...habit.completions,
                { id: "optimistic", date, completedAt: new Date() },
              ],
        }
      })
  )

  const [, startTransition] = useTransition()

  const { execute } = useAction(toggleHabitCompletionAction)

  const isFuture = selectedDate > today

  const handleToggle = (habitId: string) => {
    if (isFuture) return
    setPendingToggles((prev) => new Set(prev).add(habitId))
    startTransition(async () => {
      toggleOptimistic({ habitId, date: selectedDate })
      await execute({ habitId, date: selectedDate })
      setPendingToggles((prev) => {
        const next = new Set(prev)
        next.delete(habitId)
        return next
      })
    })
  }

  return (
    <div className="space-y-6">
      <DaySelector
        dates={weekDates}
        selectedDate={selectedDate}
        today={today}
        onSelect={setSelectedDate}
      />

      {habits.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum hábito cadastrado. Crie um hábito para começar a rastrear.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {optimisticCompletions.map((habit) => {
            const isCompleted = habit.completions.some(
              (c) => c.date === selectedDate
            )
            const isPending = pendingToggles.has(habit.id)

            return (
              <li
                key={habit.id}
                className={cn(
                  "flex items-center gap-3 rounded-md border px-4 py-3",
                  isPending && "opacity-70"
                )}
              >
                <Checkbox
                  checked={isCompleted}
                  disabled={isFuture || isPending}
                  onCheckedChange={() => handleToggle(habit.id)}
                />
                <span
                  className={cn(
                    "text-sm font-medium",
                    isCompleted && "line-through text-muted-foreground"
                  )}
                >
                  {habit.name}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
