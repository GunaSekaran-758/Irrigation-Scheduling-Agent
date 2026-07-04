import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Import database and model initializer
from database import init_db
from ai.model import load_model

# Import Blueprints
from routes.predict import predict_bp
from routes.weather import weather_bp
from routes.history import history_bp

# Load environment configuration
load_dotenv()

app = Flask(__name__)

# Enable CORS for frontend integration
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Register blueprints
app.register_blueprint(predict_bp, url_prefix="/api")
app.register_blueprint(weather_bp, url_prefix="/api")
app.register_blueprint(history_bp, url_prefix="/api")

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "service": "irrigation-scheduling-ai-agent-api",
        "database": "connected"
    })

if __name__ == "__main__":
    # Initialize DB (creates table & seeds initial analytics details)
    init_db()
    
    # Try loading the ML model
    load_model()
    
    port = int(os.getenv("PORT", 5000))
    debug_mode = os.getenv("FLASK_ENV", "development") == "development"
    
    print(f"Starting Irrigation Scheduling AI Agent backend server on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
