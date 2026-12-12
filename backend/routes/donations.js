const express = require('express');
const mongoose = require('mongoose');
const Donation = require('../models/Donation');
const { serializeDonation } = require('../utils/serializers');

const router = express.Router();

// POST /api/donations - Create a new donation
router.post('/', async (req, res) => {
  const { requestId, donorId, donationType, amount, quantity, message, status } = req.body || {};

  if (!requestId || !donorId || !donationType) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: requestId, donorId, donationType',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(requestId) || !mongoose.Types.ObjectId.isValid(donorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid requestId or donorId',
    });
  }

  try {
    const created = await Donation.create({
      requestId,
      donorId,
      donationType,
      amount: amount !== undefined && amount !== '' ? Number(amount) : null,
      quantity: quantity !== undefined && quantity !== '' ? Number(quantity) : null,
      message: message || '',
      status: status || 'pending',
    });

    const populated = await created.populate([
      { path: 'requestId', select: 'title description category orgId' },
      { path: 'donorId', select: 'name email' },
    ]);

    return res.status(201).json({
      success: true,
      message: 'Donation created successfully',
      data: serializeDonation(populated),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create donation',
    });
  }
});

// GET /api/donations - Fetch all donations
router.get('/', async (_req, res) => {
  try {
    const donations = await Donation.find()
      .populate('requestId', 'title description category orgId')
      .populate('donorId', 'name email')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      message: 'Donations fetched successfully',
      data: donations.map(serializeDonation),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch donations',
    });
  }
});

// PUT or PATCH /api/donations/:id - Update donation status
async function handleStatusUpdate(req, res) {
  const donationId = req.params.id || req.body?.donationId;
  const status = req.body?.status;

  if (!donationId || !status) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: donationId, status',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(donationId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid donationId',
    });
  }

  const normalized = String(status).toLowerCase();
  if (!['pending', 'confirmed', 'completed'].includes(normalized)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid status value',
    });
  }

  try {
    const updated = await Donation.findByIdAndUpdate(
      donationId,
      { status: normalized },
      { new: true }
    )
      .populate('requestId', 'title description category orgId')
      .populate('donorId', 'name email');

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found',
      });
    }

    return res.json({
      success: true,
      message: 'Donation status updated',
      data: serializeDonation(updated),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update donation status',
    });
  }
}

router.put('/:id', handleStatusUpdate);
router.patch('/:id', handleStatusUpdate);

module.exports = router;
