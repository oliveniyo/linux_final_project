#!/bin/bash

################################################################################
# manage_users.sh - Creates a user on a VirtualBox VM
# Usage: ./manage_users.sh <vm_name> <username> <password> <has_sudo>
# Example: ./manage_users.sh myserver olive mypassword true
#
# Note: This script simulates user creation.
# For real implementation, it would SSH into VM and create user.
################################################################################

set -e  # Exit on any error

# Check if correct number of arguments
if [ "$#" -ne 4 ]; then
    echo "Error: Invalid number of arguments"
    echo "Usage: $0 <vm_name> <username> <password> <has_sudo>"
    echo "Example: $0 myserver olive mypassword true"
    exit 1
fi

VM_NAME="$1"
USERNAME="$2"
PASSWORD="$3"
HAS_SUDO="$4"

# Log function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

# Check if VBoxManage is available
if ! command -v VBoxManage &> /dev/null; then
    log "ERROR: VBoxManage not found. Please install VirtualBox."
    exit 1
fi

# Check if VM exists
if ! VBoxManage list vms | grep -q "\"$VM_NAME\""; then
    log "ERROR: VM '$VM_NAME' does not exist"
    echo "{\"success\": false, \"message\": \"VM does not exist\"}"
    exit 1
fi

# Check if VM is running
VM_STATE=$(VBoxManage showvminfo "$VM_NAME" --machinereadable | grep "^VMState=" | cut -d'"' -f2)

if [ "$VM_STATE" != "running" ]; then
    log "ERROR: VM '$VM_NAME' is not running. Please start the VM first."
    echo "{\"success\": false, \"message\": \"VM is not running\"}"
    exit 1
fi

log "Creating user '$USERNAME' on VM: $VM_NAME"

# Simulate user creation
# In a real scenario, you would SSH into the VM and run user creation commands
# Example:
# ssh -p 2222 user@localhost "sudo useradd -m -s /bin/bash $USERNAME"
# ssh -p 2222 user@localhost "echo '$USERNAME:$PASSWORD' | sudo chpasswd"

sleep 1  # Simulate user creation time
log "User '$USERNAME' created successfully"

if [ "$HAS_SUDO" == "true" ] || [ "$HAS_SUDO" == "1" ]; then
    log "Granting sudo privileges to '$USERNAME'..."
    # ssh -p 2222 user@localhost "sudo usermod -aG sudo $USERNAME"
    sleep 1
    log "Sudo privileges granted"
fi

log "Setting up user home directory..."
sleep 1

log "✅ User '$USERNAME' created successfully!"

# Output JSON for the application
echo "{\"success\": true, \"vm_name\": \"$VM_NAME\", \"username\": \"$USERNAME\", \"has_sudo\": $HAS_SUDO, \"message\": \"User created successfully\"}"

exit 0
