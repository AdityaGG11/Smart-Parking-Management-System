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
    let { name, email, password } = req.body;

    // ================= 🔴 EMAIL NORMALIZATION =================
    if (email) {
      email = email.toLowerCase().trim();
    }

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

    // 4. Duplicate email check (NOW NORMALIZED)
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

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Email already registered" });
    }

    res.status(500).json({ message: "Server error" });
  }
};

// LOGIN API
const loginUser = async (req, res) => {
  try {
    let { email, password } = req.body;

    // ================= 🔴 EMAIL NORMALIZATION =================
    if (email) {
      email = email.toLowerCase().trim();
    }

    // 1. Validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // 2. Check user existence (NOW NORMALIZED)
    const user = await userModel.getUserByEmail(email);

    if (user.length === 0) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const existingUser = user[0];

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, existingUser.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // 4. Success response
    res.status(200).json({
      message: "Login successful",
      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
      },
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  testUser,
  registerUser,
  loginUser,
};