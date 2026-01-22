import { jest } from '@jest/globals';

// =================================================================
// 1. DEFINE MOCKS
// =================================================================

// Mock Review Model
jest.unstable_mockModule("../model/Review.model.js", () => ({
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
  }
}));

// Mock Room Model
jest.unstable_mockModule("../model/Room.model.js", () => ({
  default: {
    findById: jest.fn(),
  }
}));

// =================================================================
// 2. DYNAMIC IMPORTS
// =================================================================

const { 
  createReview, 
  getRoomReviews, 
  getAllReviews, 
  updateReview, 
  deleteReview 
} = await import("../controllers/review.controller.js");

const { default: Review } = await import("../model/Review.model.js");
const { default: Room } = await import("../model/Room.model.js");

// =================================================================
// 3. TEST SUITE
// =================================================================

describe("Review Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      user: { id: "user_123", role: "guest" } // Default User
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    jest.clearAllMocks();
  });

  // =================================================================
  // TEST: Create Review
  // =================================================================
  describe("createReview", () => {
    it("should create a new review successfully", async () => {
      req.body = { rating: 5, comment: "Great room!" };
      req.params.roomId = "room_101";

      // Mock Room exists
      Room.findById.mockResolvedValue({ _id: "room_101" });
      
      // Mock No existing review
      Review.findOne.mockResolvedValue(null);

      // Mock Create
      Review.create.mockResolvedValue({
        _id: "review_1",
        rating: 5,
        comment: "Great room!"
      });

      await createReview(req, res);

      expect(Room.findById).toHaveBeenCalledWith("room_101");
      expect(Review.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true
      }));
    });

    it("should update existing review if user already reviewed room", async () => {
      req.body = { rating: 4, comment: "Updated comment" };
      req.params.roomId = "room_101";

      Room.findById.mockResolvedValue({ _id: "room_101" });

      // Mock Existing Review
      const mockExistingReview = {
        _id: "review_1",
        rating: 2,
        comment: "Old comment",
        save: jest.fn() // Important: Mock the save method
      };
      Review.findOne.mockResolvedValue(mockExistingReview);

      await createReview(req, res);

      // Verify mutation
      expect(mockExistingReview.rating).toBe(4);
      expect(mockExistingReview.comment).toBe("Updated comment");
      expect(mockExistingReview.save).toHaveBeenCalled();
      
      expect(res.status).toHaveBeenCalledWith(200); // 200 for update
    });

    it("should return 400 for invalid rating", async () => {
      req.body = { rating: 6 }; // Invalid (Must be 1-5)
      await createReview(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Rating must be between 1 and 5" });
    });

    it("should return 404 if room not found", async () => {
      req.body = { rating: 5 };
      req.params.roomId = "fake_room";
      Room.findById.mockResolvedValue(null);

      await createReview(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: Get Reviews
  // =================================================================
  describe("getRoomReviews", () => {
    it("should return reviews for a specific room", async () => {
      req.params.roomId = "room_101";
      const mockReviews = [{ rating: 5 }];

      // Mock Chain: find -> populate -> sort
      const mockSort = jest.fn().mockResolvedValue(mockReviews);
      const mockPopulate = jest.fn().mockReturnValue({ sort: mockSort });
      Review.find.mockReturnValue({ populate: mockPopulate });

      await getRoomReviews(req, res);

      expect(Review.find).toHaveBeenCalledWith({ room: "room_101" });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 1,
        reviews: mockReviews
      });
    });
  });

  // =================================================================
  // TEST: Update Review (Permissions)
  // =================================================================
  describe("updateReview", () => {
    it("should allow owner to update their review", async () => {
      req.params.id = "review_1";
      req.user.id = "owner_123";
      req.body = { rating: 3 };

      const mockReview = {
        _id: "review_1",
        user: { toString: () => "owner_123" }, // Owner matches req.user.id
        rating: 1,
        save: jest.fn()
      };

      Review.findById.mockResolvedValue(mockReview);

      await updateReview(req, res);

      expect(mockReview.rating).toBe(3);
      expect(mockReview.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("should allow Admin to update any review", async () => {
      req.params.id = "review_1";
      req.user = { id: "admin_user", role: "admin" }; // Admin Role
      req.body = { comment: "Moderated" };

      const mockReview = {
        _id: "review_1",
        user: { toString: () => "other_user" }, // User mismatch
        comment: "Bad words",
        save: jest.fn()
      };

      Review.findById.mockResolvedValue(mockReview);

      await updateReview(req, res);

      expect(mockReview.comment).toBe("Moderated");
      expect(mockReview.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("should deny update if user is not owner and not admin", async () => {
      req.params.id = "review_1";
      req.user = { id: "hacker", role: "guest" };

      const mockReview = {
        _id: "review_1",
        user: { toString: () => "owner_123" } // User mismatch
      };

      Review.findById.mockResolvedValue(mockReview);

      await updateReview(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: "Not allowed to update this review" });
    });
  });

  // =================================================================
  // TEST: Delete Review
  // =================================================================
  describe("deleteReview", () => {
    it("should allow owner to delete review", async () => {
      req.params.id = "review_1";
      req.user.id = "owner_123";

      const mockReview = {
        _id: "review_1",
        user: { toString: () => "owner_123" },
        deleteOne: jest.fn() // Mock deleteOne instance method
      };

      Review.findById.mockResolvedValue(mockReview);

      await deleteReview(req, res);

      expect(mockReview.deleteOne).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: "Review deleted" }));
    });

    it("should return 404 if review not found", async () => {
      req.params.id = "missing";
      Review.findById.mockResolvedValue(null);

      await deleteReview(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

});