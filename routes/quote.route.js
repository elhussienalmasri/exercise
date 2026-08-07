import { Router } from "express";
import { fetchQuotes } from "../controllers/quote.controller.js";

const router = Router();

router.get("/", fetchQuotes);

export default router;
