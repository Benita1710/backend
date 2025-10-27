// models/passModel.js
const mongoose = require('mongoose');

const passSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  passType: { type: String, enum: ['regular', 'VIP'], default: 'regular' },
  price: { type: Number, required: true },
  dateIssued: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Pass', passSchema);
