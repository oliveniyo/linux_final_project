#!/bin/bash

# Install Python3 on a VirtualBox VM
# Usage: ./install_python3.sh <vm_name>

VM_NAME="$1"

if [ -z "$VM_NAME" ]; then
    echo "{\"success\": false, \"message\": \"VM name not provided\"}"
    exit 1
fi

echo "Installing Python3 on VM: $VM_NAME..."

# Execute commands in the VM via VBoxManage
VBoxManage guestcontrol "$VM_NAME" run --username root --password root -- /bin/bash -c "
    apt-get update -y
    apt-get install -y python3 python3-pip python3-venv
    python3 --version
    pip3 --version
    echo 'Python3 installed successfully'
" 2>&1

if [ $? -eq 0 ]; then
    echo "{\"success\": true, \"service\": \"python3\", \"message\": \"Python3 installed successfully on $VM_NAME\"}"
    exit 0
else
    echo "{\"success\": false, \"service\": \"python3\", \"message\": \"Failed to install Python3 on $VM_NAME\"}"
    exit 1
fi
