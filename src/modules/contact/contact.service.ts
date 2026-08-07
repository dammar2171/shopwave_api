import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"
import type { CreateMessageInput, ReplyToMessageInput } from "./contact.validation"

export async function createMessage(input: CreateMessageInput) {
  return prisma.contactMessage.create({ data: input })
}

export async function getMessages() {
  return prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  })
}

export async function markAsRead(id: string) {
  const message = await prisma.contactMessage.findUnique({ where: { id } })

  if (!message) {
    throw new AppError("Message not found", 404)
  }

  return prisma.contactMessage.update({
    where: { id },
    data: { isRead: true },
  })
}

export async function replyToMessage(id: string, input: ReplyToMessageInput) {
  const message = await prisma.contactMessage.findUnique({ where: { id } })

  if (!message) {
    throw new AppError("Message not found", 404)
  }

  return prisma.contactMessage.update({
    where: { id },
    data: { adminReply: input.adminReply },
  })
}

export async function deleteMessage(id: string) {
  const message = await prisma.contactMessage.findUnique({ where: { id } })

  if (!message) {
    throw new AppError("Message not found", 404)
  }

  await prisma.contactMessage.delete({ where: { id } })
}