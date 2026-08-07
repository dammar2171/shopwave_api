import swaggerJSDoc from "swagger-jsdoc"

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "ShopWave API",
    version: "1.0.0",
    description: "REST API documentation for the ShopWave e-commerce backend",
  },
  servers: [
    {
      url: "/api/v1",
      description: "Base API path",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
}

const options = {
  swaggerDefinition,
  apis: ["./src/modules/**/*.routes.ts"],
}

export const swaggerSpec = swaggerJSDoc(options)