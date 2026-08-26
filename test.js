import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbPath = path.join(__dirname, 'report.db');
const db = new DatabaseSync(dbPath);

console.log("Running Stage 2: Aggregation Queries Checkpoint\n");

function getReportData() {
  // 1. Total number of books
  const totalBooks = db.prepare('SELECT COUNT(*) as count FROM books').get().count;
  
  // 2. Average price
  const avgPrice = db.prepare('SELECT AVG(price) as avg FROM books').get().avg;
  
  // 3. Top 5 most expensive books
  const top5 = db.prepare('SELECT title, price FROM books ORDER BY price DESC LIMIT 5').all();
  
  // 4. Number of books per star rating
  const ratings = db.prepare('SELECT rating, COUNT(*) as count FROM books GROUP BY rating').all();

  return { totalBooks, avgPrice, top5, ratings };
}

const data = getReportData();
console.log(JSON.stringify(data, null, 2));
