const Event = require('../models/Event');

exports.getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.find().populate('createdBy', 'name email');
    res.json({ success: true, count: events.length, data: events });
  } catch (error) {
    next(error);
  }
};

exports.getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    res.json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

exports.createEvent = async (req, res, next) => {
  try {
    const { title, description, location, date, time, price, totalSeats, imageUrl } = req.body;

    if (!title || !description || !location || !date || !time || price == null || totalSeats == null) {
      return res.status(400).json({ success: false, message: 'All event fields are required' });
    }

    const event = await Event.create({
      title,
      description,
      location,
      date,
      time,
      price,
      totalSeats,
      availableSeats: totalSeats,
      imageUrl,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const updateFields = req.body;

    if (updateFields.totalSeats != null) {
      const seatDifference = updateFields.totalSeats - event.totalSeats;
      event.availableSeats = Math.max(0, event.availableSeats + seatDifference);
    }

    Object.assign(event, updateFields);
    await event.save();

    res.json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
};
