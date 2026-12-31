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
  } else if (writer.name !== name) {
    writer.name = name;
    await writer.save();
  }
  return writer;
}

/**
 * Ensures the required admin account (admin@fable.com / Admin@123) exists,
 * fixes any broken cover URLs, and idempotently seeds writers and ebooks.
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

  // Fix broken Open Library cover for Dark Psychology and Manipulation if present
  await Ebook.updateOne(
    {
      title: 'Dark Psychology and Manipulation',
      coverImage: /9781092708470/,
    },
    {
      $set: {
        coverImage: 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=600&q=80',
      },
    }
  );

  const defaultPassword = await bcrypt.hash('Writer@123', 10);

  // Writers (English & Bangla)
  const w = {
    elena: await ensureWriter({
      name: 'Elena Vance',
      email: 'elena@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Speculative fiction author exploring memory, architecture, and quiet dystopias.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80',
    }),
    marcus: await ensureWriter({
      name: 'Marcus Thorne',
      email: 'marcus@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Mystery and noir novelist obsessed with coastal towns and unreliable narrators.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
    }),
    aria: await ensureWriter({
      name: 'Aria Chen',
      email: 'aria@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Fantasy and sci-fi storyteller weaving folklore with orbital mechanics.',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&q=80',
    }),
    humayun: await ensureWriter({
      name: 'হুমায়ূন আহমেদ',
      email: 'humayun@fable.com',
      hashedPassword: defaultPassword,
      bio: 'বাংলা সাহিত্যের জনপ্রিয় ঔপন্যাসিক, নাট্যকার ও হিমু-মিসির আলির স্রষ্টা।',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
    }),
    tagore: await ensureWriter({
      name: 'রবীন্দ্রনাথ ঠাকুর',
      email: 'tagore@fable.com',
      hashedPassword: defaultPassword,
      bio: 'নোবেল বিজয়ী বিশ্বকবি, ঔপন্যাসিক ও দার্শনিক।',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&q=80',
    }),
    bibhuti: await ensureWriter({
      name: 'বিভূতিভূষণ বন্দ্যোপাধ্যায়',
      email: 'bibhuti@fable.com',
      hashedPassword: defaultPassword,
      bio: 'পথের পাঁচালী ও চাঁদের পাহাড়-এর কালজয়ী বাঙালি কথাসাহিত্যিক।',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80',
    }),
    waliullah: await ensureWriter({
      name: 'সৈয়দ ওয়ালীউল্লাহ',
      email: 'waliullah@fable.com',
      hashedPassword: defaultPassword,
      bio: 'আধুনিক বাংলা কথাসাহিত্যের অন্যতম প্রধান রূপকার ও লালসালুর রচয়িতা।',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&q=80',
    }),
    satyajit: await ensureWriter({
      name: 'সত্যজিৎ রায়',
      email: 'satyajit@fable.com',
      hashedPassword: defaultPassword,
      bio: 'ফেলুদা ও প্রফেসর শঙ্কুর স্রষ্টা, কিংবদন্তি লেখক ও চলচ্চিত্রকার।',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&q=80',
    }),
    niharranjan: await ensureWriter({
      name: 'নীহাররঞ্জন গুপ্ত',
      email: 'niharranjan@fable.com',
      hashedPassword: defaultPassword,
      bio: 'বিখ্যাত রহস্য সাহিত্যিক ও গোয়েন্দা কিরীটী রায়ের স্রষ্টা।',
      avatar: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=300&q=80',
    }),
    sarat: await ensureWriter({
      name: 'শরৎচন্দ্র চট্টোপাধ্যায়',
      email: 'sarat@fable.com',
      hashedPassword: defaultPassword,
      bio: 'অপরাজেয় কথাশিল্পী, দেবদাস ও শ্রীকান্ত উপন্যাসের রচয়িতা।',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&q=80',
    }),
    abanindranath: await ensureWriter({
      name: 'অবনীন্দ্রনাথ ঠাকুর',
      email: 'abanindranath@fable.com',
      hashedPassword: defaultPassword,
      bio: 'বাংলা শিশুসাহিত্য ও শিল্পকলার অন্যতম পথিকৃৎ।',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
    }),
    dakshinaranjan: await ensureWriter({
      name: 'দক্ষিণারঞ্জন মিত্র মজুমদার',
      email: 'dakshina@fable.com',
      hashedPassword: defaultPassword,
      bio: 'বাংলার লোককথা ও ঠাকুরমার ঝুলির সংগ্রাহক ও লেখক।',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
    }),
    shirshendu: await ensureWriter({
      name: 'শীর্ষেন্দু মুখোপাধ্যায়',
      email: 'shirshendu@fable.com',
      hashedPassword: defaultPassword,
      bio: 'অদ্ভুতুড়ে সিরিজ ও অসংখ্য জনপ্রিয় বাংলা উপন্যাসের লেখক।',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&q=80',
    }),
    nazim: await ensureWriter({
      name: 'মোহাম্মদ নাজিম উদ্দিন',
      email: 'nazim@fable.com',
      hashedPassword: defaultPassword,
      bio: 'সমকালীন বাংলা থ্রিলার সাহিত্যের অন্যতম জনপ্রিয় লেখক।',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&q=80',
    }),
    mujibur: await ensureWriter({
      name: 'শেখ মুজিবুর রহমান',
      email: 'mujib@fable.com',
      hashedPassword: defaultPassword,
      bio: 'বঙ্গবন্ধু শেখ মুজিবুর রহমান, অসমাপ্ত আত্মজীবনীর রচয়িতা।',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&q=80',
    }),
    jahanara: await ensureWriter({
      name: 'জাহানারা ইমাম',
      email: 'jahanara@fable.com',
      hashedPassword: defaultPassword,
      bio: 'একাত্তরের দিনগুলি গ্রন্থের লেখিকা ও শহীদ জননী।',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80',
    }),
    harper: await ensureWriter({
      name: 'Harper Lee',
      email: 'harper.lee@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Pulitzer Prize-winning American novelist of To Kill a Mockingbird.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80',
    }),
    khaled: await ensureWriter({
      name: 'Khaled Hosseini',
      email: 'khaled@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Afghan-American novelist celebrated for The Kite Runner.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
    }),
    agatha: await ensureWriter({
      name: 'Agatha Christie',
      email: 'agatha@fable.com',
      hashedPassword: defaultPassword,
      bio: 'The Queen of Mystery, creator of Hercule Poirot and Miss Marple.',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&q=80',
    }),
    austen: await ensureWriter({
      name: 'Jane Austen',
      email: 'austen@fable.com',
      hashedPassword: defaultPassword,
      bio: 'English novelist renowned for wit, social realism, and Pride and Prejudice.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80',
    }),
    sparks: await ensureWriter({
      name: 'Nicholas Sparks',
      email: 'sparks@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Bestselling American romance novelist of The Notebook.',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&q=80',
    }),
    herbert: await ensureWriter({
      name: 'Frank Herbert',
      email: 'herbert@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Science fiction master and author of the Dune saga.',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80',
    }),
    weir: await ensureWriter({
      name: 'Andy Weir',
      email: 'weir@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Hard sci-fi novelist behind The Martian and Project Hail Mary.',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&q=80',
    }),
    tolkien: await ensureWriter({
      name: 'J.R.R. Tolkien',
      email: 'tolkien@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Father of modern high fantasy and author of The Hobbit.',
      avatar: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=300&q=80',
    }),
    rowling: await ensureWriter({
      name: 'J.K. Rowling',
      email: 'rowling@fable.com',
      hashedPassword: defaultPassword,
      bio: 'British author of the Harry Potter fantasy series.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80',
    }),
    stoker: await ensureWriter({
      name: 'Bram Stoker',
      email: 'stoker@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Irish author of the Gothic horror classic Dracula.',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&q=80',
    }),
    king: await ensureWriter({
      name: 'Stephen King',
      email: 'king@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Master of modern horror and suspense fiction.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
    }),
    flynn: await ensureWriter({
      name: 'Gillian Flynn',
      email: 'flynn@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Psychological thriller novelist behind Gone Girl.',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&q=80',
    }),
    michaelides: await ensureWriter({
      name: 'Alex Michaelides',
      email: 'michaelides@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Bestselling thriller author of The Silent Patient.',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&q=80',
    }),
    westover: await ensureWriter({
      name: 'Tara Westover',
      email: 'westover@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Historian and memoirist author of Educated.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80',
    }),
    harari: await ensureWriter({
      name: 'Yuval Noah Harari',
      email: 'harari@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Historian and bestselling author of Sapiens.',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&q=80',
    }),
    william: await ensureWriter({
      name: 'William Cooper',
      email: 'william.cooper@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Author and researcher on behavioral psychology and persuasion.',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&q=80',
    }),
    covey: await ensureWriter({
      name: 'Stephen R. Covey',
      email: 'covey@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Educator and leadership thinker behind The 7 Habits.',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&q=80',
    }),
    peale: await ensureWriter({
      name: 'Norman Vincent Peale',
      email: 'peale@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Author known worldwide for The Power of Positive Thinking.',
      avatar: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=300&q=80',
    }),
    clear: await ensureWriter({
      name: 'James Clear',
      email: 'james.clear@fable.com',
      hashedPassword: defaultPassword,
      bio: 'Writer focused on habits and continuous improvement.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80',
    }),
    coelho: await ensureWriter({
      name: 'Paulo Coelho',
      email: 'paulo@fable.com',
      hashedPassword: defaultPassword,
      bio: 'International bestselling novelist celebrated for The Alchemist.',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&q=80',
    }),
  };

  const catalog = [
    // Fiction
    {
      title: 'To Kill a Mockingbird',
      description:
        'Chapter 1: Maycomb County.\n\nThrough the eyes of young Scout Finch, witness a timeless story of moral courage, empathy, and justice in the American South as her father Atticus defends a wrongly accused man.',
      price: 11.99,
      genre: 'Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg',
      writer: w.harper._id,
      salesCount: 65,
    },
    {
      title: 'The Kite Runner',
      description:
        'Chapter 1: Winter in Kabul.\n\nA deeply moving tale of friendship, betrayal, and redemption between Amir and Hassan across a changing Afghanistan.',
      price: 12.5,
      genre: 'Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9781594631931-L.jpg',
      writer: w.khaled._id,
      salesCount: 70,
    },
    {
      title: 'লালসালু',
      description:
        'প্রথম অধ্যায়: মহব্বতনগর গ্রাম।\n\nমজিদ নামের এক চতুর ব্যক্তির ধর্মীয় ভণ্ডামি ও কুসংস্কারকে পুঁজি করে গ্রামীণ সমাজে আধিপত্য বিস্তারের কালজয়ী উপন্যাস।',
      price: 6.99,
      genre: 'Fiction',
      coverImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=600&q=80',
      writer: w.waliullah._id,
      salesCount: 44,
    },
    {
      title: 'পথের পাঁচালী',
      description:
        'প্রথম খণ্ড: বল্লালী বালাই।\n\nনিশ্চিন্দিপুর গ্রামের অপু ও দুর্গার শৈশব, প্রকৃতি ও জীবন সংগ্রামের চিরায়ত বাংলা উপন্যাস।',
      price: 7.99,
      genre: 'Fiction',
      coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80',
      writer: w.bibhuti._id,
      salesCount: 62,
    },

    // Mystery
    {
      title: 'And Then There Were None',
      description:
        'Chapter 1: Soldier Island.\n\nTen strangers are lured to an isolated mansion off the Devon coast—where a mysterious voice accuses each of a hidden crime and they begin disappearing one by one.',
      price: 10.99,
      genre: 'Mystery',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780062073488-L.jpg',
      writer: w.agatha._id,
      salesCount: 84,
    },
    {
      title: 'Murder on the Orient Express',
      description:
        'Chapter 1: The Snowbound Train.\n\nWhen a passenger is found murdered aboard the luxurious Orient Express, detective Hercule Poirot must uncover which of the twelve suspects is the killer before the train reaches Belgrade.',
      price: 11.5,
      genre: 'Mystery',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780062693662-L.jpg',
      writer: w.agatha._id,
      salesCount: 78,
    },
    {
      title: 'বাদশাহী আংটি',
      description:
        'প্রথম পরিচ্ছেদ: লখনউয়ের রহস্য।\n\nসম্রাট আওরঙ্গজেবের দুষ্প্রাপ্য বাদশাহী আংটি চুরি হয়ে যাওয়ার পর ফেলুদা, তোপসে ও লালমোহন বাবুর রোমাঞ্চকর রহস্য উদ্ঘাটন।',
      price: 8.5,
      genre: 'Mystery',
      coverImage: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600&q=80',
      writer: w.satyajit._id,
      salesCount: 59,
    },
    {
      title: 'কিরীটী অমনিবাস',
      description:
        'প্রথম খণ্ড: কালো ভ্রমর।\n\nবাংলা সাহিত্যের জনপ্রিয় গোয়েন্দা কিরীটী রায়ের শ্বাসরুদ্ধকর সব রহস্য ও গোয়েন্দা কাহিনীর সংকলন।',
      price: 9.5,
      genre: 'Mystery',
      coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&q=80',
      writer: w.niharranjan._id,
      salesCount: 36,
    },

    // Romance
    {
      title: 'Pride and Prejudice',
      description:
        'Chapter 1: Longbourn.\n\nElizabeth Bennet navigates family expectations, sharp wit, and her evolving feelings toward the proud Mr. Darcy in Regency England.',
      price: 9.99,
      genre: 'Romance',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg',
      writer: w.austen._id,
      salesCount: 74,
    },
    {
      title: 'The Notebook',
      description:
        'Chapter 1: Miracles.\n\nNoah and Allie’s unforgettable summer romance endures decades of separation, war, and memory.',
      price: 10.5,
      genre: 'Romance',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780446605236-L.jpg',
      writer: w.sparks._id,
      salesCount: 55,
    },
    {
      title: 'শেষের কবিতা',
      description:
        'প্রথম পরিচ্ছেদ: শিলং পাহাড়ের কুয়াশা।\n\nঅমিত রায় ও লাবণ্যর কাব্যিক প্রেম ও জীবনদর্শনের এক অমর উপন্যাস।',
      price: 7.5,
      genre: 'Romance',
      coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=600&q=80',
      writer: w.tagore._id,
      salesCount: 92,
    },
    {
      title: 'দেবদাস',
      description:
        'প্রথম পরিচ্ছেদ: তালসোনাপুর।\n\nদেবদাস, পার্বতী ও চন্দ্রমুখীর হৃদয়বিদারক ভালোবাসা ও আত্মত্যাগের চিরায়ত উপন্যাস।',
      price: 7.99,
      genre: 'Romance',
      coverImage: 'https://images.unsplash.com/photo-1513001900722-370f803f498d?w=600&q=80',
      writer: w.sarat._id,
      salesCount: 58,
    },

    // Sci-Fi
    {
      title: 'Dune',
      description:
        'Book One: Dune.\n\nOn the desert planet Arrakis, young Paul Atreides must survive political betrayal and unlock the destiny of the universe’s most precious resource, spice.',
      price: 14.99,
      genre: 'Sci-Fi',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg',
      writer: w.herbert._id,
      salesCount: 79,
    },
    {
      title: 'Project Hail Mary',
      description:
        'Chapter 1: Awakening.\n\nLone astronaut Ryland Grace wakes from a coma millions of miles from Earth with a mission to save humanity from an extinction-level cosmic threat.',
      price: 15.5,
      genre: 'Sci-Fi',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780593135204-L.jpg',
      writer: w.weir._id,
      salesCount: 67,
    },
    {
      title: 'প্রফেসর শঙ্কু সমগ্র',
      description:
        'ব্যোমযাত্রীর ডায়েরি।\n\nবিজ্ঞানী প্রফেসর ত্রিলোকেশ্বর শঙ্কুর অদ্ভুত আবিষ্কার, রোবট বিধুশেখর এবং বিশ্বজোড়া বৈজ্ঞানিক অভিযানের রোমাঞ্চকর গল্প।',
      price: 9.99,
      genre: 'Sci-Fi',
      coverImage: 'https://images.unsplash.com/photo-1491841573634-28140fc7ced7?w=600&q=80',
      writer: w.satyajit._id,
      salesCount: 63,
    },
    {
      title: 'ফিহা সমীকরণ',
      description:
        'প্রথম অধ্যায়: মহাকাশের সংকেত।\n\nহুমায়ূন আহমেদের অনবদ্য কল্পবিজ্ঞান উপন্যাস—যেখানে বিজ্ঞান, মানবিক অনুভূতি ও মহাজাগতিক রহস্য একসাথে মিশে গেছে।',
      price: 8.5,
      genre: 'Sci-Fi',
      coverImage: 'https://images.unsplash.com/photo-1474932430478-367dbb6832c1?w=600&q=80',
      writer: w.humayun._id,
      salesCount: 88,
    },

    // Fantasy
    {
      title: 'The Hobbit',
      description:
        'Chapter 1: An Unexpected Party.\n\nBilbo Baggins is swept into an epic quest across Middle-earth with Gandalf and thirteen dwarves to reclaim the Lonely Mountain from Smaug.',
      price: 13.5,
      genre: 'Fantasy',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg',
      writer: w.tolkien._id,
      salesCount: 82,
    },
    {
      title: "Harry Potter and the Philosopher's Stone",
      description:
        'Chapter 1: The Boy Who Lived.\n\nOn his eleventh birthday, Harry Potter discovers he is a wizard and enters Hogwarts School of Witchcraft and Wizardry.',
      price: 14.99,
      genre: 'Fantasy',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780747532699-L.jpg',
      writer: w.rowling._id,
      salesCount: 98,
    },
    {
      title: 'ক্ষীরের পুতুল',
      description:
        'প্রথম অধ্যায়: দুয়োরানীর গল্প।\n\nঅবনীন্দ্রনাথ ঠাকুরের রূপকথা ও কল্পনার জাদুতে ভরা বাংলা কিশোর সাহিত্যের অমর সৃষ্টি।',
      price: 6.5,
      genre: 'Fantasy',
      coverImage: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=600&q=80',
      writer: w.abanindranath._id,
      salesCount: 41,
    },
    {
      title: 'ঠাকুরমার ঝুলি',
      description:
        'কলাবতী রাজকন্যা ও নীলকমল-লালকমল।\n\nবাংলার চিরায়ত রূপকথা, রাক্ষস-খোক্কস আর রাজপুত্রদের জাদুকরী গল্পের অমর সংকলন।',
      price: 7.5,
      genre: 'Fantasy',
      coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&q=80',
      writer: w.dakshinaranjan._id,
      salesCount: 52,
    },

    // Horror
    {
      title: 'Dracula',
      description:
        'Jonathan Harker’s Journal.\n\nSolicitor Jonathan Harker travels to Transylvania to finalize a real estate transaction for Count Dracula, unleashing an ancient terror.',
      price: 9.99,
      genre: 'Horror',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780141439846-L.jpg',
      writer: w.stoker._id,
      salesCount: 60,
    },
    {
      title: 'The Shining',
      description:
        'Chapter 1: Job Interview.\n\nJack Torrance takes a winter caretaker job at the isolated Overlook Hotel, where dark forces awaken inside the snowbound halls.',
      price: 12.99,
      genre: 'Horror',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780307743657-L.jpg',
      writer: w.king._id,
      salesCount: 77,
    },
    {
      title: 'নিশীথিনী',
      description:
        'প্রথম অধ্যায়: অন্ধকারের ডাক।\n\nমিসির আলি সিরিজের এক রোমাঞ্চকর ও গা ছমছমে মনস্তাত্ত্বিক ভৌতিক উপন্যাস।',
      price: 8.99,
      genre: 'Horror',
      coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&q=80',
      writer: w.humayun._id,
      salesCount: 73,
    },
    {
      title: 'ভূত সমগ্র',
      description:
        'প্রথম গল্প: গোঁসাইবাগানের ভূত।\n\nশীর্ষেন্দু মুখোপাধ্যায়ের অদ্ভুত, হাস্যরসাত্মক ও রোমাঞ্চকর সব ভূতের গল্পের সমগ্র।',
      price: 9.5,
      genre: 'Horror',
      coverImage: 'https://images.unsplash.com/photo-1510172951991-856a654063f9?w=600&q=80',
      writer: w.shirshendu._id,
      salesCount: 46,
    },

    // Thriller
    {
      title: 'Gone Girl',
      description:
        'Part One: Boy Loses Girl.\n\nOn the morning of their fifth wedding anniversary, Nick Dunne’s wife Amy vanishes—turning a small town into a media frenzy of dark secrets.',
      price: 13.5,
      genre: 'Thriller',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780307588371-L.jpg',
      writer: w.flynn._id,
      salesCount: 69,
    },
    {
      title: 'The Silent Patient',
      description:
        'Prologue: Alicia Berenson.\n\nFamous painter Alicia Berenson shoots her husband and never speaks another word—until psychotherapist Theo Faber becomes obsessed with uncovering why.',
      price: 12.99,
      genre: 'Thriller',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9781250301697-L.jpg',
      writer: w.michaelides._id,
      salesCount: 75,
    },
    {
      title: 'জাল',
      description:
        'প্রথম অধ্যায়: অদৃশ্য ফাঁদ।\n\nমোহাম্মদ নাজিম উদ্দিনের শ্বাসরুদ্ধকর থ্রিলার—যেখানে একের পর এক সূত্র পাঠককে নিয়ে যায় অপ্রত্যাশিত এক পরিণতির দিকে।',
      price: 8.99,
      genre: 'Thriller',
      coverImage: 'https://images.unsplash.com/photo-1490633874781-1c63cc424610?w=600&q=80',
      writer: w.nazim._id,
      salesCount: 51,
    },
    {
      title: 'রবীন্দ্রনাথ এখানে কখনও খেতে আসেননি',
      description:
        'প্রথম পরিচ্ছেদ: সুন্দরপুর।\n\nরহস্যময়ী মুসকান জুবেরী ও সুন্দরপুরের এক অদ্ভুত রেস্তোরাঁকে ঘিরে বাংলা সাহিত্যের তুমুল জনপ্রিয় সাইকোলজিক্যাল থ্রিলার।',
      price: 9.99,
      genre: 'Thriller',
      coverImage: 'https://images.unsplash.com/photo-1526243741027-444d633d7365?w=600&q=80',
      writer: w.nazim._id,
      salesCount: 66,
    },

    // Non-Fiction
    {
      title: 'Educated',
      description:
        'Part One: Buck’s Peak.\n\nBorn to survivalists in the mountains of Idaho, Tara Westover sets foot in a classroom for the first time at age seventeen and transforms her life through education.',
      price: 13.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780399590504-L.jpg',
      writer: w.westover._id,
      salesCount: 61,
    },
    {
      title: 'Sapiens',
      description:
        'Part One: The Cognitive Revolution.\n\nYuval Noah Harari traces how Homo sapiens evolved from an insignificant ape to the rulers of planet Earth.',
      price: 15.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg',
      writer: w.harari._id,
      salesCount: 83,
    },
    {
      title: 'অসমাপ্ত আত্মজীবনী',
      description:
        'ভূমিকা: কারাগারের রোজনামচা ও স্মৃতিকথা।\n\nজাতির পিতা বঙ্গবন্ধু শেখ মুজিবুর রহমানের নিজের হাতে লেখা ১৯৫৫ সাল পর্যন্ত রাজনৈতিক ও পারিবারিক জীবনের প্রামাণ্য আত্মজীবনী।',
      price: 10.0,
      genre: 'Non-Fiction',
      coverImage: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80',
      writer: w.mujibur._id,
      salesCount: 71,
    },
    {
      title: 'একাত্তরের দিনগুলি',
      description:
        'মার্চ ১৯৭১: ঢাকা।\n\n১৯৭১ সালের মুক্তিযুদ্ধের নয় মাসের অবরুদ্ধ ঢাকার প্রতিদিনের অভিজ্ঞতা, বেদনা ও সংগ্রামের অনন্য দিনলিপি।',
      price: 9.5,
      genre: 'Non-Fiction',
      coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80',
      writer: w.jahanara._id,
      salesCount: 64,
    },

    // Existing Self-Help / Classics
    {
      title: 'Dark Psychology and Manipulation',
      description:
        'Chapter 1: Foundations of Covert Influence.\n\nAn exploration of psychological persuasion, emotional triggers, and how to recognize and defend against manipulation in everyday life.',
      price: 12.99,
      genre: 'Non-Fiction',
      coverImage: 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=600&q=80',
      writer: w.william._id,
      salesCount: 58,
    },
    {
      title: 'The 7 Habits of Highly Effective People',
      description:
        'Part 1: Paradigms and Principles.\n\nStephen R. Covey outlines a timeless framework for personal and interpersonal effectiveness.',
      price: 14.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780743269513-L.jpg',
      writer: w.covey._id,
      salesCount: 72,
    },
    {
      title: 'The Power of Positive Thinking',
      description:
        'Chapter 1: Believe in Yourself.\n\nPractical mental habits for overcoming self-doubt and cultivating steady inner confidence.',
      price: 11.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780743234801-L.jpg',
      writer: w.peale._id,
      salesCount: 49,
    },
    {
      title: 'Atomic Habits',
      description:
        'Chapter 1: The Surprising Power of Tiny Habits.\n\nA proven blueprint for forming good habits, breaking bad ones, and mastering tiny behaviors.',
      price: 15.99,
      genre: 'Non-Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
      writer: w.clear._id,
      salesCount: 81,
    },
    {
      title: 'The Alchemist',
      description:
        'Part One: The Shepherd’s Dream.\n\nSantiago journeys from Spain to the Egyptian pyramids in pursuit of his Personal Legend.',
      price: 10.99,
      genre: 'Fiction',
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg',
      writer: w.coelho._id,
      salesCount: 68,
    },
  ];

  let insertedCount = 0;
  for (const item of catalog) {
    const exists = await Ebook.findOne({ title: item.title });
    if (!exists) {
      await Ebook.create({
        ...item,
        status: 'published',
        availability: 'available',
        isFeatured: false,
      });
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
