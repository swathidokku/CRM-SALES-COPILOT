const Lead = require("../models/Lead");
const Activity = require("../models/Activity");
const {
  analyzeLead,
  analyzeDealHealth,
  rescueDeal,
  generateFollowupEmail,
  summarizeMeeting
} = require("../services/groqService");

// Roles that should see / manage ALL leads, not just their own
const FULL_ACCESS_ROLES = ["admin", "manager"];

const createLead = async (req, res) => {
  try {
    const lead = await Lead.create({
      ...req.body,
      assignedTo: req.user._id
    });

    const aiAnalysis = await analyzeLead(lead);
    const dealHealth = await analyzeDealHealth(lead);
    const dealRescue = await rescueDeal(lead);

    lead.aiAnalysis = aiAnalysis;
    lead.dealHealth = dealHealth;
    lead.dealRescue = dealRescue;

    await lead.save();

    await Activity.create({
      leadId: lead._id,
      action: "CREATE",
      description: `Lead ${lead.name} created with AI insights`,
      performedBy: req.user._id
    });

    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Leads
const getLeads = async (req, res) => {
  try {
    let leads;

    if (FULL_ACCESS_ROLES.includes(req.user.role)) {
      leads = await Lead.find().populate("assignedTo", "name email");
    } else {
      leads = await Lead.find({
        assignedTo: req.user._id,
      }).populate("assignedTo", "name email");
    }

    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Lead — now ownership-checked
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate("assignedTo", "name email");

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    const isOwner = lead.assignedTo && lead.assignedTo._id.toString() === req.user._id.toString();
    const hasFullAccess = FULL_ACCESS_ROLES.includes(req.user.role);

    if (!hasFullAccess && !isOwner) {
      return res.status(403).json({ message: "You do not have access to this lead" });
    }

    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Lead — now ownership-checked; salesreps cannot reassign
const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    const isOwner = lead.assignedTo && lead.assignedTo.toString() === req.user._id.toString();
    const hasFullAccess = FULL_ACCESS_ROLES.includes(req.user.role);

    if (!hasFullAccess && !isOwner) {
      return res.status(403).json({ message: "You do not have access to this lead" });
    }

    // Only admin/manager can reassign a lead to a different user
    const updateData = { ...req.body };
    if (!hasFullAccess) {
      delete updateData.assignedTo;
    }

    const updatedLead = await Lead.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    await Activity.create({
      leadId: updatedLead._id,
      action: "UPDATE",
      description: `Lead status changed to ${updatedLead.status}`,
      performedBy: req.user._id,
    });

    res.json(updatedLead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Lead — admin/manager ONLY
const deleteLead = async (req, res) => {
  try {
    if (!FULL_ACCESS_ROLES.includes(req.user.role)) {
      return res.status(403).json({ message: "Only admin or manager can delete leads" });
    }

    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    await Activity.create({
      leadId: lead._id,
      action: "DELETE",
      description: `Lead ${lead.name} deleted`,
      performedBy: req.user._id,
    });

    await lead.deleteOne();

    res.json({ message: "Lead deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const generateEmailAI = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    const isOwner = lead.assignedTo && lead.assignedTo.toString() === req.user._id.toString();
    if (!FULL_ACCESS_ROLES.includes(req.user.role) && !isOwner) {
      return res.status(403).json({ message: "You do not have access to this lead" });
    }

    const email = await generateFollowupEmail(lead);
    lead.generatedEmail = email;
    await lead.save();

    await Activity.create({
      leadId: lead._id,
      action: "AI_EMAIL",
      description: "AI Email Generated",
      performedBy: req.user._id,
    });

    res.json({ success: true, email });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const analyzeLeadAI = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    const isOwner = lead.assignedTo && lead.assignedTo.toString() === req.user._id.toString();
    if (!FULL_ACCESS_ROLES.includes(req.user.role) && !isOwner) {
      return res.status(403).json({ message: "You do not have access to this lead" });
    }

    const analysis = await analyzeLead(lead);
    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const dealHealthAI = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    const isOwner = lead.assignedTo && lead.assignedTo.toString() === req.user._id.toString();
    if (!FULL_ACCESS_ROLES.includes(req.user.role) && !isOwner) {
      return res.status(403).json({ message: "You do not have access to this lead" });
    }

    const health = await analyzeDealHealth(lead);
    lead.dealHealth = health;
    await lead.save();

    await Activity.create({
      leadId: lead._id,
      action: "DEAL_HEALTH",
      description: "Deal Health Analysis Generated",
      performedBy: req.user._id
    });

    res.json({ success: true, health });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const rescueDealAI = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    const isOwner = lead.assignedTo && lead.assignedTo.toString() === req.user._id.toString();
    if (!FULL_ACCESS_ROLES.includes(req.user.role) && !isOwner) {
      return res.status(403).json({ message: "You do not have access to this lead" });
    }

    const rescuePlan = await rescueDeal(lead);
    lead.dealRescue = rescuePlan;
    await lead.save();

    await Activity.create({
      leadId: lead._id,
      action: "DEAL_RESCUE",
      description: "Deal Rescue Plan Generated",
      performedBy: req.user._id
    });

    res.json({ success: true, rescuePlan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  analyzeLeadAI,
  generateEmailAI,
  dealHealthAI,
  rescueDealAI
};