import pool from "../lib/db.js";
import { seedDatabase } from "./seed.js";

export const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS task (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        tag VARCHAR(100) NOT NULL DEFAULT 'Todo',
        done BOOLEAN NOT NULL DEFAULT FALSE,
        user_id UUID NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("✅ Database schema created.");

    // Seed initial data
    await seedDatabase();
  } catch (error) {
    console.error("❌ Database initialization failed:", error.message);
    throw error;
  }
};

await initializeDatabase();
