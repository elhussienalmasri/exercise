# 📝 PDF Report Generator

<img src="assets/pdf-report-generator-icon.png" alt="PDF Report Generator icon" width="180">

## 📄 Description

An Express application that reads bookstore data from SQLite and generates downloadable PDF reports with Playwright. It can generate a full inventory report or a report for one book.

## 🚀 Features

- Generate full inventory PDF reports.
- Generate a PDF report for a single book.
- Filter inventory reports by minimum rating.
- Prevent duplicate normal inventory reports on the same day.
- Force creation of a fresh report when needed.
- List generated reports and download their PDF files.
- Generate readable PDF filenames based on the report or book title.
- Benchmark full PDF report generation.

## 🛠️ Tech Stack

- Node.js
- Express
- SQLite (`node:sqlite`)
- Playwright
- JavaScript ES modules

## 📁 Project Structure

```text
pdf-report-generator/
├── assets/                     
├── controllers/                
│   ├── bookController.js
│   └── reportController.js
├── reports/                    # Generated PDF files
├── routes/                    
│   ├── bookRoutes.js
│   └── reportRoutes.js
├── benchmark.js                # Full PDF generation benchmark
├── book.json                   # Source bookstore data
├── database.js                 # SQLite connection
├── reportTemplate.js           # HTML and CSS for PDFs
├── seed.js                     # Database seeding script
├── server.js                  
├── test.js                     # Database query test
└── package.json               
```

## 🔌 API

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Check whether the server is running. |
| `GET` | `/books/titles` | Get all book titles. |
| `POST` | `/reports` | Generate a full inventory report. |
| `POST` | `/reports/books/:bookId` | Generate a report for one book. |
| `GET` | `/reports` | List generated reports. |
| `GET` | `/reports/:id` | Get report details. |
| `GET` | `/reports/:id/file` | Download a generated PDF. |

### 📊 Full Report Options

**Method:** `POST`  
**URL:** `http://localhost:3000/reports`

Generate only books rated Four or Five:

```json
{
  "min_rating": 4,
  "force": true
}
```

Without `force`, a normal report request returns the report already generated today instead of creating a duplicate. With `force: true`, it creates an additional new PDF and keeps the previous report.

### ⚡ Quick API Tests

Start the server first with `npm start`.

```powershell
# Check the server
curl http://localhost:3000/health

# Create a full inventory report
curl -X POST "http://localhost:3000/reports" -H "Content-Type: application/json" -d '{"force":true}'

# Create a report for one book; replace :bookId with an existing ID
curl -X POST "http://localhost:3000/reports/books/:bookId"

# Example for book ID 1
curl -X POST "http://localhost:3000/reports/books/1"

# Create a filtered report for Four- and Five-star books
curl -X POST "http://localhost:3000/reports" -H "Content-Type: application/json" -d '{"force":true}'

```

## ⚙️ Installation

```bash
npm install
npm run seed
npm start
```

The server runs at `http://localhost:3000`.

💻 To start the development server with automatic restart:

```bash
npm run dev
```

⏱️ To run the 5,000-book benchmark:

```bash
npm run seed -- --large
npm run benchmark
npm run seed
```

> **Note:** The large seed repeats the 200 books in `book.json` until the database has 5,000 rows, so the benchmark PDF contains duplicate titles. After the benchmark finishes, run `npm run seed` to restore the normal 200-book dataset.
