import express from "express";
import dotenv from "dotenv";
import taskRoutes from "./routes/task.route.js";
import "./database/schema.js";
import { swaggerUi, swaggerSpec } from "./lib/swagger.js";
import cors from "cors";
import authRoutes from "./routes/auth.route.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = process.env.PORT || 5000;

app.use("/api/tasks", taskRoutes);
app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
