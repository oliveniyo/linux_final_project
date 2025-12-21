import api from "./api";

// Get all VMs
export const getAllVMs = () => {
  return api.get("/vms");
};

// Get single VM by ID
export const getVMById = (id) => {
  return api.get(`/vms/${id}`);
};

// Create new VM
export const createVM = (vmData) => {
  return api.post("/vms", vmData);
};

// Update VM
export const updateVM = (id, vmData) => {
  return api.put(`/vms/${id}`, vmData);
};

// Delete VM
export const deleteVM = (id) => {
  return api.delete(`/vms/${id}`);
};

// Start VM
export const startVM = (id) => {
  return api.post(`/vms/${id}/start`);
};

// Stop VM
export const stopVM = (id) => {
  return api.post(`/vms/${id}/stop`);
};

// Get VM status
export const getVMStatus = (id) => {
  return api.get(`/vms/${id}/status`);
};

// Install service on VM
export const installService = (vmId, serviceData) => {
  return api.post(`/vms/${vmId}/services`, serviceData);
};

// Get services for a VM
export const getServicesByVM = (vmId) => {
  return api.get(`/vms/${vmId}/services`);
};

// Create user on VM
export const createUser = (vmId, userData) => {
  return api.post(`/vms/${vmId}/users`, userData);
};

// Get users for a VM
export const getUsersByVM = (vmId) => {
  return api.get(`/vms/${vmId}/users`);
};

// Get VM stats
export const getVMStats = () => {
  return api.get("/stats");
};

// Download ISO from URL
export const downloadISO = (data) => {
  return api.post("/isos/download", data);
};

// Upload ISO file
export const uploadISO = (formData) => {
  return api.post("/isos/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// Get all activities
export const getAllActivities = () => {
  return api.get("/activities");
};

// Get activities for a specific VM
export const getInstanceActivities = (vmId) => {
  return api.get(`/activities/${vmId}`);
};
