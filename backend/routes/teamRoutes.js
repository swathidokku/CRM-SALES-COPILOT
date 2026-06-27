const express = require("express");
const router = express.Router();
 
const { getTeamStats } = require("../controllers/teamController");
const { protect } = require("../middleware/authMiddleware");
 
// Middleware: only admin/manager can access team stats
const requireManagerOrAdmin = (req, res, next) => {
  if (req.user.role === "admin" || req.user.role === "manager") {
    return next();
  }
  return res.status(403).json({ message: "Access denied" });
};
 
router.get("/stats", protect, requireManagerOrAdmin, getTeamStats);
 
module.exports = router;