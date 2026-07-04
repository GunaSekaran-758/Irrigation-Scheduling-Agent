from flask import Blueprint, request, jsonify
from services.weather_service import fetch_weather

weather_bp = Blueprint("weather", __name__)

@weather_bp.route("/weather", methods=["GET"])
def get_weather():
    location = request.args.get("location")
    lat_str = request.args.get("lat")
    lon_str = request.args.get("lon")
    
    lat = None
    lon = None
    
    if lat_str and lon_str:
        try:
            lat = float(lat_str)
            lon = float(lon_str)
        except ValueError:
            return jsonify({"error": "Latitude and Longitude must be numbers"}), 400
            
    if not location and (lat is None or lon is None):
        return jsonify({"error": "Must provide location query parameter or lat/lon coordinates"}), 400
        
    try:
        weather_data = fetch_weather(location=location, lat=lat, lon=lon)
        return jsonify(weather_data)
    except Exception as e:
        print(f"Error in /weather endpoint: {e}")
        return jsonify({"error": str(e)}), 500
