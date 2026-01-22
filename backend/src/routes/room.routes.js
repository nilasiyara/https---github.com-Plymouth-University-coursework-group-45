import express from "express";
import {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
} from "../controllers/room.controller.js";

import upload from "../middleware/upload.js";
import { protect, admin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getRooms);
router.get("/:id", getRoomById);

router.post(
  "/",
  protect,
  admin,
  upload.array("images", 5),
  createRoom
);

router.put(
  "/:id",
  protect,
  admin,
  upload.array("images", 5),
  updateRoom
);

router.delete("/:id", protect, admin, deleteRoom);

export default router;
