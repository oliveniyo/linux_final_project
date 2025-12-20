import { exec } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const execPromise = promisify(exec);

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SCRIPTS_PATH = process.env.VBOX_SCRIPTS_PATH || join(__dirname, '../../scripts');

/**
 * Execute a shell script and return the result
 */
const executeScript = async (scriptName, args = []) => {
  try {
    const scriptPath = join(SCRIPTS_PATH, scriptName);
    const command = `bash ${scriptPath} ${args.join(' ')}`;
    
    console.log(`Executing: ${command}`);
    
    const { stdout, stderr } = await execPromise(command);
    
    if (stderr && !stdout) {
      throw new Error(stderr);
    }
    
    // Try to parse JSON output
    try {
      const lastLine = stdout.trim().split('\n').pop();
      const result = JSON.parse(lastLine);
      return result;
    } catch {
      // If not JSON, return raw output
      return { success: true, output: stdout };
    }
  } catch (error) {
    console.error(`Script execution error: ${error.message}`);
    return { success: false, message: error.message };
  }
};

/**
 * Create a new VM
 */
export const createVM = async (name, osType, cpu, ram, storage) => {
  return await executeScript('create_vm.sh', [name, osType, cpu, ram, storage]);
};

/**
 * Start a VM
 */
export const startVM = async (name) => {
  return await executeScript('start_vm.sh', [name]);
};

/**
 * Stop a VM
 */
export const stopVM = async (name) => {
  return await executeScript('stop_vm.sh', [name]);
};

/**
 * Destroy/Delete a VM
 */
export const destroyVM = async (name) => {
  return await executeScript('destroy_vm.sh', [name]);
};

/**
 * Install a service on VM
 */
export const installService = async (vmName, serviceName) => {
  return await executeScript('install_service.sh', [vmName, serviceName]);
};

/**
 * Create a user on VM
 */
export const createUser = async (vmName, username, password, hasSudo) => {
  return await executeScript('manage_users.sh', [vmName, username, password, hasSudo]);
};

/**
 * Get VM status
 */
export const getVMStatus = async (name) => {
  return await executeScript('get_vm_status.sh', [name]);
};

export default {
  createVM,
  startVM,
  stopVM,
  destroyVM,
  installService,
  createUser,
  getVMStatus
};
