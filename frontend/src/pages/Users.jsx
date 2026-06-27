import { useState, useEffect } from "react";
import { getUsers, deleteUser, createUser } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const roleColors = {
  admin: "#ef4444",
  manager: "#f59e0b",
  salesRep: "#6366f1",
};

const roleIcons = {
  admin: "👑",
  manager: "📋",
  salesRep: "💼",
};

export default function Users() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "salesRep",
  });

  useEffect(() => {
    // Only admin can access this page
    if (user?.role !== "admin") {
      navigate("/dashboard");
      return;
    }
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      setUsers(res.data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError("");
    try {
      await createUser(form);
      setShowModal(false);
      setForm({ name: "", email: "", password: "", role: "salesRep" });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create user");
    }
    setCreating(false);
  };

  const handleDelete = async (id) => {
    if (id === user._id) {
      alert("You cannot delete your own account!");
      return;
    }
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(id);
        fetchUsers();
      } catch (error) {
        console.error(error);
      }
    }
  };

  if (loading) {
    return (
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "center", height: "80vh",
        color: "#6366f1", fontSize: 18,
      }}>
        ⏳ Loading Users...
      </div>
    );
  }

  return (
    <div>

      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: 24,
      }}>
        <div>
          <h1 style={{
            fontSize: 24, fontWeight: 700,
            color: "#e2e8f0", margin: 0,
          }}>
            Manage Users 👑
          </h1>
          <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>
            {users.length} total users in the system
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
          + Add User
        </button>
      </div>

      {/* Role Summary Cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 16, marginBottom: 24,
      }}>
        {["admin", "manager", "salesRep"].map((role) => (
          <div key={role} style={{
            background: "#161b27",
            border: `1px solid ${roleColors[role]}44`,
            borderRadius: 12, padding: 20,
            display: "flex", alignItems: "center", gap: 16,
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              background: roleColors[role] + "22",
              display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: 22,
            }}>
              {roleIcons[role]}
            </div>
            <div>
              <div style={{
                fontSize: 28, fontWeight: 700,
                color: roleColors[role],
              }}>
                {users.filter(u => u.role === role).length}
              </div>
              <div style={{ fontSize: 13, color: "#64748b" }}>
                {role === "salesRep" ? "Sales Reps" :
                  role === "manager" ? "Managers" : "Admins"}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div style={{
        background: "#161b27",
        border: "1px solid #1e2535",
        borderRadius: 12, overflow: "hidden",
      }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#1e2535" }}>
              {["User", "Email", "Role", "Actions"].map(h => (
                <th key={h} style={{
                  padding: "12px 16px", textAlign: "left",
                  fontSize: 12, color: "#64748b", fontWeight: 600,
                  textTransform: "uppercase", letterSpacing: "0.05em",
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map((u) => (
                <tr key={u._id} style={{
                  borderBottom: "1px solid #1e2535",
                }}>

                  {/* User */}
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{
                      display: "flex", alignItems: "center", gap: 12,
                    }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: "50%",
                        background: (roleColors[u.role] || "#6366f1") + "22",
                        display: "flex", alignItems: "center",
                        justifyContent: "center", fontWeight: 700,
                        color: roleColors[u.role] || "#6366f1", fontSize: 15,
                      }}>
                        {u.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{
                          fontSize: 14, fontWeight: 600,
                          color: "#e2e8f0",
                          display: "flex", alignItems: "center", gap: 6,
                        }}>
                          {u.name}
                          {u._id === user._id && (
                            <span style={{
                              fontSize: 10, background: "#6366f122",
                              color: "#6366f1", padding: "1px 6px",
                              borderRadius: 8, fontWeight: 700,
                            }}>
                              YOU
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          Joined {new Date(u.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td style={{
                    padding: "14px 16px",
                    fontSize: 14, color: "#94a3b8",
                  }}>
                    {u.email}
                  </td>

                  {/* Role */}
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{
                      fontSize: 12, fontWeight: 700,
                      background: (roleColors[u.role] || "#6366f1") + "22",
                      color: roleColors[u.role] || "#6366f1",
                      padding: "3px 12px", borderRadius: 20,
                    }}>
                      {roleIcons[u.role]} {u.role === "salesRep"
                        ? "Sales Rep" : u.role === "manager"
                        ? "Manager" : "Admin"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: "14px 16px" }}>
                    <button
                      onClick={() => handleDelete(u._id)}
                      disabled={u._id === user._id}
                      style={{
                        background: u._id === user._id
                          ? "#1e2535" : "#ef444422",
                        color: u._id === user._id
                          ? "#475569" : "#ef4444",
                        border: `1px solid ${u._id === user._id
                          ? "#1e2535" : "#ef444444"}`,
                        borderRadius: 6,
                        padding: "5px 12px", fontSize: 12,
                        fontWeight: 600,
                        cursor: u._id === user._id
                          ? "not-allowed" : "pointer",
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{
                  textAlign: "center", padding: "40px",
                  color: "#64748b", fontSize: 14,
                }}>
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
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
            borderRadius: 16, padding: 32, width: 420,
          }}>

            {/* Modal Header */}
            <div style={{
              display: "flex", justifyContent: "space-between",
              alignItems: "center", marginBottom: 24,
            }}>
              <div style={{
                fontSize: 18, fontWeight: 700, color: "#e2e8f0",
              }}>
                ➕ Add New User
              </div>
              <button
                onClick={() => { setShowModal(false); setError(""); }}
                style={{
                  background: "transparent", border: "none",
                  color: "#64748b", fontSize: 20, cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                background: "#ef444422", border: "1px solid #ef4444",
                borderRadius: 8, padding: "10px 14px",
                color: "#ef4444", fontSize: 13,
                marginBottom: 16, textAlign: "center",
              }}>
                ⚠️ {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleCreate}>

              {/* Name */}
              <div style={{ marginBottom: 14 }}>
                <label style={{
                  fontSize: 12, color: "#94a3b8",
                  display: "block", marginBottom: 6,
                }}>
                  Full Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Arjun Reddy"
                  style={{
                    width: "100%", background: "#0f1117",
                    border: "1px solid #1e2535", borderRadius: 8,
                    padding: "10px 12px", color: "#e2e8f0",
                    fontSize: 14, boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Email */}
              <div style={{ marginBottom: 14 }}>
                <label style={{
                  fontSize: 12, color: "#94a3b8",
                  display: "block", marginBottom: 6,
                }}>
                  Email *
                </label>
                <input
                  required type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="arjun@company.com"
                  style={{
                    width: "100%", background: "#0f1117",
                    border: "1px solid #1e2535", borderRadius: 8,
                    padding: "10px 12px", color: "#e2e8f0",
                    fontSize: 14, boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Password */}
              <div style={{ marginBottom: 14 }}>
                <label style={{
                  fontSize: 12, color: "#94a3b8",
                  display: "block", marginBottom: 6,
                }}>
                  Password *
                </label>
                <input
                  required type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  style={{
                    width: "100%", background: "#0f1117",
                    border: "1px solid #1e2535", borderRadius: 8,
                    padding: "10px 12px", color: "#e2e8f0",
                    fontSize: 14, boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Role */}
              <div style={{ marginBottom: 24 }}>
                <label style={{
                  fontSize: 12, color: "#94a3b8",
                  display: "block", marginBottom: 6,
                }}>
                  Role *
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  style={{
                    width: "100%", background: "#0f1117",
                    border: "1px solid #1e2535", borderRadius: 8,
                    padding: "10px 12px", color: "#e2e8f0", fontSize: 14,
                  }}
                >
                  <option value="salesRep">💼 Sales Rep</option>
                  <option value="manager">📋 Manager</option>
                  <option value="admin">👑 Admin</option>
                </select>
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setError(""); }}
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
                  {creating ? "⏳ Creating..." : "✅ Create User"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}