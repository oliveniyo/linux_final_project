import * as instanceModel from "../models/instanceModel.js";
import * as activityModel from "../models/activityModel.js";
import * as scriptExecutor from "../scripts/scriptExecutor.js";

/**
 * Get all VMs
 */
export const getAllVMs = async (req, res) => {
  try {
    const instances = await instanceModel.getAllInstances();
    res.json({ success: true, data: instances });
  } catch (error) {
    console.error("Error fetching VMs:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch VMs",
      error: error.message,
    });
  }
};

/**
 * Get VM by ID
 */
export const getVMById = async (req, res) => {
  try {
    const { id } = req.params;
    const instance = await instanceModel.getInstanceById(id);

    if (!instance) {
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    res.json({ success: true, data: instance });
  } catch (error) {
    console.error("Error fetching VM:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch VM",
      error: error.message,
    });
  }
};

/**
 * Create new VM
 */
export const createVM = async (req, res) => {
  try {
    const { name, os_type, cpu, ram, storage, iso_path } = req.body;

    // Validate required fields
    if (!name || !os_type || !cpu || !ram || !storage) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: name, os_type, cpu, ram, storage",
      });
    }

    // Check if VM name already exists
    const existing = await instanceModel.getInstanceByName(name);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "VM with this name already exists",
      });
    }

    // Execute create VM script
    console.log(`Creating VM: ${name}`);
    const scriptResult = await scriptExecutor.createVM(
      name,
      os_type,
      cpu,
      ram,
      storage
    );

    if (!scriptResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to create VM",
        error: scriptResult.message,
      });
    }

    // Attach ISO if provided
    if (iso_path) {
      console.log(`Attaching ISO to VM: ${iso_path}`);
      const isoResult = await scriptExecutor.attachISO(name, iso_path);
      if (!isoResult.success) {
        console.warn(`Warning: Failed to attach ISO: ${isoResult.message}`);
      }
    }

    // Save to database
    const instanceData = {
      name,
      os_type,
      cpu,
      ram,
      storage,
      uuid: scriptResult.uuid,
      ip_address: null,
      status: "stopped",
    };

    const newInstance = await instanceModel.createInstance(instanceData);

    // Log activity
    await activityModel.logActivity(
      newInstance.id,
      "CREATED",
      `Created VM "${name}" with ${cpu} CPUs, ${ram}MB RAM, ${(
        storage / 1024
      ).toFixed(1)}GB storage`
    );

    res.status(201).json({
      success: true,
      message: "VM created successfully",
      data: newInstance,
    });
  } catch (error) {
    console.error("Error creating VM:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create VM",
      error: error.message,
    });
  }
};

/**
 * Start VM
 */
export const startVM = async (req, res) => {
  try {
    const { id } = req.params;

    const instance = await instanceModel.getInstanceById(id);
    if (!instance) {
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    // Execute start VM script
    const scriptResult = await scriptExecutor.startVM(instance.name);

    if (!scriptResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to start VM",
        error: scriptResult.message,
      });
    }

    // Update status in database
    const updatedInstance = await instanceModel.updateInstanceStatus(
      id,
      "running"
    );

    // Log activity
    await activityModel.logActivity(
      id,
      "STARTED",
      `Started VM "${instance.name}"`
    );

    res.json({
      success: true,
      message: "VM started successfully",
      data: updatedInstance,
    });
  } catch (error) {
    console.error("Error starting VM:", error);
    res.status(500).json({
      success: false,
      message: "Failed to start VM",
      error: error.message,
    });
  }
};

/**
 * Stop VM
 */
export const stopVM = async (req, res) => {
  try {
    const { id } = req.params;

    const instance = await instanceModel.getInstanceById(id);
    if (!instance) {
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    // Execute stop VM script
    const scriptResult = await scriptExecutor.stopVM(instance.name);

    if (!scriptResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to stop VM",
        error: scriptResult.message,
      });
    }

    // Update status in database
    const updatedInstance = await instanceModel.updateInstanceStatus(
      id,
      "stopped"
    );

    // Log activity
    await activityModel.logActivity(
      id,
      "STOPPED",
      `Stopped VM "${instance.name}"`
    );

    res.json({
      success: true,
      message: "VM stopped successfully",
      data: updatedInstance,
    });
  } catch (error) {
    console.error("Error stopping VM:", error);
    res.status(500).json({
      success: false,
      message: "Failed to stop VM",
      error: error.message,
    });
  }
};

/**
 * Delete VM
 */
export const deleteVM = async (req, res) => {
  try {
    const { id } = req.params;

    const instance = await instanceModel.getInstanceById(id);
    if (!instance) {
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    // Execute destroy VM script
    const scriptResult = await scriptExecutor.destroyVM(instance.name);

    if (!scriptResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to delete VM",
        error: scriptResult.message,
      });
    }

    // Log activity BEFORE deleting from database (to avoid foreign key issues)
    try {
      await activityModel.logActivity(
        id,
        "DELETED",
        `Deleted VM "${instance.name}"`
      );
    } catch (logError) {
      console.warn("Warning: Failed to log delete activity:", logError.message);
    }

    // Delete from database
    await instanceModel.deleteInstance(id);

    res.json({
      success: true,
      message: "VM deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting VM:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete VM",
      error: error.message,
    });
  }
};

/**
 * Get VM status
 */
export const getVMStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const instance = await instanceModel.getInstanceById(id);
    if (!instance) {
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    // Get status from VirtualBox
    const scriptResult = await scriptExecutor.getVMStatus(instance.name);

    if (scriptResult.success) {
      // Update database if status changed
      if (scriptResult.status !== instance.status) {
        await instanceModel.updateInstanceStatus(id, scriptResult.status);
      }
    }

    res.json({
      success: true,
      data: {
        id: instance.id,
        name: instance.name,
        status: scriptResult.status || instance.status,
      },
    });
  } catch (error) {
    console.error("Error getting VM status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get VM status",
      error: error.message,
    });
  }
};

/**
 * List available ISO files
 */
export const listAvailableISOs = async (req, res) => {
  try {
    const isos = await scriptExecutor.listAvailableISOs();
    res.json({ success: true, data: isos });
  } catch (error) {
    console.error("Error listing ISOs:", error);
    res.status(500).json({
      success: false,
      message: "Failed to list ISO files",
      error: error.message,
    });
  }
};

export default {
  getAllVMs,
  getVMById,
  createVM,
  startVM,
  stopVM,
  deleteVM,
  getVMStatus,
};
