import { Router } from "express"
import { get, updateStore, updateShipping, updateNotifications } from "./settings.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

router.use(protect, authorize("ADMIN"))

/**
 * @openapi
 * /settings:
 *   get:
 *     tags: [Settings]
 *     summary: Get store settings (admin only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current store settings
 */
router.get("/", get)

/**
 * @openapi
 * /settings/store:
 *   patch:
 *     tags: [Settings]
 *     summary: Update store info settings (admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               storeName: { type: string }
 *               storeEmail: { type: string }
 *               storePhone: { type: string }
 *               storeAddress: { type: string }
 *               currency: { type: string }
 *     responses:
 *       200:
 *         description: Store settings updated
 */
router.patch("/store", updateStore)

/**
 * @openapi
 * /settings/shipping:
 *   patch:
 *     tags: [Settings]
 *     summary: Update shipping and tax settings (admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               flatShippingRate: { type: number }
 *               freeShippingThreshold: { type: number }
 *               taxRatePercent: { type: number }
 *     responses:
 *       200:
 *         description: Shipping settings updated
 */
router.patch("/shipping", updateShipping)

/**
 * @openapi
 * /settings/notifications:
 *   patch:
 *     tags: [Settings]
 *     summary: Update notification preferences (admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               emailOnNewOrder: { type: boolean }
 *               emailOnLowStock: { type: boolean }
 *               emailOnNewReview: { type: boolean }
 *     responses:
 *       200:
 *         description: Notification settings updated
 */
router.patch("/notifications", updateNotifications)

export default router