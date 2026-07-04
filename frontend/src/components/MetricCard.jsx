import React from "react";

const MetricCard = ({ title, value, unit, icon: Icon, desc, descColor, progress }) => {
  return (
    <div className="glass-panel" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "10px", flex: "1 1 200px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: "500" }}>{title}</span>
        <div style={{ 
          background: "rgba(79, 172, 161, 0.1)", 
          padding: "6px", 
          borderRadius: "8px", 
          color: "var(--accent-teal)",
          display: "flex",
          alignItems: "center"
        }}>
          {Icon && <Icon size={18} />}
        </div>
      </div>
      
      <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
        <span style={{ fontSize: "1.8rem", fontWeight: "700", color: "var(--text-bright)", fontFamily: "Outfit, sans-serif" }}>
          {value}
        </span>
        {unit && <span style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>{unit}</span>}
      </div>

      {progress !== undefined && (
        <div style={{ width: "100%", height: "4px", background: "rgba(255, 255, 255, 0.1)", borderRadius: "2px", overflow: "hidden", marginTop: "4px" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: "var(--accent-teal)" }}></div>
        </div>
      )}

      {desc && (
        <span style={{ fontSize: "0.75rem", color: descColor || "var(--text-muted)", fontWeight: "500", marginTop: "2px" }}>
          {desc}
        </span>
      )}
    </div>
  );
};

export default MetricCard;
