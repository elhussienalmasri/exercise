import express from "express";
import {
  enrichQuote,
  getCostStats,
  getCostLogs,
} from "../controllers/quote-enrich.controller.js";

const router = express.Router();

router.post("/", enrichQuote);

router.get("/stats", getCostStats);

router.get("/logs", getCostLogs);

export default router;
