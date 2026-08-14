import { Router } from "express"
import { getStats ,getAnalyticsData} from "./dashboard.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

/**
 * @openapi
 * /dashboard/stats:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get admin dashboard statistics (admin only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard stats, revenue trend, and top-selling products
 */
router.get("/stats", protect, authorize("ADMIN"), getStats)

/**
 * @openapi
 * /dashboard/analytics:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get detailed analytics for a date range (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: range
 *         schema: { type: string, enum: [7d, 30d], default: 7d }
 *     responses:
 *       200:
 *         description: Revenue trend, category breakdown, customer metrics
 */
router.get("/analytics", protect, authorize("ADMIN"), getAnalyticsData)

export default router