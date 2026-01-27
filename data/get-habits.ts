import { prisma } from "@/lib/prisma"

export async function getHabits(userId: string) {
  return prisma.habit.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
  })
}
