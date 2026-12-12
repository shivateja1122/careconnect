const express = require('express');
const mongoose = require('mongoose');
const Request = require('../models/Request');
const { serializeRequest } = require('../utils/serializers');

const router = express.Router();

// POST /api/requests - Create a new request
router.post('/', async (req, res) => {
  const { orgId, category, title, description, quantity, urgencyLevel, location, imageURL } = req.body || {};

  if (!orgId || !category || !title || !description || !urgencyLevel) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: orgId, category, title, description, urgencyLevel',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(orgId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid orgId',
    });
  }

  try {
    const created = await Request.create({
      orgId,
      category,
      title,
      description,
      quantity: quantity !== undefined && quantity !== '' ? Number(quantity) : null,
      urgencyLevel,
      location: location || '',
      imageURL: imageURL || '',
    });

    const populated = await created.populate('orgId', 'name location');

    return res.status(201).json({
      success: true,
      message: 'Request created successfully',
      data: serializeRequest(populated),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create request',
    });
  }
});

// GET /api/requests - Fetch all requests with organization details
router.get('/', async (_req, res) => {
  try {
    const requests = await Request.find()
      .populate('orgId', 'name location')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      message: 'Requests fetched successfully',
      data: requests.map(serializeRequest),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch requests',
    });
  }
});

// DELETE /api/requests/:id - Delete a request
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid request id' });
  }

  try {
    const deleted = await Request.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    return res.json({ success: true, message: 'Request deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete request' });
  }
});

module.exports = router;
