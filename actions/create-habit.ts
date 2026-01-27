"use server"

import { z } from "zod"
import { protectedActionClient } from "@/lib/action-client"
import { createHabit } from "@/data/create-habit"
import { revalidatePath } from "next/cache"

const inputSchema = z.object({
  name: z.string().trim().min(1),
})

export const createHabitAction = protectedActionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { name }, ctx: { userId } }) => {
    const habit = await createHabit(name, userId)
    revalidatePath("/")
    return { habit }
  })
