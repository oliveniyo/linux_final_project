import { useState, useEffect } from "react";
import { HiOutlinePlus, HiOutlineSparkles } from "react-icons/hi2";
import {
  Card,
  Button,
  EmptyState,
  LoadingSpinner,
  ActivityLog,
} from "../components";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import * as vmService from "../services/vmService";

export default function Dashboard() {
  const [vms, setVms] = useState([]);
  const [stats, setStats] = useState({ total: 0, running: 0, stopped: 0 });
  const [loading, setLoading] = useState(true);

  const fetchVMs = async () => {
    try {
      setLoading(true);
      const response = await vmService.getAllVMs();
      const vmList = response.data.data || [];
      setVms(vmList);

      // Calculate stats
      const total = vmList.length;
      const running = vmList.filter((vm) => vm.status === "running").length;
      const stopped = vmList.filter((vm) => vm.status === "stopped").length;
      setStats({ total, running, stopped });
    } catch (error) {
      console.error("Error fetching VMs:", error);
      toast.error("Failed to load virtual machines");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVMs();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner text="Loading virtual machines..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-bold text-green-950">Dashboard</h1>
            <p className="text-gray-700 mt-2">Manage your virtual machines</p>
          </div>
          <Link to="/create">
            <Button variant="primary" size="lg">
              <HiOutlinePlus className="h-5 w-5" />
              <span>Create Server</span>
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm font-medium">
                  Total Servers
                </p>
                <p className="text-3xl font-bold text-green-950 mt-2">
                  {stats.total}
                </p>
              </div>
              <div className="bg-green-100 p-4 rounded-lg">
                <HiOutlineSparkles className="h-8 w-8 text-green-950" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm font-medium">Running</p>
                <p className="text-3xl font-bold text-green-950 mt-2">
                  {stats.running}
                </p>
              </div>
              <div className="bg-green-100 p-4 rounded-lg">
                <HiOutlineSparkles className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm font-medium">Stopped</p>
                <p className="text-3xl font-bold text-green-950 mt-2">
                  {stats.stopped}
                </p>
              </div>
              <div className="bg-red-100 p-4 rounded-lg">
                <HiOutlineSparkles className="h-8 w-8 text-red-800" />
              </div>
            </div>
          </Card>
        </div>

        {/* Virtual Machines List */}
        <Card>
          <h2 className="text-2xl font-bold text-green-950 mb-6">
            Virtual Machines
          </h2>

          {vms.length === 0 ? (
            <EmptyState
              title="No virtual machines"
              message="Create your first virtual machine to get started"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="text-left py-3 px-4 font-semibold text-green-950">
                      Name
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-green-950">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-green-950">
                      CPU
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-green-950">
                      RAM
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-green-950">
                      Storage
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-green-950">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {vms.map((vm) => (
                    <tr
                      key={vm.id}
                      className="border-b border-green-100 hover:bg-green-50"
                    >
                      <td className="py-4 px-4 text-green-950 font-medium">
                        {vm.name}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            vm.status === "running"
                              ? "bg-green-100 text-green-900"
                              : "bg-red-100 text-red-900"
                          }`}
                        >
                          {vm.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-700">
                        {vm.cpu} cores
                      </td>
                      <td className="py-4 px-4 text-gray-700">{vm.ram} MB</td>
                      <td className="py-4 px-4 text-gray-700">
                        {(vm.storage / 1024).toFixed(1)} GB
                      </td>
                      <td className="py-4 px-4">
                        <Link to={`/server/${vm.id}`}>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Activity Log */}
        <div className="mb-8">
          <ActivityLog />
        </div>
      </div>
    </div>
  );
}
