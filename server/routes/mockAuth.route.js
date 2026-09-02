import express from "express";
import * as mockAuthController from "../controllers/mockAuth.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/mock/login:
 *   post:
 *     summary: Create a development-only mock visitor session
 *     description: Available only when NODE_ENV=development. Returns a temporary token for testing task routes in Swagger.
 *     tags: [Mock Authentication]
 *     responses:
 *       200: { description: Mock visitor token created }
 */
router.post("/login", mockAuthController.login);

export default router;