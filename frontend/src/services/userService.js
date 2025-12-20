import api from "./api";

// Create user
export const createUser = (userData) => {
  return api.post("/users", userData);
};

// Get all users
export const getAllUsers = () => {
  return api.get("/users");
};

// Get user by ID
export const getUserById = (id) => {
  return api.get(`/users/${id}`);
};

// Update user
export const updateUser = (id, userData) => {
  return api.put(`/users/${id}`, userData);
};

// Delete user
export const deleteUser = (id) => {
  return api.delete(`/users/${id}`);
};

// Get users for a specific VM
export const getUsersByVM = (vmId) => {
  return api.get(`/vms/${vmId}/users`);
};

// Add user to VM
export const addUserToVM = (vmId, userData) => {
  return api.post(`/vms/${vmId}/users`, userData);
};
