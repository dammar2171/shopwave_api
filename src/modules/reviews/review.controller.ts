import type { Response, NextFunction } from "express"
import type { AuthenticatedRequest } from "@/middleware/auth"
import {
  createReviewSchema,
  updateReviewStatusSchema,
  replyToReviewSchema,
} from "./review.validation"
import {
  createReview,
  getApprovedReviewsForProduct,
  getAllReviews,
  updateReviewStatus,
  replyToReview,
} from "./review.service"
import { AppError } from "@/utils/AppError"

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError("Unauthorized", 401)

    const input = createReviewSchema.parse(req.body)
    const review = await createReview(req.user.userId, input)

    res.status(201).json({
      success: true,
      message: "Review submitted. It will appear after approval.",
      data: review,
    })
  } catch (error) {
    next(error)
  }
}

export async function listForProduct(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const productId = Array.isArray(req.params.productId)
      ? req.params.productId[0]
      : req.params.productId

    const result = await getApprovedReviewsForProduct(productId)

    res.status(200).json({ success: true, data: result })
  } catch (error) {
    next(error)
  }
}

export async function listAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as "PENDING" | "APPROVED" | "REJECTED" | undefined
    const reviews = await getAllReviews(status)

    res.status(200).json({ success: true, data: reviews })
  } catch (error) {
    next(error)
  }
}

export async function updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updateReviewStatusSchema.parse(req.body)
    const reviewId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const review = await updateReviewStatus(reviewId, input)

    res.status(200).json({
      success: true,
      message: "Review status updated",
      data: review,
    })
  } catch (error) {
    next(error)
  }
}

export async function reply(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = replyToReviewSchema.parse(req.body)
    const reviewId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
    const review = await replyToReview(reviewId, input)

    res.status(200).json({
      success: true,
      message: "Reply saved",
      data: review,
    })
  } catch (error) {
    next(error)
  }
}