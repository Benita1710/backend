// models/notificationModel.js
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  date: { type: Date, default: Date.now },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin id
  // receiver: array of userIds or special value "all"
  receiver: [{ type: String, required: true }] // store "all" or string userIds
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
