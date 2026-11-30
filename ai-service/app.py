from flask import Flask, request, jsonify
from datetime import datetime, timedelta, timezone
import os

app = Flask(__name__)

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required"}), 400

    last_updated = data.get("lastUpdated")
    safety_status = "SAFE"
    alert = None

    if last_updated:
        try:
            last_time = datetime.fromisoformat(last_updated)
        except (TypeError, ValueError):
            return jsonify({"error": "lastUpdated must be a valid ISO-8601 timestamp"}), 400
        if last_time.tzinfo is None:
            last_time = last_time.replace(tzinfo=timezone.utc)
        now = datetime.now(timezone.utc)

        diff = now - last_time.astimezone(timezone.utc)

        # 🚨 RULE 1: No movement > 2 hours
        if diff > timedelta(hours=2):
            safety_status = "RISK"
            alert = "No movement detected for more than 2 hours"

    return jsonify({
        "status": safety_status,
        "alert": alert
    })

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)