#!/bin/bash

# Install PostgreSQL on a VirtualBox VM
# Usage: ./install_postgresql.sh <vm_name>

VM_NAME="$1"

if [ -z "$VM_NAME" ]; then
    echo "{\"success\": false, \"message\": \"VM name not provided\"}"
    exit 1
fi

echo "Installing PostgreSQL on VM: $VM_NAME..."

# Execute commands in the VM via VBoxManage
VBoxManage guestcontrol "$VM_NAME" run --username root --password root -- /bin/bash -c "
    apt-get update -y
    apt-get install -y postgresql postgresql-contrib
    systemctl start postgresql
    systemctl enable postgresql
    psql --version
    echo 'PostgreSQL installed successfully'
" 2>&1

if [ $? -eq 0 ]; then
    echo "{\"success\": true, \"service\": \"postgresql\", \"message\": \"PostgreSQL installed successfully on $VM_NAME\"}"
    exit 0
else
    echo "{\"success\": false, \"service\": \"postgresql\", \"message\": \"Failed to install PostgreSQL on $VM_NAME\"}"
    exit 1
fi
