import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"
import { hashPassword, comparePassword } from "@/utils/password"
import { signAccessToken, signRefreshToken } from "@/utils/jwt"
import type { RegisterInput, LoginInput } from "./auth.validation"

export async function registerUser(input: RegisterInput) {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  })

  if (existingUser) {
    throw new AppError("An account with this email already exists", 409)
  }

  const hashedPassword = await hashPassword(input.password)

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: hashedPassword,
      // role defaults to USER — never accepted from client input
    },
  })

  return issueTokensForUser(user.id, user.role)
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  })

  if (!user) {
    throw new AppError("Invalid email or password", 401)
  }

  if (user.status === "SUSPENDED") {
    throw new AppError("This account has been suspended", 403)
  }

  const isPasswordValid = await comparePassword(input.password, user.password)

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401)
  }

  return issueTokensForUser(user.id, user.role)
}

async function issueTokensForUser(userId: string, role: "USER" | "ADMIN") {
  const accessToken = signAccessToken({ userId, role })
  const refreshToken = signRefreshToken({ userId, role })

  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 7) // matches JWT_REFRESH_EXPIRES=7d

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId,
      expiresAt,
    },
  })

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  })

  return { user, accessToken, refreshToken }
}