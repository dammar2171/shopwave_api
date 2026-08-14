import { z } from "zod"

export const storeSettingsSchema = z.object({
  storeName: z.string().min(2),
  storeEmail: z.string().email(),
  storePhone: z.string().min(6),
  storeAddress: z.string().min(5),
  currency: z.string().min(1),
})

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>

export const shippingSettingsSchema = z.object({
  flatShippingRate: z.number().min(0),
  freeShippingThreshold: z.number().min(0),
  taxRatePercent: z.number().min(0).max(100),
})

export type ShippingSettingsInput = z.infer<typeof shippingSettingsSchema>

export const notificationSettingsSchema = z.object({
  emailOnNewOrder: z.boolean(),
  emailOnLowStock: z.boolean(),
  emailOnNewReview: z.boolean(),
})

export type NotificationSettingsInput = z.infer<typeof notificationSettingsSchema>