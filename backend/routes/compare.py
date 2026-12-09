"""
Debate Comparison Route Blueprint.
Handles POST /api/compare.
"""

import logging
from flask import Blueprint, request, jsonify
from backend.models.debate_model import DebateComparisonRecord

logger = logging.getLogger(__name__)

def create_compare_blueprint(comparison_service, db_service):
    compare_bp = Blueprint("compare", __name__)

    @compare_bp.route("/compare", methods=["POST"])
    def compare():
        try:
            data = request.get_json(silent=True)
            if not data or not isinstance(data, dict):
                return jsonify({
                    "success": False,
                    "error": "Invalid request payload. Expected JSON object with 'topic', 'pro_argument', and 'con_argument'."
                }), 400

            topic = data.get("topic", "")
            pro_argument = data.get("pro_argument", "")
            con_argument = data.get("con_argument", "")

            # Validation
            if not topic or not topic.strip():
                return jsonify({"success": False, "error": "Debate topic is required."}), 400
            if not pro_argument or not pro_argument.strip():
                return jsonify({"success": False, "error": "PRO argument is required."}), 400
            if not con_argument or not con_argument.strip():
                return jsonify({"success": False, "error": "CON argument is required."}), 400

            if len(pro_argument.strip().split()) < 3:
                return jsonify({"success": False, "error": "PRO argument is too short (minimum 3 words)."}), 400
            if len(con_argument.strip().split()) < 3:
                return jsonify({"success": False, "error": "CON argument is too short (minimum 3 words)."}), 400

            # Execute comparison
            result = comparison_service.compare_arguments(topic, pro_argument, con_argument)

            # Persist comparison record to DB
            record = DebateComparisonRecord.create(topic, pro_argument, con_argument, result)
            saved_doc = db_service.save_comparison(record)
            result["_id"] = saved_doc.get("_id")
            result["created_at"] = saved_doc.get("created_at")
            result["success"] = True

            return jsonify(result), 200

        except Exception as e:
            logger.exception("Error processing argument comparison: %s", str(e))
            return jsonify({
                "success": False,
                "error": f"An internal error occurred during argument comparison: {str(e)}"
            }), 500

    return compare_bp
