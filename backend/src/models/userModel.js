import { query } from '../config/database.js';

/**
 * VM User Model - Handles all database operations for VM users
 */

// Get all users for an instance
export const getUsersByInstanceId = async (instanceId) => {
  const result = await query(
    'SELECT * FROM vm_users WHERE instance_id = $1 ORDER BY created_at DESC',
    [instanceId]
  );
  return result.rows;
};

// Get user by ID
export const getUserById = async (id) => {
  const result = await query('SELECT * FROM vm_users WHERE id = $1', [id]);
  return result.rows[0];
};

// Create new user
export const createUser = async (userData) => {
  const { instance_id, username, has_sudo } = userData;
  const result = await query(
    `INSERT INTO vm_users (instance_id, username, has_sudo) 
     VALUES ($1, $2, $3) 
     RETURNING *`,
    [instance_id, username, has_sudo || false]
  );
  return result.rows[0];
};

// Update user sudo access
export const updateUserSudo = async (id, hasSudo) => {
  const result = await query(
    'UPDATE vm_users SET has_sudo = $1 WHERE id = $2 RETURNING *',
    [hasSudo, id]
  );
  return result.rows[0];
};

// Delete user
export const deleteUser = async (id) => {
  const result = await query('DELETE FROM vm_users WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
};

// Check if user exists for instance
export const userExists = async (instanceId, username) => {
  const result = await query(
    'SELECT * FROM vm_users WHERE instance_id = $1 AND username = $2',
    [instanceId, username]
  );
  return result.rows.length > 0;
};

export default {
  getUsersByInstanceId,
  getUserById,
  createUser,
  updateUserSudo,
  deleteUser,
  userExists
};
