#!/bin/bash

# Install Nginx on a VirtualBox VM
# Usage: ./install_nginx.sh <vm_name>

VM_NAME="$1"

if [ -z "$VM_NAME" ]; then
    echo "{\"success\": false, \"message\": \"VM name not provided\"}"
    exit 1
fi

echo "Installing Nginx on VM: $VM_NAME..."

# Execute commands in the VM via VBoxManage
VBoxManage guestcontrol "$VM_NAME" run --username root --password root -- /bin/bash -c "
    apt-get update -y
    apt-get install -y nginx
    systemctl start nginx
    systemctl enable nginx
    nginx -v
    echo 'Nginx installed successfully'
" 2>&1

if [ $? -eq 0 ]; then
    echo "{\"success\": true, \"service\": \"nginx\", \"message\": \"Nginx installed successfully on $VM_NAME\"}"
    exit 0
else
    echo "{\"success\": false, \"service\": \"nginx\", \"message\": \"Failed to install Nginx on $VM_NAME\"}"
    exit 1
fi
