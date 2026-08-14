import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"
import type { UpdateUserRoleInput, UpdateUserStatusInput, UserQuery,UpdateMyProfileInput } from "./user.validation"

const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  _count: { select: { orders: true } },
}

export async function getUsers(query: UserQuery) {
  const { page, limit, search } = query
  const skip = (page - 1) * limit

  const where: Record<string, unknown> = {}
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ]
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: SAFE_USER_SELECT,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ])

  return {
    users,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}

export async function updateUserRole(
  id: string,
  input: UpdateUserRoleInput,
  requestingAdminId: string
) {
  if (id === requestingAdminId) {
    throw new AppError("You cannot change your own role", 400)
  }

  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) {
    throw new AppError("User not found", 404)
  }

  return prisma.user.update({
    where: { id },
    data: { role: input.role },
    select: SAFE_USER_SELECT,
  })
}

export async function updateUserStatus(
  id: string,
  input: UpdateUserStatusInput,
  requestingAdminId: string
) {
  if (id === requestingAdminId) {
    throw new AppError("You cannot suspend your own account", 400)
  }

  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) {
    throw new AppError("User not found", 404)
  }

  return prisma.user.update({
    where: { id },
    data: { status: input.status },
    select: SAFE_USER_SELECT,
  })
}

export async function updateMyProfile(userId: string, input: UpdateMyProfileInput) {
  if (input.email) {
    const existing = await prisma.user.findFirst({
      where: { email: input.email, NOT: { id: userId } },
    })
    if (existing) {
      throw new AppError("This email is already in use", 409)
    }
  }

  return prisma.user.update({
    where: { id: userId },
    data: { name: input.name, email: input.email },
    select: SAFE_USER_SELECT,
  })
}