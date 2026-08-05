import type { Response, NextFunction } from "express"
import type { AuthenticatedRequest } from "@/middleware/auth"
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} from "./product.validation"
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "./product.service"

export async function create(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const input = createProductSchema.parse(req.body)
    const product = await createProduct(input)

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    })
  } catch (error) {
    next(error)
  }
}

export async function list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query = productQuerySchema.parse(req.query)
    const result = await getProducts(query)

    res.status(200).json({
      success: true,
      data: result.products,
      pagination: result.pagination,
    })
  } catch (error) {
    next(error)
  }
}

export async function getOne(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const product = await getProductById(id)

    res.status(200).json({
      success: true,
      data: product,
    })
  } catch (error) {
    next(error)
  }
}

export async function update(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const input = updateProductSchema.parse(req.body)
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const product = await updateProduct(id, input)

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    })
  } catch (error) {
    next(error)
  }
}

export async function remove(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    await deleteProduct(id)

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}