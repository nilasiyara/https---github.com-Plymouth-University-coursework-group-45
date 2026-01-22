import express from "express";
import {
  createReview,
  getRoomReviews,
  getAllReviews,
  updateReview,
  deleteReview
} from "../controllers/review.controller.js";
import { protect, admin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/room/:roomId", getRoomReviews);
router.post("/room/:roomId", protect, createReview);

router.get("/", protect, admin, getAllReviews);
router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteReview);

export default router;

