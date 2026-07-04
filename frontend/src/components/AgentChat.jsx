import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, User, Bot, HelpCircle } from "lucide-react";
import { askAgentChat } from "../api";

const SUGGESTED_QUESTIONS = [
  "Why did you choose this decision?",
  "How does the weather forecast affect this?",
  "What are the estimated water savings?"
];

const AgentChat = ({ activeContext }) => {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      sender: "agent",
      text: "Hello! I am your Irrigation Scheduling AI Agent. Run an evaluation cycle, then ask me anything about the scheduling reasoning, water math, or environmental thresholds!"
    }
  ]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const text = textToSend || query;
    if (!text.trim() || loading) return;

    // Add user message
    const userMsgId = Date.now().toString();
    setMessages(prev => [...prev, { id: userMsgId, sender: "user", text }]);
    if (!textToSend) setQuery("");
    
    setLoading(true);

    try {
      // Gather current telemetry details to send as agent query context
      const contextPayload = activeContext || {};
      
      const response = await askAgentChat(text, contextPayload);
      
      setMessages(prev => [
        ...prev, 
        { id: (Date.now() + 1).toString(), sender: "agent", text: response.reply }
      ]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev, 
        { id: (Date.now() + 1).toString(), sender: "agent", text: "I encountered an error querying my decision engine. Please make sure the backend is active." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel chat-container" style={{ padding: "1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "10px", marginBottom: "10px" }}>
        <h3 className="form-section-title" style={{ marginBottom: 0 }}>
          <MessageSquare size={18} />
          AI Agent Conversation Panel
        </h3>
        {activeContext && (
          <span style={{ fontSize: "0.75rem", background: "rgba(79, 172, 254, 0.12)", color: "var(--primary)", padding: "2px 8px", borderRadius: "10px", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
            <Sparkles size={11} /> Context Active
          </span>
        )}
      </div>

      {/* Messages viewport */}
      <div className="chat-messages">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`chat-bubble ${msg.sender === "user" ? "chat-bubble-user" : "chat-bubble-agent"}`}
            style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}
          >
            <div style={{ marginTop: "2px" }}>
              {msg.sender === "user" ? (
                <User size={13} style={{ opacity: 0.8 }} />
              ) : (
                <Bot size={13} style={{ color: "var(--accent-teal)" }} />
              )}
            </div>
            <div style={{ fontSize: "0.85rem" }}>{msg.text}</div>
          </div>
        ))}
        {loading && (
          <div className="chat-bubble chat-bubble-agent" style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <Bot size={13} style={{ color: "var(--accent-teal)" }} />
            <div style={{ display: "flex", gap: "3px" }}>
              <div style={{ width: "6px", height: "6px", background: "var(--accent-teal)", borderRadius: "50%", animation: "pulse 1s infinite 0.1s" }}></div>
              <div style={{ width: "6px", height: "6px", background: "var(--accent-teal)", borderRadius: "50%", animation: "pulse 1s infinite 0.2s" }}></div>
              <div style={{ width: "6px", height: "6px", background: "var(--accent-teal)", borderRadius: "50%", animation: "pulse 1s infinite 0.3s" }}></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Predefined suggestion chips */}
      {activeContext && (
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
          {SUGGESTED_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              disabled={loading}
              className="btn-secondary"
              style={{
                fontSize: "0.75rem",
                padding: "3px 8px",
                borderRadius: "15px",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                background: "rgba(255,255,255,0.02)",
                borderColor: "rgba(255,255,255,0.06)",
                whiteSpace: "nowrap"
              }}
            >
              <HelpCircle size={10} style={{ color: "var(--accent-teal)" }} />
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Chat submission form */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSend(); }} 
        className="chat-input-form"
      >
        <input
          type="text"
          className="form-input"
          placeholder={activeContext ? "Ask agent about this schedule..." : "Run cycle first to activate context..."}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={loading || !activeContext}
          style={{ flexGrow: 1, padding: "8px 12px", fontSize: "0.85rem" }}
        />
        <button 
          type="submit" 
          className="btn-secondary" 
          disabled={loading || !query.trim() || !activeContext}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "36px", height: "36px", padding: 0 }}
        >
          <Send size={14} style={{ color: query.trim() && activeContext ? "var(--accent-teal)" : "var(--text-muted)" }} />
        </button>
      </form>
    </div>
  );
};

export default AgentChat;
