"use server"

import { z } from "zod"
import { protectedActionClient } from "@/lib/action-client"
import { deleteHabit } from "@/data/delete-habit"
import { revalidatePath } from "next/cache"

const inputSchema = z.object({
  habitId: z.string().min(1),
})

export const deleteHabitAction = protectedActionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { habitId }, ctx: { userId } }) => {
    await deleteHabit(habitId, userId)
    revalidatePath("/")
    return { success: true }
  })
