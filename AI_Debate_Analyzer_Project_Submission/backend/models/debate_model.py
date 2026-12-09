"""
Debate Data Models and Schemas.
Standardizes data objects for debate analyses and comparisons.
"""

from datetime import datetime
from typing import Optional, Dict, Any

class DebateAnalysisRecord:
    @staticmethod
    def create(
        topic: str,
        argument: str,
        position: str,
        analysis_result: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Format an analysis record for storage."""
        return {
            "topic": topic,
            "argument": argument,
            "position": position.upper(),
            "overall_score": analysis_result.get("overall_score"),
            "sentiment": analysis_result.get("sentiment"),
            "relevance": analysis_result.get("relevance"),
            "clarity": analysis_result.get("clarity"),
            "argument_strength": analysis_result.get("argument_strength"),
            "keywords": analysis_result.get("keywords"),
            "topics": analysis_result.get("topics"),
            "strengths": analysis_result.get("strengths"),
            "weaknesses": analysis_result.get("weaknesses"),
            "counterargument": analysis_result.get("counterargument"),
            "suggestions": analysis_result.get("suggestions"),
            "created_at": datetime.utcnow().isoformat() + "Z"
        }

class DebateComparisonRecord:
    @staticmethod
    def create(
        topic: str,
        pro_argument: str,
        con_argument: str,
        comparison_result: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Format a comparison record for storage."""
        return {
            "topic": topic,
            "pro_argument": pro_argument,
            "con_argument": con_argument,
            "comparison": comparison_result.get("comparison"),
            "created_at": datetime.utcnow().isoformat() + "Z"
        }
