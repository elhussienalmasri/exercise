import Database from "better-sqlite3";

let db;

try {
  db = new Database("task.db");

  db.pragma("foreign_keys = ON");

  console.log("Connected to SQLite database");
} catch (error) {
  console.error("Failed to connect to SQLite", error);
  process.exit(1);
}

export { db };
