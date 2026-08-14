import type { Response, NextFunction } from "express"
import type { AuthenticatedRequest } from "@/middleware/auth"
import { updateUserRoleSchema, updateUserStatusSchema, userQuerySchema,updateMyProfileSchema } from "./user.validation"
import { getUsers, updateUserRole, updateUserStatus,updateMyProfile } from "./user.service"
import { AppError } from "@/utils/AppError"

export async function list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query = userQuerySchema.parse(req.query)
    const result = await getUsers(query)

    res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination,
    })
  } catch (error) {
    next(error)
  }
}

export async function updateRole(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    if (!userId) throw new AppError("User id is required", 400)

    const input = updateUserRoleSchema.parse(req.body)
    const user = await updateUserRole(userId, input, req.user.userId)

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

export async function updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    if (!userId) throw new AppError("User id is required", 400)

    const input = updateUserStatusSchema.parse(req.body)
    const user = await updateUserStatus(userId, input, req.user.userId)

    res.status(200).json({
      success: true,
      message: "User status updated successfully",
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

export async function updateMe(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const input = updateMyProfileSchema.parse(req.body)
    const user = await updateMyProfile(req.user.userId, input)

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    })
  } catch (error) {
    next(error)
  }
}