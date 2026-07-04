# Irrigation Scheduling AI Agent 🌾💧

An AI-powered, autonomous irrigation scheduling system that evaluates crop characteristics, live soil conditions, and forecasted meteorological data to schedule precise agricultural watering cycles, maximizing resource efficiency and tracking water savings.

---

## 🌟 Core Capabilities

- **Hybrid Decision Engine**: Swap dynamically between **Heuristic Rules** (MVP thresholds) and an **AI/ML Random Forest Classifier** trained on a generated dataset.
- **Agent Reasoning & Telemetry**: Evaluates conditions step-by-step and outputs a trace of its "thinking process" logs (e.g. transpiration adjustments, precipitation overrides).
- **Auto-Fetch Weather**: Integrates with the **OpenWeather API** (with a graceful fallback simulator for offline development) to fetch temperature, humidity, and rainfall by city search.
- **Contextual AI Chatbot Assistant**: Ask the agent natural language questions (e.g., *"Why did you skip irrigation?"*, *"How does rain affect the schedule?"*) directly tied to the active crop telemetry.
- **Water Conservation Analytics**: View interactive charts (sensor logs and water savings trends) demonstrating resource gains compared to traditional static timer benchmarks.
- **SQLite Registry**: Persists all historical schedules, telemetry configurations, and performance statistics.

---

## 📁 Project Structure

```
IRRIGATION/
├── backend/
│   ├── app.py                  # Main Flask API entry point
│   ├── database.py             # SQLite DB models & seeding queries
│   ├── .env                    # Environment variables (Port, Keys)
│   ├── requirements.txt        # Python backend library requirements
│   ├── ai/
│   │   ├── train.py            # Generates dataset & trains Random Forest model
│   │   ├── model.py            # Model loading & ML classification inference
│   │   └── model.pkl           # Saved trained weights file (generated)
│   ├── routes/
│   │   ├── predict.py          # /api/predict and /api/chat endpoints
│   │   ├── weather.py          # /api/weather lookup endpoint
│   │   └── history.py          # /api/history and /api/analytics endpoints
│   └── services/
│       ├── irrigation_logic.py # Decision heuristics & chatbot mappings
│       └── weather_service.py  # OpenWeather API lookup client
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AgentChat.jsx   # Contextual chatbot explainer panel
│   │   │   ├── HistoryLog.jsx  # Past logs tracker list
│   │   │   ├── InputForm.jsx   # Soil & location inputs controller
│   │   │   ├── MetricCard.jsx  # Individual KPI dashboard card widgets
│   │   │   ├── SchedulerCard.jsx# Timeline & daily recommendations tracker
│   │   │   └── WaterChart.jsx  # Performance analytics toggled charts
│   │   ├── pages/
│   │   │   └── Dashboard.jsx   # Grid coordinator & stats aggregator
│   │   ├── App.jsx             # React entry wrapper
│   │   ├── App.css             # Glassmorphism dark-theme style variables
│   │   ├── api.js              # Standard fetch request services
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── dataset/
│   └── irrigation_data.csv     # Generated synthetic sensor training data
└── README.md                   # This instructions file
```

---

## 🚀 Setup & Launch Instructions

### 1. Prerequisite Installations
Make sure you have [Python 3.8+](https://www.python.org/downloads/) and [Node.js (v18+)](https://nodejs.org/) installed on your machine.

---

### 2. Backend Server Setup
1. Navigate into the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install Python packages:
   ```bash
   pip install -r requirements.txt
   ```
3. Generate the dataset and train the ML model weights:
   ```bash
   python ai/train.py
   ```
   *This outputs `dataset/irrigation_data.csv` and serializes the model to `backend/ai/model.pkl`.*
4. Edit the environment settings in `backend/.env` (optional):
   - You can replace `YOUR_OPENWEATHER_API_KEY_HERE` with a real [OpenWeather API Key](https://openweathermap.org/api) to retrieve real-world locations, or leave it blank to automatically fallback to the built-in simulated weather database.
5. Start the Flask server:
   ```bash
   python app.py
   ```
   *The backend will boot on [http://localhost:5000](http://localhost:5000). A health status check is available at `/health`.*

---

### 3. Frontend Dashboard Setup
1. Open a new terminal window and navigate into the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install frontend node modules:
   ```bash
   npm install
   ```
3. Boot up the Vite dev server:
   ```bash
   npm run dev
   ```
4. Access the web dashboard in your browser at the output URL (usually [http://localhost:5173](http://localhost:5173)).

---

## 🔌 Core API Specifications

### `POST /api/predict`
Calculates irrigation requirements and logs parameters to SQLite history.
- **Request Body**:
  ```json
  {
    "crop": "rice",
    "soil_moisture": 25,
    "temperature": 34,
    "humidity": 60,
    "rainfall": 0,
    "mode": "rules" // "rules" or "ml"
  }
  ```
- **Response Payload**:
  ```json
  {
    "irrigation_decision": "Full irrigation",
    "water_required": "25 minutes",
    "water_liters": 250.0,
    "saving_estimate": "28% water saved",
    "saving_liters": 100.0,
    "best_time": "Early Morning (6:00 AM - 8:00 AM)",
    "mode_used": "rules",
    "reason": "Low soil moisture (<30%) + high temperature (>30°C)...",
    "thinking_process": [
      "Initializing AI decision run...",
      "Sensor Readings: Moisture=25%...",
      "AI decision routine finalized."
    ]
  }
  ```

### `POST /api/chat`
Answers natural language queries with context.
- **Request Body**:
  ```json
  {
    "query": "Why did you schedule full irrigation?",
    "context": {
      "crop": "rice",
      "soil_moisture": 25,
      "temperature": 34,
      "irrigation_decision": "Full irrigation",
      "water_required": "25 minutes",
      "saving_estimate": "28% water saved"
    }
  }
  ```
- **Response Payload**:
  ```json
  {
    "reply": "I recommended Full irrigation (25 minutes) because the soil moisture is critically low (25%) and the temperature is high (34°C)..."
  }
  ```

### `GET /api/weather`
Performs OpenWeather coordinates or query fetching.
- **Request Params**: `?location=Delhi` OR `?lat=28.6&lon=77.2`

### `GET /api/history`
Retrieves last 50 evaluation logs stored in the SQLite database.

### `GET /api/analytics`
Retrieves aggregated water conservation summary stats and coordinate arrays for charts.
