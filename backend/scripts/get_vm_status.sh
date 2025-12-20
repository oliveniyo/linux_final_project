#!/bin/bash

################################################################################
# get_vm_status.sh - Gets the status of a VirtualBox VM
# Usage: ./get_vm_status.sh <vm_name>
# Example: ./get_vm_status.sh myserver
################################################################################

if [ "$#" -ne 1 ]; then
    echo "{\"success\": false, \"message\": \"Invalid arguments\"}"
    exit 1
fi

VM_NAME="$1"

if ! command -v VBoxManage &> /dev/null; then
    echo "{\"success\": false, \"message\": \"VBoxManage not found\"}"
    exit 1
fi

if ! VBoxManage list vms | grep -q "\"$VM_NAME\""; then
    echo "{\"success\": false, \"message\": \"VM does not exist\"}"
    exit 1
fi

VM_STATE=$(VBoxManage showvminfo "$VM_NAME" --machinereadable | grep "^VMState=" | cut -d'"' -f2)

echo "{\"success\": true, \"name\": \"$VM_NAME\", \"status\": \"$VM_STATE\"}"
exit 0
