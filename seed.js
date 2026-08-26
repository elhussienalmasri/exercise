import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbPath = path.join(__dirname, 'report.db');
const db = new DatabaseSync(dbPath);

console.log("Setting up database...");

// Wipe existing to ensure exactly one clean copy
db.exec(`
  DROP TABLE IF EXISTS books;
  DROP TABLE IF EXISTS reports;
`);

db.exec(`
  CREATE TABLE books (
    id INTEGER PRIMARY KEY,
    title TEXT,
    price REAL,
    rating TEXT,
    url TEXT
  );
`);

db.exec(`
  CREATE TABLE reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT,
    type TEXT NOT NULL DEFAULT 'inventory',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

const booksData = JSON.parse(fs.readFileSync(path.join(__dirname, 'book.json'), 'utf8'));
const targetCount = process.argv.includes('--large') ? 5000 : booksData.length;

const insert = db.prepare('INSERT INTO books (title, price, rating, url) VALUES (?, ?, ?, ?)');

let count = 0;
for (let index = 0; index < targetCount; index++) {
  const book = booksData[index % booksData.length];
  // clean price "£51.77" -> 51.77
  const price = parseFloat(book.price.replace('£', ''));
  insert.run(book.title, price, book.rating, book.link);
  count++;
}

const rowCount = db.prepare('SELECT COUNT(*) as count FROM books').get();
console.log(`Successfully seeded report.db with ${rowCount.count} books.`);
