const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },

    company: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true
    },

    phone: {
      type: String
    },

    industry: {
      type: String
    },

    budget: {
      type: Number
    },

    status: {
      type: String,
      enum: [
        "New Lead",
        "Contacted",
        "Meeting Scheduled",
        "Proposal Sent",
        "Negotiation",
        "Won",
        "Lost",
        "Closed"
      ],
      default: "New Lead"
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    notes: {
      type: String
    },

    // AI Analysis Storage
    aiAnalysis: {
  leadScore: Number,
  priority: String,
  strengths: [String],
  risks: [String],
  nextAction: String
},
generatedEmail: {
  type: String,
  default: ""
},
dealHealth: {
  dealHealth: Number,
  status: String,
  positiveSignals: [
  {
    signal: String,
    description: String
  }
],

riskSignals: [
  {
    signal: String,
    description: String
  }
],
  winProbability: Number
},
dealRescue: {
  riskLevel: String,
  reason: String,
  recoveryStrategy: [String],
  estimatedRecoveryProbability: Number,
  recommendedTimeline: String
},

    
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Lead", leadSchema);