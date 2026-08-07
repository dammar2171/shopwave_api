import { z } from "zod"

export const updateUserRoleSchema = z.object({
  role: z.enum(["USER", "ADMIN"]),
})

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>

export const updateUserStatusSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"]),
})

export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>

export const userQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
})

export type UserQuery = z.infer<typeof userQuerySchema>