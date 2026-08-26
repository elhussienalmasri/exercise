import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new DatabaseSync(path.join(__dirname, 'report.db'));
const reportColumns = db.prepare('PRAGMA table_info(reports)').all();

if (!reportColumns.some((column) => column.name === 'type')) {
  db.exec("ALTER TABLE reports ADD COLUMN type TEXT NOT NULL DEFAULT 'inventory'");
}

export default db;
