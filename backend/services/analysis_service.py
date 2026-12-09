"""
Analysis Service.
Coordinates argument validation, NLP pipeline processing, and persistence.
"""

from typing import Dict, Any, Tuple
from backend.nlp.pipeline import DebateNLPPipeline
from backend.models.debate_model import DebateAnalysisRecord
from backend.services.db_service import DatabaseService

class AnalysisService:
    def __init__(self, pipeline: DebateNLPPipeline, db_service: DatabaseService):
        self.pipeline = pipeline
        self.db_service = db_service

    def validate_input(self, topic: str, argument: str, position: str) -> Tuple[bool, str]:
        """Validate analysis request fields."""
        if not topic or not topic.strip():
            return False, "Debate topic is required."
        if len(topic.strip()) < 3:
            return False, "Debate topic must be at least 3 characters."
        if not argument or not argument.strip():
            return False, "Argument text is required."
        if len(argument.strip().split()) < 3:
            return False, "Argument is too short to analyze (minimum 3 words)."
        pos_upper = (position or "").strip().upper()
        if pos_upper not in ("PRO", "CON"):
            return False, "Position must be either 'PRO' or 'CON'."
        return True, ""

    def process_analysis(self, topic: str, argument: str, position: str) -> Dict[str, Any]:
        """Execute full NLP analysis and persist to database."""
        # 1. Execute NLP pipeline
        analysis_result = self.pipeline.analyze_argument(
            topic=topic,
            argument=argument,
            position=position
        )

        # 2. Prepare DB record
        record = DebateAnalysisRecord.create(
            topic=topic,
            argument=argument,
            position=position,
            analysis_result=analysis_result
        )

        # 3. Save to MongoDB
        saved_doc = self.db_service.save_analysis(record)
        analysis_result["_id"] = saved_doc.get("_id")
        analysis_result["created_at"] = saved_doc.get("created_at")

        return analysis_result
