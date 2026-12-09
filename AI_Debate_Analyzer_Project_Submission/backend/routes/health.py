"""
System Health Route Blueprint.
Handles GET /api/health.
"""

from flask import Blueprint, jsonify

def create_health_blueprint(db_service):
    health_bp = Blueprint("health", __name__)

    @health_bp.route("/health", methods=["GET"])
    def check_health():
        db_status = db_service.get_status()
        return jsonify({
            "status": "healthy",
            "service": "AI Debate Analyzer Backend",
            "version": "1.0.0",
            "database": db_status,
            "nlp_pipeline": "online"
        }), 200

    return health_bp
