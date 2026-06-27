import { useState, useEffect } from "react";
import { getDashboardStats, getLeadStatusChart, getActivities } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer
} from "recharts";

const COLORS = ["#6366f1", "#f59e0b", "#3b82f6", "#10b981", "#ef4444"];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [statsRes, chartRes, actRes] = await Promise.all([
        getDashboardStats(),
        getLeadStatusChart(),
        getActivities(),
      ]);
      setStats(statsRes.data);
      setChartData(chartRes.data.map((d) => ({
        name: d._id,
        value: d.count,
      })));
      setActivities(actRes.data.slice(0, 6));
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "center", height: "80vh",
        color: "#6366f1", fontSize: 18
      }}>
        ⏳ Loading Dashboard...
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Leads",
      value: stats?.totalLeads || 0,
      icon: "👥",
      color: "#6366f1",
    },
    {
      label: "High Priority",
      value: stats?.highPriorityLeads || 0,
      icon: "🔥",
      color: "#ef4444",
    },
    {
      label: "Total Activities",
      value: stats?.totalActivities || 0,
      icon: "📋",
      color: "#3b82f6",
    },
    {
      label: "Total Revenue",
      value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`,
      icon: "💰",
      color: "#10b981",
    },
  ];

  const actionColors = {
    CREATE: "#10b981",
    UPDATE: "#3b82f6",
    DELETE: "#ef4444",
    AI_EMAIL: "#6366f1",
  };

  return (
    <div>
      {/* Header */}
<div style={{ marginBottom: 28 }}>
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <h1 style={{
      fontSize: 24, fontWeight: 700,
      color: "#e2e8f0", margin: 0,
    }}>
      Good morning, {user?.name} 👋
    </h1>
    <span style={{
      fontSize: 11, fontWeight: 700,
      background: user?.role === "admin"
        ? "#ef444422" : "#6366f122",
      color: user?.role === "admin"
        ? "#ef4444" : "#6366f1",
      padding: "3px 10px", borderRadius: 10,
    }}>
      {user?.role?.toUpperCase()}
    </span>
  </div>
  <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>
    {user?.role === "admin"
      ? "You have full access to all leads and team data 👑"
      : "Here are your assigned leads and activities 💼"
    }
  </p>
</div>
      

      {/* Stat Cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 16,
        marginBottom: 28,
      }}>
        {statCards.map((card, i) => (
          <div key={i} style={{
            background: "#161b27",
            border: "1px solid #1e2535",
            borderRadius: 12,
            padding: 20,
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}>
              <div>
                <div style={{
                  fontSize: 12, color: "#64748b",
                  marginBottom: 8, textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}>
                  {card.label}
                </div>
                <div style={{
                  fontSize: 30, fontWeight: 700,
                  color: card.color
                }}>
                  {card.value}
                </div>
              </div>
              <div style={{ fontSize: 28 }}>{card.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 20,
        marginBottom: 28,
      }}>

        {/* Pie Chart */}
        <div style={{
          background: "#161b27",
          border: "1px solid #1e2535",
          borderRadius: 12,
          padding: 20,
        }}>
          <div style={{
            fontSize: 15, fontWeight: 600,
            marginBottom: 20, color: "#e2e8f0"
          }}>
            📊 Leads by Status
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {chartData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "#1e2535",
                    border: "1px solid #334155",
                    borderRadius: 8,
                    color: "#e2e8f0"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{
              textAlign: "center", color: "#64748b",
              padding: "60px 0"
            }}>
              No data yet
            </div>
          )}
        </div>

        {/* Bar Chart */}
        <div style={{
          background: "#161b27",
          border: "1px solid #1e2535",
          borderRadius: 12,
          padding: 20,
        }}>
          <div style={{
            fontSize: 15, fontWeight: 600,
            marginBottom: 20, color: "#e2e8f0"
          }}>
            📈 Lead Count by Stage
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#1e2535" }}
                />
                <YAxis
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#1e2535" }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#1e2535",
                    border: "1px solid #334155",
                    borderRadius: 8,
                    color: "#e2e8f0"
                  }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{
              textAlign: "center", color: "#64748b",
              padding: "60px 0"
            }}>
              No data yet
            </div>
          )}
        </div>

      </div>

      {/* Recent Activities */}
      <div style={{
        background: "#161b27",
        border: "1px solid #1e2535",
        borderRadius: 12,
        padding: 20,
      }}>
        <div style={{
          fontSize: 15, fontWeight: 600,
          marginBottom: 16, color: "#e2e8f0"
        }}>
          🕐 Recent Activities
        </div>

        {activities.length > 0 ? (
          activities.map((act, i) => (
            <div key={i} style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 0",
              borderBottom: i < activities.length - 1
                ? "1px solid #1e2535" : "none",
            }}>
              {/* Action Badge */}
              <div style={{
                background: (actionColors[act.action] || "#6366f1") + "22",
                color: actionColors[act.action] || "#6366f1",
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 10px",
                borderRadius: 20,
                minWidth: 80,
                textAlign: "center",
              }}>
                {act.action}
              </div>

              {/* Description */}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: "#e2e8f0" }}>
                  {act.description}
                </div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                  by {act.performedBy?.name || "Unknown"}
                </div>
              </div>

              {/* Time */}
              <div style={{ fontSize: 11, color: "#64748b" }}>
                {new Date(act.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))
        ) : (
          <div style={{
            textAlign: "center", color: "#64748b",
            padding: "30px 0", fontSize: 14
          }}>
            No activities yet — create your first lead! 🚀
          </div>
        )}
      </div>

    </div>
  );
}