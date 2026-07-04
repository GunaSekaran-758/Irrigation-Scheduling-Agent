import random
from ai.model import predict_ml

# Crop characteristics for refined agronomic calculations
CROP_PROFILES = {
    "rice": {"flow_rate_lpm": 10.0, "optimal_moisture": 55.0, "critical_moisture": 30.0, "static_timer_mins": 35},
    "sugarcane": {"flow_rate_lpm": 8.0, "optimal_moisture": 50.0, "critical_moisture": 25.0, "static_timer_mins": 30},
    "maize": {"flow_rate_lpm": 6.0, "optimal_moisture": 40.0, "critical_moisture": 20.0, "static_timer_mins": 25},
    "wheat": {"flow_rate_lpm": 5.0, "optimal_moisture": 35.0, "critical_moisture": 18.0, "static_timer_mins": 20},
    "cotton": {"flow_rate_lpm": 4.5, "optimal_moisture": 35.0, "critical_moisture": 15.0, "static_timer_mins": 20},
    "vegetables": {"flow_rate_lpm": 5.0, "optimal_moisture": 45.0, "critical_moisture": 22.0, "static_timer_mins": 25},
    "default": {"flow_rate_lpm": 5.0, "optimal_moisture": 40.0, "critical_moisture": 20.0, "static_timer_mins": 25}
}

def evaluate_irrigation(crop, soil_moisture, temperature, humidity, rainfall, mode="rules"):
    """
    Evaluates irrigation needs based on selected mode.
    Returns: dict with decision, water duration, reason, thinking logs, water volumes, and savings.
    """
    crop_lower = crop.lower().strip()
    profile = CROP_PROFILES.get(crop_lower, CROP_PROFILES["default"])
    
    flow_rate = profile["flow_rate_lpm"]
    static_mins = profile["static_timer_mins"]
    
    decision = "No irrigation"
    water_mins = 0
    reason = ""
    thinking_logs = []
    
    # 1. Step-by-step thinking simulation
    thinking_logs.append(f"Initializing AI decision run for crop: '{crop.capitalize()}'")
    thinking_logs.append(f"Sensor Readings: Moisture={soil_moisture}%, Temp={temperature}°C, Humidity={humidity}%, Rain={rainfall}mm")
    
    # 2. Decision Logic
    if mode == "ml":
        thinking_logs.append("Invoking Random Forest classification model...")
        ml_decision = predict_ml(crop_lower, soil_moisture, temperature, humidity, rainfall)
        
        if ml_decision:
            decision = ml_decision
            thinking_logs.append(f"ML Model output classification: '{decision}'")
            # Map ML output to minutes
            if decision == "Full irrigation":
                water_mins = 25 if crop_lower == "rice" else 20
                reason = "ML Engine identified critical moisture deficit under current climate conditions."
            elif decision == "Light irrigation":
                water_mins = 15 if crop_lower == "rice" else 10
                reason = "ML Engine identified moderate drying; proactive watering scheduled."
            else:
                water_mins = 0
                reason = "ML Engine predicted no watering required for current parameters."
        else:
            thinking_logs.append("ML model failed or not trained. Cascading to rule-based fallback...")
            mode = "rules"  # Fallback to rules

    if mode == "rules":
        thinking_logs.append("Evaluating rule-based threshold heuristics...")
        
        # CORE LOGIC REQUIREMENT
        # IF soil_moisture < 30 AND temperature > 30 AND rainfall == 0: irrigation = "High (20-30 minutes)"
        # ELIF soil_moisture < 50: irrigation = "Medium (10-15 minutes)"
        # ELSE: No irrigation required
        
        if soil_moisture < 30 and temperature > 30 and rainfall == 0:
            decision = "Full irrigation"
            water_mins = 25  # High (20-30 minutes)
            reason = "Low soil moisture (<30%) + high temperature (>30°C) with no current rainfall."
            thinking_logs.append(f"Match found: Critical Rule (Moisture={soil_moisture}% < 30%, Temp={temperature}°C > 30°C).")
        elif soil_moisture < 50:
            decision = "Light irrigation"
            water_mins = 12  # Medium (10-15 minutes)
            reason = "Soil moisture is low to moderate (<50%)."
            thinking_logs.append(f"Match found: Moderate Rule (Moisture={soil_moisture}% < 50%).")
        else:
            decision = "No irrigation"
            water_mins = 0
            reason = "Soil moisture level is adequate."
            thinking_logs.append(f"Match found: Safe Rule (Moisture={soil_moisture}% >= 50%).")

    # Crop-specific adjustment and weather-forecast corrections (e.g. rain cancel)
    if rainfall > 2.0 and water_mins > 0:
        old_decision = decision
        decision = "No irrigation"
        water_mins = 0
        reason = f"Irrigation cancelled due to significant active rainfall ({rainfall}mm)."
        thinking_logs.append(f"Precipitation override: Cancelled scheduled '{old_decision}' because active rain ({rainfall}mm) is watering the field.")

    # Calculate volumes
    water_liters = round(water_mins * flow_rate, 1)
    static_liters = static_mins * flow_rate
    
    # Calculate savings
    # Static irrigation runs for static_mins every day.
    # The agent only waters when needed. Savings is static - agent_water.
    saved_liters = max(0.0, static_liters - water_liters)
    saving_pct = round((saved_liters / static_liters) * 100)
    
    saving_estimate = f"{saving_pct}% water saved"
    thinking_logs.append(f"Water efficiency calculations: Scheduled={water_liters}L, Standard Scheduler Benchmark={static_liters}L. Savings={saving_estimate} ({saved_liters}L).")
    
    # Suggest best scheduling window
    # Morning is default, but if it is very hot (>33°C), suggest Evening to avoid evaporative loss
    if temperature > 33.0:
        best_time = "Late Evening (after 6:00 PM)"
        thinking_logs.append("Climatic warning: High temperature detected. Scheduled watering shifted to evening to minimize evaporative losses.")
    elif temperature < 20.0:
        best_time = "Late Morning (around 10:00 AM)"
        thinking_logs.append("Climatic adjustment: Cold temperature. Scheduled watering shifted to late morning to prevent root chill.")
    else:
        best_time = "Early Morning (6:00 AM - 8:00 AM)"
        thinking_logs.append("Scheduled watering window: Early Morning (ideal default).")
        
    thinking_logs.append("AI decision routine finalized.")

    return {
        "irrigation_decision": decision,
        "water_required": f"{water_mins} minutes" if water_mins > 0 else "0 minutes",
        "water_liters": water_liters,
        "reason": reason,
        "saving_estimate": saving_estimate,
        "saving_liters": saved_liters,
        "best_time": best_time,
        "thinking_process": thinking_logs,
        "mode_used": mode
    }

