// controllers/registrationController.js
const Event = require('../models/eventModel');
const User = require('../models/userModel');

/**
 * POST /api/registration/solo
 * body: { eventId }
 * user must have pass
 */
exports.registerSolo = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { eventId } = req.body;
    if (!eventId) return res.status(400).json({ status: 'error', message: 'eventId required' });

    // Check pass
    const user = await User.findById(userId);
    if (!user.hasPass) {
      return res.status(403).json({ status: 'error', message: 'You must buy a fest pass first' });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ status: 'error', message: 'Event not found' });

    if (event.type !== 'solo') {
      return res.status(400).json({ status: 'error', message: 'This event is not for solo registration' });
    }

    // check if already registered
    const already = event.registeredUsers.some(entry => entry.user && entry.user.equals(userId));
    if (already) {
      return res.status(400).json({ status: 'error', message: 'Already registered' });
    }

    // add registration
    event.registeredUsers.push({ user: userId });
    await event.save();

    // add event to user's registeredEvents
    if (!user.registeredEvents.includes(event._id)) {
      user.registeredEvents.push(event._id);
      await user.save();
    }

    res.json({ status: 'success', message: 'Registered successfully (solo)', data: { eventId: event._id } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/registration/team
 * body: { eventId, teamName, members: [{name,email,studentId}], leaderIsUser: true|false }
 *
 * leaderIsUser indicates whether the requesting user is the team leader (usually true)
 */
exports.registerTeam = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { eventId, teamName, members } = req.body;

    if (!eventId || !teamName || !members || !Array.isArray(members)) {
      return res.status(400).json({ status: 'error', message: 'eventId, teamName and members[] are required' });
    }

    const user = await User.findById(userId);
    if (!user.hasPass) {
      return res.status(403).json({ status: 'error', message: 'You must buy a fest pass first' });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ status: 'error', message: 'Event not found' });

    if (event.type !== 'team') {
      return res.status(400).json({ status: 'error', message: 'This event is not a team event' });
    }

    // Ensure team size within limit (including leader)
    const totalTeamSize = 1 + members.length; // leader + members
    if (totalTeamSize > event.maxTeamSize) {
      return res.status(400).json({ status: 'error', message: `Team exceeds max size of ${event.maxTeamSize}` });
    }

    // check if this user already registered (either solo or leader)
    const already = event.registeredUsers.some(entry => (entry.leader && entry.leader.equals(userId)) || (entry.user && entry.user.equals(userId)));
    if (already) {
      return res.status(400).json({ status: 'error', message: 'You already have a registration in this event' });
    }

    // create team registration
    const teamEntry = {
      leader: userId,
      teamName,
      members
    };

    event.registeredUsers.push(teamEntry);
    await event.save();

    // add event to user's registeredEvents
    if (!user.registeredEvents.includes(event._id)) {
      user.registeredEvents.push(event._id);
      // save team details to user's teamDetails (optional, for leader)
      user.teamDetails = { teamName, members };
      await user.save();
    }

    res.json({ status: 'success', message: 'Team registered successfully', data: { eventId: event._id, teamName } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/registration/my-events -> list events user is registered in (with event details)
 */
exports.getMyEvents = async (req, res, next) => {
  try {
    const userId = req.user._id;
    // populate user's registeredEvents
    const user = await User.findById(userId).populate({
      path: 'registeredEvents',
      model: 'Event'
    });

    res.json({ status: 'success', message: 'Fetched registered events', data: user.registeredEvents });
  } catch (error) {
    next(error);
  }
};
