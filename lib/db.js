import mongoose from "mongoose";

import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

mongoose.set("bufferCommands", false);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.join(__dirname, "../.env"),
});

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`Connected to MongoDB ${conn.connection.host}`);

    return true;
  } catch (error) {
    console.log("MongoDB unavailable. Running without database.");

    return false;
  }
};
