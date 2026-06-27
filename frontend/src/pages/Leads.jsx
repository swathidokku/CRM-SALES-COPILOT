import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getLeads,
  createLead,
  deleteLead
} from "../utils/api";


const statusColors = {
  "New Lead": "#6366f1",
  Contacted: "#f59e0b",
  Negotiation: "#3b82f6",
  Closed: "#10b981",
  Lost: "#ef4444",
};

const priorityColors = {
  High: "#ef4444",
  Medium: "#f59e0b",
  Low: "#10b981",
};

export default function Leads() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    status: "New Lead",
    industry: "",
    budget: "",
    notes: "",
  });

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

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await createLead(form);
      setShowModal(false);
      setForm({
        name: "", company: "", email: "",
        phone: "", status: "New Lead",
        industry: "", budget: "", notes: "",
      });
      fetchLeads();
    } catch (error) {
      console.error(error);
    }
    setCreating(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this lead?")) {
      try {
        await deleteLead(id);
        fetchLeads();
      } catch (error) {
        console.error(error);
      }
    }
  };

  // Filter leads
  const filteredLeads = leads.filter((lead) => {
    const matchSearch =
      lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.company.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      filterStatus === "All" || lead.status === filterStatus;
    return matchSearch && matchStatus;
  });

  if (loading) {
    return (
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "center", height: "80vh",
        color: "#6366f1", fontSize: 18
      }}>
        ⏳ Loading Leads...
      </div>
    );
  }

  return (
    <div>

      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: 24
      }}>
        <div>
          <h1 style={{
            fontSize: 24, fontWeight: 700,
            color: "#e2e8f0", margin: 0
          }}>
            All Leads 👥
          </h1>
          <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>
            {leads.length} total leads
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{
            background: "#6366f1", color: "white",
            border: "none", borderRadius: 8,
            padding: "10px 20px", fontSize: 14,
            fontWeight: 600, cursor: "pointer",
          }}
        >
          + Add Lead
        </button>
      </div>

      {/* Search + Filter */}
      <div style={{
        display: "flex", gap: 12,
        marginBottom: 20,
      }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search by name or company..."
          style={{
            flex: 1, background: "#161b27",
            border: "1px solid #1e2535", borderRadius: 8,
            padding: "10px 14px", color: "#e2e8f0", fontSize: 14,
          }}
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            background: "#161b27", border: "1px solid #1e2535",
            borderRadius: 8, padding: "10px 14px",
            color: "#e2e8f0", fontSize: 14,
          }}
        >
          {["All", "New Lead", "Contacted", "Negotiation", "Closed", "Lost"].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Leads Table */}
      <div style={{
        background: "#161b27",
        border: "1px solid #1e2535",
        borderRadius: 12, overflow: "hidden",
      }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#1e2535" }}>
              {["Name", "Company", "Status", "Priority", "Budget", "Actions"].map(h => (
                <th key={h} style={{
                  padding: "12px 16px", textAlign: "left",
                  fontSize: 12, color: "#64748b", fontWeight: 600,
                  textTransform: "uppercase", letterSpacing: "0.05em"
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredLeads.length > 0 ? (
              filteredLeads.map((lead) => (
                <tr key={lead._id} style={{
                  borderBottom: "1px solid #1e2535",
                  transition: "background 0.15s",
                }}>
                  {/* Name */}
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: "50%",
                        background: "#6366f122", display: "flex",
                        alignItems: "center", justifyContent: "center",
                        fontWeight: 700, color: "#6366f1", fontSize: 14,
                      }}>
                        {lead.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>
                          {lead.name}
                        </div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          {lead.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Company */}
                  <td style={{ padding: "14px 16px", fontSize: 14, color: "#94a3b8" }}>
                    {lead.company}
                  </td>

                  {/* Status */}
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{
                      fontSize: 12,
                      background: (statusColors[lead.status] || "#6366f1") + "22",
                      color: statusColors[lead.status] || "#6366f1",
                      padding: "3px 10px", borderRadius: 20, fontWeight: 500,
                    }}>
                      {lead.status}
                    </span>
                  </td>

                  {/* Priority */}
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{
                      fontSize: 12,
                      background: (priorityColors[lead.aiAnalysis?.priority] || "#64748b") + "22",
                      color: priorityColors[lead.aiAnalysis?.priority] || "#64748b",
                      padding: "3px 10px", borderRadius: 20, fontWeight: 500,
                    }}>
                      {lead.aiAnalysis?.priority || "Analyzing..."}
                    </span>
                  </td>

                  {/* Budget */}
                  <td style={{
                    padding: "14px 16px",
                    fontSize: 14, color: "#10b981", fontWeight: 600
                  }}>
                    ₹{Number(lead.budget).toLocaleString()}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => navigate(`/leads/${lead._id}`)}
                        style={{
                          background: "#6366f122", color: "#6366f1",
                          border: "1px solid #6366f144", borderRadius: 6,
                          padding: "5px 12px", fontSize: 12,
                          fontWeight: 600, cursor: "pointer",
                        }}
                      >
                        👁️ View
                      </button>
                      <button
                        onClick={() => handleDelete(lead._id)}
                        style={{
                          background: "#ef444422", color: "#ef4444",
                          border: "1px solid #ef444444", borderRadius: 6,
                          padding: "5px 12px", fontSize: 12,
                          fontWeight: 600, cursor: "pointer",
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{
                  textAlign: "center", padding: "40px",
                  color: "#64748b", fontSize: 14
                }}>
                  No leads found — click "+ Add Lead" to create one! 🚀
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Lead Modal */}
      {showModal && (
        <div style={{
          position: "fixed", top: 0, left: 0,
          width: "100vw", height: "100vh",
          background: "#000000aa",
          display: "flex", alignItems: "center",
          justifyContent: "center", zIndex: 1000,
        }}>
          <div style={{
            background: "#161b27",
            border: "1px solid #1e2535",
            borderRadius: 16, padding: 32,
            width: 500, maxHeight: "90vh",
            overflowY: "auto",
          }}>

            {/* Modal Header */}
            <div style={{
              display: "flex", justifyContent: "space-between",
              alignItems: "center", marginBottom: 24,
            }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>
                ➕ Add New Lead
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: "transparent", border: "none",
                  color: "#64748b", fontSize: 20, cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreate}>
              {/* Row 1 */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 5 }}>
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ravi Kumar"
                    style={{
                      width: "100%", background: "#0f1117",
                      border: "1px solid #1e2535", borderRadius: 8,
                      padding: "9px 12px", color: "#e2e8f0",
                      fontSize: 13, boxSizing: "border-box",
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 5 }}>
                    Company *
                  </label>
                  <input
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="TechCorp"
                    style={{
                      width: "100%", background: "#0f1117",
                      border: "1px solid #1e2535", borderRadius: 8,
                      padding: "9px 12px", color: "#e2e8f0",
                      fontSize: 13, boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              {/* Row 2 */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 5 }}>
                    Email *
                  </label>
                  <input
                    required type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="ravi@techcorp.com"
                    style={{
                      width: "100%", background: "#0f1117",
                      border: "1px solid #1e2535", borderRadius: 8,
                      padding: "9px 12px", color: "#e2e8f0",
                      fontSize: 13, boxSizing: "border-box",
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 5 }}>
                    Phone
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="9876543210"
                    style={{
                      width: "100%", background: "#0f1117",
                      border: "1px solid #1e2535", borderRadius: 8,
                      padding: "9px 12px", color: "#e2e8f0",
                      fontSize: 13, boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              {/* Row 3 */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 5 }}>
                    Industry
                  </label>
                  <input
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    placeholder="IT / Finance / Healthcare"
                    style={{
                      width: "100%", background: "#0f1117",
                      border: "1px solid #1e2535", borderRadius: 8,
                      padding: "9px 12px", color: "#e2e8f0",
                      fontSize: 13, boxSizing: "border-box",
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 5 }}>
                    Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    placeholder="100000"
                    style={{
                      width: "100%", background: "#0f1117",
                      border: "1px solid #1e2535", borderRadius: 8,
                      padding: "9px 12px", color: "#e2e8f0",
                      fontSize: 13, boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              {/* Row 4 */}
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 5 }}>
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  style={{
                    width: "100%", background: "#0f1117",
                    border: "1px solid #1e2535", borderRadius: 8,
                    padding: "9px 12px", color: "#e2e8f0",
                    fontSize: 13,
                  }}
                >
                  {["New Lead", "Contacted", "Negotiation", "Closed", "Lost"].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 5 }}>
                  Notes
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Any additional notes about this lead..."
                  rows={3}
                  style={{
                    width: "100%", background: "#0f1117",
                    border: "1px solid #1e2535", borderRadius: 8,
                    padding: "9px 12px", color: "#e2e8f0",
                    fontSize: 13, resize: "vertical",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1, background: "#1e2535",
                    color: "#94a3b8", border: "none",
                    borderRadius: 8, padding: "11px",
                    fontSize: 14, fontWeight: 600, cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  style={{
                    flex: 1, background: "#6366f1",
                    color: "white", border: "none",
                    borderRadius: 8, padding: "11px",
                    fontSize: 14, fontWeight: 600, cursor: "pointer",
                  }}
                >
                  {creating ? "⏳ Creating + AI Analysis..." : "✅ Create Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}