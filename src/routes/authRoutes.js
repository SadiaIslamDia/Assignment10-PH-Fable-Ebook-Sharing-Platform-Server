const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateToken, protect } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    bio: user.bio,
    isVerifiedWriter: user.isVerifiedWriter,
    provider: user.provider,
    bookmarks: user.bookmarks,
    wishlist: user.wishlist,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, role } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const allowedRole = role === 'writer' ? 'writer' : 'user';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: allowedRole,
      provider: 'credentials',
    });

    const token = generateToken(user);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !user.password) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/google - Exchange BetterAuth Google user info for a backend JWT
router.post('/google', async (req, res, next) => {
  try {
    const { email, name, avatar } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Google account email is required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = await User.create({
        name: name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        avatar: avatar || '',
        role: 'user',
        provider: 'google',
      });
    } else if (avatar && !user.avatar) {
      user.avatar = avatar;
      await user.save();
    }

    const token = generateToken(user);
    res.json({
      token,
      isNewUser,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// PATCH /api/auth/role - Choose role between user and writer after registration
router.patch('/role', protect, async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'writer'].includes(role)) {
      return res.status(400).json({ message: 'Role must be either user or writer' });
    }

    if (req.user.role === 'admin') {
      return res.status(400).json({ message: 'Admin role cannot be downgraded here' });
    }

    req.user.role = role;
    await req.user.save();

    const token = generateToken(req.user);
    res.json({ token, user: sanitizeUser(req.user) });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/auth/profile
router.patch('/profile', protect, async (req, res, next) => {
  try {
    const { name, bio, avatar } = req.body;
    if (name !== undefined && name.trim()) {
      req.user.name = name.trim();
    }
    if (bio !== undefined) {
      req.user.bio = bio.slice(0, 500);
    }
    if (avatar !== undefined) {
      req.user.avatar = avatar;
    }

    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
