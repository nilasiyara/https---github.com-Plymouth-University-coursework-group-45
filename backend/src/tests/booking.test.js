import { jest } from '@jest/globals';

// =================================================================
// 1. DEFINE MOCKS (Must happen BEFORE imports)
// =================================================================

// Mock Booking Model
jest.unstable_mockModule("../model/Booking.model.js", () => ({
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
  }
}));

// Mock Room Model
jest.unstable_mockModule("../model/Room.model.js", () => ({
  default: {
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findOne: jest.fn(),
  }
}));

// Mock Service Model
jest.unstable_mockModule("../model/Service.model.js", () => ({
  default: {
    findById: jest.fn(),
  }
}));

// Mock Socket.IO (to prevent "getIO is not a function" error)
jest.unstable_mockModule("../config/socket.js", () => ({
  getIO: jest.fn().mockReturnValue({
    emit: jest.fn() // We mock 'emit' so it does nothing but doesn't crash
  })
}));

// =================================================================
// 2. DYNAMIC IMPORTS
// =================================================================

const { 
  createBooking, 
  getMyBookings, 
  cancelBooking, 
  getAllBookings,
  completeBooking,
  getBookingsByRoom
} = await import("../controllers/booking.controller.js");

const { default: Booking } = await import("../model/Booking.model.js");
const { default: Room } = await import("../model/Room.model.js");
const { default: Service } = await import("../model/Service.model.js");
const { getIO } = await import("../config/socket.js");

// =================================================================
// 3. TEST SUITE
// =================================================================

describe("Booking Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    // Reset Request/Response objects
    req = {
      body: {},
      user: { id: "user_123" }, // Simulate logged-in user
      params: {}
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    jest.clearAllMocks();
  });

  // =================================================================
  // TEST: Create Booking
  // =================================================================
  describe("createBooking", () => {
    it("should create a booking successfully", async () => {
      // Input Data
      req.body = {
        room: "room_101",
        checkIn: "2025-10-01",
        checkOut: "2025-10-03", // 2 Nights
        services: []
      };

      // Mock Room: Found & Available ($200 per night)
      Room.findById.mockResolvedValue({
        _id: "room_101",
        roomNumber: "101",
        status: "Available",
        price: 200 
      });

      // Mock Booking Creation
      Booking.create.mockResolvedValue({
        _id: "booking_abc",
        totalPrice: 400 // 2 nights * 200
      });

      await createBooking(req, res);

      // Assertions
      expect(Room.findById).toHaveBeenCalledWith("room_101");
      expect(Booking.create).toHaveBeenCalledWith(expect.objectContaining({
        totalPrice: 400,
        room: "room_101"
      }));
      // Check if socket event was emitted
      expect(getIO().emit).toHaveBeenCalledWith("new-booking", expect.any(Object));
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should return 400 if room is not available", async () => {
      req.body = { room: "room_busy", checkIn: "2025-10-01", checkOut: "2025-10-02" };

      // Mock Room: Booked
      Room.findById.mockResolvedValue({
        status: "Booked"
      });

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Room not available" });
    });

    it("should return 400 for invalid dates (0 nights)", async () => {
      req.body = { 
        room: "room_101", 
        checkIn: "2025-10-05", 
        checkOut: "2025-10-05" // Same day = 0 nights
      };

      Room.findById.mockResolvedValue({ status: "Available", price: 100 });

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid check-in/check-out dates" });
    });

    it("should calculate service costs correctly", async () => {
      req.body = {
        room: "room_101",
        checkIn: "2025-10-01",
        checkOut: "2025-10-02", // 1 Night ($100)
        services: [{ service: "svc_spa", quantity: 2 }] // Spa $50 * 2 = $100
      };

      Room.findById.mockResolvedValue({
        _id: "room_101", status: "Available", price: 100
      });

      // Mock Service Finding
      Service.findById.mockResolvedValue({
        _id: "svc_spa",
        price: 50,
        isAvailable: true
      });

      Booking.create.mockResolvedValue({ _id: "b1" });

      await createBooking(req, res);

      // Expected Total: Room(100) + Services(100) = 200
      expect(Booking.create).toHaveBeenCalledWith(expect.objectContaining({
        totalPrice: 200
      }));
    });
  });

  // =================================================================
  // TEST: Get My Bookings
  // =================================================================
  describe("getMyBookings", () => {
    it("should return user's bookings with populated data", async () => {
      const mockBookings = [{ _id: "b1" }, { _id: "b2" }];

      // Mock Mongoose Chain: find -> populate -> populate -> sort
      const mockSort = jest.fn().mockResolvedValue(mockBookings);
      const mockPopulate2 = jest.fn().mockReturnValue({ sort: mockSort });
      const mockPopulate1 = jest.fn().mockReturnValue({ populate: mockPopulate2 });

      Booking.find.mockReturnValue({ populate: mockPopulate1 });

      await getMyBookings(req, res);

      expect(Booking.find).toHaveBeenCalledWith({ user: "user_123" });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 2,
        bookings: mockBookings
      });
    });
  });

  // =================================================================
  // TEST: Cancel Booking
  // =================================================================
  describe("cancelBooking", () => {
    it("should cancel a booking and free up the room", async () => {
      req.params.id = "booking_123";

      // Mock Booking Data (Includes save method)
      const mockBooking = {
        _id: "booking_123",
        room: "room_101",
        status: "Confirmed",
        save: jest.fn() // We must mock .save()
      };

      Booking.findById.mockResolvedValue(mockBooking);

      await cancelBooking(req, res);

      // 1. Verify status change
      expect(mockBooking.status).toBe("Cancelled");
      expect(mockBooking.save).toHaveBeenCalled();

      // 2. Verify Room was made "Available"
      expect(Room.findByIdAndUpdate).toHaveBeenCalledWith("room_101", { status: "Available" });

      // 3. Verify Socket Event
      expect(getIO().emit).toHaveBeenCalledWith("booking-cancelled", expect.any(Object));

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: "Booking cancelled"
      }));
    });

    it("should return 404 if booking not found", async () => {
      req.params.id = "fake_id";
      Booking.findById.mockResolvedValue(null);

      await cancelBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: Complete Booking (Admin)
  // =================================================================
  describe("completeBooking", () => {
    it("should mark booking as completed and free room", async () => {
      req.params.id = "booking_abc";

      const mockBooking = {
        _id: "booking_abc",
        room: "room_101",
        status: "Confirmed",
        save: jest.fn()
      };

      Booking.findById.mockResolvedValue(mockBooking);

      await completeBooking(req, res);

      expect(mockBooking.status).toBe("Completed");
      expect(mockBooking.save).toHaveBeenCalled();
      expect(Room.findByIdAndUpdate).toHaveBeenCalledWith("room_101", { status: "Available" });
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        message: "Booking marked as completed"
      }));
    });
  });

  // =================================================================
  // TEST: Get Bookings By Room (Calendar)
  // =================================================================
  describe("getBookingsByRoom", () => {
    it("should return active bookings for a room", async () => {
      req.params.roomId = "room_101";
      const mockBookings = [{ checkIn: "2025-10-01", checkOut: "2025-10-05" }];

      // Mock Chain: find -> select
      Booking.find.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockBookings)
      });

      await getBookingsByRoom(req, res);

      expect(Booking.find).toHaveBeenCalledWith({
        room: "room_101",
        status: { $ne: "Cancelled" }
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        bookings: mockBookings
      }));
    });
  });

});