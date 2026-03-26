const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

// TEST API
const testUser = async (req, res) => {
  try {
    const users = await userModel.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// REGISTER API
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Required field validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2. Basic email format validation
    if (!email.includes("@") || !email.includes(".")) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // 3. Password validation
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    // 4. Duplicate email check
    const existingUser = await userModel.getUserByEmail(email);
    if (existingUser.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // 5. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Save user
    await userModel.createUser(name, email, hashedPassword);

    // 7. Success response
    res.status(201).json({ message: "User registered successfully" });

  } catch (error) {
    console.error(error);

    // Handle DB unique constraint (extra safety)
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Email already registered" });
    }

    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  testUser,
  registerUser,
};