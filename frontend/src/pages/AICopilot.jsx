import { useState, useEffect, useRef } from "react";
import API from "../utils/api";
import {
  getLeads,
  generateEmail
} from "../utils/api";

export default function AICopilot() {
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [activeTab, setActiveTab] = useState("email");
  const [meetingNotes, setMeetingNotes] = useState("");
  const [meetingSummary, setMeetingSummary] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [chat, setChat] = useState([
    {
      role: "ai",
      text: "Hi! I'm your Sales Copilot 🤖 I can help you with lead insights, sales strategy, and answer any questions about your pipeline!",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchLeads();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const fetchLeads = async () => {
    try {
      const res = await getLeads();
      setLeads(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  // Generate AI Email
  const handleGenerateEmail = async () => {
    if (!selectedLead) return;
    setLoadingEmail(true);
    setGeneratedEmail("");
    try {
      const res = await generateEmail(selectedLead._id);
      setGeneratedEmail(res.data.email);
    } catch (error) {
      setGeneratedEmail("Error generating email. Please try again.");
    }
    setLoadingEmail(false);
  };

  // Summarize Meeting Notes
  const handleSummarize = async () => {
    if (!meetingNotes.trim()) return;
    setLoadingSummary(true);
    setMeetingSummary("");
    try {

    const res = await API.post(
      "/ai/meeting-summary",
      {
        notes: meetingNotes
      }
    );

    setMeetingSummary(res.data.summary);

  } catch (error) {

    console.error(error);

    setMeetingSummary(
      "Error summarizing. Please try again."
    );

  }

  setLoadingSummary(false);
};

  // AI Chat
  const handleChat = async () => {
  if (!chatInput.trim()) return;

  const userMsg = {
    role: "user",
    text: chatInput
  };

  const updatedChat = [...chat, userMsg];

  setChat(updatedChat);
  setChatInput("");
  setLoadingChat(true);

  try {

    const res = await API.post(
      "/ai/chat",
      {
        message: chatInput,
        leads
      }
    );

    setChat([
      ...updatedChat,
      {
        role: "ai",
        text: res.data.reply
      }
    ]);

  } catch (error) {

    console.error(error);

    setChat([
      ...updatedChat,
      {
        role: "ai",
        text: "Error connecting. Please try again."
      }
    ]);

  }

  setLoadingChat(false);
};

  const tabs = [
    { id: "email", icon: "✉️", label: "Email Generator" },
    { id: "summary", icon: "📝", label: "Meeting Summarizer" },
    { id: "chat", icon: "💬", label: "Ask Copilot" },
  ];

  return (
    <div>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          fontSize: 24, fontWeight: 700,
          color: "#e2e8f0", margin: 0,
        }}>
          🤖 AI Copilot
        </h1>
        <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>
          Your intelligent sales assistant powered by AI
        </p>
      </div>

      {/* Tabs */}
      <div style={{
        display: "flex", gap: 8,
        marginBottom: 24,
        background: "#161b27",
        border: "1px solid #1e2535",
        borderRadius: 10, padding: 6,
        width: "fit-content",
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "8px 20px",
              background: activeTab === tab.id ? "#6366f1" : "transparent",
              color: activeTab === tab.id ? "white" : "#64748b",
              border: "none", borderRadius: 8,
              fontSize: 14, fontWeight: 600,
              cursor: "pointer", transition: "all 0.15s",
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1 — Email Generator */}
      {activeTab === "email" && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20,
        }}>

          {/* Left — Select Lead */}
          <div style={{
            background: "#161b27",
            border: "1px solid #1e2535",
            borderRadius: 12, padding: 24,
          }}>
            <div style={{
              fontSize: 16, fontWeight: 600,
              color: "#e2e8f0", marginBottom: 20,
            }}>
              ✉️ AI Email Generator
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{
                fontSize: 12, color: "#94a3b8",
                display: "block", marginBottom: 8,
              }}>
                Select Lead
              </label>
              <select
                value={selectedLead?._id || ""}
                onChange={(e) => {
                  const lead = leads.find(l => l._id === e.target.value);
                  setSelectedLead(lead);
                  setGeneratedEmail("");
                }}
                style={{
                  width: "100%", background: "#0f1117",
                  border: "1px solid #1e2535", borderRadius: 8,
                  padding: "10px 12px", color: "#e2e8f0", fontSize: 14,
                }}
              >
                <option value="">-- Choose a lead --</option>
                {leads.map(l => (
                  <option key={l._id} value={l._id}>
                    {l.name} — {l.company}
                  </option>
                ))}
              </select>
            </div>

            {/* Selected Lead Info */}
            {selectedLead && (
              <div style={{
                background: "#0f1117",
                border: "1px solid #1e2535",
                borderRadius: 8, padding: 14,
                marginBottom: 16,
              }}>
                <div style={{
                  fontSize: 12, color: "#6366f1",
                  fontWeight: 600, marginBottom: 8,
                }}>
                  Lead Details
                </div>
                {[
                  { label: "Name", value: selectedLead.name },
                  { label: "Company", value: selectedLead.company },
                  { label: "Industry", value: selectedLead.industry || "N/A" },
                  { label: "Budget", value: `₹${Number(selectedLead.budget || 0).toLocaleString()}` },
                  { label: "Status", value: selectedLead.status },
                ].map((item, i) => (
                  <div key={i} style={{
                    display: "flex", justifyContent: "space-between",
                    fontSize: 13, marginBottom: 4,
                  }}>
                    <span style={{ color: "#64748b" }}>{item.label}:</span>
                    <span style={{ color: "#e2e8f0", fontWeight: 500 }}>{item.value}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleGenerateEmail}
              disabled={!selectedLead || loadingEmail}
              style={{
                width: "100%",
                background: selectedLead ? "#6366f1" : "#1e2535",
                color: selectedLead ? "white" : "#64748b",
                border: "none", borderRadius: 8,
                padding: "12px", fontSize: 14,
                fontWeight: 600, cursor: selectedLead ? "pointer" : "not-allowed",
              }}
            >
              {loadingEmail ? "✨ Generating Email..." : "✨ Generate AI Email"}
            </button>
          </div>

          {/* Right — Generated Email */}
          <div style={{
            background: "#161b27",
            border: "1px solid #1e2535",
            borderRadius: 12, padding: 24,
          }}>
            <div style={{
              fontSize: 16, fontWeight: 600,
              color: "#e2e8f0", marginBottom: 20,
            }}>
              📧 Generated Email
            </div>

            {loadingEmail ? (
              <div style={{
                textAlign: "center", padding: "60px 0",
                color: "#6366f1",
              }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>✨</div>
                <div style={{ fontSize: 14 }}>AI is writing your email...</div>
              </div>
            ) : generatedEmail ? (
              <div>
                <div style={{
                  background: "#0f1117",
                  border: "1px solid #6366f144",
                  borderRadius: 8, padding: 16,
                  fontSize: 13, color: "#cbd5e1",
                  lineHeight: 1.8, whiteSpace: "pre-wrap",
                  marginBottom: 14, minHeight: 200,
                }}>
                  {generatedEmail}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedEmail);
                    alert("Email copied to clipboard! ✅");
                  }}
                  style={{
                    width: "100%", background: "#10b98122",
                    color: "#10b981", border: "1px solid #10b98144",
                    borderRadius: 8, padding: "10px",
                    fontSize: 13, fontWeight: 600, cursor: "pointer",
                  }}
                >
                  📋 Copy Email
                </button>
              </div>
            ) : (
              <div style={{
                textAlign: "center", padding: "60px 20px",
                color: "#334155", fontSize: 14,
                border: "2px dashed #1e2535",
                borderRadius: 8,
              }}>
                Select a lead and click<br />
                "Generate AI Email" to get started
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2 — Meeting Summarizer */}
      {activeTab === "summary" && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20,
        }}>

          {/* Left — Input */}
          <div style={{
            background: "#161b27",
            border: "1px solid #1e2535",
            borderRadius: 12, padding: 24,
          }}>
            <div style={{
              fontSize: 16, fontWeight: 600,
              color: "#e2e8f0", marginBottom: 8,
            }}>
              📝 Meeting Notes
            </div>
            <div style={{
              fontSize: 13, color: "#64748b",
              marginBottom: 16,
            }}>
              Paste your raw meeting notes below
            </div>
            <textarea
              value={meetingNotes}
              onChange={(e) => setMeetingNotes(e.target.value)}
              placeholder={`Example:\nSpoke with Ravi Kumar from TechCorp today. He is interested in our CRM software. Budget is around 1 lakh. He wants integration with existing tools. Follow up next Friday. Decision maker is the IT manager...`}
              rows={12}
              style={{
                width: "100%", background: "#0f1117",
                border: "1px solid #1e2535", borderRadius: 8,
                padding: "12px", color: "#e2e8f0",
                fontSize: 13, resize: "vertical",
                lineHeight: 1.6, boxSizing: "border-box",
                marginBottom: 16,
              }}
            />
            <button
              onClick={handleSummarize}
              disabled={!meetingNotes.trim() || loadingSummary}
              style={{
                width: "100%",
                background: meetingNotes.trim() ? "#6366f1" : "#1e2535",
                color: meetingNotes.trim() ? "white" : "#64748b",
                border: "none", borderRadius: 8,
                padding: "12px", fontSize: 14,
                fontWeight: 600,
                cursor: meetingNotes.trim() ? "pointer" : "not-allowed",
              }}
            >
              {loadingSummary ? "🤖 Summarizing..." : "🤖 Summarize Notes"}
            </button>
          </div>

          {/* Right — Summary */}
          <div style={{
            background: "#161b27",
            border: "1px solid #1e2535",
            borderRadius: 12, padding: 24,
          }}>
            <div style={{
              fontSize: 16, fontWeight: 600,
              color: "#e2e8f0", marginBottom: 20,
            }}>
              ✅ AI Summary
            </div>

            {loadingSummary ? (
              <div style={{
                textAlign: "center", padding: "60px 0",
                color: "#6366f1",
              }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>🤖</div>
                <div style={{ fontSize: 14 }}>AI is summarizing...</div>
              </div>
            ) : meetingSummary ? (
              <div style={{
                background: "#0f1117",
                border: "1px solid #6366f144",
                borderRadius: 8, padding: 16,
                fontSize: 13, color: "#cbd5e1",
                lineHeight: 1.8, whiteSpace: "pre-wrap",
                minHeight: 200,
              }}>
                {meetingSummary}
              </div>
            ) : (
              <div style={{
                textAlign: "center", padding: "60px 20px",
                color: "#334155", fontSize: 14,
                border: "2px dashed #1e2535",
                borderRadius: 8,
              }}>
                Paste meeting notes and click<br />
                "Summarize Notes" to get started
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3 — AI Chat */}
      {activeTab === "chat" && (
        <div style={{
          background: "#161b27",
          border: "1px solid #1e2535",
          borderRadius: 12, padding: 24,
          height: "60vh",
          display: "flex", flexDirection: "column",
        }}>
          <div style={{
            fontSize: 16, fontWeight: 600,
            color: "#e2e8f0", marginBottom: 16,
          }}>
            💬 Ask Your Sales Copilot
          </div>

          {/* Chat Messages */}
          <div style={{
            flex: 1, overflowY: "auto",
            display: "flex", flexDirection: "column",
            gap: 12, marginBottom: 16,
            paddingRight: 4,
          }}>
            {chat.map((msg, i) => (
              <div key={i} style={{
                display: "flex",
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              }}>
                {msg.role === "ai" && (
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%",
                    background: "#6366f122",
                    display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: 14,
                    marginRight: 8, flexShrink: 0,
                  }}>
                    🤖
                  </div>
                )}
                <div style={{
                  background: msg.role === "user" ? "#6366f1" : "#1e2535",
                  color: "#e2e8f0", borderRadius: 12,
                  padding: "10px 14px", fontSize: 13,
                  maxWidth: "75%", lineHeight: 1.6,
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loadingChat && (
              <div style={{ display: "flex" }}>
                <div style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: "#6366f122",
                  display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 14,
                  marginRight: 8,
                }}>
                  🤖
                </div>
                <div style={{
                  background: "#1e2535", color: "#64748b",
                  borderRadius: 12, padding: "10px 14px", fontSize: 13,
                }}>
                  Thinking...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <div style={{ display: "flex", gap: 10 }}>
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleChat()}
              placeholder="Ask anything... e.g. Which leads should I follow up today?"
              style={{
                flex: 1, background: "#0f1117",
                border: "1px solid #1e2535", borderRadius: 8,
                padding: "11px 14px", color: "#e2e8f0", fontSize: 14,
              }}
            />
            <button
              onClick={handleChat}
              disabled={loadingChat || !chatInput.trim()}
              style={{
                background: "#6366f1", color: "white",
                border: "none", borderRadius: 8,
                padding: "11px 20px", fontSize: 14,
                fontWeight: 600, cursor: "pointer",
              }}
            >
              Send ↑
            </button>
          </div>

          {/* Quick Questions */}
          <div style={{
            display: "flex", gap: 8,
            marginTop: 10, flexWrap: "wrap",
          }}>
            {[
              "Which leads are high priority?",
              "How many leads do I have?",
              "What should I focus on today?",
              "Which leads need follow up?",
            ].map((q, i) => (
              <button
                key={i}
                onClick={() => { setChatInput(q); }}
                style={{
                  background: "#1e2535", color: "#94a3b8",
                  border: "1px solid #1e2535", borderRadius: 20,
                  padding: "5px 12px", fontSize: 12,
                  cursor: "pointer",
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}