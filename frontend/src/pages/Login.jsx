import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await loginUser({ email, password });
      login(res.data.user, res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f1117",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}>
      <div style={{
        background: "#161b27",
        border: "1px solid #1e2535",
        borderRadius: 16,
        padding: 40,
        width: 400,
      }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 32 }}>⚡</div>
          <div style={{
            fontSize: 24, fontWeight: 800,
            color: "#6366f1", marginTop: 8
          }}>
            SalesCopilot
          </div>
          <div style={{ color: "#64748b", fontSize: 14, marginTop: 4 }}>
            AI-Powered CRM
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: "#ef444422",
            border: "1px solid #ef4444",
            borderRadius: 8,
            padding: "10px 14px",
            color: "#ef4444",
            fontSize: 14,
            marginBottom: 16,
            textAlign: "center"
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin}>

          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <label style={{
              fontSize: 13, color: "#94a3b8",
              display: "block", marginBottom: 6
            }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              style={{
                width: "100%",
                background: "#0f1117",
                border: "1px solid #1e2535",
                borderRadius: 8,
                padding: "11px 14px",
                color: "#e2e8f0",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 24 }}>
            <label style={{
              fontSize: 13, color: "#94a3b8",
              display: "block", marginBottom: 6
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: "100%",
                background: "#0f1117",
                border: "1px solid #1e2535",
                borderRadius: 8,
                padding: "11px 14px",
                color: "#e2e8f0",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              background: loading ? "#4338ca" : "#6366f1",
              color: "white",
              border: "none",
              borderRadius: 8,
              padding: "12px",
              fontSize: 15,
              fontWeight: 600,
              transition: "all 0.2s",
            }}
          >
            {loading ? "⏳ Logging in..." : "Login →"}
          </button>

        </form>

        {/* Footer Note */}
        <div style={{
  textAlign: "center", marginTop: 20,
  fontSize: 13, color: "#64748b",
}}>
  Don't have an account?{" "}
  <span
    onClick={() => navigate("/register")}
    style={{ color: "#6366f1", cursor: "pointer", fontWeight: 600 }}
  >
    Register here
  </span>
</div>

      </div>
    </div>
  );
}