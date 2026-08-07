import type { Request, Response, NextFunction } from "express"
import { ZodError } from "zod"
import { AppError } from "@/utils/AppError"
import { env } from "@/config/env"

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    })
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    })
  }

  console.error("UNEXPECTED ERROR:", err)

  return res.status(500).json({
    success: false,
    message: env.nodeEnv === "development" ? err.message : "Something went wrong",
  })
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  })
}