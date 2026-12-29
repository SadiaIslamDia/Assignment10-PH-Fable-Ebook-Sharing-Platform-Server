const express = require('express');
const Ebook = require('../models/Ebook');
const User = require('../models/User');
const Purchase = require('../models/Purchase');
const { protect, optionalAuth, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/ebooks/featured - Latest 6 featured or recent published ebooks
router.get('/featured', async (req, res, next) => {
  try {
    const featured = await Ebook.find({ status: 'published' })
      .populate('writer', 'name avatar bio isVerifiedWriter')
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(6);

    res.json({ ebooks: featured });
  } catch (error) {
    next(error);
  }
});

// GET /api/ebooks/top-writers - Top 3 writers by total ebook sales
router.get('/top-writers', async (req, res, next) => {
  try {
    const topWriters = await Ebook.aggregate([
      { $match: { status: 'published' } },
      {
        $group: {
          _id: '$writer',
          totalSales: { $sum: '$salesCount' },
          bookCount: { $sum: 1 },
        },
      },
      { $sort: { totalSales: -1 } },
      { $limit: 3 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'writerInfo',
        },
      },
      { $unwind: '$writerInfo' },
      {
        $project: {
          _id: '$writerInfo._id',
          name: '$writerInfo.name',
          avatar: '$writerInfo.avatar',
          bio: '$writerInfo.bio',
          totalSales: 1,
          bookCount: 1,
        },
      },
    ]);

    res.json({ writers: topWriters });
  } catch (error) {
    next(error);
  }
});

// GET /api/ebooks/writer/my-ebooks - Writer's own ebooks
router.get('/writer/my-ebooks', protect, authorize('writer', 'admin'), async (req, res, next) => {
  try {
    const ebooks = await Ebook.find({ writer: req.user._id }).sort({ createdAt: -1 });
    res.json({ ebooks });
  } catch (error) {
    next(error);
  }
});

// GET /api/ebooks - Browse, search, filter, sort, paginate
router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      genre = '',
      minPrice,
      maxPrice,
      availability = '',
      sort = 'newest',
      page = 1,
      limit = 8,
    } = req.query;

    const query = { status: 'published' };

    if (genre && genre !== 'All') {
      query.genre = genre;
    }

    if (availability === 'available' || availability === 'sold') {
      query.availability = availability;
    }

    if (minPrice !== undefined && minPrice !== '') {
      query.price = { ...query.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      query.price = { ...query.price, $lte: Number(maxPrice) };
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      const matchingWriters = await User.find({ name: regex }).select('_id');
      const writerIds = matchingWriters.map((w) => w._id);
      query.$or = [{ title: regex }, { writer: { $in: writerIds } }];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(24, Math.max(1, parseInt(limit, 10) || 8));
    const skip = (pageNum - 1) * limitNum;

    const [ebooks, total] = await Promise.all([
      Ebook.find(query)
        .populate('writer', 'name avatar')
        .select('-description')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Ebook.countDocuments(query),
    ]);

    res.json({
      ebooks,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/ebooks/:id - Ebook details with preview vs full content
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const ebook = await Ebook.findById(req.params.id).populate(
      'writer',
      'name avatar bio isVerifiedWriter'
    );

    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }

    let isPurchased = false;
    let isOwnerOrAdmin = false;

    if (req.user) {
      if (
        req.user.role === 'admin' ||
        ebook.writer._id.toString() === req.user._id.toString()
      ) {
        isOwnerOrAdmin = true;
      }

      const purchase = await Purchase.findOne({
        ebook: ebook._id,
        buyer: req.user._id,
        status: 'completed',
      });
      if (purchase) {
        isPurchased = true;
      }
    }

    const canReadFull = isPurchased || isOwnerOrAdmin;
    const previewLength = 260;
    const previewText =
      ebook.description.length > previewLength
        ? `${ebook.description.slice(0, previewLength)}...`
        : ebook.description;

    const ebookObj = ebook.toObject();
    if (!canReadFull) {
      ebookObj.description = previewText;
    }

    res.json({
      ebook: ebookObj,
      isPurchased,
      canReadFull,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/ebooks - Create a new ebook (writer or admin)
router.post('/', protect, authorize('writer', 'admin'), async (req, res, next) => {
  try {
    const { title, description, price, genre, coverImage } = req.body;

    if (!title || !description || price === undefined || !genre || !coverImage) {
      return res.status(400).json({ message: 'All ebook fields are required' });
    }

    const ebook = await Ebook.create({
      title: title.trim(),
      description,
      price: Number(price),
      genre,
      coverImage,
      writer: req.user._id,
    });

    res.status(201).json({ ebook });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/ebooks/:id - Edit or publish/unpublish ebook
router.patch('/:id', protect, authorize('writer', 'admin'), async (req, res, next) => {
  try {
    const ebook = await Ebook.findById(req.params.id);
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }

    if (
      req.user.role !== 'admin' &&
      ebook.writer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'You can only edit your own ebooks' });
    }

    const { title, description, price, genre, coverImage, status } = req.body;
    if (title !== undefined) ebook.title = title.trim();
    if (description !== undefined) ebook.description = description;
    if (price !== undefined) ebook.price = Number(price);
    if (genre !== undefined) ebook.genre = genre;
    if (coverImage !== undefined) ebook.coverImage = coverImage;
    if (status !== undefined && ['published', 'unpublished'].includes(status)) {
      ebook.status = status;
    }

    await ebook.save();
    res.json({ ebook });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/ebooks/:id
router.delete('/:id', protect, authorize('writer', 'admin'), async (req, res, next) => {
  try {
    const ebook = await Ebook.findById(req.params.id);
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }

    if (
      req.user.role !== 'admin' &&
      ebook.writer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'You can only delete your own ebooks' });
    }

    await ebook.deleteOne();
    res.json({ message: 'Ebook deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
