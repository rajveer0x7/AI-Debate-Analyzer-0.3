"""
AI Debate Analyzer - Flask Application Entrypoint.
Sets up the REST API, CORS, NLP pipeline, MongoDB services, and route blueprints.
"""

import os
import sys
import logging
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Add parent directory to path so relative imports work smoothly
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(CURRENT_DIR)
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)
if PARENT_DIR not in sys.path:
    sys.path.insert(0, PARENT_DIR)

# Load environment variables
load_dotenv(os.path.join(CURRENT_DIR, ".env"))

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("DebateAnalyzerApp")

from backend.nlp.pipeline import DebateNLPPipeline
from backend.services.db_service import DatabaseService
from backend.services.analysis_service import AnalysisService
from backend.services.comparison_service import ComparisonService
from backend.routes.analyze import create_analyze_blueprint
from backend.routes.compare import create_compare_blueprint
from backend.routes.history import create_history_blueprint
from backend.routes.health import create_health_blueprint

def create_app():
    app = Flask(__name__)

    # CORS configuration
    allowed_origins = os.getenv("CORS_ORIGIN", "*")
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}}, supports_credentials=True)

    # Initialize Core NLP & DB Services
    logger.info("Initializing NLP Pipeline...")
    pipeline = DebateNLPPipeline()

    logger.info("Initializing Database Service...")
    db_service = DatabaseService()

    analysis_service = AnalysisService(pipeline=pipeline, db_service=db_service)
    comparison_service = ComparisonService(pipeline=pipeline)

    # Register Blueprints with /api prefix
    app.register_blueprint(create_analyze_blueprint(analysis_service), url_prefix="/api")
    app.register_blueprint(create_compare_blueprint(comparison_service, db_service), url_prefix="/api")
    app.register_blueprint(create_history_blueprint(db_service), url_prefix="/api")
    app.register_blueprint(create_health_blueprint(db_service), url_prefix="/api")

    # Global Error Handlers
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({
            "success": False,
            "error": "The requested API endpoint was not found."
        }), 404

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({
            "success": False,
            "error": "An internal server error occurred."
        }), 500

    @app.route("/", methods=["GET"])
    def root():
        return jsonify({
            "app": "AI Debate Analyzer Using NLP",
            "version": "1.0.0",
            "status": "online",
            "endpoints": [
                "POST /api/analyze",
                "POST /api/compare",
                "GET /api/history",
                "GET /api/health"
            ]
        }), 200

    return app

app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    debug = os.getenv("DEBUG", "True").lower() in ("true", "1", "yes")
    logger.info(f"Starting AI Debate Analyzer Backend on port {port} (debug={debug})...")
    app.run(host="0.0.0.0", port=port, debug=debug)
