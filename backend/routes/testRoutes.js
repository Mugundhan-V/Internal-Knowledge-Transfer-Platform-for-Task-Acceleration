const { protect } = require("../middleware/authMiddleware");

const express = require("express");
const router = express.Router();

// GET /api/test
router.get("/", (req, res) => {
  res.json({ message: "API is working!" });
});

// POST /api/test
router.post("/", (req, res) => {
  res.json({
    message: "POST request received",
    data: req.body
  });
});

router.get("/protected", protect, (req, res) => {
  res.json({
    message: "Protected route accessed successfully!",
    user: req.user
  });
});

module.exports = router;
