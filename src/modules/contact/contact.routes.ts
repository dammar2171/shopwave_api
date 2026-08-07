import { Router } from "express"
import { create, list, read, reply, remove } from "./contact.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

/**
 * @openapi
 * /contact:
 *   post:
 *     tags: [Contact]
 *     summary: Submit a contact form message (public, no login required)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, subject, message]
 *             properties:
 *               name: { type: string, example: Sita Rai }
 *               email: { type: string, example: sita@example.com }
 *               subject: { type: string, example: Order inquiry }
 *               message: { type: string, example: I have a question about my recent order. }
 *     responses:
 *       201:
 *         description: Message sent successfully
 */
router.post("/", create)

/**
 * @openapi
 * /contact:
 *   get:
 *     tags: [Contact]
 *     summary: List all contact messages (admin only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all contact messages, newest first
 */
router.get("/", protect, authorize("ADMIN"), list)

/**
 * @openapi
 * /contact/{id}/read:
 *   patch:
 *     tags: [Contact]
 *     summary: Mark a message as read (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Message marked as read
 *       404:
 *         description: Message not found
 */
router.patch("/:id/read", protect, authorize("ADMIN"), read)

/**
 * @openapi
 * /contact/{id}/reply:
 *   patch:
 *     tags: [Contact]
 *     summary: Save an admin reply to a message (admin only)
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
 *             required: [adminReply]
 *             properties:
 *               adminReply: { type: string, example: "Thanks for reaching out! Your order shipped yesterday." }
 *     responses:
 *       200:
 *         description: Reply saved
 *       404:
 *         description: Message not found
 */
router.patch("/:id/reply", protect, authorize("ADMIN"), reply)

/**
 * @openapi
 * /contact/{id}:
 *   delete:
 *     tags: [Contact]
 *     summary: Delete a contact message (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Message deleted
 *       404:
 *         description: Message not found
 */
router.delete("/:id", protect, authorize("ADMIN"), remove)

export default router