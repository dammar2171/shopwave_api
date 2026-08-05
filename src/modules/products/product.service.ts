import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"
import type { CreateProductInput, UpdateProductInput, ProductQuery } from "./product.validation"

export async function createProduct(input: CreateProductInput) {
  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
  })

  if (!category) {
    throw new AppError("Category not found", 404)
  }

  const existingSku = await prisma.product.findUnique({
    where: { sku: input.sku },
  })

  if (existingSku) {
    throw new AppError("A product with this SKU already exists", 409)
  }

  const product = await prisma.product.create({
    data: input,
    include: { category: true },
  })

  return product
}

export async function getProducts(query: ProductQuery) {
  const { page, limit, category, search, isActive } = query
  const skip = (page - 1) * limit

  const where: Record<string, unknown> = {}

  if (category) {
    where.category = { name: category }
  }

  if (search) {
    where.title = { contains: search, mode: "insensitive" }
  }

  if (isActive !== undefined) {
    where.isActive = isActive
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
  ])

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  }
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  })

  if (!product) {
    throw new AppError("Product not found", 404)
  }

  return product
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  await getProductById(id) // throws 404 if not found

  if (input.sku) {
    const existingSku = await prisma.product.findFirst({
      where: { sku: input.sku, NOT: { id } },
    })
    if (existingSku) {
      throw new AppError("A product with this SKU already exists", 409)
    }
  }

  const product = await prisma.product.update({
    where: { id },
    data: input,
    include: { category: true },
  })

  return product
}

export async function deleteProduct(id: string) {
  await getProductById(id) // throws 404 if not found

  await prisma.product.delete({ where: { id } })
}