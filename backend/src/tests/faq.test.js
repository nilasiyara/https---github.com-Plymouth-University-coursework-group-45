import { jest } from '@jest/globals';

// =================================================================
// 1. DEFINE MOCKS
// =================================================================

// Mock Faq Model
jest.unstable_mockModule("../model/Faq.model.js", () => ({
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn(),
  }
}));

// =================================================================
// 2. DYNAMIC IMPORTS
// =================================================================

const { 
  createFaq, 
  getAllFaqs, 
  getFaqById, 
  updateFaq, 
  deleteFaq,
  createUserQuestion,
  getMyFaqs 
} = await import("../controllers/faq.controller.js"); // Ensure this matches your filename!

const { default: Faq } = await import("../model/Faq.model.js");

// =================================================================
// 3. TEST SUITE
// =================================================================

describe("FAQ Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      query: {},
      params: {},
      user: { id: "user_123" } // Simulate logged-in user
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    jest.clearAllMocks();
  });

  // =================================================================
  // TEST: Create FAQ (Admin)
  // =================================================================
  describe("createFaq", () => {
    it("should create a new FAQ successfully", async () => {
      req.body = { question: "Is parking free?", answer: "Yes", isActive: true };
      
      Faq.create.mockResolvedValue({
        _id: "faq_1",
        question: "Is parking free?",
        answer: "Yes",
        isActive: true
      });

      await createFaq(req, res);

      expect(Faq.create).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        faq: expect.anything()
      }));
    });

    it("should return 400 if question is missing", async () => {
      req.body = { answer: "Just an answer" };
      await createFaq(req, res);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Question is required" });
    });
  });

  // =================================================================
  // TEST: Get All FAQs (with filters)
  // =================================================================
  describe("getAllFaqs", () => {
    it("should return all FAQs with pagination/sorting logic", async () => {
      const mockFaqs = [{ question: "Q1" }, { question: "Q2" }];

      // Mock Chain: find -> populate -> sort
      const mockSort = jest.fn().mockResolvedValue(mockFaqs);
      const mockPopulate = jest.fn().mockReturnValue({ sort: mockSort });
      Faq.find.mockReturnValue({ populate: mockPopulate });

      await getAllFaqs(req, res);

      expect(Faq.find).toHaveBeenCalledWith({}); // Empty filter by default
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 2,
        faqs: mockFaqs
      });
    });

    it("should filter by unanswered questions", async () => {
      req.query.unanswered = "true";

      const mockSort = jest.fn().mockResolvedValue([]);
      const mockPopulate = jest.fn().mockReturnValue({ sort: mockSort });
      Faq.find.mockReturnValue({ populate: mockPopulate });

      await getAllFaqs(req, res);

      // Verify the complex Mongo filter was passed
      expect(Faq.find).toHaveBeenCalledWith(expect.objectContaining({
        $or: [{ answer: { $exists: false } }, { answer: "" }]
      }));
    });
  });

  // =================================================================
  // TEST: Get FAQ By ID
  // =================================================================
  describe("getFaqById", () => {
    it("should return a single FAQ", async () => {
      req.params.id = "faq_123";
      const mockFaq = { _id: "faq_123", question: "Test?" };
      
      Faq.findById.mockResolvedValue(mockFaq);

      await getFaqById(req, res);

      expect(res.json).toHaveBeenCalledWith({ success: true, faq: mockFaq });
    });

    it("should return 404 if FAQ not found", async () => {
      req.params.id = "fake_id";
      Faq.findById.mockResolvedValue(null);

      await getFaqById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: Update FAQ
  // =================================================================
  describe("updateFaq", () => {
    it("should update FAQ details", async () => {
      req.params.id = "faq_123";
      req.body = { answer: "Updated Answer" };

      // Mock existing FAQ with save method
      const mockFaq = {
        _id: "faq_123",
        question: "Old Q",
        answer: "Old A",
        save: jest.fn().mockResolvedValue({ 
             _id: "faq_123", question: "Old Q", answer: "Updated Answer" 
        })
      };

      Faq.findById.mockResolvedValue(mockFaq);

      await updateFaq(req, res);

      expect(mockFaq.answer).toBe("Updated Answer"); // Verify mutation
      expect(mockFaq.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("should return 404 if FAQ to update is not found", async () => {
      req.params.id = "missing";
      Faq.findById.mockResolvedValue(null);

      await updateFaq(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: Delete FAQ
  // =================================================================
  describe("deleteFaq", () => {
    it("should delete an FAQ", async () => {
      req.params.id = "faq_123";
      Faq.findByIdAndDelete.mockResolvedValue({ _id: "faq_123" });

      await deleteFaq(req, res);

      expect(Faq.findByIdAndDelete).toHaveBeenCalledWith("faq_123");
      expect(res.json).toHaveBeenCalledWith({ success: true, message: "FAQ removed" });
    });

    it("should return 404 if FAQ to delete is not found", async () => {
      req.params.id = "missing";
      Faq.findByIdAndDelete.mockResolvedValue(null);

      await deleteFaq(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: User Questions (Create & Get My)
  // =================================================================
  describe("User Question Features", () => {
    
    it("should allow user to create a question", async () => {
      req.body = { question: "Can I bring my dog?" };
      req.user.id = "user_999";

      Faq.create.mockResolvedValue({
        user: "user_999",
        question: "Can I bring my dog?",
        isActive: true
      });

      await createUserQuestion(req, res);

      expect(Faq.create).toHaveBeenCalledWith({
        user: "user_999",
        question: "Can I bring my dog?",
        isActive: true
      });
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should return error if question missing when user creates", async () => {
      req.body = {}; // No question
      await createUserQuestion(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("should return logged-in user's FAQs", async () => {
      req.user.id = "user_999";
      const mockList = [{ question: "My Q1" }];

      // Mock Chain: find -> sort
      const mockSort = jest.fn().mockResolvedValue(mockList);
      Faq.find.mockReturnValue({ sort: mockSort });

      await getMyFaqs(req, res);

      expect(Faq.find).toHaveBeenCalledWith({ user: "user_999" });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 1,
        faqs: mockList
      });
    });
  });

});