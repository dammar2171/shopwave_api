import type { Response, NextFunction } from "express"
import type { AuthenticatedRequest } from "@/middleware/auth"
import { getDashboardStats } from "./dashboard.service"

export async function getStats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const stats = await getDashboardStats()
    res.status(200).json({ success: true, data: stats })
  } catch (error) {
    next(error)
  }
}