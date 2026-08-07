import { Router } from "express";
import { fetchBooks } from "../controllers/book.controller.js";

const router = Router();

router.get("/", fetchBooks);

export default router;
