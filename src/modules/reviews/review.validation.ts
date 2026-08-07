import { z } from "zod"

export const createReviewSchema = z.object({
  productId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10, "Review must be at least 10 characters"),
})

export type CreateReviewInput = z.infer<typeof createReviewSchema>

export const updateReviewStatusSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
})

export type UpdateReviewStatusInput = z.infer<typeof updateReviewStatusSchema>

export const replyToReviewSchema = z.object({
  storeReply: z.string().min(1, "Reply cannot be empty"),
})

export type ReplyToReviewInput = z.infer<typeof replyToReviewSchema>