const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  analyzeLeadAI,
  generateEmailAI,
  dealHealthAI,
  rescueDealAI
} = require("../controllers/leadController");

router.post("/", protect, createLead);
router.post(
  "/:id/analyze",
  protect,
  analyzeLeadAI
);
router.get("/", protect, getLeads);
router.get(
  "/:id",
  protect,
  getLeadById
);
router.put("/:id", protect, updateLead);
router.delete("/:id", protect, deleteLead);

router.post(
  "/:id/generate-email",
  protect,
  generateEmailAI
);
router.post(
  "/:id/deal-health",
  protect,
  dealHealthAI
);

router.post(
  "/:id/rescue-deal",
  protect,
  rescueDealAI
);



module.exports = router;