import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getLeadById,
  updateLead,
  analyzeLead,
  getDealHealth,
  rescueDeal,
  generateEmail,
  getUsers,
} from "../utils/api";

const statusColors = {
  "New Lead": { bg: "#3b82f622", color: "#3b82f6", border: "#3b82f644" },
  Contacted: { bg: "#f59e0b22", color: "#f59e0b", border: "#f59e0b44" },
  Qualified: { bg: "#6366f122", color: "#6366f1", border: "#6366f144" },
  Proposal: { bg: "#8b5cf622", color: "#8b5cf6", border: "#8b5cf644" },
  Negotiation: { bg: "#ec489922", color: "#ec4899", border: "#ec489944" },
  Won: { bg: "#10b98122", color: "#10b981", border: "#10b98144" },
  Lost: { bg: "#ef444422", color: "#ef4444", border: "#ef444444" },
};

const priorityColors = {
  High: { bg: "#ef444422", color: "#ef4444", border: "#ef444444" },
  Medium: { bg: "#f59e0b22", color: "#f59e0b", border: "#f59e0b44" },
  Low: { bg: "#10b98122", color: "#10b981", border: "#10b98144" },
};

const tabs = [
  { id: "overview", icon: "📋", label: "Overview" },
  { id: "ai-analysis", icon: "🧠", label: "AI Analysis" },
  { id: "deal-health", icon: "💊", label: "Deal Health" },
  { id: "email", icon: "✉️", label: "AI Email" },
  { id: "edit", icon: "✏️", label: "Edit Lead" },
];

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  // AI Analysis
  const [analysis, setAnalysis] = useState("");
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  // Deal Health
  const [dealHealth, setDealHealth] = useState(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  // Rescue Deal
  const [rescuePlan, setRescuePlan] = useState("");
  const [loadingRescue, setLoadingRescue] = useState(false);

  // AI Email
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);

  // Edit
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [editSuccess, setEditSuccess] = useState(false);
  const { user } = useAuth();
  const [salesReps, setSalesReps] = useState([]);
  useEffect(() => {
    fetchLead();
  }, [id]);
  useEffect(() => {
    if (user?.role === "admin" || user?.role === "manager") {
      getUsers()
        .then((res) => {
          setSalesReps(res.data.filter((u) => u.role === "salesRep"));
        })
        .catch((err) => console.error(err));
    }
  }, [user]);
  const fetchLead = async () => {
    setLoading(true);
    try {
      const res = await getLeadById(id);
      setLead(res.data);
      setEditForm({
        name: res.data.name || "",
        company: res.data.company || "",
        email: res.data.email || "",
        phone: res.data.phone || "",
        industry: res.data.industry || "",
        budget: res.data.budget || "",
        status: res.data.status || "New Lead",
        priority: res.data.priority || "Medium",
        notes: res.data.notes || "",
        assignedTo: res.data.assignedTo?._id || res.data.assignedTo || "",
      });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleAnalyze = async () => {
    setLoadingAnalysis(true);
    setAnalysis("");
    try {
      const res = await analyzeLead(id);

      setAnalysis(res.data.analysis);
    } catch {
      setAnalysis("Error fetching analysis. Please try again.");
    }
    setLoadingAnalysis(false);
  };

  const handleDealHealth = async () => {
    setLoadingHealth(true);
    setDealHealth(null);

    try {
      const res = await getDealHealth(id);

      setDealHealth(res.data.health);
    } catch {
      setDealHealth({ error: true });
    }

    setLoadingHealth(false);
  };

  const handleRescue = async () => {
    setLoadingRescue(true);
    setRescuePlan("");

    try {
      const res = await rescueDeal(id);
      setRescuePlan(res.data.rescuePlan);
    } catch {
      setRescuePlan("Error generating rescue plan. Please try again.");
    }

    setLoadingRescue(false);
  };

  const handleGenerateEmail = async () => {
    setLoadingEmail(true);
    setGeneratedEmail("");
    try {
      const res = await generateEmail(id);
      setGeneratedEmail(res.data.email);
    } catch {
      setGeneratedEmail("Error generating email. Please try again.");
    }
    setLoadingEmail(false);
  };

  const handleSaveEdit = async () => {
    setSavingEdit(true);
    try {
      await updateLead(id, editForm);
      setEditSuccess(true);
      fetchLead();
      setTimeout(() => setEditSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
    setSavingEdit(false);
  };
  console.log("Analysis:", analysis);

  // ─── Loading ───────────────────────────────────────────
  if (loading)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ fontSize: 36 }}>⏳</div>
        <div style={{ color: "#64748b", fontSize: 14 }}>
          Loading lead details...
        </div>
      </div>
    );

  if (!lead)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ fontSize: 36 }}>❌</div>
        <div style={{ color: "#ef4444", fontSize: 14 }}>Lead not found.</div>
        <button
          onClick={() => navigate("/leads")}
          style={{
            background: "#6366f1",
            color: "white",
            border: "none",
            borderRadius: 8,
            padding: "10px 20px",
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          ← Back to Leads
        </button>
      </div>
    );

  const statusStyle = statusColors[lead.status] || statusColors["New Lead"];
  const priority = lead.aiAnalysis?.priority || lead.priority;

  const priorityStyle = priorityColors[priority] || priorityColors["Medium"];

  return (
    <div>
      {/* ── Back Button ── */}
      <button
        onClick={() => navigate("/leads")}
        style={{
          background: "transparent",
          color: "#64748b",
          border: "none",
          cursor: "pointer",
          fontSize: 13,
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: 0,
        }}
      >
        ← Back to Leads
      </button>

      {/* ── Header Card ── */}
      <div
        style={{
          background: "#161b27",
          border: "1px solid #1e2535",
          borderRadius: 14,
          padding: 24,
          marginBottom: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        {/* Left: Avatar + Info */}
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 700,
              color: "white",
              flexShrink: 0,
            }}
          >
            {lead.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: "#e2e8f0",
                margin: 0,
              }}
            >
              {lead.name}
            </h1>
            <div style={{ color: "#94a3b8", fontSize: 14, marginTop: 4 }}>
              🏢 {lead.company}
              {lead.industry && (
                <span style={{ marginLeft: 12, color: "#64748b" }}>
                  · {lead.industry}
                </span>
              )}
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 10,
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  background: statusStyle.bg,
                  color: statusStyle.color,
                  border: `1px solid ${statusStyle.border}`,
                  borderRadius: 20,
                  padding: "3px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {lead.status}
              </span>
              {lead.priority && (
                <span
                  style={{
                    background: priorityStyle.bg,
                    color: priorityStyle.color,
                    border: `1px solid ${priorityStyle.border}`,
                    borderRadius: 20,
                    padding: "3px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  {lead.aiAnalysis?.priority || lead.priority} Priority
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Key Metrics */}
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {[
            {
              label: "Budget",
              value: `₹${Number(lead.budget || 0).toLocaleString()}`,
              icon: "💰",
            },
            { label: "Email", value: lead.email || "N/A", icon: "📧" },
            { label: "Phone", value: lead.phone || "N/A", icon: "📞" },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                background: "#0f1117",
                border: "1px solid #1e2535",
                borderRadius: 10,
                padding: "12px 18px",
                minWidth: 140,
              }}
            >
              <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>
                {item.icon} {item.label}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div
        style={{
          display: "flex",
          gap: 6,
          marginBottom: 24,
          background: "#161b27",
          border: "1px solid #1e2535",
          borderRadius: 10,
          padding: 6,
          width: "fit-content",
          flexWrap: "wrap",
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "8px 18px",
              background: activeTab === tab.id ? "#6366f1" : "transparent",
              color: activeTab === tab.id ? "white" : "#64748b",
              border: "none",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════
          TAB 1 — OVERVIEW
      ══════════════════════════════════════════════ */}
      {activeTab === "overview" && (
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
        >
          {/* Contact Info */}
          <div
            style={{
              background: "#161b27",
              border: "1px solid #1e2535",
              borderRadius: 12,
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#e2e8f0",
                marginBottom: 18,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              👤 Contact Information
            </div>
            {[
              { label: "Full Name", value: lead.name },
              { label: "Company", value: lead.company },
              { label: "Industry", value: lead.industry || "—" },
              { label: "Email", value: lead.email || "—" },
              { label: "Phone", value: lead.phone || "—" },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: i < 4 ? "1px solid #1e2535" : "none",
                }}
              >
                <span style={{ color: "#64748b", fontSize: 13 }}>
                  {item.label}
                </span>
                <span
                  style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 500 }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {/* Deal Info */}
          <div
            style={{
              background: "#161b27",
              border: "1px solid #1e2535",
              borderRadius: 12,
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#e2e8f0",
                marginBottom: 18,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              💼 Deal Information
            </div>
            {[
              {
                label: "Budget",
                value: `₹${Number(lead.budget || 0).toLocaleString()}`,
              },
              { label: "Status", value: lead.status },
              {
                label: "Priority",
                value: lead.aiAnalysis?.priority || lead.priority || "—",
              },
              { label: "Source", value: lead.source || "—" },
              {
                label: "Created",
                value: lead.createdAt
                  ? new Date(lead.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "—",
              },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: i < 4 ? "1px solid #1e2535" : "none",
                }}
              >
                <span style={{ color: "#64748b", fontSize: 13 }}>
                  {item.label}
                </span>
                <span
                  style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 500 }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {/* Notes */}
          {lead.notes && (
            <div
              style={{
                gridColumn: "1 / -1",
                background: "#161b27",
                border: "1px solid #1e2535",
                borderRadius: 12,
                padding: 24,
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#e2e8f0",
                  marginBottom: 14,
                }}
              >
                📝 Notes
              </div>
              <div
                style={{
                  color: "#94a3b8",
                  fontSize: 14,
                  lineHeight: 1.8,
                  background: "#0f1117",
                  borderRadius: 8,
                  padding: 16,
                  border: "1px solid #1e2535",
                }}
              >
                {lead.notes}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div
            style={{
              gridColumn: "1 / -1",
              background: "#161b27",
              border: "1px solid #1e2535",
              borderRadius: 12,
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#e2e8f0",
                marginBottom: 16,
              }}
            >
              ⚡ Quick Actions
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {[
                {
                  label: "🧠 AI Analysis",
                  tab: "ai-analysis",
                  color: "#6366f1",
                },
                {
                  label: "💊 Check Deal Health",
                  tab: "deal-health",
                  color: "#8b5cf6",
                },
                { label: "✉️ Generate Email", tab: "email", color: "#10b981" },
                { label: "✏️ Edit Lead", tab: "edit", color: "#f59e0b" },
              ].map((action, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTab(action.tab)}
                  style={{
                    background: `${action.color}22`,
                    color: action.color,
                    border: `1px solid ${action.color}44`,
                    borderRadius: 8,
                    padding: "10px 18px",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          TAB 2 — AI ANALYSIS
      ══════════════════════════════════════════════ */}
      {activeTab === "ai-analysis" && (
        <div
          style={{
            background: "#161b27",
            border: "1px solid #1e2535",
            borderRadius: 12,
            padding: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0" }}>
                🧠 AI Lead Analysis
              </div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                Get AI-powered insights and recommendations for this lead
              </div>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={loadingAnalysis}
              style={{
                background: loadingAnalysis ? "#1e2535" : "#6366f1",
                color: loadingAnalysis ? "#64748b" : "white",
                border: "none",
                borderRadius: 8,
                padding: "11px 22px",
                fontSize: 14,
                fontWeight: 600,
                cursor: loadingAnalysis ? "not-allowed" : "pointer",
              }}
            >
              {loadingAnalysis ? "🧠 Analyzing..." : "🧠 Run Analysis"}
            </button>
          </div>

          {loadingAnalysis ? (
            <div
              style={{
                textAlign: "center",
                padding: "80px 0",
                color: "#6366f1",
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 14 }}>🧠</div>
              <div style={{ fontSize: 14 }}>AI is analyzing the lead...</div>
            </div>
          ) : analysis ? (
            <div
              style={{
                background: "#0f1117",
                border: "1px solid #6366f144",
                borderRadius: 10,
                padding: 20,
                fontSize: 14,
                color: "#cbd5e1",
                lineHeight: 1.9,
                whiteSpace: "pre-wrap",
              }}
            >
              <div
                style={{
                  background: "#0f1117",
                  border: "1px solid #6366f144",
                  borderRadius: 10,
                  padding: 20,
                  color: "#e2e8f0",
                }}
              >
                {/* Lead Score */}
                <div
                  style={{
                    display: "flex",
                    gap: 30,
                    marginBottom: 25,
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#64748b",
                        marginBottom: 4,
                      }}
                    >
                      Lead Score
                    </div>

                    <div
                      style={{
                        fontSize: 36,
                        fontWeight: 700,
                        color: "#10b981",
                      }}
                    >
                      {analysis.leadScore}/100
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#64748b",
                        marginBottom: 4,
                      }}
                    >
                      Priority
                    </div>

                    <div
                      style={{
                        display: "inline-block",
                        padding: "6px 14px",
                        borderRadius: 20,
                        background:
                          analysis.priority === "High"
                            ? "#ef444422"
                            : analysis.priority === "Medium"
                              ? "#f59e0b22"
                              : "#10b98122",
                        color:
                          analysis.priority === "High"
                            ? "#ef4444"
                            : analysis.priority === "Medium"
                              ? "#f59e0b"
                              : "#10b981",
                        fontWeight: 600,
                      }}
                    >
                      {analysis.priority}
                    </div>
                  </div>
                </div>

                {/* Strengths */}
                <div style={{ marginBottom: 25 }}>
                  <h4
                    style={{
                      color: "#10b981",
                      marginBottom: 10,
                    }}
                  >
                    ✅ Strengths
                  </h4>

                  <ul
                    style={{
                      paddingLeft: 20,
                      lineHeight: 1.8,
                    }}
                  >
                    {analysis.strengths?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Risks */}
                <div style={{ marginBottom: 25 }}>
                  <h4
                    style={{
                      color: "#ef4444",
                      marginBottom: 10,
                    }}
                  >
                    ⚠️ Risks
                  </h4>

                  <ul
                    style={{
                      paddingLeft: 20,
                      lineHeight: 1.8,
                    }}
                  >
                    {analysis.risks?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Next Action */}
                <div>
                  <h4
                    style={{
                      color: "#6366f1",
                      marginBottom: 10,
                    }}
                  >
                    🚀 Recommended Next Action
                  </h4>

                  <div
                    style={{
                      background: "#161b27",
                      border: "1px solid #1e2535",
                      borderRadius: 8,
                      padding: 15,
                      lineHeight: 1.8,
                    }}
                  >
                    {analysis.nextAction}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "80px 20px",
                color: "#334155",
                fontSize: 14,
                border: "2px dashed #1e2535",
                borderRadius: 10,
              }}
            >
              Click "Run Analysis" to get AI insights
              <br />
              about this lead's potential and next steps
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════
          TAB 3 — DEAL HEALTH
      ══════════════════════════════════════════════ */}
      {activeTab === "deal-health" && (
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
        >
          {/* Deal Health */}
          <div
            style={{
              background: "#161b27",
              border: "1px solid #1e2535",
              borderRadius: 12,
              padding: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <div>
                <div
                  style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0" }}
                >
                  💊 Deal Health Score
                </div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                  AI assessment of deal viability
                </div>
              </div>
              <button
                onClick={handleDealHealth}
                disabled={loadingHealth}
                style={{
                  background: loadingHealth ? "#1e2535" : "#8b5cf6",
                  color: loadingHealth ? "#64748b" : "white",
                  border: "none",
                  borderRadius: 8,
                  padding: "10px 18px",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: loadingHealth ? "not-allowed" : "pointer",
                }}
              >
                {loadingHealth ? "Checking..." : "Check Health"}
              </button>
            </div>

            {loadingHealth ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 0",
                  color: "#8b5cf6",
                }}
              >
                <div style={{ fontSize: 36, marginBottom: 12 }}>💊</div>
                <div style={{ fontSize: 14 }}>Assessing deal health...</div>
              </div>
            ) : dealHealth && !dealHealth.error ? (
              <div>
                {/* Score Circle */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    marginBottom: 20,
                  }}
                >
                  <div
                    style={{
                      width: 110,
                      height: 110,
                      borderRadius: "50%",
                      background: `conic-gradient(
  ${
    (dealHealth.dealHealth || 0) >= 70
      ? "#10b981"
      : (dealHealth.dealHealth || 0) >= 40
        ? "#f59e0b"
        : "#ef4444"
  }
  ${(dealHealth.dealHealth || 0) * 100 * 3.6}deg
  #1e2535 0deg
)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        width: 84,
                        height: 84,
                        borderRadius: "50%",
                        background: "#161b27",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 24,
                          fontWeight: 800,
                          color:
                            (dealHealth.dealHealth || 0) >= 70
                              ? "#10b981"
                              : (dealHealth.dealHealth || 0) >= 40
                                ? "#f59e0b"
                                : "#ef4444",
                        }}
                      >
                        {dealHealth?.dealHealth || 0}
                      </div>
                      <div style={{ fontSize: 10, color: "#64748b" }}>
                        / 100
                      </div>
                    </div>
                  </div>
                </div>

                {/* Health Factors */}
                <div style={{ marginTop: 20 }}>
                  <h4 style={{ color: "#10b981" }}>✅ Positive Signals</h4>

                  <ul>
                    {dealHealth?.positiveSignals?.map((item, index) => (
                      <li key={index}>
                        <strong>{item.signal}</strong>
                        <br />
                        <small>{item.description}</small>
                      </li>
                    ))}
                  </ul>

                  <h4
                    style={{
                      color: "#ef4444",
                      marginTop: 15,
                    }}
                  >
                    ⚠️ Risk Signals
                  </h4>

                  <ul>
                    {dealHealth?.riskSignals?.map((item, index) => (
                      <li key={index}>
                        <strong>{item.signal}</strong>
                        <br />
                        <small>{item.description}</small>
                      </li>
                    ))}
                  </ul>

                  <h4
                    style={{
                      color: "#6366f1",
                      marginTop: 15,
                    }}
                  >
                    🎯 Win Probability:
                    {dealHealth?.winProbability || 0}%
                  </h4>
                </div>
              </div>
            ) : dealHealth?.error ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "40px 0",
                  color: "#ef4444",
                  fontSize: 13,
                }}
              >
                Error fetching deal health. Please try again.
              </div>
            ) : (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#334155",
                  fontSize: 14,
                  border: "2px dashed #1e2535",
                  borderRadius: 10,
                }}
              >
                Click "Check Health" to assess
                <br />
                the viability of this deal
              </div>
            )}
          </div>

          {/* Rescue Deal */}
          <div
            style={{
              background: "#161b27",
              border: "1px solid #1e2535",
              borderRadius: 12,
              padding: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <div>
                <div
                  style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0" }}
                >
                  🚨 Rescue Deal
                </div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                  AI strategy to save a struggling deal
                </div>
              </div>
              <button
                onClick={handleRescue}
                disabled={loadingRescue}
                style={{
                  background: loadingRescue ? "#1e2535" : "#ef444422",
                  color: loadingRescue ? "#64748b" : "#ef4444",
                  border: `1px solid ${loadingRescue ? "#1e2535" : "#ef444444"}`,
                  borderRadius: 8,
                  padding: "10px 18px",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: loadingRescue ? "not-allowed" : "pointer",
                }}
              >
                {loadingRescue ? "Planning..." : "🚨 Rescue Plan"}
              </button>
            </div>

            {loadingRescue ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 0",
                  color: "#ef4444",
                }}
              >
                <div style={{ fontSize: 36, marginBottom: 12 }}>🚨</div>
                <div style={{ fontSize: 14 }}>Building rescue strategy...</div>
              </div>
            ) : rescuePlan ? (
              <div
                style={{
                  background: "#0f1117",
                  border: "1px solid #ef444433",
                  borderRadius: 10,
                  padding: 16,
                  fontSize: 13,
                  color: "#cbd5e1",
                  lineHeight: 1.9,
                  whiteSpace: "pre-wrap",
                }}
              >
                {rescuePlan && typeof rescuePlan === "object" ? (
                  <div
                    style={{
                      background: "#0f1117",
                      border: "1px solid #ef444444",
                      borderRadius: 10,
                      padding: 20,
                      color: "#e2e8f0",
                    }}
                  >
                    <p>
                      <strong>Risk Level:</strong> {rescuePlan.riskLevel}
                    </p>

                    <p>
                      <strong>Reason:</strong> {rescuePlan.reason}
                    </p>

                    <p>
                      <strong>Recovery Strategy:</strong>{" "}
                      {rescuePlan.recoveryStrategy}
                    </p>

                    <p>
                      <strong>Recovery Probability:</strong>{" "}
                      {rescuePlan.estimatedRecoveryProbability}%
                    </p>

                    <p>
                      <strong>Timeline:</strong>{" "}
                      {rescuePlan.recommendedTimeline}
                    </p>
                  </div>
                ) : (
                  <div>{rescuePlan}</div>
                )}
              </div>
            ) : (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#334155",
                  fontSize: 14,
                  border: "2px dashed #1e2535",
                  borderRadius: 10,
                }}
              >
                Click "Rescue Plan" to get an AI
                <br />
                strategy to revive this deal
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          TAB 4 — AI EMAIL
      ══════════════════════════════════════════════ */}
      {activeTab === "email" && (
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
        >
          {/* Lead Summary for Email */}
          <div
            style={{
              background: "#161b27",
              border: "1px solid #1e2535",
              borderRadius: 12,
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#e2e8f0",
                marginBottom: 18,
              }}
            >
              ✉️ Generate AI Email
            </div>

            <div
              style={{
                background: "#0f1117",
                border: "1px solid #1e2535",
                borderRadius: 8,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: "#6366f1",
                  fontWeight: 600,
                  marginBottom: 10,
                }}
              >
                Generating email for:
              </div>
              {[
                { label: "Name", value: lead.name },
                { label: "Company", value: lead.company },
                { label: "Industry", value: lead.industry || "N/A" },
                {
                  label: "Budget",
                  value: `₹${Number(lead.budget || 0).toLocaleString()}`,
                },
                { label: "Status", value: lead.status },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    marginBottom: 6,
                  }}
                >
                  <span style={{ color: "#64748b" }}>{item.label}:</span>
                  <span style={{ color: "#e2e8f0", fontWeight: 500 }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={handleGenerateEmail}
              disabled={loadingEmail}
              style={{
                width: "100%",
                background: loadingEmail ? "#1e2535" : "#6366f1",
                color: loadingEmail ? "#64748b" : "white",
                border: "none",
                borderRadius: 8,
                padding: "12px",
                fontSize: 14,
                fontWeight: 600,
                cursor: loadingEmail ? "not-allowed" : "pointer",
              }}
            >
              {loadingEmail ? "✨ Generating Email..." : "✨ Generate AI Email"}
            </button>
          </div>

          {/* Generated Email Output */}
          <div
            style={{
              background: "#161b27",
              border: "1px solid #1e2535",
              borderRadius: 12,
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#e2e8f0",
                marginBottom: 18,
              }}
            >
              📧 Generated Email
            </div>

            {loadingEmail ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 0",
                  color: "#6366f1",
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 12 }}>✨</div>
                <div style={{ fontSize: 14 }}>AI is writing your email...</div>
              </div>
            ) : generatedEmail ? (
              <div>
                <div
                  style={{
                    background: "#0f1117",
                    border: "1px solid #6366f144",
                    borderRadius: 8,
                    padding: 16,
                    fontSize: 13,
                    color: "#cbd5e1",
                    lineHeight: 1.8,
                    whiteSpace: "pre-wrap",
                    marginBottom: 14,
                    minHeight: 200,
                  }}
                >
                  {generatedEmail}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedEmail);
                    alert("Email copied! ✅");
                  }}
                  style={{
                    width: "100%",
                    background: "#10b98122",
                    color: "#10b981",
                    border: "1px solid #10b98144",
                    borderRadius: 8,
                    padding: "10px",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  📋 Copy Email
                </button>
              </div>
            ) : (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#334155",
                  fontSize: 14,
                  border: "2px dashed #1e2535",
                  borderRadius: 10,
                }}
              >
                Click "Generate AI Email"
                <br />
                to create a personalized email
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          TAB 5 — EDIT LEAD
      ══════════════════════════════════════════════ */}
      {activeTab === "edit" && (
        <div
          style={{
            background: "#161b27",
            border: "1px solid #1e2535",
            borderRadius: 12,
            padding: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0" }}>
                ✏️ Edit Lead
              </div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                Update lead information
              </div>
            </div>
            {editSuccess && (
              <div
                style={{
                  background: "#10b98122",
                  color: "#10b981",
                  border: "1px solid #10b98144",
                  borderRadius: 8,
                  padding: "8px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                ✅ Saved successfully!
              </div>
            )}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 18,
            }}
          >
            {[
              {
                key: "name",
                label: "Full Name",
                type: "text",
                placeholder: "e.g. Ravi Kumar",
              },
              {
                key: "company",
                label: "Company",
                type: "text",
                placeholder: "e.g. TechCorp",
              },
              {
                key: "email",
                label: "Email",
                type: "email",
                placeholder: "e.g. ravi@techcorp.com",
              },
              {
                key: "phone",
                label: "Phone",
                type: "text",
                placeholder: "e.g. +91 98765 43210",
              },
              {
                key: "industry",
                label: "Industry",
                type: "text",
                placeholder: "e.g. SaaS, Fintech",
              },
              {
                key: "budget",
                label: "Budget (₹)",
                type: "number",
                placeholder: "e.g. 100000",
              },
            ].map((field) => (
              <div key={field.key}>
                <label
                  style={{
                    fontSize: 12,
                    color: "#94a3b8",
                    display: "block",
                    marginBottom: 6,
                    fontWeight: 500,
                  }}
                >
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={editForm[field.key] || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, [field.key]: e.target.value })
                  }
                  placeholder={field.placeholder}
                  style={{
                    width: "100%",
                    background: "#0f1117",
                    border: "1px solid #1e2535",
                    borderRadius: 8,
                    padding: "10px 12px",
                    color: "#e2e8f0",
                    fontSize: 13,
                    boxSizing: "border-box",
                  }}
                />
              </div>
            ))}

            {/* Status Dropdown */}
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "#94a3b8",
                  display: "block",
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Status
              </label>
              <select
                value={editForm.status || "New Lead"}
                onChange={(e) =>
                  setEditForm({ ...editForm, status: e.target.value })
                }
                style={{
                  width: "100%",
                  background: "#0f1117",
                  border: "1px solid #1e2535",
                  borderRadius: 8,
                  padding: "10px 12px",
                  color: "#e2e8f0",
                  fontSize: 13,
                  boxSizing: "border-box",
                }}
              >
                {[
                  "New Lead",
                  "Contacted",
                  "Proposal",
                  "Negotiation",
                  "Won",
                  "Lost",
                ].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Dropdown */}
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "#94a3b8",
                  display: "block",
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Priority
              </label>
              <select
                value={editForm.priority || "Medium"}
                onChange={(e) =>
                  setEditForm({ ...editForm, priority: e.target.value })
                }
                style={{
                  width: "100%",
                  background: "#0f1117",
                  border: "1px solid #1e2535",
                  borderRadius: 8,
                  padding: "10px 12px",
                  color: "#e2e8f0",
                  fontSize: 13,
                  boxSizing: "border-box",
                }}
              >
                {["High", "Medium", "Low"].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            {/* Assigned To Dropdown — admin/manager only */}
            {(user?.role === "admin" || user?.role === "manager") && (
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: "#94a3b8",
                    display: "block",
                    marginBottom: 6,
                    fontWeight: 500,
                  }}
                >
                  Assigned To
                </label>
                <select
                  value={editForm.assignedTo || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, assignedTo: e.target.value })
                  }
                  style={{
                    width: "100%",
                    background: "#0f1117",
                    border: "1px solid #1e2535",
                    borderRadius: 8,
                    padding: "10px 12px",
                    color: "#e2e8f0",
                    fontSize: 13,
                    boxSizing: "border-box",
                  }}
                >
                  <option value="">— Unassigned —</option>
                  {salesReps.map((rep) => (
                    <option key={rep._id} value={rep._id}>
                      {rep.name} ({rep.email})
                    </option>
                  ))}
                </select>
              </div>
            )}
            {/* Notes — full width */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label
                style={{
                  fontSize: 12,
                  color: "#94a3b8",
                  display: "block",
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Notes
              </label>
              <textarea
                value={editForm.notes || ""}
                onChange={(e) =>
                  setEditForm({ ...editForm, notes: e.target.value })
                }
                placeholder="Add any notes about this lead..."
                rows={4}
                style={{
                  width: "100%",
                  background: "#0f1117",
                  border: "1px solid #1e2535",
                  borderRadius: 8,
                  padding: "10px 12px",
                  color: "#e2e8f0",
                  fontSize: 13,
                  resize: "vertical",
                  lineHeight: 1.6,
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          {/* Save Button */}
          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 24,
              justifyContent: "flex-end",
            }}
          >
            <button
              onClick={() => setActiveTab("overview")}
              style={{
                background: "transparent",
                color: "#64748b",
                border: "1px solid #1e2535",
                borderRadius: 8,
                padding: "11px 22px",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={savingEdit}
              style={{
                background: savingEdit ? "#1e2535" : "#6366f1",
                color: savingEdit ? "#64748b" : "white",
                border: "none",
                borderRadius: 8,
                padding: "11px 28px",
                fontSize: 14,
                fontWeight: 600,
                cursor: savingEdit ? "not-allowed" : "pointer",
              }}
            >
              {savingEdit ? "Saving..." : "💾 Save Changes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
