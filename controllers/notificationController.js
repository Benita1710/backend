// controllers/notificationController.js
const Notification = require('../models/notificationModel');
const User = require('../models/userModel');

/**
 * POST /api/notifications/send
 * body: { title, message, receiver } 
 * receiver: "all" OR array of userIds OR single userId
 * Admin-only route
 */
exports.sendNotification = async (req, res, next) => {
  try {
    const senderId = req.user._id; // admin id
    const { title, message, receiver } = req.body;

    if (!title || !message || !receiver) {
      return res.status(400).json({ status: 'error', message: 'title, message and receiver are required' });
    }

    let receiversArray = [];

    if (receiver === 'all') {
      receiversArray = ['all'];
    } else if (typeof receiver === 'string') {
      receiversArray = [receiver];
    } else if (Array.isArray(receiver)) {
      receiversArray = receiver;
    } else {
      return res.status(400).json({ status: 'error', message: 'Invalid receiver format' });
    }

    // optional: validate provided userIds exist (unless 'all')
    if (!receiversArray.includes('all')) {
      const uniqueIds = [...new Set(receiversArray)];
      const existingUsers = await User.find({ _id: { $in: uniqueIds } }).select('_id');
      const foundIds = existingUsers.map(u => u._id.toString());
      // identify invalid ids
      const invalid = uniqueIds.filter(id => !foundIds.includes(id));
      if (invalid.length) {
        return res.status(400).json({ status: 'error', message: `Invalid userIds in receiver: ${invalid.join(', ')}` });
      }
    }

    const notification = await Notification.create({
      title,
      message,
      sender: senderId,
      receiver: receiversArray
    });

    res.status(201).json({ status: 'success', message: 'Notification sent', data: notification });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/notifications/ -> get notifications for logged-in user
 * returns notifications where receiver contains 'all' OR contains the user's id
 */
exports.getNotificationsForUser = async (req, res, next) => {
  try {
    const userId = req.user._id.toString();
    const notifications = await Notification.find({
      $or: [
        { receiver: 'all' },
        { receiver: userId }
      ]
    }).sort({ date: -1 });

    res.json({ status: 'success', message: 'Notifications fetched', data: notifications });
  } catch (error) {
    next(error);
  }
};
