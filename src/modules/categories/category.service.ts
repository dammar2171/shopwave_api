import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"
import type { CreateCategoryInput, UpdateCategoryInput } from "./category.validation"

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export async function createCategory(input: CreateCategoryInput) {
  const slug = slugify(input.name)

  const existing = await prisma.category.findFirst({
    where: { OR: [{ name: input.name }, { slug }] },
  })

  if (existing) {
    throw new AppError("A category with this name already exists", 409)
  }

  return prisma.category.create({
    data: { name: input.name, slug },
  })
}

export async function getCategories() {
  return prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  })
}

export async function getCategoryById(id: string) {
  const category = await prisma.category.findUnique({ where: { id } })

  if (!category) {
    throw new AppError("Category not found", 404)
  }

  return category
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  await getCategoryById(id)

  const data: { name?: string; slug?: string } = {}

  if (input.name) {
    data.name = input.name
    data.slug = slugify(input.name)

    const existing = await prisma.category.findFirst({
      where: { slug: data.slug, NOT: { id } },
    })
    if (existing) {
      throw new AppError("A category with this name already exists", 409)
    }
  }

  return prisma.category.update({ where: { id }, data })
}

export async function deleteCategory(id: string) {
  await getCategoryById(id)

  const productCount = await prisma.product.count({ where: { categoryId: id } })

  if (productCount > 0) {
    throw new AppError(
      "Cannot delete a category that still has products assigned",
      400
    )
  }

  await prisma.category.delete({ where: { id } })
}