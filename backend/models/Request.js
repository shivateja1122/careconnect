const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    quantity: { type: Number, default: null },
    urgencyLevel: { type: String, enum: ['low', 'medium', 'high'], lowercase: true, default: 'medium' },
    location: { type: String, default: '' },
    imageURL: { type: String, default: '' },
    status: { type: String, enum: ['open', 'in_progress', 'fulfilled', 'expired'], default: 'open' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Request', requestSchema);
