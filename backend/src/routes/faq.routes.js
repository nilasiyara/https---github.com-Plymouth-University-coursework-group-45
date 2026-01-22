import express from "express";
import {
  createFaq,
  getAllFaqs,
  getFaqById,
  updateFaq,
  deleteFaq,
  createUserQuestion,
  getMyFaqs,
} from "../controllers/faq.controller.js";
import { protect, admin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/my", protect, getMyFaqs);
router.post("/ask", protect, createUserQuestion);

router.get("/", protect, admin, getAllFaqs);
router.get("/:id", protect, admin, getFaqById);
router.post("/", protect, admin, createFaq);
router.put("/:id", protect, admin, updateFaq);
router.delete("/:id", protect, admin, deleteFaq);

export default router;
