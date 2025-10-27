// controllers/passController.js
const Pass = require('../models/passModel');
const User = require('../models/userModel');

/**
 * POST /api/pass/buy -> buy a fest pass (user only)
 * expects: { passType: 'regular'|'VIP', price: Number }
 */
exports.buyPass = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { passType, price } = req.body;

    if (!passType || !price) {
      return res.status(400).json({ status: 'error', message: 'passType and price are required' });
    }

    // If user already has a pass, block or update. Here we block duplicate purchases.
    const existing = await Pass.findOne({ userId });
    if (existing) {
      return res.status(400).json({ status: 'error', message: 'User already has a pass' });
    }

    const pass = await Pass.create({ userId, passType, price });
    await User.findByIdAndUpdate(userId, { hasPass: true });

    res.status(201).json({ status: 'success', message: 'Pass bought successfully', data: pass });
  } catch (error) {
    next(error);
  }
};

// GET /api/pass/status -> checks if user has valid pass
exports.checkStatus = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const pass = await Pass.findOne({ userId });
    if (!pass) {
      return res.json({ status: 'success', message: 'No pass found', data: { hasPass: false } });
    }
    res.json({ status: 'success', message: 'Pass found', data: { hasPass: true, pass } });
  } catch (error) {
    next(error);
  }
};
