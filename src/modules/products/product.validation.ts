import { z } from "zod"

export const createProductSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.number().positive("Price must be greater than 0"),
  originalPrice: z.number().positive().optional(),
  costPrice: z.number().min(0, "Cost price cannot be negative"),
  sku: z.string().min(3, "SKU must be at least 3 characters"),
  image: z.string().url("Enter a valid image URL"),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  lowStockThreshold: z.number().int().min(0).default(10),
  isActive: z.boolean().default(true),
  categoryId: z.string().uuid("Invalid category"),
})

export type CreateProductInput = z.infer<typeof createProductSchema>

export const updateProductSchema = createProductSchema.partial()

export type UpdateProductInput = z.infer<typeof updateProductSchema>

export const productQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  category: z.string().optional(),
  search: z.string().optional(),
  isActive: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
})

export type ProductQuery = z.infer<typeof productQuerySchema>