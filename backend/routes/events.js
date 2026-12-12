const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const { serializeEvent } = require('../utils/serializers');

const router = express.Router();

// POST /api/events - Create a new event
router.post('/', async (req, res) => {
  const { creatorId, title, description, date, location, imageURL } = req.body || {};

  if (!creatorId || !title || !description || !date) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: creatorId, title, description, date',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(creatorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid creatorId',
    });
  }

  try {
    const created = await Event.create({
      creatorId,
      title,
      description,
      date: new Date(date),
      location: location || '',
      imageURL: imageURL || '',
    });

    const populated = await created.populate([
      { path: 'creatorId', select: 'name location' },
      { path: 'participants', select: 'name role' },
    ]);

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: serializeEvent(populated),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create event',
    });
  }
});

// GET /api/events - Fetch all events
router.get('/', async (_req, res) => {
  try {
    const events = await Event.find()
      .populate('creatorId', 'name location')
      .populate('participants', 'name role')
      .sort({ date: 1, createdAt: -1 });

    return res.json({
      success: true,
      message: 'Events fetched successfully',
      data: events.map(serializeEvent),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch events',
    });
  }
});

// GET /api/events/:id - Fetch single event details
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid event id' });
  }

  try {
    const event = await Event.findById(id)
      .populate('creatorId', 'name location')
      .populate('participants', 'name role');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    return res.json({
      success: true,
      data: serializeEvent(event),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch event' });
  }
});

// POST /api/events/:id/join - Join an event
router.post('/:id/join', async (req, res) => {
  const eventId = req.params.id;
  const { userId } = req.body || {};

  if (!userId || !mongoose.Types.ObjectId.isValid(eventId) || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({
      success: false,
      message: 'Valid eventId and userId are required',
    });
  }

  try {
    const event = await Event.findByIdAndUpdate(
      eventId,
      { $addToSet: { participants: userId } },
      { new: true }
    ).populate('participants', 'name role');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    return res.json({
      success: true,
      message: 'Joined event successfully',
      data: event.participants.map((p) => ({
        id: String(p._id),
        userId: String(p._id),
        name: p.name,
        role: p.role,
      })),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to join event' });
  }
});

// GET /api/events/:id/participants - List participants for an event
router.get('/:id/participants', async (req, res) => {
  const eventId = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    return res.status(400).json({ success: false, message: 'Invalid eventId' });
  }

  try {
    const event = await Event.findById(eventId).populate('participants', 'name role');
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const participants = (event.participants || []).map((p) => ({
      id: String(p._id),
      userId: String(p._id),
      name: p.name,
      role: p.role,
    }));

    return res.json({ success: true, data: participants });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch participants' });
  }
});

module.exports = router;
