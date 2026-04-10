const { protect, adminOnly } = require("../middleware/authMiddleware");

const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const User = require("../models/User");


// Create user (Testing only)
router.post("/create", protect, adminOnly, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists with this email"
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "employee"
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating user",
      error: error.message
    });
  }
});

// ✅ Admin: Get all users
// router.get("/", protect, adminOnly, async (req, res) => {
//   try {
//     const users = await User.find().select("-password").sort({ createdAt: -1 });

//     res.json({
//       message: "Users fetched successfully",
//       total: users.length,
//       users
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Error fetching users",
//       error: error.message
//     });
//   }
// });

router.get("/employees", protect, adminOnly, async (req, res) => {
  try {

    const users = await User.find({ role: "employee" }).select("-password");

    res.json({
      message: "Employees fetched successfully",
      total: users.length,
      users
    });

  } catch (error) {

    res.status(500).json({
      message: "Error fetching employees",
      error: error.message
    });

  }
});



module.exports = router;
