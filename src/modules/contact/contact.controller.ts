import type { Request, Response, NextFunction } from "express"
import { createMessageSchema, replyToMessageSchema } from "./contact.validation"
import {
  createMessage,
  getMessages,
  markAsRead,
  replyToMessage,
  deleteMessage,
} from "./contact.service"

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const input = createMessageSchema.parse(req.body)
    const message = await createMessage(input)

    res.status(201).json({
      success: true,
      message: "Your message has been sent. We'll get back to you soon.",
      data: message,
    })
  } catch (error) {
    next(error)
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const messages = await getMessages()

    res.status(200).json({ success: true, data: messages })
  } catch (error) {
    next(error)
  }
}

export async function read(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const message = await markAsRead(id)

    res.status(200).json({ success: true, data: message })
  } catch (error) {
    next(error)
  }
}

export async function reply(req: Request, res: Response, next: NextFunction) {
  try {
    const input = replyToMessageSchema.parse(req.body)
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const message = await replyToMessage(id, input)

    res.status(200).json({
      success: true,
      message: "Reply saved",
      data: message,
    })
  } catch (error) {
    next(error)
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    await deleteMessage(id)

    res.status(200).json({
      success: true,
      message: "Message deleted",
    })
  } catch (error) {
    next(error)
  }
}