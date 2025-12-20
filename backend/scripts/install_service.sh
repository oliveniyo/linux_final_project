#!/bin/bash

################################################################################
# install_service.sh - Installs a service on a VirtualBox VM
# Usage: ./install_service.sh <vm_name> <service_name>
# Example: ./install_service.sh myserver nginx
# 
# Note: This script simulates service installation.
# For real implementation, it would SSH into VM and install packages.
################################################################################

set -e  # Exit on any error

# Check if correct number of arguments
if [ "$#" -ne 2 ]; then
    echo "Error: Invalid number of arguments"
    echo "Usage: $0 <vm_name> <service_name>"
    echo "Example: $0 myserver nginx"
    exit 1
fi

VM_NAME="$1"
SERVICE_NAME="$2"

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

log "Installing service '$SERVICE_NAME' on VM: $VM_NAME"

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Map service name to installation script
case "$SERVICE_NAME" in
    nginx)
        INSTALL_SCRIPT="$SCRIPT_DIR/install_nginx.sh"
        ;;
    apache2)
        INSTALL_SCRIPT="$SCRIPT_DIR/install_apache2.sh"
        ;;
    mysql)
        INSTALL_SCRIPT="$SCRIPT_DIR/install_mysql.sh"
        ;;
    postgresql)
        INSTALL_SCRIPT="$SCRIPT_DIR/install_postgresql.sh"
        ;;
    docker)
        INSTALL_SCRIPT="$SCRIPT_DIR/install_docker.sh"
        ;;
    nodejs)
        INSTALL_SCRIPT="$SCRIPT_DIR/install_nodejs.sh"
        ;;
    python3)
        INSTALL_SCRIPT="$SCRIPT_DIR/install_python3.sh"
        ;;
    *)
        log "Error: Unknown service '$SERVICE_NAME'"
        echo "{\"success\": false, \"vm_name\": \"$VM_NAME\", \"service_name\": \"$SERVICE_NAME\", \"message\": \"Unknown service: $SERVICE_NAME\"}"
        exit 1
        ;;
esac

# Check if the installation script exists
if [ ! -f "$INSTALL_SCRIPT" ]; then
    log "Error: Installation script not found: $INSTALL_SCRIPT"
    echo "{\"success\": false, \"vm_name\": \"$VM_NAME\", \"service_name\": \"$SERVICE_NAME\", \"message\": \"Installation script not found for service: $SERVICE_NAME\"}"
    exit 1
fi

# Check if the script is executable
if [ ! -x "$INSTALL_SCRIPT" ]; then
    log "Error: Installation script is not executable: $INSTALL_SCRIPT"
    echo "{\"success\": false, \"vm_name\": \"$VM_NAME\", \"service_name\": \"$SERVICE_NAME\", \"message\": \"Installation script is not executable\"}"
    exit 1
fi

log "Executing installation script: $INSTALL_SCRIPT"

# Execute the installation script and capture output
if "$INSTALL_SCRIPT" "$VM_NAME" 2>&1 | while IFS= read -r line; do
    log "Service: $line"
done; then
    log "✅ Service '$SERVICE_NAME' installed successfully!"
    echo "{\"success\": true, \"vm_name\": \"$VM_NAME\", \"service_name\": \"$SERVICE_NAME\", \"message\": \"Service installed successfully\"}"
    exit 0
else
    log "❌ Failed to install service '$SERVICE_NAME'"
    echo "{\"success\": false, \"vm_name\": \"$VM_NAME\", \"service_name\": \"$SERVICE_NAME\", \"message\": \"Failed to install service\"}"
    exit 1
fi
