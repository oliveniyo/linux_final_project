import express from "express";
import * as userController from "../controllers/userController.js";

const router = express.Router({ mergeParams: true });

/**
 * User Routes
 * Base path: /api/vms/:vmId/users
 */

// Get all users for a VM
router.get("/", userController.getUsersByVM);

// Create a user on a VM
router.post("/", userController.createUser);

// Update user sudo access
router.put("/:userId", userController.updateUserSudo);

// Delete a user
router.delete("/:userId", userController.deleteUser);

export default router;
