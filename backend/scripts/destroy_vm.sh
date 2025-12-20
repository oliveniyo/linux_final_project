#!/bin/bash

################################################################################
# destroy_vm.sh - Stops and deletes a VirtualBox virtual machine
# Usage: ./destroy_vm.sh <vm_name>
# Example: ./destroy_vm.sh myserver
################################################################################

set -e  # Exit on any error

# Check if correct number of arguments
if [ "$#" -ne 1 ]; then
    echo "Error: Invalid number of arguments"
    echo "Usage: $0 <vm_name>"
    echo "Example: $0 myserver"
    exit 1
fi

VM_NAME="$1"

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

log "Destroying VM: $VM_NAME"

# Check if VM is running and stop it
VM_STATE=$(VBoxManage showvminfo "$VM_NAME" --machinereadable | grep "^VMState=" | cut -d'"' -f2)

if [ "$VM_STATE" == "running" ]; then
    log "Stopping VM..."
    VBoxManage controlvm "$VM_NAME" poweroff
    sleep 2
fi

# Unregister and delete VM
log "Deleting VM and its files..."
VBoxManage unregistervm "$VM_NAME" --delete

log "✅ VM destroyed successfully!"

# Output JSON for the application
echo "{\"success\": true, \"name\": \"$VM_NAME\", \"message\": \"VM destroyed successfully\"}"

exit 0
