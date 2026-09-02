import pool from "../lib/db.js";

const seedVisitor = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "mock@example.test",
};

export const seedDatabase = async () => {
  await pool.query(
    `
      INSERT INTO visitor (id, email)
      VALUES ($1, $2)
      ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email
    `,
    [seedVisitor.id, seedVisitor.email],
  );

  const { rows } = await pool.query(
    "SELECT COUNT(*)::int AS count FROM task WHERE user_id = $1",
    [seedVisitor.id],
  );

  if (rows[0].count > 0) {
    return;
  }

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
      seedVisitor.id,

      "Create PostgreSQL project",
      "Practice creating and updating tasks.",
      "In Progress",
      false,
      seedVisitor.id,

      "Complete setup",
      "Your application is ready to use.",
      "Done",
      true,
      seedVisitor.id,
    ],
  );

  console.log("✅ Development seed data created.");
};