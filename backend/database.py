import os
import sqlite3
from datetime import datetime
from dotenv import load_dotenv

# Load env variables
load_dotenv()

DATABASE_PATH = os.getenv("DATABASE_PATH", "irrigation_agent.db")

# In Windows, we resolve path relative to backend folder to avoid permissions or path confusion
if not os.path.isabs(DATABASE_PATH):
    DATABASE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), DATABASE_PATH)

def get_db_connection():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    print(f"Initializing database at: {DATABASE_PATH}")
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create the irrigation history table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS irrigation_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            crop VARCHAR(50) NOT NULL,
            soil_moisture REAL NOT NULL,
            temperature REAL NOT NULL,
            humidity REAL NOT NULL,
            rainfall REAL NOT NULL,
            irrigation_decision VARCHAR(50) NOT NULL,
            water_required VARCHAR(50) NOT NULL,
            water_liters REAL DEFAULT 0,
            reason TEXT NOT NULL,
            saving_estimate VARCHAR(50),
            saving_liters REAL DEFAULT 0,
            mode VARCHAR(20) NOT NULL,
            weather_forecast TEXT
        )
    """)
    
    # Insert some seed records if database is empty so charts have initial data
    cursor.execute("SELECT COUNT(*) FROM irrigation_history")
    count = cursor.fetchone()[0]
    if count == 0:
        print("Seeding database with initial records for demo charts...")
        seed_records = [
            ("rice", 40.0, 32.5, 65.0, 0.0, "Full irrigation", "25 minutes", 200.0, "Low soil moisture (40.0%) for water-intensive rice crop + warm temp.", "30% saved", 60.0, "rules", "Sunny"),
            ("maize", 28.0, 34.0, 50.0, 0.0, "Full irrigation", "25 minutes", 150.0, "Soil moisture (28.0%) below critical thresholds for maize.", "35% saved", 52.5, "rules", "Hot & Dry"),
            ("wheat", 42.0, 24.0, 58.0, 0.0, "Light irrigation", "15 minutes", 75.0, "Soil moisture (42.0%) below baseline threshold; light watering sufficient.", "40% saved", 30.0, "rules", "Clear sky"),
            ("cotton", 55.0, 28.0, 60.0, 0.0, "No irrigation", "0 minutes", 0.0, "Adequate soil moisture (55.0%) for cotton crop.", "100% saved", 120.0, "ml", "Humid"),
            ("rice", 62.0, 27.0, 75.0, 8.0, "No irrigation", "0 minutes", 0.0, "Rain detected (8.0mm) + high soil moisture (62.0%); cancelled watering.", "100% saved", 200.0, "ml", "Showers forecasted"),
            ("vegetables", 22.0, 36.0, 45.0, 0.0, "Full irrigation", "30 minutes", 180.0, "Soil dry (22.0%) combined with high heat index.", "25% saved", 45.0, "rules", "Heatwave warnings"),
            ("wheat", 35.0, 22.0, 60.0, 0.0, "Light irrigation", "10 minutes", 50.0, "Approaching dry limit; scheduled proactive top-up.", "45% saved", 22.5, "ml", "Partly cloudy"),
            ("sugarcane", 38.0, 31.0, 55.0, 0.0, "Full irrigation", "20 minutes", 160.0, "Sugarcane moisture deficit. Scheduled moderate watering.", "35% saved", 56.0, "rules", "Clear")
        ]
        # Insert them with dates spread over the past couple of days
        import time
        from datetime import timedelta
        base_time = datetime.now()
        for idx, r in enumerate(seed_records):
            record_time = (base_time - timedelta(days=(len(seed_records) - idx) * 0.5)).strftime("%Y-%m-%d %H:%M:%S")
            cursor.execute("""
                INSERT INTO irrigation_history (
                    timestamp, crop, soil_moisture, temperature, humidity, rainfall, 
                    irrigation_decision, water_required, water_liters, reason, 
                    saving_estimate, saving_liters, mode, weather_forecast
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (record_time,) + r)
            
    conn.commit()
    conn.close()
    print("Database initialization complete.")

def add_history_record(crop, soil_moisture, temperature, humidity, rainfall, 
                       irrigation_decision, water_required, water_liters, reason, 
                       saving_estimate, saving_liters, mode, weather_forecast=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO irrigation_history (
            crop, soil_moisture, temperature, humidity, rainfall, 
            irrigation_decision, water_required, water_liters, reason, 
            saving_estimate, saving_liters, mode, weather_forecast
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (crop, soil_moisture, temperature, humidity, rainfall, 
          irrigation_decision, water_required, water_liters, reason, 
          saving_estimate, saving_liters, mode, weather_forecast))
    conn.commit()
    inserted_id = cursor.lastrowid
    conn.close()
    return inserted_id

def get_history_records(limit=50):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM irrigation_history 
        ORDER BY timestamp DESC 
        LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()
    
    # Convert sqlite Row objects to regular dictionaries
    return [dict(r) for r in rows]

def get_analytics_summary():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Total runs and distributions
    cursor.execute("SELECT COUNT(*) as total_runs, SUM(water_liters) as total_water, SUM(saving_liters) as total_saved FROM irrigation_history")
    totals = dict(cursor.fetchone())
    
    # 2. Water usage by crop
    cursor.execute("SELECT crop, SUM(water_liters) as water_used, AVG(soil_moisture) as avg_moisture FROM irrigation_history GROUP BY crop")
    crop_stats = [dict(r) for r in cursor.fetchall()]
    
    # 3. Last 10 records for history plotting
    cursor.execute("SELECT timestamp, soil_moisture, temperature, water_liters, saving_liters FROM irrigation_history ORDER BY timestamp ASC LIMIT 15")
    timeline = [dict(r) for r in cursor.fetchall()]
    
    conn.close()
    return {
        "totals": totals,
        "crop_stats": crop_stats,
        "timeline": timeline
    }

def clear_history():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM irrigation_history")
    conn.commit()
    conn.close()
    return True
