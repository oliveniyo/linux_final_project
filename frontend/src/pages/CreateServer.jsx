import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineArrowLeft, HiOutlineCheck } from "react-icons/hi2";
import { Card, Button, Input, Select } from "../components";
import toast from "react-hot-toast";
import * as vmService from "../services/vmService";

export default function CreateServer() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [isoMethod, setIsoMethod] = useState("download"); // "download" or "local"
  const [isoPath, setIsoPath] = useState("");
  const [isoFileName, setIsoFileName] = useState("");
  const [isoUrl, setIsoUrl] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    os_type: "Ubuntu_64",
    cpu: 2,
    ram: 2048,
    storage: 20000,
    services: [],
    username: "",
    password: "",
    has_sudo: false,
  });

  const osTypes = [
    { value: "Ubuntu_64", label: "Ubuntu 64-bit" },
    { value: "Debian_64", label: "Debian 64-bit" },
    { value: "RedHat_64", label: "Red Hat 64-bit" },
    { value: "Fedora_64", label: "Fedora 64-bit" },
    { value: "Linux_64", label: "Linux 64-bit" },
  ];

  const services = [
    { name: "nginx", label: "Nginx", desc: "Web server" },
    { name: "apache2", label: "Apache", desc: "Web server" },
    { name: "mysql", label: "MySQL", desc: "Database" },
    { name: "postgresql", label: "PostgreSQL", desc: "Database" },
    { name: "docker", label: "Docker", desc: "Containers" },
    { name: "nodejs", label: "Node.js", desc: "Runtime" },
    { name: "python3", label: "Python", desc: "Runtime" },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleServiceToggle = (serviceName) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(serviceName)
        ? prev.services.filter((s) => s !== serviceName)
        : [...prev.services, serviceName],
    }));
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Get the full path if available, otherwise use filename with a common path
      const fullPath = file.webkitRelativePath || file.name;
      setIsoFileName(file.name);
      // For most browsers, we can only get the filename, so construct the path
      // User will need to provide full path or we use the Downloads folder as default
      setIsoPath(`/home/it-student/Downloads/${file.name}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter a server name");
      return;
    }

    if (isoMethod === "download" && !isoUrl.trim()) {
      toast.error("Please enter an ISO download URL");
      return;
    }

    if (isoMethod === "local" && !isoPath.trim()) {
      toast.error("Please enter an ISO file path");
      return;
    }

    // Show creating message and keep it throughout the process
    const creatingToastId = toast.loading("Creating server...");

    try {
      // Handle ISO first
      let attachedIsoPath = null;
      if (isoMethod === "download") {
        const isoResponse = await vmService.downloadISO({ url: isoUrl });
        attachedIsoPath = isoResponse.data.data.path;
      } else if (isoMethod === "local") {
        // Use the ISO path directly - no upload needed
        attachedIsoPath = isoPath;
      }

      // Create VM
      const vmData = {
        name: formData.name,
        os_type: formData.os_type,
        cpu: parseInt(formData.cpu),
        ram: parseInt(formData.ram),
        storage: parseInt(formData.storage),
        iso_path: attachedIsoPath,
      };

      const response = await vmService.createVM(vmData);
      const vmId = response.data.data.id;

      // Install services if any selected
      if (formData.services.length > 0) {
        for (const service of formData.services) {
          try {
            await vmService.installService(vmId, { service_name: service });
          } catch (error) {
            console.error(`Failed to install ${service}:`, error);
          }
        }
      }

      // Create user if provided
      if (formData.username && formData.password) {
        try {
          await vmService.createUser(vmId, {
            username: formData.username,
            password: formData.password,
            has_sudo: formData.has_sudo,
          });
        } catch (error) {
          console.error("Failed to create user:", error);
        }
      }

      toast.success("Server created successfully!", { id: creatingToastId });
      setTimeout(() => navigate("/"), 1000);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create server", {
        id: creatingToastId,
      });
      console.error("Error creating VM:", error);
    }
  };

  return (
    <div className="min-h-screen bg-green-50">
      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Header */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 mb-6"
        >
          <HiOutlineArrowLeft className="h-5 w-5" />
          <span>Back to Dashboard</span>
        </button>

        <h1 className="text-4xl font-bold text-green-950 mb-2">
          Create New Server
        </h1>
        <p className="text-gray-700 mb-10">
          Configure your new virtual machine
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Server Details */}
          <Card>
            <h2 className="text-2xl font-bold text-green-950 mb-6">
              Server Details
            </h2>
            <div className="space-y-4">
              <Input
                label="Server Name *"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="my-awesome-server"
                required
              />
              <Select
                label="Operating System *"
                name="os_type"
                value={formData.os_type}
                onChange={handleChange}
                options={osTypes}
              />
            </div>
          </Card>

          {/* ISO Selection */}
          <Card>
            <h2 className="text-2xl font-bold text-green-950 mb-6">
              Installation Media
            </h2>
            <div className="space-y-4">
              <div className="flex gap-6">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="isoMethod"
                    value="download"
                    checked={isoMethod === "download"}
                    onChange={(e) => setIsoMethod(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="text-green-950 font-medium">
                    Download ISO
                  </span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="isoMethod"
                    value="local"
                    checked={isoMethod === "local"}
                    onChange={(e) => setIsoMethod(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="text-green-950 font-medium">
                    Use Local ISO
                  </span>
                </label>
              </div>

              {isoMethod === "download" ? (
                <Input
                  label="ISO Download URL *"
                  type="url"
                  value={isoUrl}
                  onChange={(e) => setIsoUrl(e.target.value)}
                  placeholder="https://releases.ubuntu.com/22.04/ubuntu-22.04.3-live-server-amd64.iso"
                />
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-green-950 mb-2">
                      Select ISO File *
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".iso"
                      onChange={handleFileSelect}
                      style={{ display: "none" }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                    >
                      {isoFileName ? `✓ ${isoFileName}` : "Browse for ISO File"}
                    </button>
                  </div>
                  <Input
                    label="Full ISO Path"
                    value={isoPath}
                    onChange={(e) => setIsoPath(e.target.value)}
                    placeholder="/home/it-student/Downloads/ubuntu-25.04-desktop-amd64.iso"
                    type="text"
                    disabled={false}
                  />
                </div>
              )}
            </div>
          </Card>

          {/* Resources */}
          <Card>
            <h2 className="text-2xl font-bold text-green-950 mb-6">
              Resources
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="CPU Cores"
                name="cpu"
                type="number"
                value={formData.cpu}
                onChange={handleChange}
                min="1"
                max="8"
              />
              <Input
                label="RAM (MB)"
                name="ram"
                type="number"
                value={formData.ram}
                onChange={handleChange}
                min="512"
                max="16384"
                step="512"
              />
              <Input
                label="Storage (MB)"
                name="storage"
                type="number"
                value={formData.storage}
                onChange={handleChange}
                min="10000"
                max="100000"
                step="1000"
              />
            </div>
            <p className="text-gray-700 text-sm mt-4">
              Storage: {(formData.storage / 1024).toFixed(1)} GB
            </p>
          </Card>

          {/* Services */}
          <Card>
            <h2 className="text-2xl font-bold text-green-950 mb-6">
              Services to Install
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map((service) => (
                <label
                  key={service.name}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    formData.services.includes(service.name)
                      ? "border-green-500 bg-green-50"
                      : "border-gray-300 hover:border-gray-400 bg-white"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.services.includes(service.name)}
                      onChange={() => handleServiceToggle(service.name)}
                      className="w-4 h-4 text-green-950 rounded"
                    />
                    <div>
                      <p className="font-semibold text-green-950">
                        {service.label}
                      </p>
                      <p className="text-sm text-gray-700">{service.desc}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </Card>

          {/* User Creation */}
          <Card>
            <h2 className="text-2xl font-bold text-green-950 mb-6">
              Create Initial User (Optional)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input
                label="Username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="olive"
              />
              <Input
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                name="has_sudo"
                checked={formData.has_sudo}
                onChange={handleChange}
                className="w-4 h-4 text-green-950 rounded"
              />
              <span className="text-green-950">Grant sudo privileges</span>
            </label>
          </Card>

          {/* Submit */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/")}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
            >
              <HiOutlineCheck className="h-5 w-5" />
              <span>{loading ? "Creating..." : "Create Server"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
