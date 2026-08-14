import type { Request, Response, NextFunction } from "express"
import { registerSchema, loginSchema,changePasswordSchema } from "./auth.validation"
import { registerUser, loginUser, refreshAccessToken, logoutUser,changePassword } from "./auth.service"
import { env } from "@/config/env"
import { AppError } from "@/utils/AppError"
import type { AuthenticatedRequest } from "@/middleware/auth"

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days, matches JWT_REFRESH_EXPIRES
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const input = registerSchema.parse(req.body)
    const { user, accessToken, refreshToken } = await registerUser(input)

    res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS)

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: { user, accessToken },
    })
  } catch (error) {
    next(error)
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const input = loginSchema.parse(req.body)
    const { user, accessToken, refreshToken } = await loginUser(input)

    res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS)

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: { user, accessToken },
    })
  } catch (error) {
    next(error)
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const refreshToken = req.cookies.refreshToken

    if (!refreshToken) {
      res.status(401).json({ success: false, message: "No refresh token provided" })
      return
    }

    const { accessToken } = await refreshAccessToken(refreshToken)

    res.status(200).json({
      success: true,
      data: { accessToken },
    })
  } catch (error) {
    next(error)
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const refreshToken = req.cookies.refreshToken

    if (refreshToken) {
      await logoutUser(refreshToken)
    }

    res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS)

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    })
  } catch (error) {
    next(error)
  }
}

export async function changePasswordHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const input = changePasswordSchema.parse(req.body)
    await changePassword(req.user.userId, input)

    res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS)

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    })
  } catch (error) {
    next(error)
  }
}