import express from "express";
import {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  deleteService
} from "../controllers/service.controller.js";
import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

router.route("/")
  .get(getAllServices)
  .post(protect, authorizeRoles("admin", "manager"), createService);

router.route("/:id")
  .get(getServiceById)
  .put(protect, authorizeRoles("admin", "manager"), updateService)
  .delete(protect, authorizeRoles("admin", "manager"), deleteService);

export default router;
