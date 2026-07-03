// routes/tasks.js
// -----------------------------------------------------------------------
// This file defines the URL paths ("routes") for the Tasks resource,
// and connects each one to its handler function in the controller.
//
//   HTTP Method  |  Path              |  Action
//   -------------|--------------------|---------------------------------
//   GET          |  /api/tasks        |  Get all tasks
//   GET          |  /api/tasks/:id    |  Get a single task
//   POST         |  /api/tasks        |  Create a new task
//   PUT          |  /api/tasks/:id    |  Update an existing task
//   DELETE       |  /api/tasks/:id    |  Delete a task
// -----------------------------------------------------------------------

const express = require("express");
const router = express.Router();

const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/tasksController");

router.get("/", getAllTasks);
router.get("/:id", getTaskById);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
