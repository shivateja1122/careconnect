const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Request', required: true },
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    donationType: { type: String, enum: ['money', 'item'], lowercase: true, required: true },
    amount: { type: Number, default: null },
    quantity: { type: Number, default: null },
    message: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'confirmed', 'completed'], lowercase: true, default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Donation', donationSchema);
