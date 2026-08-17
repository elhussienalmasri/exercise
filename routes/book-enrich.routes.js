import express from "express";
import {
  enrichBook,
  getCostStats,
  getCostLogs,
} from "../controllers/book-enrich.controller.js";

const router = express.Router();

// Enrich a single book with LLM metadata
router.post("/", enrichBook);

router.get("/stats", getCostStats);

router.get("/logs", getCostLogs);

export default router;
