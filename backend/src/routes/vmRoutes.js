import express from 'express';
import * as vmController from '../controllers/vmController.js';

const router = express.Router();

/**
 * VM Routes
 * Base path: /api/vms
 */

// Get all VMs
router.get('/', vmController.getAllVMs);

// Get VM by ID
router.get('/:id', vmController.getVMById);

// Create new VM
router.post('/', vmController.createVM);

// Start VM
router.put('/:id/start', vmController.startVM);

// Stop VM
router.put('/:id/stop', vmController.stopVM);

// Get VM status
router.get('/:id/status', vmController.getVMStatus);

// Delete VM
router.delete('/:id', vmController.deleteVM);

export default router;
