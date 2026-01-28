import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getHabits } from "@/data/get-habits"
import { getHabitsWithCompletions } from "@/data/get-habits-with-completions"
import { getWeekBoundaries, formatDate } from "@/lib/date-utils"
import { CreateHabitForm } from "@/components/create-habit-form"
import { HabitList } from "@/components/habit-list"
import { WeeklyTracker } from "@/components/weekly-tracker"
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

  const userId = session!.user.id
  const { startDate, endDate } = getWeekBoundaries()
  const today = formatDate(new Date())

  const [habits, habitsWithCompletions] = await Promise.all([
    getHabits(userId),
    getHabitsWithCompletions(userId, startDate, endDate),
  ])

  const weekDates: string[] = []
  const current = new Date(startDate + "T00:00:00")
  const end = new Date(endDate + "T00:00:00")
  while (current <= end) {
    weekDates.push(formatDate(current))
    current.setDate(current.getDate() + 1)
  }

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

      <Card>
        <CardHeader>
          <CardTitle>Registro Semanal</CardTitle>
        </CardHeader>
        <CardContent>
          <WeeklyTracker
            habits={habitsWithCompletions}
            weekDates={weekDates}
            today={today}
          />
        </CardContent>
      </Card>
    </div>
  )
}
