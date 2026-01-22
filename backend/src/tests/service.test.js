import { jest } from '@jest/globals';

// =================================================================
// 1. DEFINE MOCKS
// =================================================================

// Mock Service Model
jest.unstable_mockModule("../model/Service.model.js", () => ({
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
  }
}));

// =================================================================
// 2. DYNAMIC IMPORTS
// =================================================================

const { 
  createService, 
  getAllServices, 
  getServiceById, 
  updateService, 
  deleteService 
} = await import("../controllers/service.controller.js"); // Check filename (e.g., ServiceController.js vs serviceController.js)

const { default: Service } = await import("../model/Service.model.js");

// =================================================================
// 3. TEST SUITE
// =================================================================

describe("Service Controller Unit Tests", () => {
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
  // TEST: Create Service
  // =================================================================
  describe("createService", () => {
    it("should create a new service successfully", async () => {
      req.body = { 
        name: "Spa Treatment", 
        description: "Relaxing massage", 
        price: 50 
      };

      // Mock: Service does not exist
      Service.findOne.mockResolvedValue(null);

      // Mock: Create
      Service.create.mockResolvedValue({
        _id: "service_1",
        name: "Spa Treatment",
        price: 50,
        isAvailable: true
      });

      await createService(req, res);

      expect(Service.findOne).toHaveBeenCalledWith({ name: "Spa Treatment" });
      expect(Service.create).toHaveBeenCalledWith(expect.objectContaining({
        name: "Spa Treatment",
        price: 50
      }));
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("should return 400 if service already exists", async () => {
      req.body = { name: "Spa Treatment" };
      
      // Mock: Service EXISTS
      Service.findOne.mockResolvedValue({ _id: "existing_id", name: "Spa Treatment" });

      await createService(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Service already exists" });
    });
  });

  // =================================================================
  // TEST: Get All Services
  // =================================================================
  describe("getAllServices", () => {
    it("should return all services sorted by date", async () => {
      const mockServices = [{ name: "Svc 1" }, { name: "Svc 2" }];

      // Mock Chain: find().sort()
      const mockSort = jest.fn().mockResolvedValue(mockServices);
      Service.find.mockReturnValue({ sort: mockSort });

      await getAllServices(req, res);

      expect(Service.find).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 2,
        services: mockServices
      });
    });
  });

  // =================================================================
  // TEST: Get Service By ID
  // =================================================================
  describe("getServiceById", () => {
    it("should return a service if found", async () => {
      req.params.id = "svc_123";
      const mockService = { _id: "svc_123", name: "Test Service" };

      Service.findById.mockResolvedValue(mockService);

      await getServiceById(req, res);

      expect(Service.findById).toHaveBeenCalledWith("svc_123");
      expect(res.json).toHaveBeenCalledWith({ success: true, service: mockService });
    });

    it("should return 404 if service not found", async () => {
      req.params.id = "missing_id";
      Service.findById.mockResolvedValue(null);

      await getServiceById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ success: false, message: "Service not found" });
    });
  });

  // =================================================================
  // TEST: Update Service
  // =================================================================
  describe("updateService", () => {
    it("should update service details", async () => {
      req.params.id = "svc_123";
      req.body = { price: 100 }; // Updating price

      // Mock existing service document with .save() method
      const mockService = {
        _id: "svc_123",
        name: "Old Name",
        price: 50,
        save: jest.fn()
      };

      Service.findById.mockResolvedValue(mockService);

      await updateService(req, res);

      // Verify mutation
      expect(mockService.price).toBe(100);
      expect(mockService.name).toBe("Old Name"); // Should remain unchanged
      expect(mockService.save).toHaveBeenCalled();
      
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("should return 404 if service to update is not found", async () => {
      req.params.id = "missing";
      Service.findById.mockResolvedValue(null);

      await updateService(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // =================================================================
  // TEST: Delete Service
  // =================================================================
  describe("deleteService", () => {
    it("should delete a service", async () => {
      req.params.id = "svc_123";

      // Mock existing service with .remove() method
      // Note: Your controller uses .remove() (deprecated Mongoose), so we mock that.
      const mockService = {
        _id: "svc_123",
        remove: jest.fn()
      };

      Service.findById.mockResolvedValue(mockService);

      await deleteService(req, res);

      expect(mockService.remove).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ 
        success: true, 
        message: "Service deleted successfully" 
      });
    });

    it("should return 404 if service to delete is not found", async () => {
      req.params.id = "missing";
      Service.findById.mockResolvedValue(null);

      await deleteService(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

});