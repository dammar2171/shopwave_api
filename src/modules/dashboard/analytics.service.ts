import { prisma } from "@/config/prisma"

export async function getAnalytics(range: "7d" | "30d") {
  const days = range === "7d" ? 7 : 30
  const now = new Date()
  const startDate = new Date(now)
  startDate.setDate(now.getDate() - (days - 1))
  startDate.setHours(0, 0, 0, 0)

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startDate },
      status: { notIn: ["CANCELLED"] },
    },
    select: { total: true, createdAt: true, userId: true },
  })

  // Revenue trend, grouped by day
  const revenueByDay: Record<string, { revenue: number; orders: number }> = {}
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(now.getDate() - i)
    const key = date.toISOString().split("T")[0]
    revenueByDay[key] = { revenue: 0, orders: 0 }
  }
  for (const order of orders) {
    const key = order.createdAt.toISOString().split("T")[0]
    if (revenueByDay[key]) {
      revenueByDay[key].revenue += Number(order.total)
      revenueByDay[key].orders += 1
    }
  }
  const revenueData = Object.entries(revenueByDay).map(([date, data]) => ({
    date,
    ...data,
  }))

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0)
  const totalOrders = orders.length
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

  // Revenue by category — requires joining orderItem -> product -> category
  const orderItems = await prisma.orderItem.findMany({
    where: { order: { createdAt: { gte: startDate }, status: { notIn: ["CANCELLED"] } } },
    select: {
      price: true,
      quantity: true,
      product: { select: { category: { select: { name: true } } } },
    },
  })

  const categoryMap: Record<string, { revenue: number; unitsSold: number }> = {}
  for (const item of orderItems) {
    const categoryName = item.product.category?.name ?? "Uncategorized"
    if (!categoryMap[categoryName]) {
      categoryMap[categoryName] = { revenue: 0, unitsSold: 0 }
    }
    categoryMap[categoryName].revenue += Number(item.price) * item.quantity
    categoryMap[categoryName].unitsSold += item.quantity
  }
  const categoryBreakdown = Object.entries(categoryMap)
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.revenue - a.revenue)

  // New vs returning customers within the period
  const customerOrderCounts: Record<string, number> = {}
  for (const order of orders) {
    customerOrderCounts[order.userId] = (customerOrderCounts[order.userId] ?? 0) + 1
  }

  const customerIds = Object.keys(customerOrderCounts)
  let newCustomers = 0
  let returningCustomers = 0

  if (customerIds.length > 0) {
    const usersFirstOrder = await prisma.order.groupBy({
      by: ["userId"],
      where: { userId: { in: customerIds } },
      _min: { createdAt: true },
    })

    for (const user of usersFirstOrder) {
      const firstOrderDate = user._min.createdAt
      if (firstOrderDate && firstOrderDate >= startDate) {
        newCustomers += 1
      } else {
        returningCustomers += 1
      }
    }
  }

  return {
    totalRevenue,
    totalOrders,
    avgOrderValue,
    revenueData,
    categoryBreakdown,
    newCustomers,
    returningCustomers,
  }
}