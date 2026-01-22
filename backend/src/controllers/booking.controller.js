import Booking from "../model/Booking.model.js";
import Room from "../model/Room.model.js";
import Service from "../model/Service.model.js";
import { getIO } from "../config/socket.js";

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
  try {
    const { room, services, checkIn, checkOut } = req.body;
    const userId = req.user.id;

    // Find room and check availability
    const roomData = await Room.findById(room);
    if (!roomData || roomData.status !== "Available") {
      return res.status(400).json({ message: "Room not available" });
    }

    // Calculate number of nights
    const nights = Math.ceil(
      (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)
    );
    if (nights <= 0) {
      return res.status(400).json({ message: "Invalid check-in/check-out dates" });
    }

    let totalPrice = roomData.price * nights;

    // Calculate services price
    const validServices = [];
    if (services && services.length > 0) {
      for (let s of services) {
        const serviceData = await Service.findById(s.service);
        if (!serviceData || !serviceData.isAvailable) {
          return res.status(400).json({ message: `Service not available: ${s.service}` });
        }
        totalPrice += serviceData.price * (s.quantity || 1);
        validServices.push({
          service: serviceData._id,
          quantity: s.quantity || 1
        });
      }
    }

    // Create booking
    const booking = await Booking.create({
      user: userId,
      room: roomData._id,
      services: validServices,
      checkIn,
      checkOut,
      totalPrice
    });



    // 🔔 Emit Socket.io event
    getIO().emit("new-booking", {
      bookingId: booking._id,
      room: roomData.roomNumber,
      totalPrice
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/mybookings
// @access  Private
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate("room", "roomNumber type price images")
      .populate("services.service", "name price")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("room", "roomNumber type price status")
      .populate("services.service", "name price description");

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update a booking
// @route   PUT /api/bookings/:id
// @access  Private/Admin/Staff
export const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Allow updates to checkIn, checkOut, status
    const { checkIn, checkOut, status } = req.body;

    if (checkIn) booking.checkIn = checkIn;
    if (checkOut) booking.checkOut = checkOut;
    if (status) booking.status = status;

    // Recalculate price if dates changed? 
    // For now, let's just save the changes. 
    // In a real app, we might need complex logic here.

    await booking.save();

    res.json({ success: true, booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private/User
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Update booking status
    booking.status = "Cancelled";
    await booking.save();

    // Update room status to Available
    await Room.findByIdAndUpdate(booking.room, { status: "Available" });

    // 🔔 Emit Socket.io event
    getIO().emit("booking-cancelled", {
      bookingId: booking._id,
      room: booking.room
    });

    res.json({ success: true, message: "Booking cancelled", bookingId: booking._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Complete a booking
// @route   PUT /api/bookings/:id/complete
// @access  Private/Admin
export const completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = "Completed";
    await booking.save();

    // Update room status to Available
    await Room.findByIdAndUpdate(booking.room, { status: "Available" });

    getIO().emit("booking-completed", { bookingId: booking._id, room: booking.room });

    res.json({ success: true, message: "Booking marked as completed", bookingId: booking._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};
// @desc    Get all bookings for a specific room (For Calendar)
// @route   GET /api/bookings/room/:roomId
// @access  Public (or Private depending on your needs)
export const getBookingsByRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    // Find bookings for this room that are NOT cancelled
    // We only need the dates to block the calendar
    const bookings = await Booking.find({
      room: roomId,
      status: { $ne: "Cancelled" }
    }).select("checkIn checkOut status");

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};