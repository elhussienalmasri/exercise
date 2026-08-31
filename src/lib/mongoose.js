import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

mongoose.set("bufferCommands", false);

export const isDatabaseAvailable = () => mongoose.connection.readyState === 1;

export const connectDB = async () => {
    try {
        const conn = await mongoose.connect(
            process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/reportdb"
        );
        console.log(`Connected to MongoDB ${conn.connection.host}`);

        return true;
    } catch (error) {
        console.log("MongoDB unavailable. Running without database.");

        return false;
    }
};
