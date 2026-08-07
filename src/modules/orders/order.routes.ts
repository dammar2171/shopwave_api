import { Router } from "express"
import { create, listAll, listMine, getOne, updateStatus } from "./order.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

// All order routes require login — there's no such thing as an anonymous order
router.use(protect)

router.post("/", create)
router.get("/my-orders", listMine)
router.get("/:id", getOne)

// Admin-only
router.get("/", authorize("ADMIN"), listAll)
router.patch("/:id/status", authorize("ADMIN"), updateStatus)

export default router