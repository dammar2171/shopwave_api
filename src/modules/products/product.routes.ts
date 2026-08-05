import { Router } from "express"
import { create, list, getOne, update, remove } from "./product.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

// Public routes — anyone can browse products, no login required
router.get("/", list)
router.get("/:id", getOne)

// Admin-only routes — must be logged in AND have ADMIN role
router.post("/", protect, authorize("ADMIN"), create)
router.patch("/:id", protect, authorize("ADMIN"), update)
router.delete("/:id", protect, authorize("ADMIN"), remove)

export default router