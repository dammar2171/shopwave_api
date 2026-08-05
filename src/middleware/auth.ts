import type { Request, Response, NextFunction } from "express"
import { verifyAccessToken } from "@/utils/jwt"
import { AppError } from "@/utils/AppError"

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string
    role: "USER" | "ADMIN"
  }
}

export function protect(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("You must be logged in to access this resource", 401))
  }

  const token = authHeader.split(" ")[1]

  try {
    const payload = verifyAccessToken(token)
    req.user = payload
    next()
  } catch (error) {
    return next(new AppError("Invalid or expired token", 401))
  }
}

export function authorize(...allowedRoles: Array<"USER" | "ADMIN">) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("You must be logged in to access this resource", 401))
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to perform this action", 403))
    }

    next()
  }
}