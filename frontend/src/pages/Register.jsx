import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../utils/api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "",
    password: "", role: "salesRep"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await registerUser(form);
      alert("Account created! Please login ✅");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0f1117",
      display: "flex", alignItems: "center",
      justifyContent: "center",
    }}>
      <div style={{
        background: "#161b27",
        border: "1px solid #1e2535",
        borderRadius: 16, padding: 40, width: 400,
      }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 32 }}>⚡</div>
          <div style={{
            fontSize: 24, fontWeight: 800,
            color: "#6366f1", marginTop: 8,
          }}>
            SalesCopilot
          </div>
          <div style={{ color: "#64748b", fontSize: 14, marginTop: 4 }}>
            Create your account
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: "#ef444422", border: "1px solid #ef4444",
            borderRadius: 8, padding: "10px 14px",
            color: "#ef4444", fontSize: 14,
            marginBottom: 16, textAlign: "center",
          }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleRegister}>

          {/* Name */}
          <div style={{ marginBottom: 14 }}>
            <label style={{
              fontSize: 13, color: "#94a3b8",
              display: "block", marginBottom: 6,
            }}>
              Full Name
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Arjun Reddy"
              style={{
                width: "100%", background: "#0f1117",
                border: "1px solid #1e2535", borderRadius: 8,
                padding: "11px 14px", color: "#e2e8f0",
                fontSize: 14, boxSizing: "border-box",
              }}
            />
          </div>

          {/* Email */}
          <div style={{ marginBottom: 14 }}>
            <label style={{
              fontSize: 13, color: "#94a3b8",
              display: "block", marginBottom: 6,
            }}>
              Email Address
            </label>
            <input
              required type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="arjun@example.com"
              style={{
                width: "100%", background: "#0f1117",
                border: "1px solid #1e2535", borderRadius: 8,
                padding: "11px 14px", color: "#e2e8f0",
                fontSize: 14, boxSizing: "border-box",
              }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 14 }}>
            <label style={{
              fontSize: 13, color: "#94a3b8",
              display: "block", marginBottom: 6,
            }}>
              Password
            </label>
            <input
              required type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              style={{
                width: "100%", background: "#0f1117",
                border: "1px solid #1e2535", borderRadius: 8,
                padding: "11px 14px", color: "#e2e8f0",
                fontSize: 14, boxSizing: "border-box",
              }}
            />
          </div>

          {/* Role */}
          <div style={{ marginBottom: 24 }}>
            <label style={{
              fontSize: 13, color: "#94a3b8",
              display: "block", marginBottom: 6,
            }}>
              Role
            </label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              style={{
                width: "100%", background: "#0f1117",
                border: "1px solid #1e2535", borderRadius: 8,
                padding: "11px 14px", color: "#e2e8f0", fontSize: 14,
              }}
            >
              <option value="salesRep">Sales Rep</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", background: "#6366f1",
              color: "white", border: "none",
              borderRadius: 8, padding: "12px",
              fontSize: 15, fontWeight: 600, cursor: "pointer",
            }}
          >
            {loading ? "⏳ Creating Account..." : "Create Account →"}
          </button>

          {/* Login Link */}
          <div style={{
            textAlign: "center", marginTop: 20,
            fontSize: 13, color: "#64748b",
          }}>
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              style={{ color: "#6366f1", cursor: "pointer", fontWeight: 600 }}
            >
              Login here
            </span>
          </div>

        </form>
      </div>
    </div>
  );
}