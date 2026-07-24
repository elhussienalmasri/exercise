import pool from "../lib/db.js";

export const seedDatabase = async () => {
  const { rows } = await pool.query(
    "SELECT COUNT(*)::int AS count FROM task"
  );

  if (rows[0].count > 0) {
    return;
  }

  await pool.query(
    `
    INSERT INTO task (title, description, tag, done)
    VALUES
      ($1, $2, $3, $4),
      ($5, $6, $7, $8),
      ($9, $10, $11, $12)
    `,
    [
      "Welcome",
      "This is the first task.",
      "Todo",
      false,

      "Create PostgreSQL project",
      "Practice creating and updating tasks.",
      "In Progress",
      false,

      "Complete setup",
      "Your application is ready to use.",
      "Done",
      true,
    ]
  );

  console.log("✅ Database seeded.");
};