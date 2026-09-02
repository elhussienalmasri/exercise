import express from "express";
import { loginVisitor, registerVisitor } from "../controllers/visitor.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/visitors/signup:
 *   post:
 *     summary: Save a visitor profile after widget signup
 *     tags: [Visitors]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [visitorId, email]
 *             properties:
 *               visitorId:
 *                 type: string
 *                 format: uuid
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       201: { description: Visitor profile saved successfully }
 *       400: { description: visitorId and email are required }
 */
router.post("/signup", registerVisitor);

/**
 * @swagger
 * /api/visitors/login:
 *   post:
 *     summary: Check a previously saved visitor ID
 *     tags: [Visitors]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [visitorId]
 *             properties:
 *               visitorId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200: { description: Visitor login verified }
 *       400: { description: visitorId is required }
 *       403: { description: Visitor ID is not registered }
 */
router.post("/login", loginVisitor);

export default router;