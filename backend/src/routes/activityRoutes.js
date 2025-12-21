import express from "express";
import * as activityController from "../controllers/activityController.js";

const router = express.Router();

/**
 * Activity Routes
 * Base path: /api/activities
 */

// Get all activities
router.get("/", activityController.getAllActivities);

// Get activities for a specific VM
router.get("/:id", activityController.getInstanceActivities);

export default router;
