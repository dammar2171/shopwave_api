import { Router } from "express"
import { list, updateRole, updateStatus } from "./user.controller"
import { protect, authorize } from "@/middleware/auth"
import { updateMe } from "./user.controller"
import type { AuthenticatedRequest } from "@/middleware/auth"
import type { Response, NextFunction } from "express"
import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"


const router = Router()

/**
 * @openapi
 * /users/me:
 *   get:
 *     tags: [Users]
 *     summary: Get the currently logged-in user's own profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 */
router.get("/me", protect, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, name: true, email: true, role: true },
    })

    if (!user) throw new AppError("User not found", 404)

    res.status(200).json({ success: true, data: user })
  } catch (error) {
    next(error)
  }
})


/**
 * @openapi
 * /users/me:
 *   patch:
 *     tags: [Users]
 *     summary: Update the logged-in user's own name and email
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email]
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       409:
 *         description: Email already in use
 */
router.patch("/me", protect, updateMe)

router.use(protect, authorize("ADMIN"))

/**
 * @openapi
 * /users:
 *   get:
 *     tags: [Users]
 *     summary: List all users (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Matches against name or email
 *     responses:
 *       200:
 *         description: List of users with order counts
 */
router.get("/", list)

/**
 * @openapi
 * /users/{id}/role:
 *   patch:
 *     tags: [Users]
 *     summary: Promote or demote a user's role (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role: { type: string, enum: [USER, ADMIN] }
 *     responses:
 *       200:
 *         description: User role updated successfully
 *       400:
 *         description: Cannot change your own role
 *       404:
 *         description: User not found
 */
router.patch("/:id/role", updateRole)

/**
 * @openapi
 * /users/{id}/status:
 *   patch:
 *     tags: [Users]
 *     summary: Suspend or reactivate a user account (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [ACTIVE, SUSPENDED] }
 *     responses:
 *       200:
 *         description: User status updated successfully
 *       400:
 *         description: Cannot suspend your own account
 *       404:
 *         description: User not found
 */
router.patch("/:id/status", updateStatus)


export default router