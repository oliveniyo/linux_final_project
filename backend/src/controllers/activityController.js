import * as activityModel from "../models/activityModel.js";

/**
 * Get all activities
 */
export const getAllActivities = async (req, res) => {
  try {
    const limit = req.query.limit || 50;
    const activities = await activityModel.getAllActivities(limit);

    res.json({
      success: true,
      data: activities,
    });
  } catch (error) {
    console.error("Error fetching activities:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch activities",
      error: error.message,
    });
  }
};

/**
 * Get activities for a specific VM
 */
export const getInstanceActivities = async (req, res) => {
  try {
    const { id } = req.params;
    const activities = await activityModel.getInstanceActivities(id);

    res.json({
      success: true,
      data: activities,
    });
  } catch (error) {
    console.error("Error fetching instance activities:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch activities",
      error: error.message,
    });
  }
};
