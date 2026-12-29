const express = require('express');
const User = require('../models/User');
const Ebook = require('../models/Ebook');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/writer/:id - Public writer profile & published ebooks
router.get('/writer/:id', async (req, res, next) => {
  try {
    const writer = await User.findById(req.params.id).select(
      'name avatar bio role isVerifiedWriter createdAt'
    );
    if (!writer) {
      return res.status(404).json({ message: 'Writer not found' });
    }

    const ebooks = await Ebook.find({
      writer: writer._id,
      status: 'published',
    })
      .select('-description')
      .sort({ createdAt: -1 });

    res.json({ writer, ebooks });
  } catch (error) {
    next(error);
  }
});

// GET /api/users/bookmarks
router.get('/bookmarks', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      populate: { path: 'writer', select: 'name avatar' },
    });
    res.json({ bookmarks: user.bookmarks || [] });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/bookmarks/:ebookId - Toggle bookmark
router.post('/bookmarks/:ebookId', protect, async (req, res, next) => {
  try {
    const { ebookId } = req.params;
    const ebook = await Ebook.findById(ebookId);
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }

    const user = await User.findById(req.user._id);
    const exists = user.bookmarks.some((id) => id.toString() === ebookId);

    if (exists) {
      user.bookmarks = user.bookmarks.filter((id) => id.toString() !== ebookId);
    } else {
      user.bookmarks.push(ebookId);
    }

    await user.save();
    res.json({
      bookmarked: !exists,
      bookmarks: user.bookmarks,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/users/wishlist
router.get('/wishlist', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'writer', select: 'name avatar' },
    });
    res.json({ wishlist: user.wishlist || [] });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/wishlist/:ebookId - Toggle wishlist
router.post('/wishlist/:ebookId', protect, async (req, res, next) => {
  try {
    const { ebookId } = req.params;
    const ebook = await Ebook.findById(ebookId);
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }

    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === ebookId);

    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== ebookId);
    } else {
      user.wishlist.push(ebookId);
    }

    await user.save();
    res.json({
      wishlisted: !exists,
      wishlist: user.wishlist,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
