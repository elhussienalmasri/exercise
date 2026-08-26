import express from 'express';
import { getBookTitles } from '../controllers/bookController.js';

const router = express.Router();
router.get('/titles', getBookTitles);
export default router;
