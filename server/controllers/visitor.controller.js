import pool from "../lib/db.js";

export const registerVisitor = async (req, res) => {
  const { visitorId, email } = req.body;

  if (!visitorId || !email) {
    return res
      .status(400)
      .json({ success: false, message: "visitorId and email are required." });
  }

  try {
    await pool.query(
      `
        INSERT INTO visitor (id, email)
        VALUES ($1, $2)
        ON CONFLICT (id)
        DO UPDATE SET
          email = EXCLUDED.email,
          last_login_at = CURRENT_TIMESTAMP
      `,
      [visitorId, email],
    );

    return res
      .status(201)
      .json({
        success: true,
        message: "Visitor profile saved successfully.",
        data: { id: visitorId, email },
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
export const loginVisitor = async (req, res) => {
  const { visitorId } = req.body;

  if (!visitorId) {
    return res
      .status(400)
      .json({ success: false, message: "visitorId is required." });
  }

  try {
    const { rowCount } = await pool.query(
      "SELECT 1 FROM visitor WHERE id = $1",
      [visitorId],
    );

    if (rowCount === 0) {
      return res
        .status(403)
        .json({
          success: false,
          message: "No matching signup was found for this visitor.",
        });
    }

    await pool.query(
      "UPDATE visitor SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1",
      [visitorId],
    );
    return res
      .status(200)
      .json({
        success: true,
        message: "Visitor login verified.",
        data: { id: visitorId },
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
