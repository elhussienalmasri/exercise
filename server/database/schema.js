import { db } from "../lib/db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS task (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    tag TEXT NOT NULL DEFAULT 'Todo',
    done BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed initial tasks only if the table is empty
const count = db.prepare("SELECT COUNT(*) AS count FROM task").get();

if (count.count === 0) {
  const insert = db.prepare(`
    INSERT INTO task (title, description, tag, done)
    VALUES (?, ?, ?, ?)
  `);

  const tasks = [
    ["Welcome", "This is the first task.", "Todo", 0],
    [
      "Create SQLite project",
      "Practice creating and updating tasks.",
      "In Progress",
      0,
    ],
    ["Complete setup", "Your application is ready to use.", "Done", 1],
  ];

  const insertMany = db.transaction((tasks) => {
    for (const task of tasks) {
      insert.run(...task);
    }
  });

  insertMany(tasks);
}
