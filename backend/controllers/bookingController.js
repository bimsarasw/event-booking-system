const Booking = require('../models/Booking');
const Event = require('../models/Event');

exports.getBookingsForUser = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event')
      .populate('user', 'name email');

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('event')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (!booking.user.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

exports.createBooking = async (req, res, next) => {
  try {
    const { eventId, quantity } = req.body;

    if (!eventId || quantity == null) {
      return res.status(400).json({ success: false, message: 'Event ID and quantity are required' });
    }

    if (quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.availableSeats < quantity) {
      return res.status(400).json({ success: false, message: 'Not enough available seats' });
    }

    event.availableSeats -= quantity;
    await event.save();

    const booking = await Booking.create({
      user: req.user._id,
      event: event._id,
      quantity,
      totalPrice: event.price * quantity,
      status: 'confirmed',
    });

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

exports.updateBooking = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const booking = await Booking.findById(req.params.id).populate('event');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (!booking.user.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Cannot update a cancelled booking' });
    }

    if (quantity == null || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const event = await Event.findById(booking.event._id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Associated event not found' });
    }

    const difference = quantity - booking.quantity;
    if (difference > 0 && event.availableSeats < difference) {
      return res.status(400).json({ success: false, message: 'Not enough available seats for update' });
    }

    event.availableSeats -= difference;
    if (event.availableSeats < 0) {
      return res.status(400).json({ success: false, message: 'Available seats cannot be negative' });
    }

    booking.quantity = quantity;
    booking.totalPrice = event.price * quantity;
    await booking.save();
    await event.save();

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (!booking.user.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    const event = await Event.findById(booking.event._id);
    if (event) {
      event.availableSeats += booking.quantity;
      await event.save();
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

exports.deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (!booking.user.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this booking' });
    }

    if (booking.status === 'confirmed') {
      const event = await Event.findById(booking.event);
      if (event) {
        event.availableSeats += booking.quantity;
        await event.save();
      }
    }

    await booking.deleteOne();
    res.json({ success: true, message: 'Booking deleted successfully' });
  } catch (error) {
    next(error);
  }
};
