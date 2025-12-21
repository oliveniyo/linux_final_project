import pool from "../config/database.js";

/**
 * Log an activity
 */
export const logActivity = async (instanceId, action, description) => {
  try {
    const query = `
      INSERT INTO activity_logs (instance_id, action, description)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const result = await pool.query(query, [instanceId, action, description]);
    return result.rows[0];
  } catch (error) {
    console.error("[database] Error logging activity:", error);
    throw error;
  }
};

/**
 * Get all activities (global activity log)
 */
export const getAllActivities = async (limit = 50) => {
  try {
    const query = `
      SELECT 
        al.id,
        al.instance_id,
        al.action,
        al.description,
        al.timestamp,
        i.name as instance_name
      FROM activity_logs al
      LEFT JOIN instances i ON al.instance_id = i.id
      ORDER BY al.timestamp DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    return result.rows;
  } catch (error) {
    console.error("[database] Error fetching activities:", error);
    throw error;
  }
};

/**
 * Get activities for a specific VM
 */
export const getInstanceActivities = async (instanceId) => {
  try {
    const query = `
      SELECT *
      FROM activity_logs
      WHERE instance_id = $1
      ORDER BY timestamp DESC
    `;
    const result = await pool.query(query, [instanceId]);
    return result.rows;
  } catch (error) {
    console.error("[database] Error fetching instance activities:", error);
    throw error;
  }
};
