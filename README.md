# 🤖 Scraper AI Enrichment

## 📖 Description

A Node.js web scraper project that collects data from public websites, provides REST APIs for accessing scraped content, and uses AI-powered LLM endpoints to analyze and enrich books and quotes with structured insights.

The project supports two modes of operation:

- 🍃 **With MongoDB/Mongoose:**  
  Data is stored in MongoDB and reused as cached data to improve performance and reduce unnecessary scraping.

- ⚡ **Without MongoDB/Mongoose:**  
  The application can run normally without a database connection by scraping data directly from websites and returning the results through the API.


🤖 **AI-Powered Enrichment:**
Book and quote data can be processed through LLM-powered endpoints to analyze and enrich the scraped content with structured information such as categories, summaries, tone, target audience, relevance scores, and insights

MongoDB is an optional storage layer. The application continues working even when the database is unavailable.

---

## ✨ Features

- 📚 Scrape books from Books to Scrape website
- 💬 Scrape quotes from Quotes to Scrape website
- 🏷️ Scrape quotes by tag/category
- 🤖 AI-powered book and quote enrichment
- 🧠 LLM-based content categorization and analysis
- 💾 Store scraped data in MongoDB
- 🔄 Cache results to reduce repeated scraping
- 🚀 Continue working without MongoDB
- 🌐 REST API built with Express.js
- 🕷️ Browser automation scraping with Playwright
- 🏷️ Automatic quote tag management
- 🛡️ Database connection handling with fallback support when unavailable
- ✅ **Input Validation** — Uses Zod schema for strict validation
- ⏱️ **Timeout Protection** — 10-second timeout with automatic retries
- 💰 **Cost Tracking** — Logs and tracks API costs
- 🔒 **Cost Limits** — Respects maximum spend limits
- 📊 **Statistics** — Get cost breakdown and usage stats


---

## 🛠️ Technologies

- 🟢 **Node.js** — Backend runtime environment
- 🚂 **Express.js** — REST API framework
- 🤖 LLM/AI — Content enrichment and analysis
- 🍃 **MongoDB** — Database for storing scraped data
- 🗂️ **Mongoose** — MongoDB object modeling
- 🎭 **Playwright** — Web scraping and browser automation
- 🛡️ **Zod** — Input and AI response validation

---

# 📥 Installation

## 1. Clone the Repository

Clone the project:

```bash
git clone <repository-url>
```

Move into the project directory:

```bash
cd llm-enrichment
```

---

## 2. Install Dependencies

Install all required packages using your preferred package manager (`npm`, `pnpm`, or `bun`).

```bash
npm install
# or
pnpm install
# or
bun install
```

---

## 3. Environment Configuration

Create a `.env` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=3000
```

> ⚠️ **Note:** `MONGODB_URI` is optional.
> The project can run without MongoDB by scraping data directly from websites.
> Adding `MONGODB_URI` enables database storage and caching.

## 🔧 LLM Configuration

Create/update `.env` file with LLM settings:

```env
LLM_ENABLED=true
# Choose provider: 'ollama' or 'openrouter'
LLM_PROVIDER=ollama

# Ollama (locally)
OLLAMA_URL=http://localhost:11434/v1
OLLAMA_MODEL=gemma3:1b

# OpenRouter (cloud-based)
LLM_API_KEY=your_api_key_here
LLM_API_URL=https://openrouter.ai/api/v1
LLM_MODEL=openrouter/auto

# Timeouts & Retries
LLM_TIMEOUT_MS=10000       # 10 seconds
LLM_MAX_RETRIES=3

# Cost Management
MAX_COST_LIMIT_USD=10.00
COST_LIMIT_ENABLED=true
```



---

# ▶️ Running the Project

This project supports two different running modes.

## 1. 🌐 Run as an API Server

Start the Express server:

```bash
npm run dev
```

Once the server is running, the API is available through the following base URL:

```text
http://localhost:3000/api
```

### 🌐 API Endpoints

#### 📚 Get Books

| Method | Endpoint |
| :----: | -------- |
|  GET   | `/books` |

Example:

```http
GET http://localhost:3000/api/books
```

---

#### 💬 Get Quotes

| Method | Endpoint  |
| :----: | --------- |
|  GET   | `/quotes` |

Example:

```http
GET http://localhost:3000/api/quotes
```

---

#### 🏷️ Get Quotes by Tag

| Method | Endpoint           |
| :----: | ------------------ |
|  GET   | `/quotes/:tagName` |

Example:

```http
GET http://localhost:3000/api/quotes/books
```

> **Note:** If the requested tag does not exist, the API returns a list of available tags that can be used in the request.

---

## 🤖 LLM Book Enrichment

### ✨ Enrich a Book with AI Metadata

**Endpoint:** `POST /enrich-book`

Send a book record and get AI-generated category, summary, and quality score.

```bash
curl -X POST http://localhost:3000/api/enrich-book \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Disappearing Spoon",
    "rating": "Five",
    "price": "£34.50"
  }'
