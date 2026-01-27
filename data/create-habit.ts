import { prisma } from "@/lib/prisma"

export async function createHabit(name: string, userId: string) {
  return prisma.habit.create({
    data: { name, userId },
  })
}
