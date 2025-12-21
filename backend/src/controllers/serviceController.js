import * as serviceModel from "../models/serviceModel.js";
import * as instanceModel from "../models/instanceModel.js";
import * as activityModel from "../models/activityModel.js";
import * as scriptExecutor from "../scripts/scriptExecutor.js";

/**
 * Get all services for a VM
 */
export const getServicesByVM = async (req, res) => {
  try {
    const { vmId } = req.params;
    console.log(`[serviceController] Getting services for VM ID: ${vmId}`);

    // Check if VM exists
    console.log("[serviceController] Querying instance model...");
    const instance = await instanceModel.getInstanceById(vmId);
    console.log("[serviceController] Instance query result:", instance);

    if (!instance) {
      console.log("[serviceController] VM not found");
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    console.log("[serviceController] Querying services for instance...");
    const services = await serviceModel.getServicesByInstanceId(vmId);
    console.log("[serviceController] Services query result:", services);

    console.log("[serviceController] Sending response");
    res.json({ success: true, data: services });
  } catch (error) {
    console.error("Error fetching services:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch services",
      error: error.message,
    });
  }
};

/**
 * Install a service on a VM
 */
export const installService = async (req, res) => {
  try {
    const { vmId } = req.params;
    const { service_name } = req.body;

    if (!service_name) {
      return res.status(400).json({
        success: false,
        message: "Missing required field: service_name",
      });
    }

    // Check if VM exists
    const instance = await instanceModel.getInstanceById(vmId);
    if (!instance) {
      return res.status(404).json({ success: false, message: "VM not found" });
    }

    // Check if service already installed
    const exists = await serviceModel.serviceExists(vmId, service_name);
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "Service already installed on this VM",
      });
    }

    // Execute install service script
    console.log(`Installing service ${service_name} on VM: ${instance.name}`);
    const scriptResult = await scriptExecutor.installService(
      instance.name,
      service_name
    );

    if (!scriptResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to install service",
        error: scriptResult.message,
      });
    }

    // Save to database
    const serviceData = {
      instance_id: vmId,
      service_name,
      status: "active",
    };

    const newService = await serviceModel.createService(serviceData);

    // Log activity
    await activityModel.logActivity(
      vmId,
      "SERVICE_INSTALLED",
      `Installed service "${service_name}" on VM "${instance.name}"`
    );

    res.status(201).json({
      success: true,
      message: "Service installed successfully",
      data: newService,
    });
  } catch (error) {
    console.error("Error installing service:", error);
    res.status(500).json({
      success: false,
      message: "Failed to install service",
      error: error.message,
    });
  }
};

/**
 * Update service status
 */
export const updateServiceStatus = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Missing required field: status",
      });
    }

    const service = await serviceModel.getServiceById(serviceId);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }

    const updatedService = await serviceModel.updateServiceStatus(
      serviceId,
      status
    );

    res.json({
      success: true,
      message: "Service status updated",
      data: updatedService,
    });
  } catch (error) {
    console.error("Error updating service status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update service status",
      error: error.message,
    });
  }
};

/**
 * Delete a service
 */
export const deleteService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const service = await serviceModel.getServiceById(serviceId);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }

    await serviceModel.deleteService(serviceId);

    res.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting service:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete service",
      error: error.message,
    });
  }
};

export default {
  getServicesByVM,
  installService,
  updateServiceStatus,
  deleteService,
};
