import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getHabits } from "@/data/get-habits"
import { CreateHabitForm } from "@/components/create-habit-form"
import { HabitList } from "@/components/habit-list"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default async function HabitsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  const habits = await getHabits(session!.user.id)

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Meus Hábitos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <CreateHabitForm />
          <HabitList habits={habits} />
        </CardContent>
      </Card>
    </div>
  )
}
