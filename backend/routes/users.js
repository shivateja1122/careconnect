const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { serializeUser } = require('../utils/serializers');

const router = express.Router();

// POST /api/users - Register a new user
router.post('/', async (req, res) => {
  const { name, email, password, role, location, mobileNumber } = req.body || {};

  if (!name || !email || !password || !role) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: name, email, password, role',
    });
  }

  try {
    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      location: location || '',
      mobileNumber: mobileNumber || '',
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: serializeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create user',
    });
  }
});

// GET /api/users - Fetch all users (excluding password)
router.get('/', async (_req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 });
    return res.json({
      success: true,
      message: 'Users fetched successfully',
      data: users.map(serializeUser),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
    });
  }
});

module.exports = router;
