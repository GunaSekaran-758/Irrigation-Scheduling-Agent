import os
import requests
import random
from dotenv import load_dotenv

load_dotenv()

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "")

def get_simulated_weather(location_str):
    """
    Generate realistic weather data based on the city name or lat/lon
    to ensure the application is testable without a valid API key.
    """
    loc_clean = location_str.lower().strip()
    
    # Pre-canned profiles for typical testing environments
    if "delhi" in loc_clean or "india" in loc_clean or "tropical" in loc_clean:
        return {
            "temp": round(random.uniform(32.0, 41.0), 1),
            "humidity": round(random.uniform(45.0, 75.0), 1),
            "rainfall": 0.0,
            "description": "Sunny & Haze",
            "city": "New Delhi (Simulated)",
            "simulated": True
        }
    elif "cairo" in loc_clean or "egypt" in loc_clean or "desert" in loc_clean:
        return {
            "temp": round(random.uniform(35.0, 43.0), 1),
            "humidity": round(random.uniform(20.0, 35.0), 1),
            "rainfall": 0.0,
            "description": "Hot & Dry",
            "city": "Cairo (Simulated)",
            "simulated": True
        }
    elif "london" in loc_clean or "uk" in loc_clean or "rainy" in loc_clean:
        return {
            "temp": round(random.uniform(12.0, 19.0), 1),
            "humidity": round(random.uniform(75.0, 95.0), 1),
            "rainfall": round(random.uniform(3.0, 12.0), 1),
            "description": "Overcast with Showers",
            "city": "London (Simulated)",
            "simulated": True
        }
    elif "tokyo" in loc_clean or "japan" in loc_clean:
        return {
            "temp": round(random.uniform(20.0, 28.0), 1),
            "humidity": round(random.uniform(55.0, 80.0), 1),
            "rainfall": 0.0,
            "description": "Partly Cloudy",
            "city": "Tokyo (Simulated)",
            "simulated": True
        }
    else:
        # Generic profile
        is_rainy = random.random() < 0.2
        return {
            "temp": round(random.uniform(22.0, 33.0), 1),
            "humidity": round(random.uniform(40.0, 85.0), 1),
            "rainfall": round(random.uniform(1.0, 8.0), 1) if is_rainy else 0.0,
            "description": "Light Showers" if is_rainy else "Clear Sky",
            "city": f"{location_str.capitalize()} (Simulated)",
            "simulated": True
        }

def fetch_weather(location=None, lat=None, lon=None):
    """
    Fetch weather details from OpenWeather API or fall back to simulation.
    """
    # Check if API key is set to default or blank
    is_key_placeholder = (
        not OPENWEATHER_API_KEY or 
        "YOUR_OPENWEATHER_API_KEY" in OPENWEATHER_API_KEY or 
        len(OPENWEATHER_API_KEY.strip()) < 10
    )
    
    if is_key_placeholder:
        loc_desc = location if location else f"{lat},{lon}"
        return get_simulated_weather(loc_desc)

    try:
        url = "https://api.openweathermap.org/data/2.5/weather"
        params = {
            "appid": OPENWEATHER_API_KEY,
            "units": "metric"
        }
        
        if lat is not None and lon is not None:
            params["lat"] = lat
            params["lon"] = lon
        elif location:
            params["q"] = location
        else:
            return get_simulated_weather("default")
            
        response = requests.get(url, params=params, timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            
            # OpenWeather details
            temp = data["main"]["temp"]
            humidity = data["main"]["humidity"]
            description = data["weather"][0]["description"]
            city_name = data.get("name", "Unknown Location")
            
            # Extract rain if available
            rainfall = 0.0
            if "rain" in data:
                # Can be rain.1h or rain.3h
                rainfall = data["rain"].get("1h", data["rain"].get("3h", 0.0))
                
            return {
                "temp": temp,
                "humidity": humidity,
                "rainfall": rainfall,
                "description": description.capitalize(),
                "city": city_name,
                "simulated": False
            }
        else:
            print(f"OpenWeather returned code {response.status_code}. Falling back to simulation.")
            loc_desc = location if location else f"{lat},{lon}"
            return get_simulated_weather(loc_desc)
            
    except Exception as e:
        print(f"Exception fetching weather: {e}. Falling back to simulation.")
        loc_desc = location if location else f"{lat},{lon}"
        return get_simulated_weather(loc_desc)
