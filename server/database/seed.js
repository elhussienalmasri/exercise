import pool from "../lib/db.js";

export const seedDatabase = async () => {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM task");

  if (rows[0].count > 0) {
    return;
  }

  // Fake user ID for development seed data only.
  // Real tasks will use the authenticated Supabase user's ID (req.user.id).
  const seedUserId = "00000000-0000-0000-0000-000000000000";

  await pool.query(
    `
    INSERT INTO task (title, description, tag, done, user_id)
    VALUES
      ($1, $2, $3, $4, $5),
      ($6, $7, $8, $9, $10),
      ($11, $12, $13, $14, $15)
    `,
    [
      "Welcome",
      "This is the first task.",
      "Todo",
      false,
      seedUserId,

      "Create PostgreSQL project",
      "Practice creating and updating tasks.",
      "In Progress",
      false,
      seedUserId,

      "Complete setup",
      "Your application is ready to use.",
      "Done",
      true,
      seedUserId,
    ],
  );

  console.log("✅ Database seeded.");
};
