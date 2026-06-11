import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { streamChatMessage } from "../services/chatService";

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! I'm your BMS Assistant 👋 How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const bottomRef = useRef(null);
  const location = useLocation();

  // Watch for login/logout transitions and clear chat history on state changes
  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    const isNowLoggedIn = !!token;

    if (isLoggedIn !== isNowLoggedIn) {
      setIsLoggedIn(isNowLoggedIn);
      setMessages([
        { from: "bot", text: "Hi! I'm your BMS Assistant 👋 How can I help you today?" }
      ]);
    }
  }, [location, isLoggedIn]);

  // Check authentication status whenever widget opens
  useEffect(() => {
    if (open) {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      setIsLoggedIn(!!token);
    }
  }, [open]);


  // Auto-scroll to latest message
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  }, [messages, open]);

  const sendMessage = async (customText = null) => {
    const text = (customText || input).trim();
    if (!text || loading) return;

    // Build history from existing messages (skip the initial welcome message)
    const history = messages
      .slice(1)
      .map(m => ({ role: m.from === "user" ? "user" : "model", text: m.text }));

    // Append user message
    setMessages(prev => [...prev, { from: "user", text }]);
    if (!customText) setInput("");
    setLoading(true);

    // Append empty placeholder bot message to stream into
    setMessages(prev => [...prev, { from: "bot", text: "", isStreaming: true }]);

    let accumulatedReply = "";

    try {
      await streamChatMessage(
        text,
        history,
        (chunk) => {
          accumulatedReply += chunk;
          setMessages(prev => {
            const copy = [...prev];
            if (copy.length > 0 && copy[copy.length - 1].from === "bot") {
              copy[copy.length - 1] = { from: "bot", text: accumulatedReply };
            }
            return copy;
          });
        },
        (error) => {
          console.error("Streaming error:", error);
          setMessages(prev => {
            const copy = [...prev];
            if (copy.length > 0 && copy[copy.length - 1].from === "bot") {
              copy[copy.length - 1] = {
                from: "bot",
                text: "Sorry, I'm having trouble connecting right now. Please try again."
              };
            }
            return copy;
          });
          setLoading(false);
        },
        () => {
          setLoading(false);
        }
      );
    } catch (err) {
      setMessages(prev => {
        const copy = [...prev];
        if (copy.length > 0 && copy[copy.length - 1].from === "bot") {
          copy[copy.length - 1] = {
            from: "bot",
            text: "Sorry, I'm temporarily unavailable. Please try again."
          };
        }
        return copy;
      });
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestions = isLoggedIn
    ? [
        { label: "💰 Check Balance", query: "What is my account balance?" },
        { label: "📜 Transactions", query: "Show my recent transactions" },
        { label: "🏠 Active Loans", query: "What are my active loans?" },
        { label: "📍 Find Branch", query: "Where is the nearest branch?" }
      ]
    : [
        { label: "🔐 Forgot Password", query: "How can I reset my password?" },
        { label: "💳 Register Account", query: "How do I register a new bank account?" },
        { label: "📍 Branch Offices", query: "Show bank branch locations" }
      ];

  return (
    <div style={{ position: "fixed", bottom: "28px", right: "28px", zIndex: 9999, fontFamily: "'Inter', sans-serif" }}>

      {/* ── Chat Window ─────────────────────────────────────────────────── */}
      {open && (
        <div style={styles.window}>

          {/* Header */}
          <div style={styles.header}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={styles.avatarDot}>
                <span style={{ fontSize: "16px" }}>🤖</span>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "14px", letterSpacing: "0.2px" }}>BMS AI Assistant</div>
                <div style={{ fontSize: "10px", opacity: 0.85, display: "flex", alignItems: "center", gap: "4px" }}>
                  <span style={styles.onlineStatusDot} /> Active Online
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={styles.closeBtn} title="Close">✕</button>
          </div>

          {/* Messages */}
          <div style={styles.messages}>
            {messages.map((msg, i) => (
              <div key={i} style={msg.from === "user" ? styles.userRow : styles.botRow}>
                {msg.from === "bot" && <div style={styles.botIcon}>🏦</div>}
                {msg.from === "bot" ? (
                  <div
                    className="bot-bubble"
                    style={styles.botBubble}
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                  />
                ) : (
                  <div style={styles.userBubble}>{msg.text}</div>
                )}
              </div>
            ))}
            {loading && !messages[messages.length - 1].text && (
              <div style={styles.botRow}>
                <div style={styles.botIcon}>🏦</div>
                <div style={{ ...styles.botBubble, ...styles.typingBubble }}>
                  <span style={styles.dot} /> 
                  <span style={{ ...styles.dot, animationDelay: "0.2s" }} /> 
                  <span style={{ ...styles.dot, animationDelay: "0.4s" }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestion Chips */}
          <div style={styles.suggestionContainer}>
            <div style={styles.suggestionScroll}>
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => sendMessage(sug.query)}
                  disabled={loading}
                  style={styles.suggestionChip}
                  className="suggestion-chip"
                >
                  {sug.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Row */}
          <div style={styles.inputRow}>
            <input
              style={styles.input}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isLoggedIn ? "Ask about your balances, loans, or transactions..." : "Ask me anything about BMS..."}
              disabled={loading}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{ ...styles.sendBtn, opacity: (loading || !input.trim()) ? 0.5 : 1 }}
            >
              ➤
            </button>
          </div>

        </div>
      )}

      {/* ── FAB Button ──────────────────────────────────────────────────── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={styles.fab}
        title="BMS Assistant"
        className="fab-button"
      >
        {open ? (
          <span style={{ transform: "rotate(90deg)", transition: "transform 0.2s" }}>✕</span>
        ) : (
          <span style={{ fontSize: "26px" }}>💬</span>
        )}
      </button>

      {/* Modern styles & animations */}
      <style>{`
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40%            { opacity: 1;   transform: scale(1); }
        }
        .bot-bubble ol {
          margin: 6px 0;
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .bot-bubble li {
          line-height: 1.6;
        }
        .bot-bubble strong {
          color: #818cf8;
          font-weight: 600;
        }
        .bot-bubble p {
          margin: 0 0 6px 0;
          line-height: 1.6;
        }
        .bot-bubble p:last-child {
          margin-bottom: 0;
        }
        .suggestion-chip {
          transition: all 0.2s ease-in-out;
        }
        .suggestion-chip:hover {
          background: rgba(99, 102, 241, 0.25) !important;
          border-color: rgba(99, 102, 241, 0.6) !important;
          transform: translateY(-1px);
        }
        .fab-button:hover {
          transform: scale(1.06) translateY(-2px);
          box-shadow: 0 8px 30px rgba(99, 102, 241, 0.7) !important;
        }
      `}</style>
    </div>
  );
}

