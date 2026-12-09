"""
Debate & Voice Assistant Data Models and Schemas.
Standardizes data objects for analyses, comparisons, users, conversations,
messages, and voice/chat history transcripts.
"""

from datetime import datetime
from typing import Optional, Dict, Any, List


def utc_now_iso() -> str:
    return datetime.utcnow().isoformat() + "Z"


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
            "created_at": utc_now_iso()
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
            "created_at": utc_now_iso()
        }


class UserRecord:
    @staticmethod
    def create(user_id: str, preferred_language: str = "en-US") -> Dict[str, Any]:
        now = utc_now_iso()
        return {
            "user_id": user_id,
            "preferred_language": preferred_language,
            "interaction_count": 1,
            "created_at": now,
            "last_active_at": now
        }


class ConversationRecord:
    @staticmethod
    def create(
        conversation_id: str,
        user_id: str,
        title: str,
        language: str = "en-US",
        active_topic: Optional[str] = None
    ) -> Dict[str, Any]:
        now = utc_now_iso()
        return {
            "conversation_id": conversation_id,
            "user_id": user_id,
            "title": title,
            "language": language,
            "active_topic": active_topic,
            "last_intent": None,
            "message_count": 0,
            "context_state": {},
            "created_at": now,
            "updated_at": now
        }


class MessageRecord:
    @staticmethod
    def create(
        conversation_id: str,
        user_id: str,
        role: str,
        content: str,
        input_mode: str = "text",
        language: str = "en-US",
        nlu: Optional[Dict[str, Any]] = None,
        tts_text: Optional[str] = None,
        voice_meta: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        return {
            "conversation_id": conversation_id,
            "user_id": user_id,
            "role": role,
            "content": content,
            "input_mode": input_mode,
            "language": language,
            "nlu": nlu or {},
            "tts_text": tts_text,
            "voice_meta": voice_meta or {},
            "created_at": utc_now_iso()
        }


class ChatHistoryRecord:
    @staticmethod
    def create(
        conversation_id: str,
        user_id: str,
        user_message: str,
        assistant_response: str,
        input_mode: str = "text",
        language: str = "en-US",
        intent: Optional[str] = None,
        keywords: Optional[List[str]] = None,
        voice_transcript: Optional[str] = None
    ) -> Dict[str, Any]:
        return {
            "conversation_id": conversation_id,
            "user_id": user_id,
            "user_message": user_message,
            "assistant_response": assistant_response,
            "voice_transcript": voice_transcript if input_mode == "voice" else None,
            "input_mode": input_mode,
            "language": language,
            "intent": intent,
            "keywords": keywords or [],
            "created_at": utc_now_iso()
        }
