import { jest } from '@jest/globals';

// =================================================================
// 1. DEFINE MOCKS BEFORE IMPORTING ANYTHING
// We use "unstable_mockModule" which is required for ESM testing.
// =================================================================

// Mock User Model
jest.unstable_mockModule("../model/User.model.js", () => ({
  default: {
    findOne: jest.fn(),
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
  }
}));

// Mock Staff Model
jest.unstable_mockModule("../model/Staff.model.js", () => ({
  default: {
    findOne: jest.fn(),
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
  }
}));

// Mock Bcrypt (Security)
jest.unstable_mockModule("bcryptjs", () => ({
  default: {
    hash: jest.fn().mockResolvedValue("hashed_password_123"),
    compare: jest.fn().mockResolvedValue(true)
  }
}));

// Mock JWT (Token)
jest.unstable_mockModule("jsonwebtoken", () => ({
  default: {
    sign: jest.fn().mockReturnValue("fake_token_123")
  }
}));

// =================================================================
// 2. DYNAMIC IMPORTS
// Now that mocks are defined, we import the files.
// =================================================================

const { registerUser, loginUser, getUsers } = await import("../controllers/authController.js");
const { default: User } = await import("../model/User.model.js");
const { default: Staff } = await import("../model/Staff.model.js");

// =================================================================
// 3. TEST SUITE
// =================================================================

describe("Auth Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      user: {},
      params: {},
      headers: {}
    };
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    
    jest.clearAllMocks();
  });

  // --- REGISTER TESTS ---
  describe("registerUser", () => {
    it("should register a new user successfully", async () => {
      req.body = { name: "Test", email: "new@test.com", password: "123" };
      
      User.findOne.mockResolvedValue(null); // User not found
      User.create.mockResolvedValue({
        _id: "user_id_1",
        name: "Test",
        email: "new@test.com",
        role: "guest",
        profile: "default.jpg"
      });

      await registerUser(req, res);

      expect(User.findOne).toHaveBeenCalledWith({ email: "new@test.com" });
      expect(User.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        token: "fake_token_123"
      }));
    });

    it("should return 400 if user already exists", async () => {
      req.body = { email: "exists@test.com" };
      User.findOne.mockResolvedValue({ _id: "123", email: "exists@test.com" });

      await registerUser(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "User already exists" });
    });
  });

  // --- LOGIN TESTS ---
  describe("loginUser", () => {
    it("should login successfully and return token", async () => {
      req.body = { email: "test@test.com", password: "password" };

      const mockUser = {
        _id: "user_id_123",
        email: "test@test.com",
        role: "guest",
        comparePassword: jest.fn().mockResolvedValue(true)
      };

      // Mock the Mongoose chain: User.findOne().select()
      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser)
      });

      await loginUser(req, res);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        token: "fake_token_123"
      }));
    });

    it("should return department info if user is Staff", async () => {
      req.body = { email: "staff@hotel.com", password: "password" };

      const mockStaffUser = {
        _id: "staff_id_1",
        role: "staff",
        comparePassword: jest.fn().mockResolvedValue(true)
      };

      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockStaffUser)
      });

      // The key test: Does it look up the Staff department?
      Staff.findOne.mockResolvedValue({ department: "receptionist" });

      await loginUser(req, res);

      expect(Staff.findOne).toHaveBeenCalledWith({ user: "staff_id_1" });
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        user: expect.objectContaining({ department: "receptionist" })
      }));
    });

    it("should return 401 if password does not match", async () => {
      req.body = { email: "test@test.com", password: "wrong" };

      const mockUser = {
        comparePassword: jest.fn().mockResolvedValue(false) // Fail
      };

      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser)
      });

      await loginUser(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
    });
  });

  // --- GET USERS TESTS ---
  describe("getUsers", () => {
    it("should return all users excluding passwords", async () => {
      const mockUsers = [{ name: "User 1" }, { name: "User 2" }];

      User.find.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUsers)
      });

      await getUsers(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        users: mockUsers
      });
    });
  });
});