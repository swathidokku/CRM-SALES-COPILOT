const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  summarizeMeetingAI,
  salesChatAI
} = require("../controllers/aiController");

router.post(
  "/meeting-summary",
  protect,
  summarizeMeetingAI
);
router.post(
  "/chat",
  protect,
  salesChatAI
);
module.exports = router;