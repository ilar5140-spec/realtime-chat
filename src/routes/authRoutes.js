const express = require("express");
const router = express.Router();

const User = require("../models/User");
const bcrypt = require("bcrypt");

// 🔐 Регистрация пользователя
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // проверка пустых полей
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // проверка существует ли пользователь
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // хешируем пароль
    const hashedPassword = await bcrypt.hash(password, 10);

    // создаём пользователя
    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    await newUser.save();

    res.status(201).json({ message: "User created successfully" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
const jwt = require("jsonwebtoken");

// 🔑 Логин пользователя
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // ищем пользователя
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // проверяем пароль
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Wrong password" });
    }

    // создаём JWT токен
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
const authMiddleware = require("../middleware/authMiddleware");

router.get("/profile", authMiddleware, async (req, res) => {
  res.json({
    message: "Protected profile data",
    user: req.user
  });
});