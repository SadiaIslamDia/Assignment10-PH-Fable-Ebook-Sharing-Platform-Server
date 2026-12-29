const express = require('express');
const Stripe = require('stripe');
const Ebook = require('../models/Ebook');
const Purchase = require('../models/Purchase');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { sendEmailNotification } = require('../utils/email');

const router = express.Router();

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.includes('your_stripe')) {
    return null;
  }
  return new Stripe(key);
}

// POST /api/payments/create-checkout-session
router.post('/create-checkout-session', protect, async (req, res, next) => {
  try {
    const { ebookId } = req.body;
    const ebook = await Ebook.findById(ebookId).populate('writer', 'name email');

    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }

    if (ebook.writer._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot purchase your own ebook' });
    }

    const alreadyPurchased = await Purchase.findOne({
      ebook: ebook._id,
      buyer: req.user._id,
      status: 'completed',
    });

    if (alreadyPurchased) {
      return res.status(400).json({ message: 'You have already purchased this ebook' });
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const stripe = getStripe();

    if (!stripe) {
      return res.status(503).json({
        message: 'Stripe is not configured on the server. Add STRIPE_SECRET_KEY to .env.',
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: req.user.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: ebook.title,
              description: `Ebook by ${ebook.writer.name}`,
              images: ebook.coverImage ? [ebook.coverImage] : [],
            },
            unit_amount: Math.round(ebook.price * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        type: 'purchase',
        ebookId: ebook._id.toString(),
        buyerId: req.user._id.toString(),
      },
      success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/ebooks/${ebook._id}`,
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    next(error);
  }
});

// POST /api/payments/writer-verification-session
router.post('/writer-verification-session', protect, authorize('writer'), async (req, res, next) => {
  try {
    if (req.user.isVerifiedWriter) {
      return res.status(400).json({ message: 'Your writer account is already verified' });
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const stripe = getStripe();

    if (!stripe) {
      return res.status(503).json({
        message: 'Stripe is not configured on the server. Add STRIPE_SECRET_KEY to .env.',
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: req.user.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Fable Writer Verification Fee',
              description: 'One-time verification fee to unlock writer publishing privileges',
            },
            unit_amount: 1500, // $15.00
          },
          quantity: 1,
        },
      ],
      metadata: {
        type: 'publishing_fee',
        userId: req.user._id.toString(),
      },
      success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/dashboard/writer`,
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    next(error);
  }
});

// POST /api/payments/verify-session
router.post('/verify-session', protect, async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ message: 'Stripe session ID is required' });
    }

    const stripe = getStripe();
    if (!stripe) {
      return res.status(503).json({ message: 'Stripe is not configured' });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ message: 'Payment has not been completed' });
    }

    const existingTx = await Transaction.findOne({ transactionId: session.id });
    if (existingTx) {
      return res.json({
        verified: true,
        type: existingTx.type,
        ebookId: existingTx.ebook,
        message: 'Payment already recorded',
      });
    }

    const { type } = session.metadata;

    if (type === 'publishing_fee') {
      const user = await User.findById(session.metadata.userId);
      if (user) {
        user.isVerifiedWriter = true;
        await user.save();

        await Transaction.create({
          transactionId: session.id,
          type: 'publishing_fee',
          user: user._id,
          userEmail: user.email,
          amount: (session.amount_total || 1500) / 100,
          status: 'completed',
        });

        await sendEmailNotification({
          to: user.email,
          subject: 'Fable Writer Verification Confirmed',
          text: `Hi ${user.name}, your one-time writer verification payment of $15.00 was successful. You can now publish ebooks on Fable!`,
        });
      }

      return res.json({ verified: true, type: 'publishing_fee' });
    }

    // Ebook purchase flow
    const { ebookId, buyerId } = session.metadata;
    const ebook = await Ebook.findById(ebookId);
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }

    const amount = (session.amount_total || Math.round(ebook.price * 100)) / 100;

    await Purchase.create({
      ebook: ebook._id,
      buyer: buyerId,
      writer: ebook.writer,
      amount,
      stripeSessionId: session.id,
      status: 'completed',
    });

    ebook.availability = 'sold';
    ebook.salesCount += 1;
    await ebook.save();

    await Transaction.create({
      transactionId: session.id,
      type: 'purchase',
      user: buyerId,
      userEmail: req.user.email,
      ebook: ebook._id,
      amount,
      status: 'completed',
    });

    await sendEmailNotification({
      to: req.user.email,
      subject: `Receipt: "${ebook.title}" on Fable`,
      text: `Thank you for purchasing "${ebook.title}" for $${amount.toFixed(2)}. You can now read the full ebook in your Fable library!`,
    });

    res.json({ verified: true, type: 'purchase', ebookId: ebook._id });
  } catch (error) {
    next(error);
  }
});

// GET /api/payments/my-purchases
router.get('/my-purchases', protect, async (req, res, next) => {
  try {
    const purchases = await Purchase.find({ buyer: req.user._id, status: 'completed' })
      .populate({
        path: 'ebook',
        select: 'title coverImage price genre availability',
      })
      .populate('writer', 'name email')
      .sort({ createdAt: -1 });

    res.json({ purchases });
  } catch (error) {
    next(error);
  }
});

// GET /api/payments/writer-sales
router.get('/writer-sales', protect, authorize('writer', 'admin'), async (req, res, next) => {
  try {
    const sales = await Purchase.find({ writer: req.user._id, status: 'completed' })
      .populate('ebook', 'title price')
      .populate('buyer', 'name email')
      .sort({ createdAt: -1 });

    res.json({ sales });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
