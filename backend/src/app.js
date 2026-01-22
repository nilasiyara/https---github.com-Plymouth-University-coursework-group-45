import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Routes
import authRoutes from "./routes/auth.routes.js";
import roomRoutes from "./routes/room.routes.js";
import serviceRoutes from "./routes/service.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import staffRoutes from "./routes/staff.routes.js";
import faqRoutes from "./routes/faq.routes.js";
import reviewRoutes from "./routes/review.routes.js";

dotenv.config();

const app = express();

// ✅ Middlewares (ONLY ONCE)
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/reviews", reviewRoutes);

export default app;
