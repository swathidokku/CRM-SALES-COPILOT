import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getLeads, updateLead } from "../utils/api";

const stages = ["New Lead", "Contacted", "Negotiation", "Won", "Lost"];

const stageColors = {
  "New Lead": "#6366f1",
  Contacted: "#f59e0b",
  Negotiation: "#3b82f6",
  Won: "#10b981",
  Lost: "#ef4444",
};

const stageIcons = {
  "New Lead": "🆕",
  Contacted: "📞",
  Negotiation: "🤝",
  Won: "✅",
  Lost: "❌",
};

export default function Pipeline() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draggedLead, setDraggedLead] = useState(null);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await getLeads();
      setLeads(res.data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  // Get leads for a specific stage
  const getLeadsByStage = (stage) =>
    leads.filter((lead) => lead.status === stage);

  // Drag Start
  const handleDragStart = (lead) => {
    setDraggedLead(lead);
  };

  // Drop — update lead status
  const handleDrop = async (stage) => {
    if (!draggedLead || draggedLead.status === stage) return;
    try {
      await updateLead(draggedLead._id, { status: stage });
      setLeads((prev) =>
        prev.map((l) =>
          l._id === draggedLead._id ? { ...l, status: stage } : l
        )
      );
    } catch (error) {
      console.error(error);
    }
    setDraggedLead(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  if (loading) {
    return (
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "center", height: "80vh",
        color: "#6366f1", fontSize: 18,
      }}>
        ⏳ Loading Pipeline...
      </div>
    );
  }

  return (
    <div>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{
          fontSize: 24, fontWeight: 700,
          color: "#e2e8f0", margin: 0,
        }}>
          Sales Pipeline 🔄
        </h1>
        <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>
          Drag and drop leads to update their stage
        </p>
      </div>

      {/* Pipeline Stats */}
      <div style={{
        display: "flex", gap: 12,
        marginBottom: 24,
      }}>
        {stages.map((stage) => (
          <div key={stage} style={{
            background: "#161b27",
            border: `1px solid ${stageColors[stage]}44`,
            borderRadius: 8, padding: "10px 16px",
            flex: 1, textAlign: "center",
          }}>
            <div style={{
              fontSize: 20, fontWeight: 700,
              color: stageColors[stage],
            }}>
              {getLeadsByStage(stage).length}
            </div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
              {stage}
            </div>
          </div>
        ))}
      </div>

      {/* Kanban Board */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: 16,
        alignItems: "start",
      }}>
        {stages.map((stage) => (
          <div
            key={stage}
            onDrop={() => handleDrop(stage)}
            onDragOver={handleDragOver}
            style={{
              background: "#161b27",
              border: `1px solid #1e2535`,
              borderRadius: 12,
              padding: 14,
              minHeight: 400,
            }}
          >

            {/* Column Header */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
              paddingBottom: 12,
              borderBottom: `2px solid ${stageColors[stage]}`,
            }}>
              <div style={{
                fontSize: 13, fontWeight: 700,
                color: stageColors[stage],
              }}>
                {stageIcons[stage]} {stage}
              </div>
              <div style={{
                background: stageColors[stage] + "22",
                color: stageColors[stage],
                fontSize: 12, fontWeight: 700,
                padding: "2px 8px", borderRadius: 10,
              }}>
                {getLeadsByStage(stage).length}
              </div>
            </div>

            {/* Lead Cards */}
            {getLeadsByStage(stage).map((lead) => (
              <div
                key={lead._id}
                draggable
                onDragStart={() => handleDragStart(lead)}
                style={{
                  background: "#0f1117",
                  border: "1px solid #1e2535",
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 10,
                  cursor: "grab",
                  transition: "all 0.15s",
                }}
              >

                {/* Lead Name */}
                <div style={{
                  fontSize: 13, fontWeight: 600,
                  color: "#e2e8f0", marginBottom: 4,
                }}>
                  {lead.name}
                </div>

                {/* Company */}
                <div style={{
                  fontSize: 12, color: "#64748b",
                  marginBottom: 10,
                }}>
                  🏢 {lead.company}
                </div>

                {/* Budget */}
                <div style={{
                  fontSize: 12, color: "#10b981",
                  fontWeight: 600, marginBottom: 10,
                }}>
                  💰 ₹{Number(lead.budget || 0).toLocaleString()}
                </div>

                {/* AI Priority */}
                {lead.aiAnalysis?.priority && (
                  <div style={{
                    fontSize: 11,
                    background: lead.aiAnalysis.priority === "High"
                      ? "#ef444422" : lead.aiAnalysis.priority === "Medium"
                      ? "#f59e0b22" : "#10b98122",
                    color: lead.aiAnalysis.priority === "High"
                      ? "#ef4444" : lead.aiAnalysis.priority === "Medium"
                      ? "#f59e0b" : "#10b981",
                    padding: "2px 8px", borderRadius: 6,
                    display: "inline-block",
                    marginBottom: 10,
                    fontWeight: 600,
                  }}>
                    🤖 {lead.aiAnalysis.priority} Priority
                  </div>
                )}

                {/* View Button */}
                <button
                  onClick={() => navigate(`/leads/${lead._id}`)}
                  style={{
                    width: "100%",
                    background: "#1e2535",
                    color: "#94a3b8",
                    border: "none", borderRadius: 6,
                    padding: "6px", fontSize: 11,
                    fontWeight: 600, cursor: "pointer",
                  }}
                >
                  👁️ View Details
                </button>

              </div>
            ))}

            {/* Empty State */}
            {getLeadsByStage(stage).length === 0 && (
              <div style={{
                textAlign: "center",
                color: "#334155",
                fontSize: 12,
                padding: "40px 0",
                border: "2px dashed #1e2535",
                borderRadius: 8,
              }}>
                Drop leads here
              </div>
            )}

          </div>
        ))}
      </div>

    </div>
  );
}
