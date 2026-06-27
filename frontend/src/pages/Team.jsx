import { useState, useEffect } from "react";
import { getTeamStats } from "../utils/api";

export default function Team() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      const res = await getTeamStats();
      setTeam(res.data);
    } catch (err) {
      setError("Could not load team data");
      console.error(err);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "center", height: "60vh",
        color: "#6366f1", fontSize: 18
      }}>
        ⏳ Loading Team...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ color: "#ef4444", padding: 20 }}>
        {error}
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0", margin: 0 }}>
          👥 My Team
        </h1>
        <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>
          Performance overview across all sales reps
        </p>
      </div>

      {team.length === 0 ? (
        <div style={{
          textAlign: "center", color: "#64748b",
          padding: "60px 0", fontSize: 14,
          background: "#161b27", border: "1px solid #1e2535",
          borderRadius: 12,
        }}>
          No salesreps found yet.
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 16,
        }}>
          {team.map((rep) => (
            <div key={rep._id} style={{
              background: "#161b27",
              border: "1px solid #1e2535",
              borderRadius: 12,
              padding: 20,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: "#6366f122", color: "#6366f1",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 700, fontSize: 15,
                }}>
                  {rep.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0" }}>
                    {rep.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    {rep.email}
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Stat label="Total Leads" value={rep.totalLeads} color="#6366f1" />
                <Stat label="Win Rate" value={`${rep.winRate}%`} color="#10b981" />
                <Stat label="Won" value={rep.wonLeads} color="#10b981" />
                <Stat label="Lost" value={rep.lostLeads} color="#ef4444" />
              </div>

              <div style={{
                marginTop: 16, paddingTop: 16,
                borderTop: "1px solid #1e2535",
              }}>
                <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4, textTransform: "uppercase" }}>
                  Revenue Closed
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#10b981" }}>
                  ₹{rep.totalRevenue.toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: "#64748b", marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}
