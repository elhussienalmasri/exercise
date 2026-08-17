import express from "express";
import dotenv from "dotenv";

import { connectDB } from "./lib/db.js";
import bookRoutes from "./routes/book.routes.js";
import quoteCategoryRoutes from "./routes/quote-category.routes.js";
import quoteRoutes from "./routes/quote.route.js";
import bookEnrichRoutes from "./routes/book-enrich.routes.js";
import quoteEnrichRoutes from "./routes/quote-enrich.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use("/api/books", bookRoutes);
app.use("/api/tags", quoteCategoryRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/enrich-book", bookEnrichRoutes);
app.use("/api/enrich-quote", quoteEnrichRoutes);

// 404 Not Found handler
app.use(/^\/api\/.*/, (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.originalUrl}`,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  connectDB();
});
