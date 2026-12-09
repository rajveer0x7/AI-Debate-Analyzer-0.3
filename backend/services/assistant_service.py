"""
Voice Assistant Service.
Coordinates user sessions, conversation context, NLU -> NLG processing,
and persistence across users, conversations, messages, and chat_history collections.
"""

import uuid
from typing import Dict, Any, Optional, List
from backend.nlp.voice_assistant import VoiceNLPAssistant
from backend.services.db_service import DatabaseService
from backend.models.debate_model import (
    ConversationRecord,
    MessageRecord,
    ChatHistoryRecord,
)


class AssistantService:
    def __init__(self, assistant: VoiceNLPAssistant, db_service: DatabaseService):
        self.assistant = assistant
        self.db_service = db_service

    def process_turn(
        self,
        text: str,
        input_mode: str = "text",
        conversation_id: Optional[str] = None,
        user_id: Optional[str] = None,
        language: str = "en-US",
        voice_meta: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Execute full NLU -> NLG turn and persist to MongoDB collections."""
        clean_text = (text or "").strip()
        uid = (user_id or "guest-user").strip() or "guest-user"
        lang = (language or "en-US").strip() or "en-US"

        # 1. Track user in `users` collection
        self.db_service.upsert_user(user_id=uid, preferred_language=lang)

        # 2. Fetch or create conversation in `conversations` collection
        conv = None
        if conversation_id:
            conv = self.db_service.get_conversation_by_id(conversation_id)

        if not conv:
            new_conv_id = conversation_id or str(uuid.uuid4())
            title = clean_text[:52] + ("..." if len(clean_text) > 52 else "")
            conv_record = ConversationRecord.create(
                conversation_id=new_conv_id,
                user_id=uid,
                title=title or "New Voice Debate",
                language=lang
            )
            conv = self.db_service.create_conversation(conv_record)
            conversation_id = conv["conversation_id"]

        # 3. Load conversation history and context state
        history_messages = self.db_service.get_conversation_messages(conversation_id, limit=20)
        context_state = dict(conv.get("context_state") or {})

        # 4. NLU -> NLG
        nlu = self.assistant.understand(
            text=clean_text,
            language_hint=lang,
            context_state=context_state,
            history_messages=history_messages
        )
        nlg = self.assistant.generate_response(
            raw_text=clean_text,
            nlu=nlu,
            context_state=context_state
        )

        # 5. Persist user & assistant messages in `messages` collection
        user_msg = self.db_service.save_message(
            MessageRecord.create(
                conversation_id=conversation_id,
                user_id=uid,
                role="user",
                content=clean_text,
                input_mode=input_mode,
                language=nlu["bcp47_language"],
                nlu={
                    "intent": nlu["intent"],
                    "confidence": nlu["confidence"],
                    "keywords": nlu["keywords"],
                    "domain": nlu["domain"],
                    "sentiment": nlu["sentiment"]
                },
                voice_meta=voice_meta if input_mode == "voice" else {}
            )
        )

        assistant_msg = self.db_service.save_message(
            MessageRecord.create(
                conversation_id=conversation_id,
                user_id=uid,
                role="assistant",
                content=nlg["reply"],
                input_mode="text",
                language=nlu["bcp47_language"],
                nlu={
                    "intent": nlu["intent"],
                    "domain": nlu["domain"],
                    "analysis_snapshot": nlg["analysis_snapshot"],
                    "suggested_followups": nlg["suggested_followups"]
                },
                tts_text=nlg["tts_text"]
            )
        )

        # 6. Persist turn transcript in `chat_history` collection
        self.db_service.save_chat_history(
            ChatHistoryRecord.create(
                conversation_id=conversation_id,
                user_id=uid,
                user_message=clean_text,
                assistant_response=nlg["reply"],
                input_mode=input_mode,
                language=nlu["bcp47_language"],
                intent=nlu["intent"],
                keywords=nlu["keywords"],
                voice_transcript=clean_text if input_mode == "voice" else None
            )
        )

        # 7. Update conversation state & message count
        updated_context = nlg["updated_context"]
        new_count = len(history_messages) + 2
        self.db_service.update_conversation(
            conversation_id,
            {
                "active_topic": updated_context.get("active_topic"),
                "last_intent": nlu["intent"],
                "language": nlu["bcp47_language"],
                "message_count": new_count,
                "context_state": updated_context
            }
        )

        return {
            "conversation_id": conversation_id,
            "user_id": uid,
            "input_mode": input_mode,
            "recognized_text": clean_text,
            "reply": nlg["reply"],
            "tts_text": nlg["tts_text"],
            "language": nlu["bcp47_language"],
            "nlu": nlu,
            "analysis_snapshot": nlg["analysis_snapshot"],
            "suggested_followups": nlg["suggested_followups"],
            "user_message": user_msg,
            "assistant_message": assistant_msg
        }

    def list_conversations(self, user_id: Optional[str] = None, limit: int = 30) -> List[Dict[str, Any]]:
        conversations = self.db_service.get_conversations(user_id=user_id, limit=limit)
        # Omit bulky context_state from list view
        cleaned = []
        for conv in conversations:
            item = dict(conv)
            item.pop("context_state", None)
            cleaned.append(item)
        return cleaned

    def get_conversation_detail(self, conversation_id: str) -> Optional[Dict[str, Any]]:
        conv = self.db_service.get_conversation_by_id(conversation_id)
        if not conv:
            return None
        messages = self.db_service.get_conversation_messages(conversation_id, limit=100)
        history = self.db_service.get_chat_history(conversation_id=conversation_id, limit=50)
        conv_out = dict(conv)
        conv_out.pop("context_state", None)
        return {
            "conversation": conv_out,
            "messages": messages,
            "chat_history": history
        }

    def delete_conversation(self, conversation_id: str) -> bool:
        return self.db_service.delete_conversation(conversation_id)
