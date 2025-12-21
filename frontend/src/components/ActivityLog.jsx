import { useEffect, useState } from "react";
import { HiOutlineArrowPath } from "react-icons/hi2";
import { Card, Button, LoadingSpinner } from "../components";
import * as vmService from "../services/vmService";

export default function ActivityLog({ vmId = null }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, [vmId]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      let response;
      if (vmId) {
        response = await vmService.getInstanceActivities(vmId);
      } else {
        response = await vmService.getAllActivities();
      }
      setActivities(response.data.data || []);
    } catch (error) {
      console.error("Error fetching activities:", error);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case "CREATED":
        return "bg-green-100 text-green-900";
      case "STARTED":
        return "bg-blue-100 text-blue-900";
      case "STOPPED":
        return "bg-yellow-100 text-yellow-900";
      case "DELETED":
        return "bg-red-100 text-red-900";
      case "SERVICE_INSTALLED":
        return "bg-purple-100 text-purple-900";
      case "USER_CREATED":
        return "bg-indigo-100 text-indigo-900";
      default:
        return "bg-gray-100 text-gray-900";
    }
  };

  const formatAction = (action) => {
    return action
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner text="Loading activities..." />
      </div>
    );
  }

  return (
    <Card>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-green-950">
          {vmId ? "Activity History" : "All Activities"}
        </h2>
        <Button variant="outline" size="sm" onClick={fetchActivities}>
          <HiOutlineArrowPath className="h-4 w-4" />
        </Button>
      </div>

      {activities.length === 0 ? (
        <p className="text-gray-700 text-center py-8">
          No activities recorded yet
        </p>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="p-4 bg-gray-50 rounded border border-gray-200 hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${getActionColor(
                        activity.action
                      )}`}
                    >
                      {formatAction(activity.action)}
                    </span>
                    {!vmId && activity.instance_name && (
                      <span className="text-xs text-gray-600 font-medium">
                        on "{activity.instance_name}"
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-700">
                    {activity.description}
                  </p>
                </div>
                <div className="text-xs text-gray-500 text-right whitespace-nowrap">
                  <p>{new Date(activity.timestamp).toLocaleDateString()}</p>
                  <p>{new Date(activity.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
