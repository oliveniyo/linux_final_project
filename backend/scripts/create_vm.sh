#!/bin/bash

################################################################################
# create_vm.sh - Creates a new VirtualBox virtual machine
# Usage: ./create_vm.sh <name> <os_type> <cpu> <ram> <storage>
# Example: ./create_vm.sh myserver Ubuntu_64 2 2048 20000
################################################################################

set -e  # Exit on any error

# Check if correct number of arguments
if [ "$#" -ne 5 ]; then
    echo "Error: Invalid number of arguments"
    echo "Usage: $0 <name> <os_type> <cpu> <ram_mb> <storage_mb>"
    echo "Example: $0 myserver Ubuntu_64 2 2048 20000"
    exit 1
fi

# Arguments
VM_NAME="$1"
OS_TYPE="$2"
CPU_COUNT="$3"
RAM_MB="$4"
STORAGE_MB="$5"

# VM Storage path
VM_PATH="$HOME/VirtualBox VMs/$VM_NAME"

# Log function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

# Check if VBoxManage is available
if ! command -v VBoxManage &> /dev/null; then
    log "ERROR: VBoxManage not found. Please install VirtualBox."
    exit 1
fi

# Check if VM already exists
if VBoxManage list vms | grep -q "\"$VM_NAME\""; then
    log "ERROR: VM '$VM_NAME' already exists"
    exit 1
fi

log "Creating VM: $VM_NAME"
log "  OS Type: $OS_TYPE"
log "  CPUs: $CPU_COUNT"
log "  RAM: ${RAM_MB}MB"
log "  Storage: ${STORAGE_MB}MB"

# Create the VM
log "Creating virtual machine..."
VBoxManage createvm --name "$VM_NAME" --ostype "$OS_TYPE" --register

# Configure VM settings
log "Configuring VM settings..."
VBoxManage modifyvm "$VM_NAME" \
    --memory "$RAM_MB" \
    --cpus "$CPU_COUNT" \
    --nic1 nat \
    --natpf1 "ssh,tcp,,2222,,22" \
    --boot1 disk \
    --boot2 dvd \
    --boot3 none \
    --boot4 none \
    --audio none \
    --usb off

# Create storage controller
log "Creating storage controller..."
VBoxManage storagectl "$VM_NAME" \
    --name "SATA Controller" \
    --add sata \
    --controller IntelAHCI \
    --portcount 2

# Create and attach virtual hard disk
log "Creating virtual hard disk..."
VBoxManage createhd \
    --filename "$VM_PATH/$VM_NAME.vdi" \
    --size "$STORAGE_MB" \
    --format VDI

log "Attaching virtual hard disk..."
VBoxManage storageattach "$VM_NAME" \
    --storagectl "SATA Controller" \
    --port 0 \
    --device 0 \
    --type hdd \
    --medium "$VM_PATH/$VM_NAME.vdi"

# Get VM UUID
VM_UUID=$(VBoxManage showvminfo "$VM_NAME" --machinereadable | grep "^UUID=" | cut -d'"' -f2)

log "✅ VM created successfully!"
log "VM UUID: $VM_UUID"
log "VM Name: $VM_NAME"
log ""
log "Note: To install an OS, attach an ISO file with:"
log "VBoxManage storageattach '$VM_NAME' --storagectl 'SATA Controller' --port 1 --device 0 --type dvddrive --medium /path/to/iso"

# Output JSON for the application
echo "{\"success\": true, \"uuid\": \"$VM_UUID\", \"name\": \"$VM_NAME\", \"message\": \"VM created successfully\"}"

exit 0
