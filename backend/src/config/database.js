import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

// Create PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "127.0.0.1",
  database: process.env.DB_NAME || "virtual_server_manager",
  password: process.env.DB_PASSWORD || "",
  port: process.env.DB_PORT || 5432,
});

// Test connection
pool.connect((err, client, release) => {
  if (err) {
    console.error("Error connecting to PostgreSQL database:", err.message);
    console.error("Connection details:", {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT,
    });
  } else {
    console.log("✓ Connected to PostgreSQL database");
    release();
  }
});

// Helper function to run queries
export const query = (text, params) => {
  console.log(`[database] Executing query: ${text.substring(0, 100)}...`);
  return pool.query(text, params);
};

export default pool;
