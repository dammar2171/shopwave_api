import { prisma } from "@/config/prisma"
import { AppError } from "@/utils/AppError"
import type {
  CreateReviewInput,
  UpdateReviewStatusInput,
  ReplyToReviewInput,
} from "./review.validation"

export async function createReview(userId: string, input: CreateReviewInput) {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
  })

  if (!product) {
    throw new AppError("Product not found", 404)
  }

  const existingReview = await prisma.review.findFirst({
    where: { productId: input.productId, userId },
  })

  if (existingReview) {
    throw new AppError("You have already reviewed this product", 409)
  }

  const review = await prisma.review.create({
    data: {
      productId: input.productId,
      userId,
      rating: input.rating,
      comment: input.comment,
      // status defaults to PENDING — never accepted from client input
    },
    include: { user: { select: { name: true } } },
  })

  return review
}

export async function getApprovedReviewsForProduct(productId: string) {
  const reviews = await prisma.review.findMany({
    where: { productId, status: "APPROVED" },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  })

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0

  return { reviews, averageRating, totalReviews: reviews.length }
}

export async function getAllReviews(status?: "PENDING" | "APPROVED" | "REJECTED") {
  const where = status ? { status } : {}

  return prisma.review.findMany({
    where,
    include: {
      user: { select: { name: true } },
      product: { select: { title: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  })
}

export async function updateReviewStatus(id: string, input: UpdateReviewStatusInput) {
  const review = await prisma.review.findUnique({ where: { id } })

  if (!review) {
    throw new AppError("Review not found", 404)
  }

  const updated = await prisma.review.update({
    where: { id },
    data: { status: input.status },
  })

  if (input.status === "APPROVED") {
    await recalculateProductRating(review.productId)
  }

  return updated
}

export async function replyToReview(id: string, input: ReplyToReviewInput) {
  const review = await prisma.review.findUnique({ where: { id } })

  if (!review) {
    throw new AppError("Review not found", 404)
  }

  return prisma.review.update({
    where: { id },
    data: { storeReply: input.storeReply },
  })
}

async function recalculateProductRating(productId: string) {
  const approvedReviews = await prisma.review.findMany({
    where: { productId, status: "APPROVED" },
    select: { rating: true },
  })

  const averageRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
      : 0

  await prisma.product.update({
    where: { id: productId },
    data: { rating: averageRating },
  })
}