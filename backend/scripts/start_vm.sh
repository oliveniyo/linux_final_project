#!/bin/bash

################################################################################
# start_vm.sh - Starts a VirtualBox virtual machine
# Usage: ./start_vm.sh <vm_name>
# Example: ./start_vm.sh myserver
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

if [ "$VM_STATE" == "running" ]; then
    log "VM '$VM_NAME' is already running"
    echo "{\"success\": true, \"message\": \"VM is already running\", \"status\": \"running\"}"
    exit 0
fi

log "Starting VM: $VM_NAME"
VBoxManage startvm "$VM_NAME" --type headless

sleep 2
log "✅ VM started successfully!"

echo "{\"success\": true, \"name\": \"$VM_NAME\", \"message\": \"VM started successfully\", \"status\": \"running\"}"
exit 0
