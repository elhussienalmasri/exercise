
import mongoose from 'mongoose';


export const connectDB = async () => {
	try {
		if (!process.env.MONGODB_URI) {
			throw new Error("MONGODB_URI is not defined");
		}

		const conn = await mongoose.connect(process.env.MONGODB_URI, {
			serverSelectionTimeoutMS: 5000, // fail fast if can't connect
		});

		console.log(`✅ MongoDB connected: ${conn.connection.host}`);
	} catch (error) {
		console.error("❌ Failed to connect to MongoDB:", error.message);
		process.exit(1);
	}
};