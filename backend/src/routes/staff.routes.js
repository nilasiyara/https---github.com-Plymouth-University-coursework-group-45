import express from "express";
import {
  createStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
} from "../controllers/staff.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin OR Manager only
router.post("/", protect, authorizeRoles("admin", "manager"), createStaff);
router.get("/", protect, authorizeRoles("admin", "manager"), getAllStaff);
router.get("/:id", protect, authorizeRoles("admin", "manager"), getStaffById);
router.put("/:id", protect, authorizeRoles("admin", "manager"), updateStaff);
router.delete("/:id", protect, authorizeRoles("admin", "manager"), deleteStaff);

export default router;
