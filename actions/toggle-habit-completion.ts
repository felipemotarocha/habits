"use server"

import { z } from "zod"
import { protectedActionClient } from "@/lib/action-client"
import { toggleHabitCompletion } from "@/data/toggle-habit-completion"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { isFutureDate, isDateInCurrentWeek } from "@/lib/date-utils"

const inputSchema = z.object({
  habitId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export const toggleHabitCompletionAction = protectedActionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { habitId, date }, ctx: { userId } }) => {
    const habit = await prisma.habit.findFirst({
      where: { id: habitId, userId },
    })

    if (!habit) {
      throw new Error("Habit not found")
    }

    if (isFutureDate(date)) {
      throw new Error("Cannot mark habits for future dates")
    }

    if (!isDateInCurrentWeek(date)) {
      throw new Error("Date is outside the current week")
    }

    const result = await toggleHabitCompletion(habitId, date)
    revalidatePath("/")
    return result
  })
