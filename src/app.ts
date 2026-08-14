import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import { env } from "@/config/env"
import { globalLimiter } from "@/middleware/rateLimiter"
import { errorHandler, notFoundHandler } from "@/middleware/errorHandler"
import swaggerUi from "swagger-ui-express"
import { swaggerSpec } from "@/config/swagger"

import authRoutes from "@/modules/auth/auth.routes"
import productRoutes from "@/modules/products/product.routes"
import categoryRoutes from "@/modules/categories/category.routes"
import orderRoutes from "@/modules/orders/order.routes"
import userRoutes from "@/modules/users/user.routes"
import reviewRoutes from "@/modules/reviews/review.routes"
import contactRoutes from "@/modules/contact/contact.routes"
import dashboardRoutes from "@/modules/dashboard/dashboard.routes"
import settingsRoutes from "@/modules/settings/settings.routes"


export const app = express()

app.use(helmet())

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
)

app.use(express.json())
app.use(cookieParser())

if (env.nodeEnv === "development") {
  app.use(morgan("dev"))
}

app.use(globalLimiter)

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "ShopWave API is running" })
})

// API Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// Routes will be mounted here as we build each module
app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/products", productRoutes)
app.use("/api/v1/categories", categoryRoutes)
app.use("/api/v1/orders", orderRoutes)
app.use("/api/v1/users", userRoutes)
app.use("/api/v1/reviews", reviewRoutes)
app.use("/api/v1/contact", contactRoutes)
app.use("/api/v1/dashboard", dashboardRoutes)
app.use("/api/v1/settings", settingsRoutes)

app.use(notFoundHandler)
app.use(errorHandler)