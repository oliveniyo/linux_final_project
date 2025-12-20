#!/bin/bash

# Install Node.js on a VirtualBox VM
# Usage: ./install_nodejs.sh <vm_name>

VM_NAME="$1"

if [ -z "$VM_NAME" ]; then
    echo "{\"success\": false, \"message\": \"VM name not provided\"}"
    exit 1
fi

echo "Installing Node.js on VM: $VM_NAME..."

# Execute commands in the VM via VBoxManage
VBoxManage guestcontrol "$VM_NAME" run --username root --password root -- /bin/bash -c "
    apt-get update -y
    apt-get install -y curl
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt-get install -y nodejs
    node --version
    npm --version
    echo 'Node.js installed successfully'
" 2>&1

if [ $? -eq 0 ]; then
    echo "{\"success\": true, \"service\": \"nodejs\", \"message\": \"Node.js installed successfully on $VM_NAME\"}"
    exit 0
else
    echo "{\"success\": false, \"service\": \"nodejs\", \"message\": \"Failed to install Node.js on $VM_NAME\"}"
    exit 1
fi
