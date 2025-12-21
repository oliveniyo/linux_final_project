import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import { initializeDatabase } from "./models/schema.js";

// Import routes
import vmRoutes from "./routes/vmRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import isoRoutes from "./routes/isoRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:3000",
      "http://127.0.0.1:5173",
      "http://127.0.0.1:3000",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Initialize database
initializeDatabase()
  .then(() => {
    console.log("Database initialized successfully");
  })
  .catch((error) => {
    console.error("Failed to initialize database:", error);
  });

// Basic route for testing
app.get("/", (req, res) => {
  res.json({
    message: "Virtual Server Manager API",
    version: "1.0.0",
    status: "running",
  });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/vms", vmRoutes);
app.use("/api/isos", isoRoutes);
app.use("/api/activities", activityRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong!",
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log("");
  console.log("Available endpoints:");
  console.log("   GET    /api/vms              - List all VMs");
  console.log("   POST   /api/vms              - Create new VM");
  console.log("   GET    /api/vms/:id          - Get VM details");
  console.log("   PUT    /api/vms/:id/start    - Start VM");
  console.log("   PUT    /api/vms/:id/stop     - Stop VM");
  console.log("   DELETE /api/vms/:id          - Delete VM");
  console.log("   GET    /api/vms/:id/services - List services");
  console.log("   POST   /api/vms/:id/services - Install service");
  console.log("   GET    /api/vms/:id/users    - List users");
  console.log("   POST   /api/vms/:id/users    - Create user");
});
