import * as userModel from "../models/userModel.js";
import * as instanceModel from "../models/instanceModel.js";
import * as activityModel from "../models/activityModel.js";
import * as scriptExecutor from "../scripts/scriptExecutor.js";

/**
 * Get all users for a VM
 */
export const getUsersByVM = async (req, res) => {
  try {
    const { vmId } = req.params;

    // Check if VM exists
    const instance = await instanceModel.getInstanceById(vmId);
    if (!instance) {
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    const users = await userModel.getUsersByInstanceId(vmId);
    res.json({ success: true, data: users });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};

/**
 * Create a user on a VM
 */
export const createUser = async (req, res) => {
  try {
    const { vmId } = req.params;
    const { username, password, has_sudo } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: username, password",
      });
    }

    // Check if VM exists
    const instance = await instanceModel.getInstanceById(vmId);
    if (!instance) {
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    // Check if user already exists
    const exists = await userModel.userExists(vmId, username);
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "User already exists on this VM",
      });
    }

    // Execute create user script
    console.log(`Creating user ${username} on VM: ${instance.name}`);
    const scriptResult = await scriptExecutor.createUser(
      instance.name,
      username,
      password,
      has_sudo || false
    );

    if (!scriptResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to create user",
        error: scriptResult.message,
      });
    }

    // Save to database
    const userData = {
      instance_id: vmId,
      username,
      has_sudo: has_sudo || false,
    };

    const newUser = await userModel.createUser(userData);

    // Log activity
    await activityModel.logActivity(
      vmId,
      "USER_CREATED",
      `Created user "${username}" on VM "${instance.name}"${
        has_sudo ? " with sudo access" : ""
      }`
    );

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: newUser,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create user",
      error: error.message,
    });
  }
};

/**
 * Update user sudo access
 */
export const updateUserSudo = async (req, res) => {
  try {
    const { userId } = req.params;
    const { has_sudo } = req.body;

    if (has_sudo === undefined) {
      return res.status(400).json({
        success: false,
        message: "Missing required field: has_sudo",
      });
    }

    const user = await userModel.getUserById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const updatedUser = await userModel.updateUserSudo(userId, has_sudo);

    res.json({
      success: true,
      message: "User sudo access updated",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user sudo:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update user sudo access",
      error: error.message,
    });
  }
};

/**
 * Delete a user
 */
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await userModel.getUserById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    await userModel.deleteUser(userId);

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete user",
      error: error.message,
    });
  }
};

export default {
  getUsersByVM,
  createUser,
  updateUserSudo,
  deleteUser,
};
