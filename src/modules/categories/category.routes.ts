import { Router } from "express"
import { create, list, getOne, update, remove } from "./category.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

// Public — anyone can see the list of categories (needed for storefront filters/dropdowns)
router.get("/", list)
router.get("/:id", getOne)

// Admin-only
router.post("/", protect, authorize("ADMIN"), create)
router.patch("/:id", protect, authorize("ADMIN"), update)
router.delete("/:id", protect, authorize("ADMIN"), remove)

export default router