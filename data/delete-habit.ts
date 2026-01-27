import { prisma } from "@/lib/prisma"

export async function deleteHabit(habitId: string, userId: string) {
  await prisma.habit.delete({
    where: { id: habitId, userId },
  })
}
