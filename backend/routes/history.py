from flask import Blueprint, jsonify
from database import get_history_records, get_analytics_summary, clear_history

history_bp = Blueprint("history", __name__)

@history_bp.route("/history", methods=["GET"])
def get_history():
    try:
        records = get_history_records(50)
        return jsonify(records)
    except Exception as e:
        print(f"Error fetching history: {e}")
        return jsonify({"error": str(e)}), 500

@history_bp.route("/analytics", methods=["GET"])
def get_analytics():
    try:
        analytics = get_analytics_summary()
        return jsonify(analytics)
    except Exception as e:
        print(f"Error fetching analytics: {e}")
        return jsonify({"error": str(e)}), 500

@history_bp.route("/history", methods=["DELETE"])
def delete_history():
    try:
        clear_history()
        return jsonify({"message": "History cleared successfully"})
    except Exception as e:
        print(f"Error clearing history: {e}")
        return jsonify({"error": str(e)}), 500
