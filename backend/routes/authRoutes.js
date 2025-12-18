const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

router.post('/signup', async (req, res) => {
  console.log("📥 Received data:", req.body);

  try {
    const { name, email, password, career, education, resume } = req.body;

    if (!email || !password || !name) {
      console.log("❌ Missing required fields");
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("❌ Email already registered");
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      career,
      education,
      resume
    });

    await user.save();
    console.log("✅ User created:", user);

    res.status(201).json({ message: 'User registered successfully' });

  } catch (err) {
    console.error("❌ Signup failed:", err.message);
    res.status(500).json({ error: 'Server error' });
  }
});


 router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (!user.password) {
      return res.status(500).json({ error: 'Password not set for user' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your_default_secret', {
      expiresIn: '2h',
    });

    res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

module.exports = router;
