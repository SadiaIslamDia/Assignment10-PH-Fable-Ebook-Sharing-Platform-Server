# Fable – Ebook Sharing Platform (Server)

Backend REST API for **Fable**, a digital ebook sharing and publishing platform built with Express.js, MongoDB, Mongoose, JWT authentication, Stripe Checkout, and Nodemailer.

## Live URL
- **API Base URL:** https://assignment10-ph-fable-ebook-sharing.vercel.app
- **Client App:** https://assignment10-ph-fable-ebook-sharing-zeta.vercel.app

## Key Features
- **Authentication & Role-Based Access Control:** Email/password registration & login with `bcryptjs` and 7-day JWTs, Google OAuth token exchange (for BetterAuth), and post-registration role selection (`user`, `writer`, `admin`).
- **Ebook Management & Discovery:** Full CRUD for writers and admins, publish/unpublish toggling, search by title/writer, genre/price/availability filtering, sorting, and pagination.
- **Content Protection:** Public read-only preview on ebook details; full ebook content unlocked only for verified purchasers, the author, or admin.
- **Stripe Checkout & Transactions:** Ebook purchase sessions, one-time writer verification fee sessions, session verification, and full transaction ledger.
- **Bookmarks & Wishlist:** Per-user saved ebooks and wishlist management.
- **Admin Analytics:** Platform totals (users, writers, sold ebooks, revenue), monthly sales aggregation, and genre distribution data.
- **Email Notifications:** Simulated purchase and verification receipts via Nodemailer (Ethereal).

## NPM Packages Used
- `express` – Web framework
- `mongoose` – MongoDB ODM
- `bcryptjs` – Password hashing
- `jsonwebtoken` – JWT authentication
- `cors` – Cross-origin resource sharing
- `dotenv` – Environment variable configuration
- `stripe` – Stripe Checkout & payment verification
- `nodemailer` – Simulated email notifications
- `nodemon` (dev) – Local development auto-reload

## Environment Variables
Create a `.env` file in the `server` root based on `.env.example`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
IMGBB_API_KEY=your_imgbb_api_key
ADMIN_EMAIL=admin@fable.com
ADMIN_PASSWORD=Admin@123
```

## Running Locally
```bash
npm install
npm run dev
```

## Default Admin Credentials
- **Email:** `admin@fable.com`
- **Password:** `Admin@123`
