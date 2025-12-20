import { query } from '../config/database.js';

/**
 * Service Model - Handles all database operations for services
 */

// Get all services for an instance
export const getServicesByInstanceId = async (instanceId) => {
  const result = await query(
    'SELECT * FROM services WHERE instance_id = $1 ORDER BY installed_at DESC',
    [instanceId]
  );
  return result.rows;
};

// Get service by ID
export const getServiceById = async (id) => {
  const result = await query('SELECT * FROM services WHERE id = $1', [id]);
  return result.rows[0];
};

// Create/Install new service
export const createService = async (serviceData) => {
  const { instance_id, service_name, status } = serviceData;
  const result = await query(
    `INSERT INTO services (instance_id, service_name, status) 
     VALUES ($1, $2, $3) 
     RETURNING *`,
    [instance_id, service_name, status || 'active']
  );
  return result.rows[0];
};

// Update service status
export const updateServiceStatus = async (id, status) => {
  const result = await query(
    'UPDATE services SET status = $1 WHERE id = $2 RETURNING *',
    [status, id]
  );
  return result.rows[0];
};

// Delete service
export const deleteService = async (id) => {
  const result = await query('DELETE FROM services WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
};

// Check if service exists for instance
export const serviceExists = async (instanceId, serviceName) => {
  const result = await query(
    'SELECT * FROM services WHERE instance_id = $1 AND service_name = $2',
    [instanceId, serviceName]
  );
  return result.rows.length > 0;
};

export default {
  getServicesByInstanceId,
  getServiceById,
  createService,
  updateServiceStatus,
  deleteService,
  serviceExists
};
