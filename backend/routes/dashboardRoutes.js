const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getLeadStatusChart
} = require("../controllers/dashBoardController"); 

const {
  protect
} = require("../middleware/authMiddleware");

router.get(
  "/stats",
  protect,
  getDashboardStats
);
router.get(
  "/lead-status-chart",
  protect,
  getLeadStatusChart
);

module.exports = router;