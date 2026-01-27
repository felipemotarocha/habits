"use client"

import { useAction } from "next-safe-action/hooks"
import { deleteHabitAction } from "@/actions/delete-habit"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

interface Habit {
  id: string
  name: string
  createdAt: Date
}

interface HabitListProps {
  habits: Habit[]
}

export function HabitList({ habits }: HabitListProps) {
  const { execute, isExecuting } = useAction(deleteHabitAction)

  if (habits.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum hábito cadastrado. Crie seu primeiro hábito acima.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {habits.map((habit) => (
        <li
          key={habit.id}
          className="flex items-center justify-between rounded-md border px-4 py-3"
        >
          <span className="text-sm font-medium">{habit.name}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => execute({ habitId: habit.id })}
            disabled={isExecuting}
          >
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
