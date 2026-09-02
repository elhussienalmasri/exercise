import express from "express";
import dotenv from "dotenv";
import taskRoutes from "./routes/task.route.js";
import visitorRoutes from "./routes/visitor.route.js";
import mockAuthRoutes from "./routes/mockAuth.route.js";
import "./database/schema.js";
import { seedDatabase } from "./database/seed.js";
import { swaggerUi, swaggerSpec } from "./lib/swagger.js";
import cors from "cors";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

if (process.env.NODE_ENV === "development") {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV === "development") {
  await seedDatabase();
}

app.use("/api/visitors", visitorRoutes);
if (process.env.NODE_ENV === "development") {
  app.use("/api/mock", mockAuthRoutes);
}
app.use("/api/tasks", taskRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
