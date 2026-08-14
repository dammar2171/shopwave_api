import { Router } from "express"
import { getStats } from "./dashboard.controller"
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

export default router