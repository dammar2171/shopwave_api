import { Router } from "express"
import { create, listAll, listMine, getOne, updateStatus } from "./order.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

router.use(protect)

/**
 * @openapi
 * /orders:
 *   post:
 *     tags: [Orders]
 *     summary: Place a new order from cart items
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items, shippingFullName, shippingAddress, shippingCity, shippingPostalCode, shippingPhone, paymentMethod]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId: { type: string, example: "a1b2c3d4-..." }
 *                     quantity: { type: integer, example: 2 }
 *               shippingFullName: { type: string, example: Dammar Bhatt }
 *               shippingAddress: { type: string, example: 123 Durbar Marg }
 *               shippingCity: { type: string, example: Kathmandu }
 *               shippingPostalCode: { type: string, example: "44600" }
 *               shippingPhone: { type: string, example: "9800000000" }
 *               paymentMethod: { type: string, example: Cash on Delivery }
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Insufficient stock for one or more items
 *       404:
 *         description: A referenced product was not found
 */
router.post("/", create)

/**
 * @openapi
 * /orders/my-orders:
 *   get:
 *     tags: [Orders]
 *     summary: Get the logged-in user's own order history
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
 *         name: status
 *         schema: { type: string, enum: [PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED, REFUNDED] }
 *     responses:
 *       200:
 *         description: List of the user's own orders
 */
router.get("/my-orders", listMine)

/**
 * @openapi
 * /orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order details (owner or admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order details including items and status history
 *       403:
 *         description: Not your order and not an admin
 *       404:
 *         description: Order not found
 */
router.get("/:id", getOne)

/**
 * @openapi
 * /orders:
 *   get:
 *     tags: [Orders]
 *     summary: List all orders (admin only)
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
 *         name: status
 *         schema: { type: string, enum: [PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED, REFUNDED] }
 *     responses:
 *       200:
 *         description: List of all orders with pagination info
 *       403:
 *         description: Not an admin
 */
router.get("/", authorize("ADMIN"), listAll)

/**
 * @openapi
 * /orders/{id}/status:
 *   patch:
 *     tags: [Orders]
 *     summary: Update an order's status (admin only)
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
 *               status: { type: string, enum: [PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED, REFUNDED] }
 *               note: { type: string, example: Left the warehouse }
 *     responses:
 *       200:
 *         description: Order status updated, new history entry added
 *       404:
 *         description: Order not found
 */
router.patch("/:id/status", authorize("ADMIN"), updateStatus)

export default router