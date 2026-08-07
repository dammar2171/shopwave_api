import { z } from "zod"

export const createMessageSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  subject: z.string().min(3, "Subject must be at least 3 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
})

export type CreateMessageInput = z.infer<typeof createMessageSchema>

export const replyToMessageSchema = z.object({
  adminReply: z.string().min(1, "Reply cannot be empty"),
})

export type ReplyToMessageInput = z.infer<typeof replyToMessageSchema>