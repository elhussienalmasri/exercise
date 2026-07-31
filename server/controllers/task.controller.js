import pool from "../lib/db.js";

export const createTask = async (req, res) => {
  try {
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

    const userId = req.user.id;

    const query = `
      INSERT INTO task 
      (
        title,
        description,
        tag,
        done,
        user_id
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;

    const values = [title, description, tag ?? "Todo", done ?? false, userId];

    const { rows } = await pool.query(query, values);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: rows[0],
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
    const { rows } = await pool.query(`
      SELECT *
      FROM task
      ORDER BY created_at DESC
    `);

    res.status(200).json({
      success: true,
      message: rows.length ? "Tasks retrieved successfully" : "No tasks found",
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Task
export const getTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const { rows } = await pool.query(`SELECT * FROM task WHERE id = $1`, [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task retrieved successfully",
      data: rows[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Task
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, tag, done } = req.body;

    const userId = req.user.id;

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

    // Check if the task exists
    const taskResult = await pool.query("SELECT * FROM task WHERE id = $1", [
      id,
    ]);

    if (taskResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const task = taskResult.rows[0];

    // Check if the logged-in user owns the task
    if (task.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to edit this task.",
      });
    }

    // 3. Update the task
    const { rows } = await pool.query(
      `
      UPDATE task
      SET
        title = $1,
        description = $2,
        tag = $3,
        done = $4,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING *;
      `,
      [title, description, tag, done ?? false, id],
    );

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      data: rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Task
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if the task exists
    const taskResult = await pool.query(
      "SELECT user_id FROM task WHERE id = $1",
      [id],
    );

    if (taskResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    // Check if the logged-in user owns the task
    if (taskResult.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this task.",
      });
    }

    // Delete the task
    await pool.query("DELETE FROM task WHERE id = $1", [id]);

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Search Task
export const searchTasks = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Search query is required.",
      });
    }

    const { rows } = await pool.query(
      `
      SELECT *
      FROM task
      WHERE title ILIKE $1
         OR description ILIKE $1
      ORDER BY created_at DESC
      `,
      [`%${q}%`],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No tasks found matching the search query.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Tasks retrieved successfully",
      data: rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
