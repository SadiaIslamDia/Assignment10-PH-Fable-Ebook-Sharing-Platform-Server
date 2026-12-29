const mongoose = require('mongoose');

const GENRES = [
  'Fiction',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Fantasy',
  'Horror',
  'Thriller',
  'Non-Fiction',
  'Biography',
  'Poetry',
];

const ebookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Ebook title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Ebook description/content is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      enum: GENRES,
    },
    coverImage: {
      type: String,
      required: [true, 'Cover image URL is required'],
    },
    writer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['published', 'unpublished'],
      default: 'published',
    },
    availability: {
      type: String,
      enum: ['available', 'sold'],
      default: 'available',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    salesCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

ebookSchema.index({ title: 'text', genre: 1, price: 1 });

module.exports = mongoose.model('Ebook', ebookSchema);
module.exports.GENRES = GENRES;
