#!/bin/bash

# Install Apache2 on a VirtualBox VM
# Usage: ./install_apache2.sh <vm_name>

VM_NAME="$1"

if [ -z "$VM_NAME" ]; then
    echo "{\"success\": false, \"message\": \"VM name not provided\"}"
    exit 1
fi

echo "Installing Apache2 on VM: $VM_NAME..."

# Execute commands in the VM via VBoxManage
VBoxManage guestcontrol "$VM_NAME" run --username root --password root -- /bin/bash -c "
    apt-get update -y
    apt-get install -y apache2
    systemctl start apache2
    systemctl enable apache2
    apache2 -v
    echo 'Apache2 installed successfully'
" 2>&1

if [ $? -eq 0 ]; then
    echo "{\"success\": true, \"service\": \"apache2\", \"message\": \"Apache2 installed successfully on $VM_NAME\"}"
    exit 0
else
    echo "{\"success\": false, \"service\": \"apache2\", \"message\": \"Failed to install Apache2 on $VM_NAME\"}"
    exit 1
fi
