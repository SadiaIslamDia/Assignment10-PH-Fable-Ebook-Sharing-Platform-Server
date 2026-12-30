const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Ebook = require('../models/Ebook');

/**
 * Ensures a writer user exists by email and returns the user document.
 */
async function ensureWriter({ name, email, bio, avatar, hashedPassword }) {
  let writer = await User.findOne({ email });
  if (!writer) {
    writer = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'writer',
      isVerifiedWriter: true,
      bio,
      avatar,
    });
  }
  return writer;
}

/**
 * Ensures the required admin account (admin@fable.com / Admin@123) exists,
 * and idempotently seeds sample writers and curated English & Bangla ebooks.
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

  const defaultPassword = await bcrypt.hash('Writer@123', 10);

  const elena = await ensureWriter({
    name: 'Elena Vance',
    email: 'elena@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Speculative fiction author exploring memory, architecture, and quiet dystopias.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80',
  });

  const marcus = await ensureWriter({
    name: 'Marcus Thorne',
    email: 'marcus@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Mystery and noir novelist obsessed with coastal towns and unreliable narrators.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
  });

  const aria = await ensureWriter({
    name: 'Aria Chen',
    email: 'aria@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Fantasy and sci-fi storyteller weaving folklore with orbital mechanics.',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&q=80',
  });

  const humayun = await ensureWriter({
    name: 'Humayun Ahmed',
    email: 'humayun@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Legendary Bangladeshi novelist, dramatist, and creator of Himu and Misir Ali.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
  });

  const tagore = await ensureWriter({
    name: 'Rabindranath Tagore',
    email: 'tagore@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Nobel laureate poet, novelist, and philosopher of Bengali literature.',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&q=80',
  });

  const bibhuti = await ensureWriter({
    name: 'Bibhutibhushan Bandyopadhyay',
    email: 'bibhuti@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Classic Bengali author celebrated for Pather Panchali and Chander Pahar.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80',
  });

  const william = await ensureWriter({
    name: 'William Cooper',
    email: 'william.cooper@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Author and researcher on behavioral psychology, persuasion, and mind defense.',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&q=80',
  });

  const covey = await ensureWriter({
    name: 'Stephen R. Covey',
    email: 'covey@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Educator, author, and leadership thinker behind The 7 Habits of Highly Effective People.',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&q=80',
  });

  const peale = await ensureWriter({
    name: 'Norman Vincent Peale',
    email: 'peale@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Author and speaker known worldwide for championing positive thinking and resilience.',
    avatar: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=300&q=80',
  });

  const clear = await ensureWriter({
    name: 'James Clear',
    email: 'james.clear@fable.com',
    hashedPassword: defaultPassword,
    bio: 'Writer and speaker focused on habits, decision making, and continuous improvement.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80',
  });

  const coelho = await ensureWriter({
    name: 'Paulo Coelho',
    email: 'paulo@fable.com',
    hashedPassword: defaultPassword,
    bio: 'International bestselling novelist celebrated for The Alchemist.',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&q=80',
  });

  const catalog = [
    {
      title: 'The Glass Cartographer',
      description:
        'Chapter 1: The Ink of Submerged Cities.\n\nIn a city where memories are etched onto panes of sea glass, Mara discovers a map that predates the first tide. Every street on the translucent chart leads to a door nobody remembers building.\n\nChapter 2: The Archive Beneath the Pier.\n\nWhen the harbor bells ring out of season, Mara descends into the flooded vaults to decode who erased the seventh district—and why her own handwriting appears in the margins.',
      price: 12.99,
      genre: 'Fiction',
      coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=80',
      writer: elena._id,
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
      writer: marcus._id,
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
      writer: aria._id,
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
      writer: aria._id,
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
      writer: elena._id,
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
      writer: marcus._id,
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
      writer: marcus._id,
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
      writer: elena._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 12,
    },
    // Famous Bangla Books
    {
      title: 'Himu (হিমু সমগ্র)',
      description:
        'প্রথম অধ্যায়: হলুদ পাঞ্জাবি ও খালি পা।\n\nঢাকার ব্যস্ত রাস্তায় পকেটহীন হলুদ পাঞ্জাবি পরে ঘুরে বেড়ানো এক অদ্ভুত যুবক হিমু। বাবার রেখে যাওয়া অদ্ভুত সব নিয়ম মেনে সে মানুষের মন ও সমাজের অসঙ্গতিগুলোকে নতুন চোখে দেখে।\n\nদ্বিতীয় অধ্যায়: জ্যোৎস্নার রাত।\n\nযুক্তি আর রহস্যের মাঝামাঝি দাঁড়িয়ে হিমু প্রতিটি সাধারণ মানুষের জীবনে অপ্রত্যাশিত কিছু মুহূর্ত তৈরি করে—যা পাঠককে হাসায়, ভাবায় এবং মুগ্ধ করে।',
      price: 8.5,
      genre: 'Fiction',
      coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80',
      writer: humayun._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 64,
    },
    {
      title: 'Pather Panchali (পথের পাঁচালী)',
      description:
        'প্রথম খণ্ড: বল্লালী বালাই।\n\nনিশ্চিন্দিপুর গ্রামের অপু ও দুর্গার শৈশবের গল্প—যেখানে দারিদ্র্যের মাঝেও প্রকৃতি, কাশফুল, রেলগাড়ি দেখা এবং ভাইবোনের অটুট ভালোবাসা এক অনন্য কাব্য রচনা করে।\n\nদ্বিতীয় খণ্ড: আম আঁটির ভেঁপু।\n\nসময় ও জীবনের নির্মম বাস্তবতার ভেতর দিয়ে অপুর বড় হয়ে ওঠা এবং গ্রাম ছেড়ে নতুন পথের সন্ধানে যাত্রা করার চিরায়ত উপাখ্যান।',
      price: 7.99,
      genre: 'Fiction',
      coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80',
      writer: bibhuti._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 47,
    },
    {
      title: 'Shesher Kobita (শেষের কবিতা)',
      description:
        'প্রথম পরিচ্ছেদ: শিলং পাহাড়ের কুয়াশা।\n\nঅক্সফোর্ড-ফেরত ব্যারিস্টার অমিত রায় ও বিদুষী লাবণ্যর আকস্মিক পরিচয় শিলংয়ের পাহাড়ি পথে। তীক্ষ্ণ বুদ্ধি, কবিতা এবং গভীর দর্শনের মধ্য দিয়ে গড়ে ওঠে বাংলা সাহিত্যের অন্যতম স্মরণীয় প্রেমের উপন্যাস।\n\nশেষ পরিচ্ছেদ: নিবারণ চক্রবর্তীর কবিতা।\n\nভালোবাসা মানেই কি কেবল সংসার, নাকি হৃদয়ের চিরন্তন অনুভব—রবীন্দ্রনাথের এই কালজয়ী সৃষ্টি তারই উত্তর খোঁজে।',
      price: 7.5,
      genre: 'Romance',
      coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=600&q=80',
      writer: tagore._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 53,
    },
    {
      title: 'Chander Pahar (চাঁদের পাহাড়)',
      description:
        'প্রথম অধ্যায়: অজানা আফ্রিকার হাতছানি।\n\nবাঙালি তরুণ শঙ্কর চাকরি নিয়ে পাড়ি জমায় আফ্রিকার গহিন অরণ্যে। উগান্ডা রেলওয়ের নির্জন স্টেশনে সিংহের গর্জন আর অজানা বিপদের মুখোমুখি হয়ে শুরু হয় তার রোমাঞ্চকর জীবন।\n\nদ্বিতীয় অধ্যায়: রিখটার্সভেল্ট পর্বতের হীরা।\n\nসঙ্গী আলভারেজের মানচিত্র ধরে দুর্গম বুনিপের উপত্যকা ও আগ্নেয়গিরির পথ পেরিয়ে চাঁদের পাহাড়ে অভিযানের অনবদ্য অ্যাডভেঞ্চার।',
      price: 9.0,
      genre: 'Fantasy',
      coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80',
      writer: bibhuti._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 41,
    },
    // Requested Famous English Books
    {
      title: 'Dark Psychology and Manipulation',
      description:
        'Chapter 1: Foundations of Covert Influence.\n\nAn in-depth exploration of psychological persuasion, emotional triggers, gaslighting patterns, and cognitive biases used in everyday social dynamics.\n\nChapter 2: Recognizing & Defending Against Manipulation.\n\nLearn how to identify hidden persuasion tactics, establish firm mental boundaries, and protect your decision-making clarity in personal and professional life.',
      price: 12.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9781092708470-L.jpg',
      writer: william._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 58,
    },
    {
      title: 'The 7 Habits of Highly Effective People',
      description:
        'Part 1: Paradigms and Principles.\n\nTrue effectiveness starts from the inside out. Discover how shifting your perspective changes how you lead, work, and build trust.\n\nPart 2: Private & Public Victory.\n\nFrom "Be Proactive" and "Begin with the End in Mind" to "Think Win-Win" and "Sharpen the Saw," Stephen R. Covey outlines a timeless framework for personal and interpersonal mastery.',
      price: 14.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780743269513-L.jpg',
      writer: covey._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 72,
    },
    {
      title: 'The Power of Positive Thinking',
      description:
        'Chapter 1: Believe in Yourself.\n\nPractical mental habits for overcoming self-doubt, breaking free from chronic worry, and cultivating steady inner confidence.\n\nChapter 2: A Peaceful Mind Generates Power.\n\nNorman Vincent Peale shares actionable techniques—affirmation, visualization, and calm focus—to turn daily obstacles into opportunities for growth.',
      price: 11.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780743234801-L.jpg',
      writer: peale._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 49,
    },
    {
      title: 'Atomic Habits',
      description:
        'Chapter 1: The Surprising Power of Tiny Habits.\n\nImproving by just 1 percent each day compounds into extraordinary transformation over time. Rather than obsessing over goals, focus on building better daily systems.\n\nChapter 2: The Four Laws of Behavior Change.\n\nMake it obvious, make it attractive, make it easy, and make it satisfying—a proven blueprint for forming good habits and breaking bad ones.',
      price: 15.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
      writer: clear._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 81,
    },
    {
      title: 'The Alchemist',
      description:
        'Part One: The Shepherd’s Dream.\n\nSantiago, an Andalusian shepherd boy, leaves his flock behind after a recurring dream points him toward a hidden treasure near the Egyptian pyramids.\n\nPart Two: The Soul of the World.\n\nAcross the Sahara Desert, Santiago meets an alchemist who teaches him to listen to his heart, read the omens of life, and pursue his Personal Legend.',
      price: 10.99,
      genre: 'Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg',
      writer: coelho._id,
      status: 'published',
      availability: 'available',
      isFeatured: false,
      salesCount: 68,
    },
  ];

  let insertedCount = 0;
  for (const item of catalog) {
    const exists = await Ebook.findOne({ title: item.title });
    if (!exists) {
      await Ebook.create(item);
      insertedCount += 1;
    }
  }

  if (insertedCount > 0) {
    console.log(`Seeded ${insertedCount} new ebooks into catalog.`);
  }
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
