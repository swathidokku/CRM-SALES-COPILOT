const Activity = require("../models/Activity");

// Roles that should see ALL activities, not just their own
const FULL_ACCESS_ROLES = ["admin", "manager"];

const getActivities = async (req, res) => {
  try {
    const filter = FULL_ACCESS_ROLES.includes(req.user.role)
      ? {}
      : { performedBy: req.user._id };

    const activities = await Activity.find(filter)
      .populate("performedBy", "name email")
      .sort({ createdAt: -1 });

    res.json(activities);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = { getActivities };