import { z } from "zod"

export const createCategorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
})

export type CreateCategoryInput = z.infer<typeof createCategorySchema>

export const updateCategorySchema = createCategorySchema.partial()

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>