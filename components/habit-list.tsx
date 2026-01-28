"use client"

import { useState } from "react"
import { useAction } from "next-safe-action/hooks"
import { deleteHabitAction } from "@/actions/delete-habit"
import { Button } from "@/components/ui/button"
import { Trash2, Loader2 } from "lucide-react"

interface Habit {
  id: string
  name: string
  createdAt: Date
}

interface HabitListProps {
  habits: Habit[]
}

export function HabitList({ habits }: HabitListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { execute } = useAction(deleteHabitAction, {
    onSettled: () => setDeletingId(null),
  })

  const handleDelete = (habitId: string) => {
    setDeletingId(habitId)
    execute({ habitId })
  }

  if (habits.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum hábito cadastrado. Crie seu primeiro hábito acima.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {habits.map((habit) => {
        const isDeleting = deletingId === habit.id

        return (
          <li
            key={habit.id}
            className="flex items-center justify-between rounded-md border px-4 py-3"
          >
            <span className="text-sm font-medium">{habit.name}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(habit.id)}
              disabled={deletingId !== null}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              ) : (
                <Trash2 className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </li>
        )
      })}
    </ul>
  )
}
