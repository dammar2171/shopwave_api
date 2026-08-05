import type { Request, Response, NextFunction } from "express"
import { registerSchema, loginSchema } from "./auth.validation"
import { registerUser, loginUser } from "./auth.service"
import { env } from "@/config/env"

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