import React, { useState } from "react";
import { Search, Cpu, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import { getWeather } from "../api";

const InputForm = ({ onSubmit, loading }) => {
  const [crop, setCrop] = useState("rice");
  const [soilMoisture, setSoilMoisture] = useState(35);
  const [temperature, setTemperature] = useState(28);
  const [humidity, setHumidity] = useState(60);
  const [rainfall, setRainfall] = useState(0);
  const [mode, setMode] = useState("rules");
  const [searchCity, setSearchCity] = useState("New Delhi");
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");
  const [weatherAlert, setWeatherAlert] = useState("");

  const handleFetchWeather = async (e) => {
    e.preventDefault();
    if (!searchCity.trim()) return;

    setWeatherLoading(true);
    setWeatherError("");
    setWeatherAlert("");
    
    try {
      const data = await getWeather(searchCity);
      
      // Update form values with fetched/simulated weather
      setTemperature(Math.round(data.temp));
      setHumidity(Math.round(data.humidity));
      setRainfall(Math.round(data.rainfall * 10) / 10);
      
      let notice = `Updated weather for ${data.city}: ${data.temp}°C, Humidity ${data.humidity}%, Rain ${data.rainfall}mm.`;
      if (data.simulated) {
        notice += " (Simulated fallback environment)";
      }
      setWeatherAlert(notice);
    } catch (err) {
      console.error(err);
      setWeatherError(err.message || "Failed to fetch weather data");
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      crop,
      soil_moisture: Number(soilMoisture),
      temperature: Number(temperature),
      humidity: Number(humidity),
      rainfall: Number(rainfall),
      mode,
      weather_forecast: weatherAlert ? weatherAlert : undefined
    });
  };

  return (
    <div className="glass-panel" style={{ padding: "1.5rem" }}>
      {/* Weather Auto-fetch panel */}
      <div style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.08)", paddingBottom: "1.25rem", marginBottom: "1.25rem" }}>
        <h3 className="form-section-title">
          <Search size={18} />
          Auto-Fetch Location Weather
        </h3>
        <form onSubmit={handleFetchWeather} style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search City (e.g. Delhi, London, Cairo)..."
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
            disabled={weatherLoading}
            style={{ flexGrow: 1 }}
          />
          <button 
            type="submit" 
            className="btn-secondary"
            disabled={weatherLoading || !searchCity.trim()}
            style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: "120px", justifyContent: "center" }}
          >
            {weatherLoading ? <RefreshCw className="spinner" size={14} /> : "Fetch Weather"}
          </button>
        </form>
        {weatherError && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--color-full-irrigation)", fontSize: "0.8rem", marginTop: "8px" }}>
            <AlertCircle size={14} />
            <span>{weatherError}</span>
          </div>
        )}
        {weatherAlert && (
          <div style={{ color: "var(--accent-teal)", fontSize: "0.8rem", marginTop: "8px", background: "rgba(20, 184, 166, 0.08)", padding: "6px 10px", borderRadius: "6px", border: "1px solid var(--border-light)" }}>
            {weatherAlert}
          </div>
        )}
      </div>

      {/* Main Form Parameter Controls */}
      <form onSubmit={handleSubmit}>
        <h3 className="form-section-title">
          <Cpu size={18} />
          Field & Sensor Parameters
        </h3>

        {/* Crop Selection */}
        <div className="form-group">
          <label className="form-label">
            <span>Crop Type</span>
            <span style={{ fontSize: "0.75rem", color: "var(--accent-teal)" }}>Water requirements vary</span>
          </label>
          <select 
            className="form-select" 
            value={crop} 
            onChange={(e) => setCrop(e.target.value)}
          >
            <option value="rice">Rice (High Water Intensity)</option>
            <option value="sugarcane">Sugarcane (High Water Intensity)</option>
            <option value="maize">Maize (Moderate Water Intensity)</option>
            <option value="wheat">Wheat (Moderate Water Intensity)</option>
            <option value="cotton">Cotton (Low-Moderate Water Intensity)</option>
            <option value="vegetables">Vegetables (Moderate Water Intensity)</option>
          </select>
        </div>

        {/* Soil Moisture Slider */}
        <div className="form-group">
          <label className="form-label">
            <span>Soil Moisture</span>
            <span className="form-value-box">{soilMoisture}%</span>
          </label>
          <div className="slider-container">
            <input
              type="range"
              min="0"
              max="100"
              className="form-slider"
              value={soilMoisture}
              onChange={(e) => setSoilMoisture(e.target.value)}
            />
          </div>
        </div>

        {/* Temperature Slider */}
        <div className="form-group">
          <label className="form-label">
            <span>Air Temperature</span>
            <span className="form-value-box">{temperature}°C</span>
          </label>
          <div className="slider-container">
            <input
              type="range"
              min="10"
              max="50"
              className="form-slider"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
            />
          </div>
        </div>

        {/* Humidity Slider */}
        <div className="form-group">
          <label className="form-label">
            <span>Relative Humidity</span>
            <span className="form-value-box">{humidity}%</span>
          </label>
          <div className="slider-container">
            <input
              type="range"
              min="10"
              max="100"
              className="form-slider"
              value={humidity}
              onChange={(e) => setHumidity(e.target.value)}
            />
          </div>
        </div>

        {/* Rainfall Slider */}
        <div className="form-group">
          <label className="form-label">
            <span>Current / Forecasted Rain</span>
            <span className="form-value-box">{rainfall} mm</span>
          </label>
          <div className="slider-container">
            <input
              type="range"
              min="0"
              max="50"
              step="0.5"
              className="form-slider"
              value={rainfall}
              onChange={(e) => setRainfall(e.target.value)}
            />
          </div>
        </div>

        {/* Decision Mode Selection */}
        <div className="form-group" style={{ marginTop: "1.25rem", borderTop: "1px solid rgba(255, 255, 255, 0.08)", paddingTop: "1rem" }}>
          <label className="form-label">Decision Engine Mode</label>
          <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setMode("rules")}
              style={{
                flexGrow: 1,
                border: mode === "rules" ? "1px solid var(--accent-teal)" : "1px solid rgba(255, 255, 255, 0.1)",
                background: mode === "rules" ? "rgba(20, 184, 166, 0.1)" : "transparent",
                color: mode === "rules" ? "var(--text-bright)" : "var(--text-muted)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px"
              }}
            >
              <Cpu size={14} /> Rule-Based MVP
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setMode("ml")}
              style={{
                flexGrow: 1,
                border: mode === "ml" ? "1px solid var(--primary)" : "1px solid rgba(255, 255, 255, 0.1)",
                background: mode === "ml" ? "rgba(79, 172, 254, 0.1)" : "transparent",
                color: mode === "ml" ? "var(--text-bright)" : "var(--text-muted)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px"
              }}
            >
              <Sparkles size={14} /> Random Forest AI
            </button>
          </div>
        </div>

        {/* Execute Button */}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (
            <>
              <RefreshCw className="spinner" size={18} />
              Running AI Agent Cycle...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Evaluate Irrigation Cycle
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default InputForm;
