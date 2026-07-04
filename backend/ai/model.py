import os
import pickle
import numpy as np

# Global variables for loaded model and encoders
_MODEL = None
_LE_CROP = None
_LE_DECISION = None
_CROPS = []
_DECISIONS = []

def load_model():
    global _MODEL, _LE_CROP, _LE_DECISION, _CROPS, _DECISIONS
    
    if _MODEL is not None:
        return True
        
    # Model path relative to backend folder
    model_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    
    if not os.path.exists(model_path):
        print(f"WARNING: Model file not found at {model_path}. ML features will fall back to rule-based logic.")
        return False
        
    try:
        with open(model_path, "rb") as f:
            data = pickle.load(f)
            _MODEL = data["model"]
            _LE_CROP = data["le_crop"]
            _LE_DECISION = data["le_decision"]
            _CROPS = data["crops"]
            _DECISIONS = data["decisions"]
        print("AI model loaded successfully from model.pkl.")
        return True
    except Exception as e:
        print(f"Error loading model: {e}")
        return False

def predict_ml(crop, soil_moisture, temperature, humidity, rainfall):
    """
    Predict irrigation decision using the trained RandomForest model.
    """
    if not load_model():
        return None
        
    try:
        # Normalize crop name
        crop_clean = crop.lower().strip()
        
        # If crop is not in classes, map to a default or closest class
        if crop_clean not in _CROPS:
            crop_clean = _CROPS[0] # Default
            
        crop_encoded = _LE_CROP.transform([crop_clean])[0]
        
        # Prepare feature vector
        features = np.array([[crop_encoded, soil_moisture, temperature, humidity, rainfall]])
        
        # Predict class
        pred_encoded = _MODEL.predict(features)[0]
        decision = _LE_DECISION.inverse_transform([pred_encoded])[0]
        
        return decision
    except Exception as e:
        print(f"Error in ML prediction: {e}")
        return None

# Initial load attempt
load_model()