```

#### 📊 Get Cost Statistics

**Endpoint:** `GET /enrich-book/stats`

```bash
curl http://localhost:3000/api/enrich-book/stats | jq
```

#### 📝 Get Recent Logs

**Endpoint:** `GET /enrich-book/logs?limit=10`

```bash
curl http://localhost:3000/api/enrich-book/logs?limit=5 | jq
```

### ✨ Enrich a Quote with AI Metadata

**Endpoint:** `POST /enrich-quote`

Send a quote record and get AI-generated tone, category, target audience, relevance score, and insight depth.

```bash
curl -X POST http://localhost:3000/api/enrich-quote \
  -H "Content-Type: application/json" \
  -d '{
    "text": "The important thing is to never stop questioning.",
    "author": "Albert Einstein"
  }'
```

#### 📊 Get Cost Statistics

**Endpoint:** `GET /enrich-quote/stats`

```bash
curl http://localhost:3000/api/enrich-quote/stats | jq
```
####  📝 Get Recent Logs

**Endpoint:** `GET /enrich-quote/logs?limit=7`

```bash
curl http://localhost:3000/api/enrich-quote/logs?limit=5 | jq
```

---

## 2. 🕷️ Run Scrapers Manually

Each scraper can be run independently without starting the API server.

### 📚 Book Scraper

```bash
node scrapers/book.scraper.js
```

### 💬 Quote Scraper

```bash
node scrapers/quote.scraper.js
```

### 🏷️ Quote Category Scraper

```bash
node scrapers/quote-category.scraper.js
```

When running the Quote Category Scraper:

1. Available quote tags are loaded.
2. A dropdown menu appears in the terminal.
3. Select the desired tag.
4. The scraper collects all quotes for the selected tag.

Example:

```text
? Choose a tag:
❯ tag-1
  tag-2
  tag-3
  tag-4
```

#### 📄 Generated Data Files

After running the scrapers, the generated JSON files are created in the project root folder:

- `books.json` — Contains the scraped books data.
- `quotes.json` — Contains the scraped quotes data.
- `quotes-${tagName}.json` — Contains quotes filtered by the selected quote category/tag.

---

## Database Behavior

The API can run with or without MongoDB depending on your setup.

### 🍃 With MongoDB

When `MONGODB_URI` is configured:

- Scraped data is automatically saved to MongoDB.
- Existing data is reused to minimize external requests.
- API responses are significantly faster because cached data is returned.

### ⚡ Without MongoDB

When `MONGODB_URI` is not configured:

- The server still starts and functions normally.
- Data is scraped directly from live websites on every request.
- Results are returned immediately without any database storage.

---

## 📂 Project Structure

```
scraper-llm-enrichment
├── JOB-CARD.md
├── README.md
├── controllers
│   ├── book-enrich.controller.js
│   ├── book.controller.js
│   ├── quote-category.controller.js
│   ├── quote-enrich.controller.js
│   └── quote.controller.js
├── index.js
├── lib
│   ├── cost-logger.js
│   ├── db.js
│   ├── llm-config.js
│   └── schemas.js
├── models
│   ├── allTag.model.js
│   ├── book.model.js
│   ├── quote-category.model.js
│   ├── quote.model.js
│   └── tag.model.js
├── package-lock.json
├── package.json
├── prompts
│   ├── enrich-book-v1.md
│   └── enrich-quote-v1.md
├── routes
│   ├── book-enrich.routes.js
│   ├── book.routes.js
│   ├── quote-category.routes.js
│   ├── quote-enrich.routes.js
│   └── quote.route.js
├── scrapers
│   ├── book.scraper.js
│   ├── quote-category.scraper.js
│   └── quote.scraper.js
├── services
│   ├── book.service.js
│   ├── llm.service.js
│   ├── quote-category.service.js
│   └── quote.service.js
└── utils
    └── database-status.js
```

---
