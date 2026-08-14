import { prisma } from "@/config/prisma"
import type {
  StoreSettingsInput,
  ShippingSettingsInput,
  NotificationSettingsInput,
} from "./settings.validation"

async function getOrCreateSettings() {
  let settings = await prisma.settings.findFirst()

  if (!settings) {
    settings = await prisma.settings.create({ data: {} })
  }

  return settings
}

export async function getSettings() {
  return getOrCreateSettings()
}

export async function updateStoreSettings(input: StoreSettingsInput) {
  const settings = await getOrCreateSettings()
  return prisma.settings.update({
    where: { id: settings.id },
    data: input,
  })
}

export async function updateShippingSettings(input: ShippingSettingsInput) {
  const settings = await getOrCreateSettings()
  return prisma.settings.update({
    where: { id: settings.id },
    data: input,
  })
}

export async function updateNotificationSettings(input: NotificationSettingsInput) {
  const settings = await getOrCreateSettings()
  return prisma.settings.update({
    where: { id: settings.id },
    data: input,
  })
}