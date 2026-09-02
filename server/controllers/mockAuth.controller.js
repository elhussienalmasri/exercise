import pool from "../lib/db.js";
import { createMockSession } from "../lib/mockAuth.js";

export const login = async (req, res) => {

  try {
    const { token, visitor } = createMockSession();
    await pool.query(
      `
        INSERT INTO visitor (id, email)
        VALUES ($1, $2)
        ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, last_login_at = CURRENT_TIMESTAMP
      `,
      [visitor.id, visitor.email],
    );

    return res.status(200).json({ success: true, visitor, token });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};