import { Router } from "express"
import { list, updateRole, updateStatus } from "./user.controller"
import { protect, authorize } from "@/middleware/auth"

const router = Router()

// Every route in this file is admin-only
router.use(protect, authorize("ADMIN"))

router.get("/", list)
router.patch("/:id/role", updateRole)
router.patch("/:id/status", updateStatus)

export default router