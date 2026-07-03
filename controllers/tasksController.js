// controllers/tasksController.js
// -----------------------------------------------------------------------
// This file contains the actual logic for each CRUD operation.
// Keeping this logic separate from the routes file (routes/tasks.js)
// is a common, beginner-friendly pattern: routes.js says "WHERE" each
// request goes, and this file says "WHAT" happens when it gets there.
// -----------------------------------------------------------------------

const { getDatabase } = require("../db/database");

// GET /api/tasks
// Returns every task in the database. Supports optional filtering with
// ?completed=true or ?completed=false
async function getAllTasks(req, res) {
  try {
    const db = getDatabase();
    const { completed } = req.query;

    let tasks;
    if (completed === "true" || completed === "false") {
      const value = completed === "true" ? 1 : 0;
      tasks = await db.all("SELECT * FROM tasks WHERE completed = ? ORDER BY id DESC", [value]);
    } else {
      tasks = await db.all("SELECT * FROM tasks ORDER BY id DESC");
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
}

// GET /api/tasks/:id
// Returns a single task by its id
async function getTaskById(req, res) {
  try {
    const db = getDatabase();
    const { id } = req.params;

    const task = await db.get("SELECT * FROM tasks WHERE id = ?", [id]);

    if (!task) {
      return res.status(404).json({ success: false, message: `Task with id ${id} not found` });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
}

// POST /api/tasks
// Creates a new task. Requires "title" in the request body.
async function createTask(req, res) {
  try {
    const { title, description, completed } = req.body;

    if (!title || title.trim() === "") {
      return res.status(400).json({ success: false, message: "\"title\" is required" });
    }

    const db = getDatabase();
    const result = await db.run(
      "INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)",
      [title, description || null, completed ? 1 : 0]
    );

    const newTask = await db.get("SELECT * FROM tasks WHERE id = ?", [result.lastID]);

    res.status(201).json({ success: true, message: "Task created", data: newTask });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
}

// PUT /api/tasks/:id
// Updates an existing task. Any of title/description/completed may be sent.
async function updateTask(req, res) {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const existingTask = await db.get("SELECT * FROM tasks WHERE id = ?", [id]);
    if (!existingTask) {
      return res.status(404).json({ success: false, message: `Task with id ${id} not found` });
    }

    const {
      title = existingTask.title,
      description = existingTask.description,
      completed = existingTask.completed,
    } = req.body;

    await db.run(
      "UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ?",
      [title, description, completed ? 1 : 0, id]
    );

    const updatedTask = await db.get("SELECT * FROM tasks WHERE id = ?", [id]);

    res.status(200).json({ success: true, message: "Task updated", data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
}

// DELETE /api/tasks/:id
// Deletes a task by its id
async function deleteTask(req, res) {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const existingTask = await db.get("SELECT * FROM tasks WHERE id = ?", [id]);
    if (!existingTask) {
      return res.status(404).json({ success: false, message: `Task with id ${id} not found` });
    }

    await db.run("DELETE FROM tasks WHERE id = ?", [id]);

    res.status(200).json({ success: true, message: `Task with id ${id} deleted` });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
