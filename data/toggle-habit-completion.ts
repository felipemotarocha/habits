import { prisma } from "@/lib/prisma"

export async function toggleHabitCompletion(habitId: string, date: string) {
  const existing = await prisma.habitCompletion.findUnique({
    where: { habitId_date: { habitId, date } },
  })

  if (existing) {
    await prisma.habitCompletion.delete({
      where: { id: existing.id },
    })
    return { completed: false }
  }

  await prisma.habitCompletion.create({
    data: { habitId, date },
  })
  return { completed: true }
}
