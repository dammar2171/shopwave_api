import type { Response, NextFunction } from "express"
import type { AuthenticatedRequest } from "@/middleware/auth"
import { createCategorySchema, updateCategorySchema } from "./category.validation"
import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "./category.service"

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = createCategorySchema.parse(req.body)
    const category = await createCategory(input)

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    })
  } catch (error) {
    next(error)
  }
}

export async function list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const categories = await getCategories()

    res.status(200).json({ success: true, data: categories })
  } catch (error) {
    next(error)
  }
}

export async function getOne(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const categoryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const category = await getCategoryById(categoryId)

    res.status(200).json({ success: true, data: category })
  } catch (error) {
    next(error)
  }
}

export async function update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updateCategorySchema.parse(req.body)
    const categoryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const category = await updateCategory(categoryId, input)

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    })
  } catch (error) {
    next(error)
  }
}

export async function remove(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const categoryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    await deleteCategory(categoryId)

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}