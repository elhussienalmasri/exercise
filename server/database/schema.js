import pool from "../lib/db.js";

export const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visitor (
        id UUID PRIMARY KEY,
        email VARCHAR(255),
        tenant_id UUID,
        widget_id UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`ALTER TABLE visitor ADD COLUMN IF NOT EXISTS email VARCHAR(255);`);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS task (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        tag VARCHAR(100) NOT NULL DEFAULT 'Todo',
        done BOOLEAN NOT NULL DEFAULT FALSE,
        user_id UUID NOT NULL REFERENCES visitor(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("✅ Database schema created.");
  } catch (error) {
    console.error("❌ Database initialization failed:", error.message);
    throw error;
  }
};

await initializeDatabase();