// ── Markdown-lite renderer ────────────────────────────────────────────────────
function formatMessage(text) {
  if (!text) return "";

  const lines = text.split("\n");
  let html = "";
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // Detect: "1. text" or "1) text"
    const listMatch = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
    if (listMatch) {
      if (!inList) { html += "<ol>"; inList = true; }
      html += `<li>${applyInline(listMatch[2])}</li>`;
    } else {
      if (inList) { html += "</ol>"; inList = false; }
      if (trimmed !== "") {
        html += `<p>${applyInline(trimmed)}</p>`;
      }
    }
  }
  if (inList) html += "</ol>";

  return html;
}

// Escape HTML entities then apply **bold** → <strong>
function applyInline(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = {
  window: {
    width: "370px",
    height: "520px",
    background: "rgba(11, 15, 25, 0.85)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    borderRadius: "24px",
    boxShadow: "0 24px 70px rgba(0, 0, 0, 0.6)",
    display: "flex",
    flexDirection: "column",
    marginBottom: "16px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
    animation: "fadeIn 0.25s ease-out",
  },
  header: {
    background: "linear-gradient(135deg, rgba(99, 102, 241, 0.9) 0%, rgba(139, 92, 246, 0.9) 100%)",
    padding: "16px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "white",
    borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
  },
  avatarDot: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "inset 0 1px 3px rgba(255, 255, 255, 0.2)",
  },
  onlineStatusDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#10b981",
    display: "inline-block",
  },
  closeBtn: {
    background: "rgba(255, 255, 255, 0.15)",
    border: "none",
    color: "white",
    cursor: "pointer",
    fontSize: "12px",
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.2s",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "18px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  botRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: "8px",
  },
  userRow: {
    display: "flex",
    justifyContent: "flex-end",
  },
  botIcon: {
    fontSize: "18px",
    flexShrink: 0,
    marginBottom: "2px",
  },
  botBubble: {
    background: "rgba(30, 41, 59, 0.8)",
    color: "#cbd5e1",
    padding: "12px 16px",
    borderRadius: "18px 18px 18px 4px",
    maxWidth: "80%",
    fontSize: "13.5px",
    lineHeight: "1.55",
    border: "1px solid rgba(255, 255, 255, 0.04)",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
  },
  userBubble: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "white",
    padding: "12px 16px",
    borderRadius: "18px 18px 4px 18px",
    maxWidth: "80%",
    fontSize: "13.5px",
    lineHeight: "1.55",
    boxShadow: "0 4px 15px rgba(99, 102, 241, 0.3)",
  },
  typingBubble: {
    display: "flex",
    gap: "5px",
    alignItems: "center",
    padding: "14px 18px",
  },
  dot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#818cf8",
    display: "inline-block",
    animation: "blink 1.2s infinite ease-in-out",
  },
  suggestionContainer: {
    padding: "6px 12px 10px 12px",
    background: "rgba(11, 15, 25, 0.4)",
    borderTop: "1px solid rgba(255, 255, 255, 0.04)",
  },
  suggestionScroll: {
    display: "flex",
    gap: "8px",
    overflowX: "auto",
    paddingBottom: "4px",
    scrollbarWidth: "none", // Firefox
  },
  suggestionChip: {
    background: "rgba(30, 41, 59, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "20px",
    padding: "6px 12px",
    color: "#94a3b8",
    fontSize: "12px",
    cursor: "pointer",
    whiteSpace: "nowrap",
    outline: "none",
  },
  inputRow: {
    display: "flex",
    padding: "14px 16px",
    gap: "10px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    background: "rgba(15, 23, 42, 0.95)",
  },
  input: {
    flex: 1,
    background: "#0b0f19",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "14px",
    padding: "12px 16px",
    color: "#e2e8f0",
    outline: "none",
    fontSize: "13.5px",
    transition: "border-color 0.2s",
  },
  sendBtn: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    border: "none",
    borderRadius: "14px",
    padding: "12px 18px",
    color: "white",
    cursor: "pointer",
    fontSize: "15px",
    boxShadow: "0 4px 14px rgba(99, 102, 241, 0.4)",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  fab: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    border: "none",
    color: "white",
    fontSize: "24px",
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(99, 102, 241, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "transform 0.2s, box-shadow 0.2s",
    outline: "none",
  },
};

