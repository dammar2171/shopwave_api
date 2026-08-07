import { Router } from "express"
import { create, list, getOne, update, remove } from "./product.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

/**
 * @openapi
 * /products:
 *   get:
 *     tags: [Products]
 *     summary: List products (public, supports pagination/search/filter)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *         example: Electronics
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: isActive
 *         schema: { type: string, enum: [true, false] }
 *     responses:
 *       200:
 *         description: List of products with pagination info
 */
router.get("/", list)

/**
 * @openapi
 * /products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get a single product by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product found
 *       404:
 *         description: Product not found
 */
router.get("/:id", getOne)

/**
 * @openapi
 * /products:
 *   post:
 *     tags: [Products]
 *     summary: Create a new product (admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, price, costPrice, sku, image, stock, categoryId]
 *             properties:
 *               title: { type: string, example: Wireless Headphones }
 *               description: { type: string, example: Great sound quality with noise cancellation }
 *               price: { type: number, example: 59.99 }
 *               originalPrice: { type: number, example: 89.99 }
 *               costPrice: { type: number, example: 32.00 }
 *               sku: { type: string, example: ELEC-HP-001 }
 *               image: { type: string, example: https://example.com/image.jpg }
 *               stock: { type: integer, example: 25 }
 *               lowStockThreshold: { type: integer, example: 10 }
 *               isActive: { type: boolean, example: true }
 *               categoryId: { type: string, example: "a1b2c3d4-..." }
 *     responses:
 *       201:
 *         description: Product created successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not an admin
 *       409:
 *         description: SKU already exists
 */
router.post("/", protect, authorize("ADMIN"), create)

/**
 * @openapi
 * /products/{id}:
 *   patch:
 *     tags: [Products]
 *     summary: Update a product (admin only)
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
 *             description: Any subset of product fields to update
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       404:
 *         description: Product not found
 */
router.patch("/:id", protect, authorize("ADMIN"), update)

/**
 * @openapi
 * /products/{id}:
 *   delete:
 *     tags: [Products]
 *     summary: Delete a product (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       404:
 *         description: Product not found
 */
router.delete("/:id", protect, authorize("ADMIN"), remove)

export default router