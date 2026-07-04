from flask import Blueprint, request, jsonify
from services.irrigation_logic import evaluate_irrigation, get_agent_chat_response
from database import add_history_record

predict_bp = Blueprint("predict", __name__)

@predict_bp.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json() or {}
        
        crop = data.get("crop", "rice")
        
        # Parse inputs safely, matching types
        try:
            soil_moisture = float(data.get("soil_moisture", 50))
            temperature = float(data.get("temperature", 25))
            humidity = float(data.get("humidity", 60))
            rainfall = float(data.get("rainfall", 0))
        except (ValueError, TypeError):
            return jsonify({"error": "Invalid numeric input fields"}), 400
            
        mode = data.get("mode", "rules")
        weather_forecast = data.get("weather_forecast", "")

        # Run logic agent
        result = evaluate_irrigation(crop, soil_moisture, temperature, humidity, rainfall, mode)
        
        # Save to database
        add_history_record(
            crop=crop,
            soil_moisture=soil_moisture,
            temperature=temperature,
            humidity=humidity,
            rainfall=rainfall,
            irrigation_decision=result["irrigation_decision"],
            water_required=result["water_required"],
            water_liters=result["water_liters"],
            reason=result["reason"],
            saving_estimate=result["saving_estimate"],
            saving_liters=result["saving_liters"],
            mode=result["mode_used"],
            weather_forecast=weather_forecast if weather_forecast else result.get("best_time")
        )
        
        return jsonify(result)
    except Exception as e:
        print(f"Error in /predict endpoint: {e}")
        return jsonify({"error": str(e)}), 500

@predict_bp.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json() or {}
        query = data.get("query", "")
        context = data.get("context", {})
        
        if not query:
            return jsonify({"error": "Empty query"}), 400
            
        reply = get_agent_chat_response(query, context)
        return jsonify({"reply": reply})
    except Exception as e:
        print(f"Error in /chat endpoint: {e}")
        return jsonify({"error": str(e)}), 500
