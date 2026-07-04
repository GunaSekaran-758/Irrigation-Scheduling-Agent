import React, { useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { BarChart3, LineChart, Activity } from "lucide-react";

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const WaterChart = ({ timeline }) => {
  const [chartType, setChartType] = useState("water"); // "water" or "sensors"

  if (!timeline || timeline.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: "2rem", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "300px", color: "var(--text-muted)" }}>
        <BarChart3 size={40} style={{ marginBottom: "12px", opacity: 0.3 }} />
        <span>No analytics timeline data recorded. Run decisions to plot logs.</span>
      </div>
    );
  }

  // Format timestamps for visual axis labels (e.g. HH:MM or DD-MM)
  const labels = timeline.map((item, idx) => {
    try {
      const date = new Date(item.timestamp);
      // If valid date, format it
      if (!isNaN(date.getTime())) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    } catch (e) {}
    return `Cycle ${idx + 1}`;
  });

  // Data for Water Usage & Savings Chart
  const waterChartData = {
    labels,
    datasets: [
      {
        label: "Water Disbursed (Liters)",
        data: timeline.map(item => item.water_liters),
        backgroundColor: "rgba(79, 172, 254, 0.6)",
        borderColor: "rgba(79, 172, 254, 1)",
        borderWidth: 1.5,
        borderRadius: 4,
      },
      {
        label: "Water Conserved (Liters)",
        data: timeline.map(item => item.saving_liters),
        backgroundColor: "rgba(20, 184, 166, 0.6)",
        borderColor: "rgba(20, 184, 166, 1)",
        borderWidth: 1.5,
        borderRadius: 4,
      }
    ]
  };

  // Data for Soil Moisture & Temperature Logs
  const sensorChartData = {
    labels,
    datasets: [
      {
        label: "Soil Moisture (%)",
        data: timeline.map(item => item.soil_moisture),
        borderColor: "rgba(20, 184, 166, 1)",
        backgroundColor: "rgba(20, 184, 166, 0.1)",
        borderWidth: 2,
        tension: 0.35,
        yAxisID: "y-moisture",
      },
      {
        label: "Temperature (°C)",
        data: timeline.map(item => item.temperature),
        borderColor: "rgba(234, 179, 8, 1)",
        backgroundColor: "rgba(234, 179, 8, 0.1)",
        borderWidth: 2,
        tension: 0.35,
        yAxisID: "y-temp",
      }
    ]
  };

  const scalesConfig = {
    x: {
      grid: { color: "rgba(255, 255, 255, 0.03)" },
      ticks: { color: "#9ca3af", font: { size: 10 } }
    }
  };

  if (chartType === "water") {
    scalesConfig.y = {
      grid: { color: "rgba(255, 255, 255, 0.03)" },
      ticks: { color: "#9ca3af", font: { size: 10 } },
      title: { display: true, text: "Volume (Liters)", color: "#9ca3af", font: { size: 10, weight: "500" } }
    };
  } else if (chartType === "sensors") {
    scalesConfig["y-moisture"] = {
      type: "linear",
      position: "left",
      min: 0,
      max: 100,
      grid: { color: "rgba(255, 255, 255, 0.03)" },
      ticks: { color: "#14b8a6", font: { size: 10 } },
      title: { display: true, text: "Soil Moisture (%)", color: "#14b8a6", font: { size: 10 } }
    };
    scalesConfig["y-temp"] = {
      type: "linear",
      position: "right",
      min: 0,
      max: 60,
      grid: { drawOnChartArea: false }, // Only draw grid for left axis
      ticks: { color: "#eab308", font: { size: 10 } },
      title: { display: true, text: "Temperature (°C)", color: "#eab308", font: { size: 10 } }
    };
  }

  // Shared chart display options
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#9ca3af",
          font: { family: "inherit", size: 11, weight: "500" }
        }
      },
      tooltip: {
        backgroundColor: "rgba(18, 30, 30, 0.95)",
        titleColor: "#ffffff",
        bodyColor: "#f3f4f6",
        borderColor: "rgba(79, 172, 161, 0.2)",
        borderWidth: 1,
        titleFont: { size: 12, weight: "bold" },
        bodyFont: { size: 12 }
      }
    },
    scales: scalesConfig
  };

  return (
    <div className="glass-panel" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
        <h3 className="form-section-title" style={{ marginBottom: 0 }}>
          <Activity size={18} />
          Agent Performance Analytics
        </h3>
        
        {/* Toggle Charts buttons */}
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            onClick={() => setChartType("water")}
            className="btn-secondary"
            style={{
              padding: "4px 8px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: chartType === "water" ? "rgba(79, 172, 254, 0.15)" : "transparent",
              borderColor: chartType === "water" ? "var(--primary)" : "rgba(255,255,255,0.1)",
              color: chartType === "water" ? "var(--text-bright)" : "var(--text-muted)"
            }}
          >
            <BarChart3 size={13} />
            Water Saved
          </button>
          <button
            onClick={() => setChartType("sensors")}
            className="btn-secondary"
            style={{
              padding: "4px 8px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: chartType === "sensors" ? "rgba(20, 184, 166, 0.15)" : "transparent",
              borderColor: chartType === "sensors" ? "var(--accent-teal)" : "rgba(255,255,255,0.1)",
              color: chartType === "sensors" ? "var(--text-bright)" : "var(--text-muted)"
            }}
          >
            <LineChart size={13} />
            Sensor Trends
          </button>
        </div>
      </div>

      <div style={{ height: "260px", position: "relative", width: "100%" }}>
        {chartType === "water" ? (
          <Bar data={waterChartData} options={options} />
        ) : (
          <Line data={sensorChartData} options={options} />
        )}
      </div>
    </div>
  );
};

export default WaterChart;
