import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"
import type { CreateOrderInput, UpdateOrderStatusInput, OrderQuery } from "./order.validation"
import type { OrderStatus } from "@prisma/client"

const SHIPPING_COST = 5.0

export async function createOrder(userId: string, input: CreateOrderInput) {
  const productIds = input.items.map((item) => item.productId)

  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  })

  for (const item of input.items) {
    const product = products.find((p) => p.id === item.productId)

    if (!product) {
      throw new AppError(`Product ${item.productId} not found`, 404)
    }

    if (product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for "${product.title}"`, 400)
    }
  }

  const subtotal = input.items.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId)!
    return sum + Number(product.price) * item.quantity
  }, 0)

  const total = subtotal + SHIPPING_COST

  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        userId,
        subtotal,
        shippingCost: SHIPPING_COST,
        total,
        paymentMethod: input.paymentMethod,
        shippingFullName: input.shippingFullName,
        shippingAddress: input.shippingAddress,
        shippingCity: input.shippingCity,
        shippingPostalCode: input.shippingPostalCode,
        shippingPhone: input.shippingPhone,
        items: {
          create: input.items.map((item) => {
            const product = products.find((p) => p.id === item.productId)!
            return {
              productId: product.id,
              title: product.title,
              image: product.image,
              price: product.price,
              quantity: item.quantity,
            }
          }),
        },
        statusHistory: {
          create: { status: "PENDING" },
        },
      },
      include: { items: true, statusHistory: true },
    })

    for (const item of input.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      })
    }

    return newOrder
  })

  return order
}

export async function getOrders(query: OrderQuery, userId?: string) {
  const { page, limit, status } = query
  const skip = (page - 1) * limit

  const where: Record<string, unknown> = {}
  if (status) where.status = status
  if (userId) where.userId = userId

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: true, user: { select: { name: true, email: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.count({ where }),
  ])

  return {
    orders,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}

export async function getOrderById(id: string, userId?: string, isAdmin = false) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      statusHistory: { orderBy: { timestamp: "asc" } },
      user: { select: { name: true, email: true } },
    },
  })

  if (!order) {
    throw new AppError("Order not found", 404)
  }

  if (!isAdmin && order.userId !== userId) {
    throw new AppError("You do not have permission to view this order", 403)
  }

  return order
}

export async function updateOrderStatus(id: string, input: UpdateOrderStatusInput) {
  const order = await prisma.order.findUnique({ where: { id } })

  if (!order) {
    throw new AppError("Order not found", 404)
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: input.status as OrderStatus,
      statusHistory: {
        create: { status: input.status as OrderStatus, note: input.note },
      },
    },
    include: { items: true, statusHistory: { orderBy: { timestamp: "asc" } } },
  })

  return updated
}