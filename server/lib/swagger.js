import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Task API",
      version: "1.0.0",
      description: "Development API documentation for TaskApp. Call POST /api/mock/login first to obtain a temporary bearer token for testing protected task routes. Swagger and mock login are available only when NODE_ENV=development.",
    },
    tags: [
      { name: "Visitors", description: "Visitor signup and local login checks." },
      { name: "Mock Authentication", description: "Development-only Swagger authentication." },
      { name: "Tasks", description: "Protected task management routes." },
    ],
    servers: [{ url: "http://localhost:5000" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "For local Swagger testing, enter the temporary token returned by POST /api/mock/login.",
        },

      },
    },
  },
  apis: ["./routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerUi, swaggerSpec };