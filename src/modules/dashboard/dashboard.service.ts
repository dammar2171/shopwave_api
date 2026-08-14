import { prisma } from "@/config/prisma"

export async function getDashboardStats() {
  const now = new Date()
  const sevenDaysAgo = new Date(now)
  sevenDaysAgo.setDate(now.getDate() - 7)
  const fourteenDaysAgo = new Date(now)
  fourteenDaysAgo.setDate(now.getDate() - 14)

  const [
    totalProducts,
    totalUsers,
    pendingOrders,
    lowStockProducts,
    allOrders,
    recentOrders,
    previousPeriodOrders,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.user.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.count({
      where: { stock: { lte: prisma.product.fields.lowStockThreshold } },
    }),
    prisma.order.findMany({
      where: { status: { notIn: ["CANCELLED"] } },
      select: { total: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: sevenDaysAgo }, status: { notIn: ["CANCELLED"] } },
      select: { total: true, createdAt: true },
    }),
    prisma.order.findMany({
      where: {
        createdAt: { gte: fourteenDaysAgo, lt: sevenDaysAgo },
        status: { notIn: ["CANCELLED"] },
      },
      select: { total: true },
    }),
  ])

  const totalRevenue = allOrders.reduce((sum, o) => sum + Number(o.total), 0)
  const totalOrders = allOrders.length

  const recentRevenue = recentOrders.reduce((sum, o) => sum + Number(o.total), 0)
  const previousRevenue = previousPeriodOrders.reduce((sum, o) => sum + Number(o.total), 0)

  const revenueChangePercent =
    previousRevenue > 0
      ? ((recentRevenue - previousRevenue) / previousRevenue) * 100
      : 0

  const ordersChangePercent =
    previousPeriodOrders.length > 0
      ? ((recentOrders.length - previousPeriodOrders.length) / previousPeriodOrders.length) * 100
      : 0

  // Group recent orders by day for the chart
  const revenueByDay: Record<string, { revenue: number; orders: number }> = {}
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(now.getDate() - i)
    const key = date.toISOString().split("T")[0]
    revenueByDay[key] = { revenue: 0, orders: 0 }
  }
  for (const order of recentOrders) {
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

  // Top 5 selling products by units sold (from order items)
  const topSellingRaw = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true, price: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 5,
  })

  const topProductIds = topSellingRaw.map((item) => item.productId)
  const topProducts = await prisma.product.findMany({
    where: { id: { in: topProductIds } },
    select: { id: true, title: true, image: true },
  })

  const topSelling = topSellingRaw.map((item) => {
    const product = topProducts.find((p) => p.id === item.productId)
    return {
      productId: item.productId,
      title: product?.title ?? "Unknown",
      image: product?.image ?? "",
      unitsSold: item._sum.quantity ?? 0,
      revenue: Number(item._sum.price ?? 0) * (item._sum.quantity ?? 0),
    }
  })

  return {
    totalRevenue,
    totalOrders,
    totalProducts,
    totalUsers,
    revenueChangePercent: Math.round(revenueChangePercent * 10) / 10,
    ordersChangePercent: Math.round(ordersChangePercent * 10) / 10,
    pendingOrders,
    lowStockProducts,
    revenueData,
    topSelling,
  }
}