#!/bin/bash

################################################################################
# stop_vm.sh - Stops a VirtualBox virtual machine
# Usage: ./stop_vm.sh <vm_name>
# Example: ./stop_vm.sh myserver
################################################################################

set -e  # Exit on any error

if [ "$#" -ne 1 ]; then
    echo "Usage: $0 <vm_name>"
    exit 1
fi

VM_NAME="$1"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

if ! command -v VBoxManage &> /dev/null; then
    log "ERROR: VBoxManage not found"
    exit 1
fi

if ! VBoxManage list vms | grep -q "\"$VM_NAME\""; then
    log "ERROR: VM '$VM_NAME' does not exist"
    echo "{\"success\": false, \"message\": \"VM does not exist\"}"
    exit 1
fi

VM_STATE=$(VBoxManage showvminfo "$VM_NAME" --machinereadable | grep "^VMState=" | cut -d'"' -f2)

if [ "$VM_STATE" != "running" ]; then
    log "VM '$VM_NAME' is not running (state: $VM_STATE)"
    echo "{\"success\": true, \"message\": \"VM is already stopped\", \"status\": \"stopped\"}"
    exit 0
fi

log "Stopping VM: $VM_NAME"
# First try graceful shutdown with ACPI power button
VBoxManage controlvm "$VM_NAME" acpipowerbutton

# Wait for graceful shutdown
sleep 5

# Check if VM is still running
VM_STATE=$(VBoxManage showvminfo "$VM_NAME" --machinereadable | grep "^VMState=" | cut -d'"' -f2)

# If still running, force poweroff
if [ "$VM_STATE" = "running" ]; then
    log "VM still running, forcing poweroff..."
    VBoxManage controlvm "$VM_NAME" poweroff
    sleep 2
fi

log "✅ VM stopped successfully!"

echo "{\"success\": true, \"name\": \"$VM_NAME\", \"message\": \"VM stopped successfully\", \"status\": \"stopped\"}"
exit 0
