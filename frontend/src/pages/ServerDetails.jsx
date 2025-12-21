import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  HiOutlineArrowLeft,
  HiOutlinePlay,
  HiOutlineStop,
  HiOutlineTrash,
  HiOutlinePlus,
  HiOutlineCube,
  HiOutlineUser,
  HiOutlineArrowPath,
} from "react-icons/hi2";
import {
  Card,
  Button,
  LoadingSpinner,
  StatusBadge,
  Input,
  ActivityLog,
} from "../components";
import toast from "react-hot-toast";
import * as vmService from "../services/vmService";

export default function ServerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vm, setVm] = useState(null);
  const [services, setServices] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [newService, setNewService] = useState("");
  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    has_sudo: false,
  });

  useEffect(() => {
    fetchServerDetails();
  }, [id]);

  const fetchServerDetails = async () => {
    try {
      setLoading(true);
      const [vmResponse, servicesResponse, usersResponse] = await Promise.all([
        vmService.getVMById(id),
        vmService.getServicesByVM(id),
        vmService.getUsersByVM(id),
      ]);

      setVm(vmResponse.data.data);
      setServices(servicesResponse.data.data || []);
      setUsers(usersResponse.data.data || []);
    } catch (error) {
      toast.error("Failed to load server details");
      console.error("Error fetching server details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    try {
      toast.loading("Starting server...", { id: "vm-action" });
      await vmService.startVM(id);

      // Fetch updated VM data to ensure status is correct
      const response = await vmService.getVMById(id);
      setVm(response.data.data);

      toast.success("Server started successfully", { id: "vm-action" });
    } catch (error) {
      toast.error("Failed to start server", { id: "vm-action" });
      console.error("Error starting VM:", error);
    }
  };

  const handleStop = async () => {
    try {
      toast.loading("Stopping server...", { id: "vm-action" });
      await vmService.stopVM(id);

      // Fetch updated VM data to ensure status is correct
      const response = await vmService.getVMById(id);
      setVm(response.data.data);

      toast.success("Server stopped successfully", { id: "vm-action" });
    } catch (error) {
      toast.error("Failed to stop server", { id: "vm-action" });
      console.error("Error stopping VM:", error);
    }
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete this server? This action cannot be undone."
      )
    ) {
      try {
        toast.loading("Deleting server...", { id: "vm-delete" });
        await vmService.deleteVM(id);
        toast.success("Server deleted successfully", { id: "vm-delete" });
        setTimeout(() => navigate("/"), 1000);
      } catch (error) {
        toast.error("Failed to delete server", { id: "vm-delete" });
        console.error("Error deleting VM:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner text="Loading server details..." />
      </div>
    );
  }

  if (!vm) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <Card>
          <h2 className="text-2xl font-bold text-green-950 mb-4">
            Server not found
          </h2>
          <Button onClick={() => navigate("/")} variant="primary">
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 mb-6"
        >
          <HiOutlineArrowLeft className="h-5 w-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex justify-between items-start mb-10">
          <div>
            <h1 className="text-4xl font-bold text-green-950 mb-2">
              {vm.name}
            </h1>
            <p className="text-gray-700">
              Server ID: {vm.uuid?.substring(0, 13)}...
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <StatusBadge status={vm.status} />
            <Button variant="outline" size="sm" onClick={fetchServerDetails}>
              <HiOutlineArrowPath className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <h2 className="text-lg font-bold text-green-950 mb-4">
            Quick Actions
          </h2>
          <div className="flex flex-wrap gap-3">
            {vm.status === "running" ? (
              <Button variant="danger" size="md" onClick={handleStop}>
                <HiOutlineStop className="h-4 w-4" />
                <span>Stop Server</span>
              </Button>
            ) : (
              <Button variant="success" size="md" onClick={handleStart}>
                <HiOutlinePlay className="h-4 w-4" />
                <span>Start Server</span>
              </Button>
            )}
            <Button variant="danger" size="md" onClick={handleDelete}>
              <HiOutlineTrash className="h-4 w-4" />
              <span>Delete Server</span>
            </Button>
          </div>
        </Card>

        {/* Server Info */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">CPU Cores</p>
                <p className="text-3xl font-bold text-green-950 mt-2">
                  {vm.cpu}
                </p>
              </div>
              <div className="bg-blue-100 p-4 rounded-lg">
                <HiOutlineCube className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">RAM</p>
                <p className="text-3xl font-bold text-green-950 mt-2">
                  {vm.ram} MB
                </p>
              </div>
              <div className="bg-purple-100 p-4 rounded-lg">
                <HiOutlineCube className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">Storage</p>
                <p className="text-3xl font-bold text-green-950 mt-2">
                  {(vm.storage / 1024).toFixed(1)} GB
                </p>
              </div>
              <div className="bg-orange-100 p-4 rounded-lg">
                <HiOutlineCube className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div>
              <p className="text-gray-700 text-sm">Created</p>
              <p className="text-sm font-semibold text-green-950 mt-2">
                {vm.created_at
                  ? new Date(vm.created_at).toLocaleDateString()
                  : "N/A"}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {vm.created_at
                  ? new Date(vm.created_at).toLocaleTimeString()
                  : ""}
              </p>
            </div>
          </Card>
        </div>

        {/* Services and Users */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Services */}
          <Card>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-green-950">
                Installed Services
              </h2>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowServiceModal(true)}
              >
                <HiOutlinePlus className="h-4 w-4" />
              </Button>
            </div>
            {services.length === 0 ? (
              <p className="text-gray-700 text-center py-6">
                No services installed
              </p>
            ) : (
              <div className="space-y-2">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="p-4 bg-green-50 rounded border border-gray-300 hover:border-gray-400 transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-green-950">
                        {svc.service_name}
                      </p>
                      <span className="text-xs bg-green-100 text-green-900 px-2 py-1 rounded">
                        {svc.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Users */}
          <Card>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-green-950">Users</h2>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowUserModal(true)}
              >
                <HiOutlinePlus className="h-4 w-4" />
              </Button>
            </div>
            {users.length === 0 ? (
              <p className="text-gray-700 text-center py-6">No users created</p>
            ) : (
              <div className="space-y-2">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="p-4 bg-green-50 rounded border border-gray-300 hover:border-gray-400 transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-green-950">
                        {user.username}
                      </p>
                      {user.has_sudo && (
                        <span className="text-xs bg-purple-100 text-purple-900 px-2 py-1 rounded">
                          sudo
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Add Service Modal */}
        {showServiceModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="max-w-md w-full">
              <h3 className="text-xl font-bold text-green-950 mb-4">
                Install Service
              </h3>
              <Input
                label="Service Name"
                value={newService}
                onChange={(e) => setNewService(e.target.value)}
                placeholder="nginx"
              />
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="secondary"
                  onClick={() => setShowServiceModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={async () => {
                    if (!newService.trim()) {
                      toast.error("Please enter a service name");
                      return;
                    }
                    try {
                      toast.loading("Installing service...", { id: "service" });
                      await vmService.installService(id, {
                        service_name: newService,
                      });
                      toast.success("Service installed successfully", {
                        id: "service",
                      });
                      setNewService("");
                      setShowServiceModal(false);
                      fetchServerDetails();
                    } catch (error) {
                      toast.error("Failed to install service", {
                        id: "service",
                      });
                      console.error("Error installing service:", error);
                    }
                  }}
                >
                  Install
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Add User Modal */}
        {showUserModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="max-w-md w-full">
              <h3 className="text-xl font-bold text-green-950 mb-4">
                Create User
              </h3>
              <div className="space-y-4">
                <Input
                  label="Username"
                  value={newUser.username}
                  onChange={(e) =>
                    setNewUser({ ...newUser, username: e.target.value })
                  }
                  placeholder="olive"
                />
                <Input
                  label="Password"
                  type="password"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                  placeholder="••••••••"
                />
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newUser.has_sudo}
                    onChange={(e) =>
                      setNewUser({ ...newUser, has_sudo: e.target.checked })
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-green-950">Grant sudo privileges</span>
                </label>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="secondary"
                  onClick={() => setShowUserModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={async () => {
                    if (!newUser.username.trim() || !newUser.password.trim()) {
                      toast.error("Please enter username and password");
                      return;
                    }
                    try {
                      toast.loading("Creating user...", { id: "user" });
                      await vmService.createUser(id, newUser);
                      toast.success("User created successfully", {
                        id: "user",
                      });
                      setNewUser({
                        username: "",
                        password: "",
                        has_sudo: false,
                      });
                      setShowUserModal(false);
                      fetchServerDetails();
                    } catch (error) {
                      toast.error("Failed to create user", { id: "user" });
                      console.error("Error creating user:", error);
                    }
                  }}
                >
                  Create
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Activity Log */}
        <div className="mb-8">
          <ActivityLog vmId={id} />
        </div>
      </div>
    </div>
  );
}
