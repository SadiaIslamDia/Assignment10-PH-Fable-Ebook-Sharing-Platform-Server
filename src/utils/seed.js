const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Ebook = require('../models/Ebook');

/**
 * Ensures the required admin account (admin@fable.com / Admin@123) exists,
 * and seeds sample writers & ebooks if the database is empty.
 */
async function seedDatabase() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@fable.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    admin = await User.create({
      name: 'Fable Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      bio: 'Platform administrator overseeing Fable.',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&q=80',
      isVerifiedWriter: true,
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  const ebookCount = await Ebook.countDocuments();
  if (ebookCount > 0) {
    return;
  }

  const defaultPassword = await bcrypt.hash('Writer@123', 10);

  const writers = await User.insertMany([
    {
      name: 'Elena Vance',
      email: 'elena@fable.com',
      password: defaultPassword,
      role: 'writer',
      isVerifiedWriter: true,
      bio: 'Speculative fiction author exploring memory, architecture, and quiet dystopias.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80',
    },
    {
      name: 'Marcus Thorne',
      email: 'marcus@fable.com',
      password: defaultPassword,
      role: 'writer',
      isVerifiedWriter: true,
      bio: 'Mystery and noir novelist obsessed with coastal towns and unreliable narrators.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
    },
    {
      name: 'Aria Chen',
      email: 'aria@fable.com',
      password: defaultPassword,
      role: 'writer',
      isVerifiedWriter: true,
      bio: 'Fantasy and sci-fi storyteller weaving folklore with orbital mechanics.',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&q=80',
    },
  ]);

  await Ebook.insertMany([
    {
      title: 'The Glass Cartographer',
      description:
        'Chapter 1: The Ink of Submerged Cities.\n\nIn a city where memories are etched onto panes of sea glass, Mara discovers a map that predates the first tide. Every street on the translucent chart leads to a door nobody remembers building.\n\nChapter 2: The Archive Beneath the Pier.\n\nWhen the harbor bells ring out of season, Mara descends into the flooded vaults to decode who erased the seventh district—and why her own handwriting appears in the margins.',
      price: 12.99,
      genre: 'Fiction',
      coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=80',
      writer: writers[0]._id,
      status: 'published',
      availability: 'available',
      isFeatured: true,
      salesCount: 42,
    },
    {
      title: 'Saltwater Alibi',
      description:
        'Chapter 1: Fog Over Blackwood Pier.\n\nDetective Julian Cross never meant to return to the lighthouse town he left ten years ago. But when the harbormaster vanishes during the autumn gale, only one boat was untied from the dock.\n\nChapter 2: Footprints in Wet Ash.\n\nEvery witness has a tidy timeline, yet the tide tables tell a different story. Cross has forty-eight hours before the ferry resumes and the killer slips onto the mainland.',
      price: 9.99,
      genre: 'Mystery',
      coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80',
      writer: writers[1]._id,
      status: 'published',
      availability: 'available',
      isFeatured: true,
      salesCount: 38,
    },
    {
      title: 'Starlight Over Kepler-9',
      description:
        'Chapter 1: The Quiet Orbit.\n\nAboard the generation ship Meridian, botanist Linnea tends the last heirloom orchard in deep space. Three centuries from Earth, the trees begin blooming in patterns that match an unscheduled radio signal.\n\nChapter 2: Echoes in the Greenhouse.\n\nDeciphering the botanical code forces Linnea to choose between waking the ship’s sleeping crew or answering a signal from a world that shouldn’t exist.',
      price: 14.5,
      genre: 'Sci-Fi',
      coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80',
      writer: writers[2]._id,
      status: 'published',
      availability: 'available',
      isFeatured: true,
      salesCount: 51,
    },
    {
      title: 'The Ember Weaver’s Oath',
      description:
        'Chapter 1: Sparks in the Loom.\n\nIn the high valleys of Oakhaven, magic is spun from dying hearth-fires. Young apprentice Sera accidentally binds a phoenix feather into a winter cloak—summoning an ancient pact the crown thought buried.\n\nChapter 2: The Ash Road.\n\nPursued by royal wardens, Sera must cross the Frostfang Pass to return the ember before the winter solstice extinguishes every forge in the realm.',
      price: 11.0,
      genre: 'Fantasy',
      coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&q=80',
      writer: writers[2]._id,
      status: 'published',
      availability: 'available',
      isFeatured: true,
      salesCount: 29,
    },
    {
      title: 'Letters from a Rainy Café',
      description:
        'Chapter 1: Table Four by the Window.\n\nTwo strangers share an umbrella outside a Paris bookshop and accidentally swap notebooks. Inside the margins of half-finished poems and grocery lists, they begin leaving notes for one another at the same corner café.\n\nChapter 2: Midnight Croissants.\n\nAs autumn turns to snow, their anonymous correspondence becomes the only honest part of their lives—until a missed train forces a real-world meeting.',
      price: 8.99,
      genre: 'Romance',
      coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&q=80',
      writer: writers[0]._id,
      status: 'published',
      availability: 'available',
      isFeatured: true,
      salesCount: 24,
    },
    {
      title: 'The Hollow at Cedar Ridge',
      description:
        'Chapter 1: The Caretaker’s Ledger.\n\nWhen architectural photographer Noah takes a winter residency at an abandoned mountain sanatorium, the locals warn him not to photograph the east wing after dusk.\n\nChapter 2: Double Exposure.\n\nDeveloping his film in the basement darkroom, Noah realizes every frame captures someone standing just behind his shoulder—and they are getting closer in every shot.',
      price: 10.5,
      genre: 'Horror',
      coverImage: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=600&q=80',
      writer: writers[1]._id,
      status: 'published',
      availability: 'available',
      isFeatured: true,
      salesCount: 19,
    },
    {
      title: 'Clockwork Sonata',
      description:
        'Chapter 1: The Brass Metronome.\n\nIn nineteenth-century Vienna, an aging watchmaker builds an automaton pianist capable of playing any score on sight. When it begins composing original nocturnes at 3:00 AM, the city’s most secretive patrons take notice.',
      price: 13.0,
      genre: 'Thriller',
      coverImage: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=600&q=80',
      writer: writers[1]._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 15,
    },
    {
      title: 'Quiet Mornings in Kyoto',
      description:
        'Chapter 1: Bamboo & Matcha.\n\nA collection of reflective essays on slow travel, independent bookshops, and the art of keeping a handwritten journal in a hyper-connected world.',
      price: 7.99,
      genre: 'Non-Fiction',
      coverImage: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80',
      writer: writers[0]._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 12,
    },
  ]);

  console.log('Seeded sample writers and ebooks.');
}

if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  connectDB()
    .then(() => seedDatabase())
    .then(() => {
      console.log('Seeding complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = seedDatabase;
