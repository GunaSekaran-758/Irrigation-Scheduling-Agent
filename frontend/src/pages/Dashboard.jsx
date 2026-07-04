import React, { useState, useEffect } from "react";
import { 
  Droplets, ShieldAlert, Sparkles, TrendingDown, Clock, 
  BarChart3, RefreshCw, Layers, Database 
} from "lucide-react";
import { predictIrrigation, getHistory, getAnalytics, clearHistoryLog } from "../api";

import MetricCard from "../components/MetricCard";
import InputForm from "../components/InputForm";
import SchedulerCard from "../components/SchedulerCard";
import WaterChart from "../components/WaterChart";
import AgentChat from "../components/AgentChat";
import HistoryLog from "../components/HistoryLog";

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [activeDecision, setActiveDecision] = useState(null);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [analytics, setAnalytics] = useState({
    totals: { total_runs: 0, total_water: 0, total_saved: 0 },
    crop_stats: [],
    timeline: []
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedChatContext, setSelectedChatContext] = useState(null);

  // Load database logs & aggregated analytics
  const fetchDashboardData = async () => {
    try {
      const hist = await getHistory();
      setHistoryRecords(hist);
      
      const anal = await getAnalytics();
      setAnalytics(anal);
      
      // If there's an active decision, keep it; 
      // otherwise, set the first history record as the current chat context
      if (!activeDecision && hist.length > 0) {
        setSelectedChatContext(hist[0]);
      }
    } catch (err) {
      console.error("Error loading dashboard statistics:", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRunEvaluation = async (formData) => {
    setLoading(true);
    setErrorMessage("");
    try {
      const result = await predictIrrigation(formData);
      setActiveDecision(result);
      
      // Load current context format for chatbot
      setSelectedChatContext({
        crop: formData.crop,
        soil_moisture: formData.soil_moisture,
        temperature: formData.temperature,
        humidity: formData.humidity,
        rainfall: formData.rainfall,
        irrigation_decision: result.irrigation_decision,
        water_required: result.water_required,
        saving_estimate: result.saving_estimate,
        reason: result.reason,
        mode_used: result.mode_used
      });

      // Update charts & history log
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || "Engine evaluation cycle failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm("Are you sure you want to purge all database records?")) {
      try {
        await clearHistoryLog();
        setActiveDecision(null);
        setSelectedChatContext(null);
        await fetchDashboardData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSelectHistoryContext = (record) => {
    setSelectedChatContext(record);
    // Sync active decision cards visually
    setActiveDecision({
      irrigation_decision: record.irrigation_decision,
      water_required: record.water_required,
      water_liters: record.water_liters,
      reason: record.reason,
      saving_estimate: record.saving_estimate,
      saving_liters: record.saving_liters,
      best_time: record.weather_forecast || "Morning",
      thinking_process: [
        `Reloaded historical log ID #${record.id}`,
        `Crop type: ${record.crop.toUpperCase()}`,
        `Parameters: Moisture=${record.soil_moisture}%, Temp=${record.temperature}°C, Rain=${record.rainfall}mm`,
        `Saved State decision: ${record.irrigation_decision}`,
        `Reasoning: ${record.reason}`
      ],
      mode_used: record.mode
    });
  };

  // Derive simple metrics from analytics
  const totalWater = analytics.totals?.total_water || 0;
  const totalSaved = analytics.totals?.total_saved || 0;
  const runsCount = analytics.totals?.total_runs || 0;
  const savingPct = totalWater + totalSaved > 0 
    ? Math.round((totalSaved / (totalWater + totalSaved)) * 100) 
    : 0;

  return (
    <div className="dashboard-container">
      {/* Top Banner Header */}
      <header className="glass-panel header-banner">
        <div className="header-title-container">
          <Droplets size={28} style={{ color: "var(--accent-teal)" }} />
          <div>
            <h1 className="header-title">Irrigation Scheduling AI Agent</h1>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "2px" }}>
              Autonomous Hydration & Water Conservation Console
            </p>
          </div>
        </div>
        <div className="header-status">
          <Database size={12} />
          Agent Node: Online
        </div>
      </header>

      {/* KPI Stats Panel */}
      <section className="metrics-row" style={{ marginBottom: "1.5rem" }}>
        <MetricCard
          title="Conserved Water Volume"
          value={Math.round(totalSaved)}
          unit="Liters"
          icon={TrendingDown}
          desc="Cumulative conservation volume"
          descColor="var(--accent-teal)"
          progress={100}
        />
        <MetricCard
          title="Average Efficiency Gain"
          value={savingPct}
          unit="%"
          icon={Sparkles}
          desc="Compared to static timers"
          descColor="var(--primary)"
          progress={savingPct}
        />
        <MetricCard
          title="Disbursed Hydration"
          value={Math.round(totalWater)}
          unit="Liters"
          icon={Droplets}
          desc="Total agent-released volume"
          descColor="var(--text-muted)"
        />
        <MetricCard
          title="Evaluation Cycles Run"
          value={runsCount}
          unit="Runs"
          icon={Layers}
          desc="Total database logging runs"
          descColor="var(--text-muted)"
        />
      </section>

      {/* Main Grid Section */}
      <main className="dashboard-grid">
        
        {/* Left Column: Parameter controls */}
        <div className="col-sidebar">
          <InputForm onSubmit={handleRunEvaluation} loading={loading} />
          <SchedulerCard result={activeDecision} />
        </div>

        {/* Right Column: Execution results & analytics */}
        <div className="col-main">
          
          {/* Active Decision Card & Agent Logs */}
          <div className="glass-panel" style={{ padding: "1.5rem" }}>
            <div className="result-header">
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: "600", color: "var(--text-bright)" }}>
                  Current Irrigation Decision Output
                </h3>
                {activeDecision && (
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    Evaluated via: <strong style={{ color: "var(--primary)", textTransform: "uppercase" }}>{activeDecision.mode_used} engine</strong>
                  </span>
                )}
              </div>
              {activeDecision ? (
                <span className={
                  activeDecision.irrigation_decision.includes("No") ? "decision-badge decision-none" : 
                  activeDecision.irrigation_decision.includes("Light") ? "decision-badge decision-light" : 
                  "decision-badge decision-full"
                }>
                  {activeDecision.irrigation_decision}
                </span>
              ) : (
                <span className="decision-badge decision-none" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "var(--text-muted)" }}>
                  Standby
                </span>
              )}
            </div>

            {errorMessage && (
              <div style={{ color: "var(--color-full-irrigation)", background: "rgba(239, 68, 68, 0.08)", padding: "10px", borderRadius: "8px", border: "1px solid rgba(239,68,68,0.2)", marginBottom: "1rem", fontSize: "0.85rem" }}>
                {errorMessage}
              </div>
            )}

            {!activeDecision ? (
              <div style={{ padding: "2rem 0", textAlign: "center", color: "var(--text-muted)" }}>
                Adjust parameters and run evaluate cycle to view decision reasoning and agent trace.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                
                {/* Decision explanation text */}
                <div>
                  <h4 style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: "600", marginBottom: "4px" }}>
                    Agent Decision Reasoning
                  </h4>
                  <p style={{ fontSize: "0.95rem", lineHeight: "1.4", color: "var(--text-bright)" }}>
                    {activeDecision.reason}
                  </p>
                </div>

                {/* Efficiency calculation banner */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(20, 184, 166, 0.08)", border: "1px solid rgba(20, 184, 166, 0.15)", padding: "8px 12px", borderRadius: "8px" }}>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Efficiency Est:</span>
                  <strong style={{ fontSize: "0.85rem", color: "var(--accent-teal)" }}>
                    {activeDecision.saving_estimate} ({activeDecision.saving_liters} Liters saved)
                  </strong>
                </div>

                {/* Live Console Output thinking trace */}
                <div>
                  <h4 style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: "600", marginBottom: "6px" }}>
                    Agent Execution Telemetry Log
                  </h4>
                  <div className="thinking-log-container">
                    {activeDecision.thinking_process.map((log, idx) => (
                      <div key={idx} className="thinking-log-line">
                        <span className="thinking-log-bullet">&gt;</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Performance Analytics Plotter */}
          <WaterChart timeline={analytics.timeline} />

          {/* Interactive Chatbot & Logs layout */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <AgentChat activeContext={selectedChatContext} />
            <HistoryLog 
              records={historyRecords} 
              onClear={handleClearHistory} 
              onSelectContext={handleSelectHistoryContext}
              activeId={selectedChatContext?.id}
            />
          </div>

        </div>

      </main>
    </div>
  );
};

export default Dashboard;
