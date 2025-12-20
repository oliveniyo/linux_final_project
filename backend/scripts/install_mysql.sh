#!/bin/bash

# Install MySQL on a VirtualBox VM
# Usage: ./install_mysql.sh <vm_name>

VM_NAME="$1"

if [ -z "$VM_NAME" ]; then
    echo "{\"success\": false, \"message\": \"VM name not provided\"}"
    exit 1
fi

echo "Installing MySQL on VM: $VM_NAME..."

# Execute commands in the VM via VBoxManage
VBoxManage guestcontrol "$VM_NAME" run --username root --password root -- /bin/bash -c "
    apt-get update -y
    DEBIAN_FRONTEND=noninteractive apt-get install -y mysql-server
    systemctl start mysql
    systemctl enable mysql
    mysql --version
    echo 'MySQL installed successfully'
" 2>&1

if [ $? -eq 0 ]; then
    echo "{\"success\": true, \"service\": \"mysql\", \"message\": \"MySQL installed successfully on $VM_NAME\"}"
    exit 0
else
    echo "{\"success\": false, \"service\": \"mysql\", \"message\": \"Failed to install MySQL on $VM_NAME\"}"
    exit 1
fi
