import { prisma } from "@/lib/prisma"

export async function getHabitsWithCompletions(
  userId: string,
  startDate: string,
  endDate: string
) {
  return prisma.habit.findMany({
    where: { userId },
    include: {
      completions: {
        where: {
          date: { gte: startDate, lte: endDate },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  })
}
