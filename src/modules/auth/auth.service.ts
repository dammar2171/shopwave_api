import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"
import { hashPassword, comparePassword } from "@/utils/password"
import { signAccessToken, signRefreshToken,verifyRefreshToken, } from "@/utils/jwt"
import type { RegisterInput, LoginInput,ChangePasswordInput } from "./auth.validation"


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


export async function refreshAccessToken(refreshToken: string) {
  let payload
  try {
    payload = verifyRefreshToken(refreshToken)
  } catch {
    throw new AppError("Invalid or expired refresh token", 401)
  }

  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
  })

  if (!storedToken) {
    throw new AppError("Refresh token not recognized", 401)
  }

  if (storedToken.expiresAt < new Date()) {
    await prisma.refreshToken.delete({ where: { id: storedToken.id } })
    throw new AppError("Refresh token has expired", 401)
  }

  const newAccessToken = signAccessToken({
    userId: payload.userId,
    role: payload.role,
  })

  return { accessToken: newAccessToken }
}

export async function logoutUser(refreshToken: string) {
  await prisma.refreshToken.deleteMany({
    where: { token: refreshToken },
  })
}

export async function changePassword(userId: string, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({ where: { id: userId } })

  if (!user) {
    throw new AppError("User not found", 404)
  }

  const isCurrentPasswordValid = await comparePassword(input.currentPassword, user.password)

  if (!isCurrentPasswordValid) {
    throw new AppError("Current password is incorrect", 401)
  }

  const hashedPassword = await hashPassword(input.newPassword)

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  })

  // Invalidate all existing sessions for security — force re-login everywhere
  await prisma.refreshToken.deleteMany({ where: { userId } })
}