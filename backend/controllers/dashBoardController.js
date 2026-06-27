const Lead = require("../models/Lead");
const Activity = require("../models/Activity");

// Roles that should see ALL data, not just their own
const FULL_ACCESS_ROLES = ["admin", "manager"];

const getDashboardStats = async (req, res) => {
  try {
    const hasFullAccess = FULL_ACCESS_ROLES.includes(req.user.role);

    const leadFilter = hasFullAccess ? {} : { assignedTo: req.user.id };
    const activityFilter = hasFullAccess ? {} : { performedBy: req.user.id };

    const totalLeads = await Lead.countDocuments(leadFilter);

    const highPriorityLeads = await Lead.countDocuments({
      ...leadFilter,
      "aiAnalysis.priority": "High"
    });

    const totalActivities = await Activity.countDocuments(activityFilter);

    const totalRevenue = await Lead.aggregate([
      { $match: leadFilter },
      {
        $group: {
          _id: null,
          total: { $sum: "$budget" }
        }
      }
    ]);

    res.json({
      totalLeads,
      highPriorityLeads,
      totalActivities,
      totalRevenue: totalRevenue[0]?.total || 0
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const getLeadStatusChart = async (req, res) => {
  try {
    const hasFullAccess = FULL_ACCESS_ROLES.includes(req.user.role);
    const leadFilter = hasFullAccess ? {} : { assignedTo: req.user.id };

    const data = await Lead.aggregate([
      { $match: leadFilter },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    res.json(data);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getLeadStatusChart
};