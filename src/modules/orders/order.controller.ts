import type { Response, NextFunction } from "express"
import type { AuthenticatedRequest } from "@/middleware/auth"
import {
  createOrderSchema,
  updateOrderStatusSchema,
  orderQuerySchema,
} from "./order.validation"
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
} from "./order.service"
import { AppError } from "@/utils/AppError"

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const input = createOrderSchema.parse(req.body)
    const order = await createOrder(req.user.userId, input)

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    })
  } catch (error) {
    next(error)
  }
}

// Admin: list ALL orders
export async function listAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query = orderQuerySchema.parse(req.query)
    const result = await getOrders(query)

    res.status(200).json({
      success: true,
      data: result.orders,
      pagination: result.pagination,
    })
  } catch (error) {
    next(error)
  }
}

// Customer: list only MY orders
export async function listMine(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const query = orderQuerySchema.parse(req.query)
    const result = await getOrders(query, req.user.userId)

    res.status(200).json({
      success: true,
      data: result.orders,
      pagination: result.pagination,
    })
  } catch (error) {
    next(error)
  }
}

export async function getOne(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const isAdmin = req.user.role === "ADMIN"
    const order = await getOrderById(orderId, req.user.userId, isAdmin)

    res.status(200).json({ success: true, data: order })
  } catch (error) {
    next(error)
  }
}

export async function updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updateOrderStatusSchema.parse(req.body)
    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const order = await updateOrderStatus(orderId, input)

    res.status(200).json({
      success: true,
      message: "Order status updated",
      data: order,
    })
  } catch (error) {
    next(error)
  }
}