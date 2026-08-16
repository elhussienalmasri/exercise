import { Router } from "express";

import { getTagQuotes } from "../controllers/quote-category.controller.js";

const router = Router();

router.get("/:tag", getTagQuotes);

export default router;
