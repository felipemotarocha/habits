"use client"

import { useState } from "react"
import { useAction } from "next-safe-action/hooks"
import { createHabitAction } from "@/actions/create-habit"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Loader2 } from "lucide-react"

export function CreateHabitForm() {
  const [name, setName] = useState("")

  const { execute, isExecuting } = useAction(createHabitAction, {
    onSuccess: () => {
      setName("")
    },
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!name.trim()) return
    execute({ name })
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        placeholder="Nome do hábito"
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={isExecuting}
      />
      <Button type="submit" disabled={isExecuting || !name.trim()}>
        {isExecuting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Plus className="mr-2 h-4 w-4" />
        )}
        Adicionar
      </Button>
    </form>
  )
}
