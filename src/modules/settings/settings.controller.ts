import type { Response, NextFunction } from "express"
import type { AuthenticatedRequest } from "@/middleware/auth"
import {
  storeSettingsSchema,
  shippingSettingsSchema,
  notificationSettingsSchema,
} from "./settings.validation"
import {
  getSettings,
  updateStoreSettings,
  updateShippingSettings,
  updateNotificationSettings,
} from "./settings.service"

export async function get(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const settings = await getSettings()
    res.status(200).json({ success: true, data: settings })
  } catch (error) {
    next(error)
  }
}

export async function updateStore(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = storeSettingsSchema.parse(req.body)
    const settings = await updateStoreSettings(input)
    res.status(200).json({ success: true, message: "Store settings updated", data: settings })
  } catch (error) {
    next(error)
  }
}

export async function updateShipping(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = shippingSettingsSchema.parse(req.body)
    const settings = await updateShippingSettings(input)
    res.status(200).json({ success: true, message: "Shipping settings updated", data: settings })
  } catch (error) {
    next(error)
  }
}

export async function updateNotifications(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const input = notificationSettingsSchema.parse(req.body)
    const settings = await updateNotificationSettings(input)
    res.status(200).json({ success: true, message: "Notification settings updated", data: settings })
  } catch (error) {
    next(error)
  }
}