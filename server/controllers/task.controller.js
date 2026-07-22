import { db } from "../lib/db.js";

export const createTask = (req, res) => {
  try {
    const { title, description, done } = req.body;

    // Validate request body
    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required.",
      });
    }

    if (done !== undefined && typeof done !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Done must be a boolean.",
      });
    }

    const stmt = db.prepare(`
      INSERT INTO task (title, description, tag, done)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(
      req.body.title,
      req.body.description,
      req.body.tag,
      req.body.done === undefined ? 0 : Number(req.body.done),
    );

    const task = db
      .prepare(
        `
      SELECT *
      FROM task
      WHERE id = ?
    `,
      )
      .get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Get All Tasks
export const getAllTasks = async (req, res) => {
  try {
    const tasks = db
      .prepare(
        `
      SELECT *
      FROM task
      ORDER BY created_at DESC
    `,
      )
      .all();

    const formattedTasks = tasks.map((task) => ({
      ...task,
      done: Boolean(task.done),
    }));

    res.status(200).json({
      success: true,
      message: tasks.length ? "Tasks retrieved successfully" : "No tasks found",
      count: tasks.length,
      data: formattedTasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Task
export const getTask = (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!Number.isInteger(Number(id)) || Number(id) < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const task = db
      .prepare(
        `
      SELECT *
      FROM task
      WHERE id = ?
    `,
      )
      .get(id);

    if (task) {
      task.done = task.done === 1;
    }

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task retrieved successfully",
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Task
export const updateTask = (req, res) => {
  try {
    const { id } = req.params;

    const { title, description, tag, done } = req.body;

    // Validate request body
    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required.",
      });
    }

    if (done !== undefined && typeof done !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Done must be a boolean.",
      });
    }

    const stmt = db.prepare(`
      UPDATE task
      SET
        title = ?,
        description = ?,
        tag = ?,
        done = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    const result = stmt.run(
      req.body.title,
      req.body.description,
      req.body.tag,
      req.body.done === undefined ? 0 : Number(req.body.done),
      id,
    );

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const task = db
      .prepare(
        `
      SELECT *
      FROM task
      WHERE id = ?
    `,
      )
      .get(id);

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Task
export const deleteTask = (req, res) => {
  try {
    const { id } = req.params;

    const stmt = db.prepare(`
      DELETE FROM task
      WHERE id = ?
    `);

    const result = stmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Search Task
export const searchTasks = (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Search query is required.",
      });
    }

    const tasks = db
      .prepare(
        `
      SELECT *
      FROM task
      WHERE title LIKE ?
         OR description LIKE ?
    `,
      )
      .all(`%${q}%`, `%${q}%`);

    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No tasks found matching the search query.",
      });
    }

    tasks.forEach((task) => {
      task.done = task.done === 1;
    });

    res.status(200).json({
      success: true,
      message: "Tasks retrieved successfully",
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
