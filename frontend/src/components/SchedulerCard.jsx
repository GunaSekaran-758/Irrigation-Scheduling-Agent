import React from "react";
import { Calendar, Clock, Droplet, ShieldCheck, Sun } from "lucide-react";

const SchedulerCard = ({ result }) => {
  if (!result) {
    return (
      <div className="glass-panel" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "220px", color: "var(--text-muted)" }}>
        <Calendar size={36} style={{ marginBottom: "12px", opacity: 0.4 }} />
        <span>Awaiting agent execution to generate schedule...</span>
      </div>
    );
  }

  const { irrigation_decision, water_required, water_liters, best_time, thinking_process } = result;
  const isIrrigating = irrigation_decision !== "No irrigation";

  return (
    <div className="glass-panel" style={{ padding: "1.5rem" }}>
      <h3 className="form-section-title">
        <Calendar size={18} />
        Daily Irrigation Schedule Plan
      </h3>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        
        {/* Recommended Actions */}
        <div style={{ 
          background: isIrrigating ? "rgba(79, 172, 254, 0.08)" : "rgba(16, 185, 129, 0.08)",
          border: isIrrigating ? "1px solid rgba(79, 172, 254, 0.2)" : "1px solid rgba(16, 185, 129, 0.2)",
          padding: "1rem",
          borderRadius: "10px",
          display: "flex",
          gap: "12px"
        }}>
          {isIrrigating ? (
            <Clock size={24} style={{ color: "var(--primary)" }} />
          ) : (
            <ShieldCheck size={24} style={{ color: "var(--color-no-irrigation)" }} />
          )}
          
          <div>
            <h4 style={{ fontWeight: "600", fontSize: "0.95rem", marginBottom: "4px", color: "var(--text-bright)" }}>
              {isIrrigating ? "Action Scheduled" : "Irrigation Deferred"}
            </h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: "1.4" }}>
              {isIrrigating 
                ? `Agent recommends triggering standard irrigation valves at ${best_time}.`
                : "Active moisture readings and forecast parameters indicate no extra hydration is currently required."
              }
            </p>
          </div>
        </div>

        {/* Schedule KPI Metrics Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div style={{ background: "rgba(0,0,0,0.15)", padding: "10px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.03)" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "4px" }}>Recommended Time</div>
            <div style={{ fontSize: "0.9rem", fontWeight: "600", color: "var(--accent-teal)", display: "flex", alignItems: "center", gap: "6px" }}>
              <Sun size={14} />
              {isIrrigating ? best_time.split(" (")[0] : "Standby Mode"}
            </div>
          </div>
          <div style={{ background: "rgba(0,0,0,0.15)", padding: "10px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.03)" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "4px" }}>Irrigation Flow Rate</div>
            <div style={{ fontSize: "0.9rem", fontWeight: "600", color: "var(--primary)", display: "flex", alignItems: "center", gap: "6px" }}>
              <Droplet size={14} />
              {isIrrigating ? `${water_liters} Liters / ${water_required}` : "0 Liters (Off)"}
            </div>
          </div>
        </div>

        {/* Dynamic Timeline Checkpoints */}
        <div style={{ marginTop: "8px" }}>
          <h4 style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: "600", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Execution Checkpoints
          </h4>
          <div className="timeline-path">
            <div className="timeline-item">
              <div className="timeline-node timeline-node-active"></div>
              <div style={{ fontSize: "0.8rem" }}>
                <strong style={{ color: "var(--text-bright)", display: "block" }}>1. Sensor Evaluation</strong>
                Soil sensors checked and adjusted for localized crop saturation goals.
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-node timeline-node-active"></div>
              <div style={{ fontSize: "0.8rem" }}>
                <strong style={{ color: "var(--text-bright)", display: "block" }}>2. Weather Forecast Alignment</strong>
                Integrated OpenWeather lookup parsed for upcoming temperature and humidity peaks.
              </div>
            </div>
            <div className="timeline-item" style={{ paddingBottom: 0 }}>
              <div className="timeline-node timeline-node-active"></div>
              <div style={{ fontSize: "0.8rem" }}>
                <strong style={{ color: "var(--text-bright)", display: "block" }}>3. Irrigation Agent Decision</strong>
                {isIrrigating 
                  ? `Triggering mechanical relay switch. Initiated scheduler for ${water_required}.`
                  : "Skipping mechanical valve activation. System remains in diagnostic standby."
                }
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SchedulerCard;
