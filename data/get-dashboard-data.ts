import { prisma } from "@/lib/prisma"

interface DayMetric {
  date: string
  completedCount: number
  totalHabits: number
}

export async function getDashboardData(
  userId: string,
  startDate: string,
  endDate: string
): Promise<DayMetric[]> {
  const totalHabits = await prisma.habit.count({
    where: { userId },
  })

  const completions = await prisma.habitCompletion.findMany({
    where: {
      habit: { userId },
      date: { gte: startDate, lte: endDate },
    },
    select: { date: true },
  })

  const countByDate = new Map<string, number>()
  for (const completion of completions) {
    countByDate.set(completion.date, (countByDate.get(completion.date) || 0) + 1)
  }

  const days: DayMetric[] = []
  const current = new Date(startDate + "T00:00:00")
  const end = new Date(endDate + "T00:00:00")

  while (current <= end) {
    const dateStr = current.toISOString().slice(0, 10)
    days.push({
      date: dateStr,
      completedCount: countByDate.get(dateStr) || 0,
      totalHabits,
    })
    current.setDate(current.getDate() + 1)
  }

  return days
}
