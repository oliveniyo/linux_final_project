import express from "express";
import * as serviceController from "../controllers/serviceController.js";

const router = express.Router({ mergeParams: true });

/**
 * Service Routes
 * Base path: /api/vms/:vmId/services
 */

// Get all services for a VM
router.get("/", serviceController.getServicesByVM);

// Install a service on a VM
router.post("/", serviceController.installService);

// Update service status
router.put("/:serviceId", serviceController.updateServiceStatus);

// Delete a service
router.delete("/:serviceId", serviceController.deleteService);

export default router;