def get_agent_chat_response(query, decision_context):
    """
    Formulate a natural language chatbot-style response explaining the reasoning
    behind decisions based on the current decision variables.
    """
    q = query.lower()
    crop = decision_context.get("crop", "the crop")
    sm = decision_context.get("soil_moisture", 0)
    temp = decision_context.get("temperature", 0)
    rain = decision_context.get("rainfall", 0)
    decision = decision_context.get("irrigation_decision", "No irrigation")
    water = decision_context.get("water_required", "0 minutes")
    savings = decision_context.get("saving_estimate", "0%")
    reason = decision_context.get("reason", "")
    mode = decision_context.get("mode_used", "rules")
    
    # Direct answer matching
    if "why" in q:
        if decision == "No irrigation":
            if rain > 2.0:
                return f"I skipped irrigation because there is active rainfall ({rain}mm) taking care of the field. Watering now would lead to over-saturation and waste water."
            else:
                return f"I decided on 'No irrigation' because the soil moisture is currently at {sm}%, which is sufficient for {crop} under {temp}°C weather conditions."
        else:
            return f"I recommended {decision} ({water}) because the soil moisture is low ({sm}%) and the temperature is {temp}°C. {reason} This optimized scheduling saves {savings.split()[0]} water."
            
    elif "rain" in q or "weather" in q:
        if rain > 0:
            return f"The current rainfall is {rain}mm. I factored this directly into my calculations to cancel or reduce mechanical watering."
        else:
            return f"There is currently no rainfall (0mm) reported. The temperature is {temp}°C, causing a high evapotranspiration rate, which is why I monitor the soil closely."
            
    elif "saving" in q or "conserve" in q:
        return f"By scheduling water dynamically rather than running a traditional static timer, we save an estimated {savings} of water for this cycle! This helps conserve local water supplies."
        
    elif "model" in q or "logic" in q or "how" in q:
        return f"I am running in '{mode.upper()}' mode. I evaluate agricultural logic by matching crop water demands against live sensors and meteorological forecasts."
        
    # Default Agent response
    return f"I am monitoring your {crop} field. Currently, soil moisture is {sm}%, temperature is {temp}°C, rainfall is {rain}mm, leading to a decision of '{decision}'. Let me know if you need to know more about the water volumes or scheduling times!"
