import React from "react";
import { History, Trash2, Calendar, Cpu, Sparkles, MessageCircle } from "lucide-react";

const HistoryLog = ({ records, onClear, onSelectContext, activeId }) => {
  const getBadgeClass = (decision) => {
    const d = decision.toLowerCase();
    if (d.includes("no")) return "decision-badge decision-none";
    if (d.includes("light") || d.includes("medium")) return "decision-badge decision-light";
    return "decision-badge decision-full";
  };

  const formatTime = (ts) => {
    try {
      const date = new Date(ts);
      if (!isNaN(date.getTime())) {
        return date.toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
      }
    } catch (e) {}
    return ts;
  };

  return (
    <div className="glass-panel" style={{ padding: "1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "12px", marginBottom: "16px" }}>
        <h3 className="form-section-title" style={{ marginBottom: 0 }}>
          <History size={18} />
          Irrigation Decision Registry
        </h3>
        {records && records.length > 0 && (
          <button 
            onClick={onClear} 
            className="btn-secondary"
            style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "6px", 
              padding: "4px 8px", 
              color: "var(--color-full-irrigation)", 
              borderColor: "rgba(239, 68, 68, 0.2)",
              background: "rgba(239, 68, 68, 0.05)"
            }}
          >
            <Trash2 size={13} />
            Reset Logs
          </button>
        )}
      </div>

      {!records || records.length === 0 ? (
        <div style={{ padding: "2rem 0", textItems: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
          <span>No historical records found. Run evaluations to populate.</span>
        </div>
      ) : (
        <div style={{ maxHeight: "350px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px", paddingRight: "4px" }}>
          {records.map((r) => {
            const isSelected = activeId === r.id;
            return (
              <div 
                key={r.id} 
                className="glass-panel"
                style={{ 
                  padding: "10px 14px", 
                  background: isSelected ? "rgba(79, 172, 161, 0.08)" : "rgba(0, 0, 0, 0.15)",
                  borderColor: isSelected ? "var(--accent-teal)" : "rgba(255, 255, 255, 0.04)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px"
                }}
              >
                {/* Header row */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-bright)", textTransform: "capitalize" }}>
                      {r.crop}
                    </span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                      <Calendar size={11} />
                      {formatTime(r.timestamp)}
                    </span>
                  </div>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "0.75rem", display: "flex", alignItems: "center" }}>
                      {r.mode === "ml" ? (
                        <Sparkles size={11} style={{ color: "var(--primary)", marginRight: "2px" }} />
                      ) : (
                        <Cpu size={11} style={{ color: "var(--accent-teal)", marginRight: "2px" }} />
                      )}
                      <span style={{ color: r.mode === "ml" ? "var(--primary)" : "var(--accent-teal)", fontSize: "0.7rem", fontWeight: "600", textTransform: "uppercase" }}>
                        {r.mode}
                      </span>
                    </span>
                    <span className={getBadgeClass(r.irrigation_decision)}>
                      {r.irrigation_decision}
                    </span>
                  </div>
                </div>

                {/* Subdetails grid */}
                <div style={{ 
                  display: "grid", 
                  gridTemplateColumns: "repeat(4, 1fr)", 
                  gap: "6px",
                  fontSize: "0.75rem", 
                  color: "var(--text-muted)",
                  background: "rgba(0,0,0,0.1)",
                  padding: "6px 10px",
                  borderRadius: "6px"
                }}>
                  <div>Moist: <strong style={{ color: "var(--text-main)" }}>{r.soil_moisture}%</strong></div>
                  <div>Temp: <strong style={{ color: "var(--text-main)" }}>{r.temperature}°C</strong></div>
                  <div>Rain: <strong style={{ color: "var(--text-main)" }}>{r.rainfall}mm</strong></div>
                  <div>Saved: <strong style={{ color: "var(--accent-teal)" }}>{r.saving_estimate.split(" ")[0]}</strong></div>
                </div>

                {/* Footer reasoning & query bridge */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", fontSize: "0.75rem" }}>
                  <div style={{ color: "var(--text-muted)", fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flexGrow: 1, maxWidth: "80%" }}>
                    {r.reason}
                  </div>
                  <button
                    onClick={() => onSelectContext(r)}
                    className="btn-secondary"
                    style={{
                      padding: "2px 6px",
                      fontSize: "0.7rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      background: isSelected ? "var(--accent-teal)" : "rgba(255,255,255,0.05)",
                      color: isSelected ? "black" : "var(--text-main)",
                      fontWeight: isSelected ? "bold" : "normal",
                      borderColor: isSelected ? "transparent" : "rgba(255,255,255,0.1)"
                    }}
                  >
                    <MessageCircle size={11} />
                    Discuss
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HistoryLog;
