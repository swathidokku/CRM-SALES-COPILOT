import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


const menuItems = [
  { path: "/dashboard", icon: "📊", label: "Dashboard", roles: ["admin", "salesRep", "manager"] },
  { path: "/leads", icon: "👥", label: "Leads", roles: ["admin", "salesRep", "manager"] },
  { path: "/pipeline", icon: "🔄", label: "Pipeline", roles: ["admin", "salesRep", "manager"] },
  { path: "/copilot", icon: "🤖", label: "AI Copilot", roles: ["admin", "salesRep", "manager"] },
  { path: "/team", icon: "👥", label: "My Team", roles: ["admin", "manager"] },
  { path: "/users", icon: "👑", label: "Manage Users", roles: ["admin"] }, // Admin only!
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{
      width: 220,
      minHeight: "100vh",
      background: "#161b27",
      borderRight: "1px solid #1e2535",
      display: "flex",
      flexDirection: "column",
      position: "fixed",
      top: 0,
      left: 0,
    }}>

      {/* Logo */}
      <div style={{
        padding: "24px 20px",
        borderBottom: "1px solid #1e2535",
      }}>
        <div style={{
          fontSize: 20, fontWeight: 800,
          color: "#6366f1",
        }}>
          ⚡ SalesCopilot
        </div>
        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
          AI-Powered CRM
        </div>
      </div>

      {/* Menu Items */}
      <div style={{ padding: "16px 0", flex: 1 }}>
        {menuItems
  .filter(item => item.roles.includes(user?.role)) // Only show allowed items
  .map((item) => {
    const isActive = location.pathname === item.path;
    return (
      <button
        key={item.path}
        onClick={() => navigate(item.path)}
        style={{
          display: "flex", alignItems: "center",
          gap: 10, width: "100%",
          padding: "11px 20px",
          background: isActive ? "#1e2535" : "transparent",
          border: "none",
          borderLeft: isActive
            ? "3px solid #6366f1"
            : "3px solid transparent",
          color: isActive ? "#6366f1" : "#94a3b8",
          fontSize: 14, fontWeight: isActive ? 600 : 400,
          cursor: "pointer", textAlign: "left",
        }}
      >
        <span>{item.icon}</span>
        {item.label}
      </button>
    );
  })
}
      </div>

      {/* User Info + Logout */}
      <div style={{
        padding: 20,
        borderTop: "1px solid #1e2535",
      }}>
      {/* User Info */}
<div style={{
  display: "flex", alignItems: "center",
  gap: 10, marginBottom: 14,
}}>
  <div style={{
    width: 36, height: 36, borderRadius: "50%",
    background: user?.role === "admin" ? "#ef4444" : "#6366f1",
    display: "flex", alignItems: "center",
    justifyContent: "center", fontWeight: 700,
    fontSize: 14, color: "white",
  }}>
    {user?.name?.charAt(0).toUpperCase()}
  </div>
  <div>
    <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>
      {user?.name}
    </div>
    {/* Role Badge */}
    <span style={{
      fontSize: 10, fontWeight: 700,
      background: user?.role === "admin"
        ? "#ef444422" : "#6366f122",
      color: user?.role === "admin"
        ? "#ef4444" : "#6366f1",
      padding: "1px 8px", borderRadius: 10,
    }}>
      {user?.role?.toUpperCase()}
    </span>
  </div>
</div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            background: "#ef444422",
            color: "#ef4444",
            border: "1px solid #ef444444",
            borderRadius: 8,
            padding: "8px",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          🚪 Logout
        </button>
      </div>

    </div>
  );
}