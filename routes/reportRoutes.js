import express from 'express';
import { generateBookReport, generateInventoryReport, getReport, getReportFile, listReports } from '../controllers/reportController.js';

const router = express.Router();
router.get('/', listReports);
router.post('/', generateInventoryReport);
router.post('/books/:bookId', generateBookReport);
router.get('/:id/file', getReportFile);
router.get('/:id', getReport);
export default router;
