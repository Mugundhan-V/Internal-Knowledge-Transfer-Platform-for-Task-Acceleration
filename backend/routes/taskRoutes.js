const express = require("express");
const router = express.Router();

const Task = require("../models/Task");
const { protect, adminOnly } = require("../middleware/authMiddleware");


// =============================
// ADMIN: CREATE TASK
// =============================
router.post("/create", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, assignedTo, ktVideos, dueDate } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Title and description are required"
      });
    }

    const assignments = (assignedTo || []).map((userId) => ({
      user: userId,
      status: "pending",
      comments: []
    }));

    const task = await Task.create({
      title,
      description,
      ktVideos: ktVideos || [],
      dueDate: dueDate || null,
      createdBy: req.user.id,
      assignments
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });

  } catch (error) {
    res.status(500).json({
      message: "Error creating task",
      error: error.message
    });
  }
});


// =============================
// ADMIN: GET ALL TASKS
// =============================
router.get("/", protect, adminOnly, async (req, res) => {
  try {

    const tasks = await Task.find()
      .populate("assignments.user", "name email role")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({
      message: "All tasks fetched successfully",
      total: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching tasks",
      error: error.message
    });
  }
});


// =============================
// EMPLOYEE: GET MY TASKS
// =============================
router.get("/my", protect, async (req, res) => {
  try {

    const tasks = await Task.find({
      "assignments.user": req.user.id
    })
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({
      message: "My tasks fetched successfully",
      total: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching my tasks",
      error: error.message
    });
  }
});


// =============================
// ADMIN: EMPLOYEE TASKS
// =============================
router.get("/admin/employee/:employeeId", protect, adminOnly, async (req, res) => {
  try {

    const { employeeId } = req.params;

    const tasks = await Task.find({
      "assignments.user": employeeId
    })
      .populate("assignments.user", "name email role")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({
      message: "Employee tasks fetched successfully",
      employeeId,
      total: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching employee tasks",
      error: error.message
    });
  }
});


// =============================
// ADMIN: UPDATE TASK
// =============================
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {

    const { title, description, dueDate, ktVideos, assignedTo } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    if (title) task.title = title;
    if (description) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (ktVideos) task.ktVideos = ktVideos;

    if (assignedTo) {

      const uniqueAssigned = [...new Set(assignedTo)];

      task.assignments = uniqueAssigned.map((userId) => ({
        user: userId,
        status: "pending",
        comments: []
      }));
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate("assignments.user", "name email role")
      .populate("createdBy", "name email role");

    res.json({
      message: "Task updated successfully",
      task: updatedTask
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating task",
      error: error.message
    });
  }
});


// =============================
// EMPLOYEE: UPDATE STATUS
// =============================
// Employee update status OR comment
router.put("/:id/status", protect, async (req, res) => {
  try {

    const { status, comment } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const assignment = task.assignments.find(
      (a) => a.user.toString() === req.user.id
    );

    if (!assignment) {
      return res.status(403).json({ message: "You are not assigned to this task" });
    }

    // Update status if provided
    if (status) {
      assignment.status = status;
    }

    // Save comment if provided
    if (comment && comment.trim() !== "") {
      assignment.comments.push({
        message: comment,
        createdAt: new Date()
      });
    }

    await task.save();

    res.json({
      message: "Task updated successfully",
      task
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating task",
      error: error.message
    });
  }
});


// =============================
// ADMIN DASHBOARD STATS
// =============================
router.get("/admin/stats", protect, adminOnly, async (req, res) => {
  try {

    const tasks = await Task.find();

    let totalTasks = tasks.length;
    let pendingTasks = 0;
    let inProgressTasks = 0;
    let completedTasks = 0;

    tasks.forEach((task) => {
      task.assignments.forEach((assignment) => {

        if (assignment.status === "pending") {
          pendingTasks++;
        }

        if (assignment.status === "in-progress") {
          inProgressTasks++;
        }

        if (assignment.status === "completed") {
          completedTasks++;
        }

      });
    });

    res.json({
      message: "Admin stats fetched successfully",
      stats: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching stats",
      error: error.message
    });
  }
});


// =============================
// ADMIN: EMPLOYEE STATS
// =============================
router.get("/admin/employee/:employeeId/stats", protect, adminOnly, async (req, res) => {
  try {

    const { employeeId } = req.params;

    const totalTasks = await Task.countDocuments({
      "assignments.user": employeeId
    });

    const pendingTasks = await Task.countDocuments({
      "assignments.user": employeeId,
      "assignments.status": "pending"
    });

    const inProgressTasks = await Task.countDocuments({
      "assignments.user": employeeId,
      "assignments.status": "in-progress"
    });

    const completedTasks = await Task.countDocuments({
      "assignments.user": employeeId,
      "assignments.status": "completed"
    });

    res.json({
      message: "Employee stats fetched successfully",
      employeeId,
      stats: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching employee stats",
      error: error.message
    });
  }
});


// =============================
// GET SINGLE TASK
// =============================
router.get("/:id", protect, async (req, res) => {
  try {

    const task = await Task.findById(req.params.id)
      .populate("assignments.user", "name email role")
      .populate("createdBy", "name email role");

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    if (req.user.role === "admin") {
      return res.json({
        message: "Task fetched successfully",
        task
      });
    }

    const isAssigned = task.assignments.some(
      (assignment) => assignment.user._id.toString() === req.user.id
    );

    if (!isAssigned) {
      return res.status(403).json({
        message: "Not authorized to view this task"
      });
    }

    res.json({
      message: "Task fetched successfully",
      task
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching task",
      error: error.message
    });
  }
});


// =============================
// ADMIN DELETE TASK
// =============================
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    await task.deleteOne();

    res.json({
      message: "Task deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Error deleting task",
      error: error.message
    });
  }
});


module.exports = router;