import express from "express";
const router = express.Router();
import * as reportController from "../controllers/report.controller.js";

router.post("/", reportController.createReport);
router.get("/", reportController.getAllReports);
router.get("/:id", reportController.getReport);

export default router;
