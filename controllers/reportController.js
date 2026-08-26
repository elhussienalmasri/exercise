import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import db from '../database.js';
import { generateBookReportHTML, generateInventoryReportHTML } from '../reportTemplate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const reportsDir = path.join(__dirname, '..', 'reports');
const booksBaseUrl = 'https://books.toscrape.com/catalogue/';

function getRatingName(minRating) {
  return ['One', 'Two', 'Three', 'Four', 'Five'][minRating - 1];
}

function getReportData(minRating) {
  const whereClause = minRating ? `WHERE rating IN (${Array.from({ length: 6 - minRating }, () => '?').join(', ')})` : '';
  const ratingNames = minRating ? Array.from({ length: 6 - minRating }, (_, index) => getRatingName(minRating + index)) : [];
  const query = (sql) => db.prepare(sql).all(...ratingNames);
  const totalBooks = query(`SELECT COUNT(*) AS count FROM books ${whereClause}`).at(0).count;
  const avgPrice = query(`SELECT AVG(price) AS avg FROM books ${whereClause}`).at(0).avg || 0;
  const top5 = query(`SELECT title, price FROM books ${whereClause} ORDER BY price DESC LIMIT 5`);
  const ratings = query(`SELECT rating, COUNT(*) AS count FROM books ${whereClause} GROUP BY rating`);
  const allBooks = query(`SELECT title, price, rating FROM books ${whereClause} ORDER BY title`);
  return { totalBooks, avgPrice, top5, ratings, allBooks };
}

async function createPdf(html, outputPath) {
  fs.mkdirSync(reportsDir, { recursive: true });
  const pdfPath = outputPath || path.join(reportsDir, `temp-${Date.now()}-${Math.random().toString(16).slice(2)}.pdf`);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(html);
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, displayHeaderFooter: true, footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#64748b">Bookstore Report - <span class="pageNumber"></span> / <span class="totalPages"></span></div>', margin: { top: '18mm', bottom: '20mm' } });
    return pdfPath;
  } finally {
    await browser.close();
  }
}

function filenameFor(reportId, type, title) {
  const timestamp = Date.now();
  if (type === 'inventory') return `inventory-report-${timestamp}-${reportId}.pdf`;
  const slug = String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'book';
  return `book-${timestamp}-${reportId}-${slug}.pdf`;
}

function saveReport(tempPath, type, title) {
  const result = db.prepare('INSERT INTO reports (path, type) VALUES (?, ?)').run(tempPath, type);
  const id = Number(result.lastInsertRowid);
  const finalPath = path.join(reportsDir, filenameFor(id, type, title));
  fs.renameSync(tempPath, finalPath);
  db.prepare('UPDATE reports SET path = ? WHERE id = ?').run(finalPath, id);
  return id;
}

function reserveDailyInventoryReport(today) {
  db.exec('BEGIN IMMEDIATE');

  try {
    const existing = db.prepare("SELECT id FROM reports WHERE type = 'inventory' AND DATE(created_at) = ? ORDER BY id DESC LIMIT 1").get(today);
    if (existing) {
      db.exec('COMMIT');
      return { id: existing.id, existing: true };
    }

    const result = db.prepare("INSERT INTO reports (path, type) VALUES ('', 'inventory')").run();
    const id = Number(result.lastInsertRowid);
    const finalPath = path.join(reportsDir, filenameFor(id, 'inventory'));
    db.prepare('UPDATE reports SET path = ? WHERE id = ?').run(finalPath, id);
    db.exec('COMMIT');
    return { id, finalPath, existing: false };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export const generateInventoryReport = async (req, res) => {
  try {
    const { force = false, min_rating: minRating } = req.body ?? {};
    if (minRating !== undefined && (!Number.isInteger(minRating) || minRating < 1 || minRating > 5)) throw new Error('min_rating must be an integer from 1 to 5');

    if (!force && minRating === undefined) {
      const today = new Date().toISOString().slice(0, 10);
      const reservation = reserveDailyInventoryReport(today);

      if (reservation.existing) {
        return res.status(200).json({ success: true, id: reservation.id, file: `/reports/${reservation.id}/file`, message: 'Returned existing report for today' });
      }

      try {
        await createPdf(generateInventoryReportHTML(getReportData()), reservation.finalPath);
        return res.status(201).json({ success: true, id: reservation.id, file: `/reports/${reservation.id}/file` });
      } catch (error) {
        db.prepare('DELETE FROM reports WHERE id = ?').run(reservation.id);
        throw error;
      }
    }

    const reportId = saveReport(await createPdf(generateInventoryReportHTML(getReportData(minRating))), 'inventory');
    return res.status(201).json({ success: true, id: reportId, file: `/reports/${reportId}/file` });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const generateBookReport = async (req, res) => {
  try {
    const bookId = Number(req.params.bookId);
    if (!Number.isSafeInteger(bookId) || bookId < 1) throw new Error('bookId must be a positive integer');
    const book = db.prepare('SELECT id, title, price, rating, url FROM books WHERE id = ?').get(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    const sourceUrl = new URL(book.url, booksBaseUrl).href;
    const reportId = saveReport(await createPdf(generateBookReportHTML({ ...book, sourceUrl })), 'book', book.title);
    return res.status(201).json({ success: true, id: reportId, bookId: book.id, file: `/reports/${reportId}/file` });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const listReports = async (req, res) => {
  try {
    const reports = db.prepare('SELECT id, type, path, created_at FROM reports ORDER BY id DESC').all().map((report) => ({ ...report, file: `/reports/${report.id}/file`, filename: path.basename(report.path) }));
    return res.status(200).json({ success: true, reports });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getReport = async (req, res) => {
  try {
    const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    return res.status(200).json({ success: true, id: report.id, file: `/reports/${report.id}/file`, created_at: report.created_at });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getReportFile = async (req, res) => {
  try {
    const report = db.prepare('SELECT path FROM reports WHERE id = ?').get(req.params.id);
    if (!report || !fs.existsSync(report.path)) return res.status(404).json({ success: false, message: 'File not found' });
    return res.sendFile(report.path);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
