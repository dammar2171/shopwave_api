import type { Response, NextFunction } from "express"
import type { AuthenticatedRequest } from "@/middleware/auth"
import { getDashboardStats } from "./dashboard.service"
import { getAnalytics } from "./analytics.service"

export async function getStats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const stats = await getDashboardStats()
    res.status(200).json({ success: true, data: stats })
  } catch (error) {
    next(error)
  }
}

export async function getAnalyticsData(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const range = req.query.range === "30d" ? "30d" : "7d"
    const analytics = await getAnalytics(range)
    res.status(200).json({ success: true, data: analytics })
  } catch (error) {
    next(error)
  }
}