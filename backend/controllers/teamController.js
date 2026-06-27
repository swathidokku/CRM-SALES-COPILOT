const Lead = require("../models/Lead");
const User = require("../models/User");

// Only admin/manager can view this
const getTeamStats = async (req, res) => {
  try {
    // Get all salesreps (adjust role name below if yours differs)
    const reps = await User.find({ role: "salesRep" }).select("name email role");

    // For each rep, calculate their lead stats
    const teamStats = await Promise.all(
      reps.map(async (rep) => {
        const repLeads = await Lead.find({ assignedTo: rep._id });

        const totalLeads = repLeads.length;
        const wonLeads = repLeads.filter((l) => l.status === "Won").length;
        const lostLeads = repLeads.filter((l) => l.status === "Lost").length;
        const totalRevenue = repLeads
          .filter((l) => l.status === "Won")
          .reduce((sum, l) => sum + (l.budget || 0), 0);

        const closedLeads = wonLeads + lostLeads;
        const winRate = closedLeads > 0
          ? Math.round((wonLeads / closedLeads) * 100)
          : 0;

        return {
          _id: rep._id,
          name: rep.name,
          email: rep.email,
          totalLeads,
          wonLeads,
          lostLeads,
          winRate,
          totalRevenue,
        };
      })
    );

    // Sort by revenue, highest first
    teamStats.sort((a, b) => b.totalRevenue - a.totalRevenue);

    res.json(teamStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTeamStats };
