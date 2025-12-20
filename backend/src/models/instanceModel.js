import { query } from '../config/database.js';

/**
 * Instance Model - Handles all database operations for virtual machines
 */

// Get all instances
export const getAllInstances = async () => {
  const result = await query('SELECT * FROM instances ORDER BY created_at DESC');
  return result.rows;
};

// Get instance by ID
export const getInstanceById = async (id) => {
  const result = await query('SELECT * FROM instances WHERE id = $1', [id]);
  return result.rows[0];
};

// Get instance by name
export const getInstanceByName = async (name) => {
  const result = await query('SELECT * FROM instances WHERE name = $1', [name]);
  return result.rows[0];
};

// Create new instance
export const createInstance = async (instanceData) => {
  const { name, os_type, cpu, ram, storage, ip_address, uuid } = instanceData;
  const result = await query(
    `INSERT INTO instances (name, os_type, cpu, ram, storage, ip_address, uuid, status) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
     RETURNING *`,
    [name, os_type, cpu, ram, storage, ip_address, uuid, 'stopped']
  );
  return result.rows[0];
};

// Update instance status
export const updateInstanceStatus = async (id, status) => {
  const result = await query(
    'UPDATE instances SET status = $1 WHERE id = $2 RETURNING *',
    [status, id]
  );
  return result.rows[0];
};

// Update instance IP address
export const updateInstanceIP = async (id, ip_address) => {
  const result = await query(
    'UPDATE instances SET ip_address = $1 WHERE id = $2 RETURNING *',
    [ip_address, id]
  );
  return result.rows[0];
};

// Delete instance
export const deleteInstance = async (id) => {
  const result = await query('DELETE FROM instances WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
};

// Get instance count
export const getInstanceCount = async () => {
  const result = await query('SELECT COUNT(*) as count FROM instances');
  return parseInt(result.rows[0].count);
};

export default {
  getAllInstances,
  getInstanceById,
  getInstanceByName,
  createInstance,
  updateInstanceStatus,
  updateInstanceIP,
  deleteInstance,
  getInstanceCount
};
