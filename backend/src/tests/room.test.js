import { jest } from '@jest/globals';

// =================================================================
// 1. DEFINE MOCKS
// =================================================================

// Mock Room Model
jest.unstable_mockModule("../model/Room.model.js", () => ({
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
  }
}));

// Mock Cloudinary (Crucial for Create/Update Room)
jest.unstable_mockModule("../config/cloudinary.js", () => ({
  default: {
    uploader: {
      upload: jest.fn().mockResolvedValue({ secure_url: "http://fake-url.com/img.jpg" })
    }
  }
}));

// =================================================================
// 2. DYNAMIC IMPORTS
// =================================================================

const { 
  createRoom, 
  getRooms, 
  getRoomById, 
  updateRoom, 
  deleteRoom 
} = await import("../controllers/room.controller.js");

const { default: Room } = await import("../model/Room.model.js");
const { default: cloudinary } = await import("../config/cloudinary.js");

// =================================================================
// 3. TEST SUITE
// =================================================================

describe("Room Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      files: [] // Simulate Multer file array
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    jest.clearAllMocks();
  });

  // =================================================================
  // TEST: Create Room
  // =================================================================
  describe("createRoom", () => {
    it("should create a room with images successfully", async () => {
      req.body = {
        roomNumber: "101",
        type: "Single",
        price: 100,
        status: "Available"
      };

      // Simulate Image Files
      req.files = [
        { mimetype: "image/jpeg", buffer: Buffer.from("fake-image") }
      ];

      // Mock Room Does Not Exist
      Room.findOne.mockResolvedValue(null);

      // Mock Create
      Room.create.mockResolvedValue({
        _id: "room_1",
        roomNumber: "101",
        images: ["http://fake-url.com/img.jpg"]
      });

      await createRoom(req, res);

      // Verify Cloudinary Upload was called
      expect(cloudinary.uploader.upload).toHaveBeenCalled();
      
      // Verify Room Creation
      expect(Room.create).toHaveBeenCalledWith(expect.objectContaining({
        roomNumber: "101",
        images: ["http://fake-url.com/img.jpg"]
      }));
      
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should return 400 if room already exists", async () => {
      req.body = { roomNumber: "101", type: "Single", price: 100 };
      
      // Mock Room Exists
      Room.findOne.mockResolvedValue({ _id: "existing_room" });

      await createRoom(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Room already exists" });
    });

    it("should return 400 if required fields are missing", async () => {
      req.body = { roomNumber: "101" }; // Missing price/type
      await createRoom(req, res);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Required fields missing" });
    });
  });

  // =================================================================
  // TEST: Get All Rooms
  // =================================================================
  describe("getRooms", () => {
    it("should return all rooms sorted by date", async () => {
      const mockRooms = [{ roomNumber: "101" }, { roomNumber: "102" }];

      // Mock Chain: find -> sort
      const mockSort = jest.fn().mockResolvedValue(mockRooms);
      Room.find.mockReturnValue({ sort: mockSort });

      await getRooms(req, res);

      expect(Room.find).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 2,
        rooms: mockRooms
      });
    });
  });

  // =================================================================
  // TEST: Get Room By ID
  // =================================================================
  describe("getRoomById", () => {
    it("should return a single room", async () => {
      req.params.id = "room_123";
      const mockRoom = { _id: "room_123", roomNumber: "101" };
      
      Room.findById.mockResolvedValue(mockRoom);

      await getRoomById(req, res);

      expect(res.json).toHaveBeenCalledWith({ success: true, room: mockRoom });
    });

    it("should return 404 if room not found", async () => {
      req.params.id = "fake_id";
      Room.findById.mockResolvedValue(null);

      await getRoomById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: Update Room
  // =================================================================
  describe("updateRoom", () => {
    it("should update room details and upload new images", async () => {
      req.params.id = "room_123";
      req.body = { price: 200 };
      
      // Simulate New Files
      req.files = [
        { mimetype: "image/png", buffer: Buffer.from("new-image") }
      ];

      // Mock Existing Room
      const mockRoom = {
        _id: "room_123",
        price: 100,
        images: ["old.jpg"],
        save: jest.fn().mockResolvedValue({ 
             _id: "room_123", price: 200, images: ["http://fake-url.com/img.jpg"] 
        })
      };

      Room.findById.mockResolvedValue(mockRoom);

      await updateRoom(req, res);

      // Verify Cloudinary was called for new images
      expect(cloudinary.uploader.upload).toHaveBeenCalled();
      
      // Verify Object Mutation
      expect(mockRoom.price).toBe(200);
      expect(mockRoom.images).toContain("http://fake-url.com/img.jpg");
      
      expect(mockRoom.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: "Room updated successfully"
      }));
    });

    it("should return 404 if room to update is not found", async () => {
      req.params.id = "missing";
      Room.findById.mockResolvedValue(null);

      await updateRoom(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: Delete Room
  // =================================================================
  describe("deleteRoom", () => {
    it("should delete a room", async () => {
      req.params.id = "room_123";
      
      const mockRoom = {
        _id: "room_123",
        deleteOne: jest.fn()
      };

      Room.findById.mockResolvedValue(mockRoom);

      await deleteRoom(req, res);

      expect(mockRoom.deleteOne).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Room deleted successfully"
      });
    });

    it("should return 404 if room to delete is not found", async () => {
      req.params.id = "missing";
      Room.findById.mockResolvedValue(null);

      await deleteRoom(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

});