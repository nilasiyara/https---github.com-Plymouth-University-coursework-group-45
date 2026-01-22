import express from "express";
import {
  createBooking,
  getAllBookings,
  cancelBooking,
  completeBooking,
  getBookingsByRoom,
  getMyBookings,
  updateBooking
} from "../controllers/booking.controller.js";
// You can remove 'admin' from imports if you aren't using it for exclusive routes
import { protect, staff } from "../middleware/auth.middleware.js";

const router = express.Router();

// Create a new booking
router.post("/", protect, createBooking);

// Get logged-in user's bookings (Allow staff to see their own bookings too)
router.get("/mybookings", protect, getMyBookings);

router.get("/room/:roomId", getBookingsByRoom);

// --- FIX HERE ---
// Remove 'admin'. Use ONLY 'staff'.
// The 'staff' middleware allows Admin, Manager, and Receptionist.
router.get("/", protect, staff, getAllBookings);

// Update Booking (Edit)
router.put("/:id", protect, staff, updateBooking);

// Cancel a booking
router.put("/:id/cancel", protect, cancelBooking);

// --- FIX HERE TOO ---
// If you want Staff/Managers to complete bookings, remove 'admin' here too.
router.put("/:id/complete", protect, staff, completeBooking);

export default router;