"""
Debate History Route Blueprint.
Handles GET /api/history, GET /api/history/analyses, GET /api/history/comparisons.
"""

from flask import Blueprint, jsonify, request

def create_history_blueprint(db_service):
    history_bp = Blueprint("history", __name__)

    @history_bp.route("/history", methods=["GET"])
    def get_all_history():
        limit = request.args.get("limit", default=10, type=int)
        analyses = db_service.get_recent_analyses(limit=limit)
        comparisons = db_service.get_recent_comparisons(limit=limit)
        return jsonify({
            "success": True,
            "analyses": analyses,
            "comparisons": comparisons,
            "total_analyses": len(analyses),
            "total_comparisons": len(comparisons)
        }), 200

    @history_bp.route("/history/analyses", methods=["GET"])
    def get_analyses_history():
        limit = request.args.get("limit", default=15, type=int)
        analyses = db_service.get_recent_analyses(limit=limit)
        return jsonify({
            "success": True,
            "data": analyses
        }), 200

    @history_bp.route("/history/comparisons", methods=["GET"])
    def get_comparisons_history():
        limit = request.args.get("limit", default=15, type=int)
        comparisons = db_service.get_recent_comparisons(limit=limit)
        return jsonify({
            "success": True,
            "data": comparisons
        }), 200

    return history_bp
