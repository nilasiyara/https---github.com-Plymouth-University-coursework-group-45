import http from "http";
import app from "./src/app.js";
import { initSocket } from "./src/config/socket.js";
import connectDB from "./src/config/db.js";
import dotenv from "dotenv";

dotenv.config();

const server = http.createServer(app);

initSocket(server);

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test") {
  const startServer = async () => {
    try {
      await connectDB();
      server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    } catch (err) {
      console.error("Failed to start server:", err.message);
      process.exit(1);
    }
  };

  startServer();
}
