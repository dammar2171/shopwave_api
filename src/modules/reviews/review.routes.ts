import { Router } from "express"
import { create, listForProduct, listAll, updateStatus, reply } from "./review.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

/**
 * @openapi
 * /reviews/product/{productId}:
 *   get:
 *     tags: [Reviews]
 *     summary: Get approved reviews for a product (public)
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Approved reviews for this product, plus average rating
 */
router.get("/product/:productId", listForProduct)

/**
 * @openapi
 * /reviews:
 *   post:
 *     tags: [Reviews]
 *     summary: Submit a review for a product (logged-in users only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId, rating, comment]
 *             properties:
 *               productId: { type: string, example: "a1b2c3d4-..." }
 *               rating: { type: integer, minimum: 1, maximum: 5, example: 5 }
 *               comment: { type: string, example: Amazing sound quality! }
 *     responses:
 *       201:
 *         description: Review submitted, pending approval
 *       404:
 *         description: Product not found
 *       409:
 *         description: You have already reviewed this product
 */
router.post("/", protect, create)

/**
 * @openapi
 * /reviews:
 *   get:
 *     tags: [Reviews]
 *     summary: List all reviews for moderation (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDING, APPROVED, REJECTED] }
 *     responses:
 *       200:
 *         description: List of reviews, optionally filtered by status
 */
router.get("/", protect, authorize("ADMIN"), listAll)

/**
 * @openapi
 * /reviews/{id}/status:
 *   patch:
 *     tags: [Reviews]
 *     summary: Approve or reject a review (admin only)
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
 *               status: { type: string, enum: [PENDING, APPROVED, REJECTED] }
 *     responses:
 *       200:
 *         description: Review status updated; product rating recalculated if approved
 *       404:
 *         description: Review not found
 */
router.patch("/:id/status", protect, authorize("ADMIN"), updateStatus)

/**
 * @openapi
 * /reviews/{id}/reply:
 *   patch:
 *     tags: [Reviews]
 *     summary: Add or edit a store reply to a review (admin only)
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
 *             required: [storeReply]
 *             properties:
 *               storeReply: { type: string, example: Thank you for the kind words! }
 *     responses:
 *       200:
 *         description: Reply saved
 *       404:
 *         description: Review not found
 */
router.patch("/:id/reply", protect, authorize("ADMIN"), reply)

export default router