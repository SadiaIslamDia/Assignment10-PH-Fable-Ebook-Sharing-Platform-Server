const express = require('express');
const User = require('../models/User');
const Ebook = require('../models/Ebook');
const Purchase = require('../models/Purchase');
const Transaction = require('../models/Transaction');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require admin role
router.use(protect, authorize('admin'));

// GET /api/admin/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [totalUsers, totalWriters, totalEbooksSold, revenueAgg, genreAgg, monthlyAgg] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        User.countDocuments({ role: 'writer' }),
        Purchase.countDocuments({ status: 'completed' }),
        Transaction.aggregate([
          { $match: { status: 'completed' } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        Ebook.aggregate([
          { $group: { _id: '$genre', count: { $sum: 1 } } },
          { $project: { name: '$_id', value: '$count', _id: 0 } },
        ]),
        Transaction.aggregate([
          { $match: { status: 'completed' } },
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
              },
              revenue: { $sum: '$amount' },
              count: { $sum: 1 },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
          { $limit: 12 },
        ]),
      ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlySales = monthlyAgg.map((item) => ({
      month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      revenue: Number(item.revenue.toFixed(2)),
      sales: item.count,
    }));

    res.json({
      totalUsers,
      totalWriters,
      totalEbooksSold,
      totalRevenue: Number((revenueAgg[0]?.total || 0).toFixed(2)),
      ebooksByGenre: genreAgg,
      monthlySales,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/users
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'writer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/ebooks
router.get('/ebooks', async (req, res, next) => {
  try {
    const ebooks = await Ebook.find()
      .populate('writer', 'name email')
      .select('-description')
      .sort({ createdAt: -1 });
    res.json({ ebooks });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/admin/ebooks/:id/status
router.patch('/ebooks/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['published', 'unpublished'].includes(status)) {
      return res.status(400).json({ message: 'Status must be published or unpublished' });
    }

    const ebook = await Ebook.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('writer', 'name email');

    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }

    res.json({ ebook });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/admin/ebooks/:id
router.delete('/ebooks/:id', async (req, res, next) => {
  try {
    const ebook = await Ebook.findByIdAndDelete(req.params.id);
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }
    res.json({ message: 'Ebook deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/transactions
router.get('/transactions', async (req, res, next) => {
  try {
    const transactions = await Transaction.find()
      .populate('user', 'name email')
      .populate('ebook', 'title')
      .sort({ createdAt: -1 });

    res.json({ transactions });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
