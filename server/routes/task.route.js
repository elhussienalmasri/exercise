import express from "express";
import {
  createTask,
  getAllTasks,
  getTask,
  updateTask,
  deleteTask,
  searchTasks,
} from "../controllers/task.controller.js";
import { requireRegisteredVisitor, requireVisitor } from "../middleware/auth.js";

const router = express.Router();

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Create a new task
 *     description: Creates a new task for the authenticated Widget Platform visitor.
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       description: The `done` field is optional and defaults to `false`. The `tag` field is optional and defaults to `"Todo"`.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 example: Read a book
 *               description:
 *                 type: string
 *                 example: Finish the first three chapters of the book.
 *               tag:
 *                 type: string
 *                 example: Todo
 *               done:
 *                 type: boolean
 *                 example: false
 *                 description: Optional. Defaults to false.
 *     responses:
 *       201:
 *         description: Task created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Task created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     title:
 *                       type: string
 *                       example: Read a book
 *                     description:
 *                       type: string
 *                       example: Finish the first three chapters of the book.
 *                     tag:
 *                       type: string
 *                       example: Todo
 *                     done:
 *                       type: boolean
 *                       example: false
 *                     user_id:
 *                       type: string
 *                       format: uuid
 *                       example: 4f4d1d4d-6a43-4e52-8d3b-7f9b9d7e7b77
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Title and description are required.
 *       401:
 *         description: Unauthorized - Missing or invalid access token
 *       500:
 *         description: Internal server error
 */
router.post("/", requireVisitor, requireRegisteredVisitor, createTask);

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: Read a book
 *                       description:
 *                         type: string
 *                         example: Finish the first three chapters of the book.
 *                       tag:
 *                         type: string
 *                         example: Todo
 *                       done:
 *                         type: boolean
 *                         example: false
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/", requireVisitor, requireRegisteredVisitor, getAllTasks);

/**
 * @swagger
 * /api/tasks/search:
 *   get:
 *     summary: Search tasks by title or description
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         description: Search keyword
 *         schema:
 *           type: string
 *           example: book
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Tasks retrieved successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: Read a book
 *                       description:
 *                         type: string
 *                         example: Finish the first three chapters of the book.
 *                       tag:
 *                         type: string
 *                         example: Todo
 *                       done:
 *                         type: boolean
 *                         example: false
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Search query is required
 *       500:
 *         description: Internal server error
 */
router.get("/search", requireVisitor, requireRegisteredVisitor, searchTasks);

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Get a task by ID
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Task ID
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Task retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     title:
 *                       type: string
 *                       example: Read a book
 *                     description:
 *                       type: string
 *                       example: Finish the first three chapters of the book.
 *                     tag:
 *                       type: string
 *                       example: Todo
 *                     done:
 *                       type: boolean
 *                       example: false
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       404:
 *         description: Task not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", requireVisitor, requireRegisteredVisitor, getTask);

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Update a task
 *     description: Updates an existing task. Only the authenticated owner of the task can update it.
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Task ID
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       description: The `done` field is optional. If omitted, it defaults to `false`.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 example: Read a book
 *               description:
 *                 type: string
 *                 example: Finish the first three chapters of the book.
 *               tag:
 *                 type: string
 *                 example: Todo
 *               done:
 *                 type: boolean
 *                 description: Optional. Must be a boolean if provided.
 *                 example: true
 *     responses:
 *       200:
 *         description: Task updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Task updated successfully.
 *                 data:
 *                   type: object
 *       400:
 *         description: Validation error (missing title/description or invalid done value)
 *       401:
 *         description: Unauthorized - Missing or invalid access token
 *       403:
 *         description: Forbidden - You do not own this task
 *       404:
 *         description: Task not found
 *       500:
 *         description: Internal server error
 */
router.put("/:id", requireVisitor, requireRegisteredVisitor, updateTask);

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     description: Deletes an existing task. Only the authenticated user who owns the task can delete it.
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Task ID
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Task deleted successfully.
 *       401:
 *         description: Unauthorized - Missing or invalid access token
 *       403:
 *         description: Forbidden - You do not own this task
 *       404:
 *         description: Task not found
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", requireVisitor, requireRegisteredVisitor, deleteTask);

export default router;
