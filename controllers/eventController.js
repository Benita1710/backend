// controllers/eventController.js
const Event = require('../models/eventModel');
const User = require('../models/userModel');

// GET /api/events/ -> fetch all events
exports.getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json({ status: 'success', message: 'Events fetched', data: events });
  } catch (error) {
    next(error);
  }
};

// POST /api/events/add -> admin adds new event
exports.addEvent = async (req, res, next) => {
  try {
    const { name, description, category, date, location, type, maxTeamSize, fee } = req.body;
    if (!name || !date || !type) {
      return res.status(400).json({ status: 'error', message: 'Name, date and type are required' });
    }

    const event = await Event.create({
      name,
      description,
      category,
      date,
      location,
      type,
      maxTeamSize: type === 'team' ? maxTeamSize || 5 : 1,
      fee: fee || 0
    });

    res.status(201).json({ status: 'success', message: 'Event created', data: event });
  } catch (error) {
    next(error);
  }
};

// PUT /api/events/edit/:id -> admin edits event
exports.editEvent = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const update = req.body;
    const event = await Event.findByIdAndUpdate(eventId, update, { new: true });
    if (!event) return res.status(404).json({ status: 'error', message: 'Event not found' });

    res.json({ status: 'success', message: 'Event updated', data: event });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/events/delete/:id -> admin deletes event
exports.deleteEvent = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const event = await Event.findByIdAndDelete(eventId);
    if (!event) return res.status(404).json({ status: 'error', message: 'Event not found' });

    // optionally remove references from users' registeredEvents
    await User.updateMany(
      { registeredEvents: eventId },
      { $pull: { registeredEvents: eventId } }
    );

    res.json({ status: 'success', message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};
