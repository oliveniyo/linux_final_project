import express from "express";
import * as vmController from "../controllers/vmController.js";
import serviceRoutes from "./serviceRoutes.js";
import userRoutes from "./userRoutes.js";

const router = express.Router();

/**
 * VM Routes
 * Base path: /api/vms
 */

// Mount service routes on VM routes (BEFORE generic :id routes)
router.use("/:vmId/services", serviceRoutes);

// Mount user routes on VM routes (BEFORE generic :id routes)
router.use("/:vmId/users", userRoutes);

// Get all VMs
router.get("/", vmController.getAllVMs);

// Create new VM
router.post("/", vmController.createVM);

// Start VM (both PUT and POST) - BEFORE generic :id route
router.put("/:id/start", vmController.startVM);
router.post("/:id/start", vmController.startVM);

// Stop VM (both PUT and POST) - BEFORE generic :id route
router.put("/:id/stop", vmController.stopVM);
router.post("/:id/stop", vmController.stopVM);

// Get VM status - BEFORE generic :id route
router.get("/:id/status", vmController.getVMStatus);

// Get VM by ID (AFTER all specific routes)
router.get("/:id", vmController.getVMById);

// Delete VM
router.delete("/:id", vmController.deleteVM);

export default router;
