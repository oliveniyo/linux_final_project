import pool from "../config/database.js";

/**
 * Initialize database tables
 * Creates 4 tables: instances, services, vm_users, activity_logs
 */
export const initializeDatabase = async () => {
  try {
    // Create instances table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS instances (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        os_type VARCHAR(50) NOT NULL,
        cpu INTEGER NOT NULL,
        ram INTEGER NOT NULL,
        storage INTEGER NOT NULL,
        ip_address VARCHAR(45),
        status VARCHAR(20) DEFAULT 'stopped',
        uuid VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create services table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        instance_id INTEGER NOT NULL,
        service_name VARCHAR(100) NOT NULL,
        status VARCHAR(20) DEFAULT 'inactive',
        installed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (instance_id) REFERENCES instances(id) ON DELETE CASCADE,
        UNIQUE(instance_id, service_name)
      )
    `);

    // Create vm_users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vm_users (
        id SERIAL PRIMARY KEY,
        instance_id INTEGER NOT NULL,
        username VARCHAR(100) NOT NULL,
        has_sudo BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (instance_id) REFERENCES instances(id) ON DELETE CASCADE,
        UNIQUE(instance_id, username)
      )
    `);

    // Create activity_logs table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id SERIAL PRIMARY KEY,
        instance_id INTEGER,
        action VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (instance_id) REFERENCES instances(id) ON DELETE SET NULL
      )
    `);

    console.log("Database tables created successfully");
    return true;
  } catch (error) {
    console.error("Error creating database tables:", error.message);
    throw error;
  }
};

/**
 * Drop all tables (for testing/reset)
 */
export const dropAllTables = async () => {
  try {
    await pool.query("DROP TABLE IF EXISTS activity_logs CASCADE");
    await pool.query("DROP TABLE IF EXISTS vm_users CASCADE");
    await pool.query("DROP TABLE IF EXISTS services CASCADE");
    await pool.query("DROP TABLE IF EXISTS instances CASCADE");
    console.log("All tables dropped successfully");
  } catch (error) {
    console.error("Error dropping tables:", error.message);
    throw error;
  }
};
