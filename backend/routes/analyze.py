"""
Debate Analysis Route Blueprint.
Handles POST /api/analyze.
"""

import logging
from flask import Blueprint, request, jsonify

logger = logging.getLogger(__name__)

def create_analyze_blueprint(analysis_service):
    analyze_bp = Blueprint("analyze", __name__)

    @analyze_bp.route("/analyze", methods=["POST"])
    def analyze():
        try:
            data = request.get_json(silent=True)
            if not data or not isinstance(data, dict):
                return jsonify({
                    "success": False,
                    "error": "Invalid request payload. Expected JSON object with 'topic', 'argument', and 'position'."
                }), 400

            topic = data.get("topic", "")
            argument = data.get("argument", "")
            position = data.get("position", "PRO")

            # Validate input
            valid, msg = analysis_service.validate_input(topic, argument, position)
            if not valid:
                return jsonify({
                    "success": False,
                    "error": msg
                }), 400

            # Process through NLP pipeline & MongoDB
            result = analysis_service.process_analysis(topic, argument, position)
            result["success"] = True
            return jsonify(result), 200

        except Exception as e:
            logger.exception("Error processing argument analysis: %s", str(e))
            return jsonify({
                "success": False,
                "error": f"An internal error occurred during NLP analysis: {str(e)}"
            }), 500

    return analyze_bp
