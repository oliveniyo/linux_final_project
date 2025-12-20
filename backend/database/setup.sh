#!/bin/bash

# Database Setup Script for Virtual Server Manager
# This script creates the PostgreSQL database

DB_NAME="virtual_server_manager"
DB_USER="postgres"

echo "Setting up PostgreSQL database..."

# Check if PostgreSQL is running
if ! pg_isready -q; then
  echo "PostgreSQL is not running. Please start PostgreSQL service."
  exit 1
fi

# Create database
echo "Creating database: $DB_NAME"
psql -U $DB_USER -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1 || psql -U $DB_USER -c "CREATE DATABASE $DB_NAME"

if [ $? -eq 0 ]; then
  echo "Database '$DB_NAME' created successfully"
else
  echo "Database '$DB_NAME' might already exist"
fi

echo ""
echo "Database setup complete!"
echo "   Database Name: $DB_NAME"
echo "   Connection: postgresql://localhost:5432/$DB_NAME"
echo ""
echo "Next steps:"
echo "   1. Update .env file with your PostgreSQL password"
echo "   2. Run 'npm run dev' to start the server"
echo "   3. Database tables will be created automatically"
