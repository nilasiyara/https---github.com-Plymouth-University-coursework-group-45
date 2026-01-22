import { jest } from '@jest/globals';

// =================================================================
// 1. DEFINE MOCKS
// =================================================================

// Mock Staff Model
jest.unstable_mockModule("../model/Staff.model.js", () => ({
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
  }
}));

// Mock User Model (Staff creation depends on User creation)
jest.unstable_mockModule("../model/User.model.js", () => ({
  default: {
    findOne: jest.fn(),
    create: jest.fn(),
    findByIdAndDelete: jest.fn(),
  }
}));

// =================================================================
// 2. DYNAMIC IMPORTS
// =================================================================

const { 
  createStaff, 
  getAllStaff, 
  getStaffById, 
  updateStaff, 
  deleteStaff 
} = await import("../controllers/staff.controller.js");

const { default: Staff } = await import("../model/Staff.model.js");
const { default: User } = await import("../model/User.model.js");

// =================================================================
// 3. TEST SUITE
// =================================================================

describe("Staff Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    jest.clearAllMocks();
  });

  // =================================================================
  // TEST: Create Staff
  // =================================================================
  describe("createStaff", () => {
    it("should create a new staff member (User + Staff Profile)", async () => {
      req.body = {
        name: "Alice",
        email: "alice@hotel.com",
        password: "123",
        department: "receptionist",
        salary: 50000
      };

      // 1. Mock User Does Not Exist
      User.findOne.mockResolvedValue(null);

      // 2. Mock User Creation
      User.create.mockResolvedValue({
        _id: "user_1",
        name: "Alice",
        email: "alice@hotel.com",
        role: "staff"
      });

      // 3. Mock Staff Creation
      Staff.create.mockResolvedValue({
        _id: "staff_1",
        user: "user_1",
        department: "receptionist",
        salary: 50000,
        joinedDate: new Date()
      });

      await createStaff(req, res);

      // Assertions
      expect(User.findOne).toHaveBeenCalledWith({ email: "alice@hotel.com" });
      expect(User.create).toHaveBeenCalledWith(expect.objectContaining({
        role: "staff" // Ensure role is forced to staff
      }));
      expect(Staff.create).toHaveBeenCalledWith(expect.objectContaining({
        user: "user_1",
        department: "receptionist"
      }));

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        staff: expect.objectContaining({ email: "alice@hotel.com" })
      }));
    });

    it("should return 400 if user email already exists", async () => {
      req.body = { email: "existing@hotel.com" };
      
      // Mock User Exists
      User.findOne.mockResolvedValue({ _id: "existing_id" });

      await createStaff(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "User already exists" });
    });
  });

  // =================================================================
  // TEST: Get All Staff
  // =================================================================
  describe("getAllStaff", () => {
    it("should return all staff members with populated user data", async () => {
      const mockStaffList = [{ department: "manager" }];

      // Mock Chain: find -> populate
      const mockPopulate = jest.fn().mockResolvedValue(mockStaffList);
      Staff.find.mockReturnValue({ populate: mockPopulate });

      await getAllStaff(req, res);

      expect(Staff.find).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        staff: mockStaffList
      });
    });
  });

  // =================================================================
  // TEST: Get Staff By ID
  // =================================================================
  describe("getStaffById", () => {
    it("should return a single staff member", async () => {
      req.params.id = "staff_123";
      const mockStaff = { _id: "staff_123", department: "manager" };

      // Mock Chain: findById -> populate
      const mockPopulate = jest.fn().mockResolvedValue(mockStaff);
      Staff.findById.mockReturnValue({ populate: mockPopulate });

      await getStaffById(req, res);

      expect(Staff.findById).toHaveBeenCalledWith("staff_123");
      expect(res.json).toHaveBeenCalledWith({ success: true, staff: mockStaff });
    });

    it("should return 404 if staff not found", async () => {
      req.params.id = "missing";
      
      const mockPopulate = jest.fn().mockResolvedValue(null);
      Staff.findById.mockReturnValue({ populate: mockPopulate });

      await getStaffById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Staff not found" });
    });
  });

  // =================================================================
  // TEST: Update Staff
  // =================================================================
  describe("updateStaff", () => {
    it("should update staff department and salary", async () => {
      req.params.id = "staff_123";
      req.body = { salary: 60000 };

      // Mock Existing Staff
      const mockStaff = {
        _id: "staff_123",
        salary: 50000,
        department: "receptionist",
        save: jest.fn().mockResolvedValue({ 
             _id: "staff_123", salary: 60000, department: "receptionist" 
        })
      };

      Staff.findById.mockResolvedValue(mockStaff);

      await updateStaff(req, res);

      expect(mockStaff.salary).toBe(60000); // Verify mutation
      expect(mockStaff.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("should return 404 if staff to update is not found", async () => {
      req.params.id = "missing";
      Staff.findById.mockResolvedValue(null);

      await updateStaff(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: Delete Staff
  // =================================================================
  describe("deleteStaff", () => {
    it("should delete staff member AND the linked user account", async () => {
      req.params.id = "staff_123";

      // Mock Staff Found
      const mockStaff = {
        _id: "staff_123",
        user: "user_linked_id",
        deleteOne: jest.fn()
      };

      Staff.findById.mockResolvedValue(mockStaff);

      await deleteStaff(req, res);

      // Verify User deletion was triggered
      expect(User.findByIdAndDelete).toHaveBeenCalledWith("user_linked_id");
      
      // Verify Staff deletion
      expect(mockStaff.deleteOne).toHaveBeenCalled();
      
      expect(res.json).toHaveBeenCalledWith({ 
        success: true, 
        message: "Staff member removed" 
      });
    });

    it("should return 404 if staff to delete is not found", async () => {
      req.params.id = "missing";
      Staff.findById.mockResolvedValue(null);

      await deleteStaff(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

});