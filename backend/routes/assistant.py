"""
Voice Assistant Route Blueprint.
Handles:
- POST /api/chat
- POST /api/voice (supports JSON transcript OR multipart/form-data WAV audio)
- GET /api/conversations
- GET /api/conversations/<conversation_id>
- DELETE /api/conversations/<conversation_id>
"""

import io
import logging
from flask import Blueprint, request, jsonify
import speech_recognition as sr

logger = logging.getLogger(__name__)


def _transcribe_wav_upload(audio_file, language: str = "en-US") -> str:
    """Transcribe an uploaded PCM WAV audio stream using SpeechRecognition."""
    raw_bytes = audio_file.read()
    if not raw_bytes:
        raise ValueError("Uploaded audio recording is empty.")

    recognizer = sr.Recognizer()
    with sr.AudioFile(io.BytesIO(raw_bytes)) as source:
        audio_data = recognizer.record(source)

    return recognizer.recognize_google(audio_data, language=language)


def create_assistant_blueprint(assistant_service):
    assistant_bp = Blueprint("assistant", __name__)

    @assistant_bp.route("/chat", methods=["POST"])
    def chat():
        try:
            data = request.get_json(silent=True)
            if not data or not isinstance(data, dict):
                return jsonify({
                    "success": False,
                    "error": "Invalid request payload. Expected JSON with 'message'."
                }), 400

            message = (data.get("message") or "").strip()
            if not message:
                return jsonify({
                    "success": False,
                    "error": "Message text is required."
                }), 400
            if len(message) > 4000:
                return jsonify({
                    "success": False,
                    "error": "Message exceeds 4000 characters limit."
                }), 400

            result = assistant_service.process_turn(
                text=message,
                input_mode="text",
                conversation_id=data.get("conversation_id"),
                user_id=data.get("user_id"),
                language=data.get("language", "en-US")
            )
            result["success"] = True
            return jsonify(result), 200

        except Exception as exc:
            logger.exception("Error processing /api/chat: %s", exc)
            return jsonify({
                "success": False,
                "error": f"Failed to process chat message: {str(exc)}"
            }), 500

    @assistant_bp.route("/voice", methods=["POST"])
    def voice():
        try:
            # Multipart audio upload path (fallback for Brave/Opera/non-SpeechRecognition browsers)
            if request.files and "audio" in request.files:
                audio_file = request.files["audio"]
                language = (request.form.get("language") or "en-US").strip()
                conversation_id = request.form.get("conversation_id") or None
                user_id = request.form.get("user_id") or None
                duration_ms = request.form.get("duration_ms")

                try:
                    transcript = _transcribe_wav_upload(audio_file, language=language).strip()
                except sr.UnknownValueError:
                    return jsonify({
                        "success": False,
                        "error": "Could not understand the speech clearly. Please speak closer to your microphone and try again."
                    }), 400
                except sr.RequestError as exc:
                    return jsonify({
                        "success": False,
                        "error": f"Speech recognition service unreachable from backend: {str(exc)}"
                    }), 503
                except Exception as exc:
                    return jsonify({
                        "success": False,
                        "error": f"Invalid audio format (expected PCM WAV): {str(exc)}"
                    }), 400

                voice_meta = {
                    "duration_ms": int(duration_ms) if duration_ms and str(duration_ms).isdigit() else None,
                    "asr_engine": "backend_speech_recognition"
                }

                result = assistant_service.process_turn(
                    text=transcript,
                    input_mode="voice",
                    conversation_id=conversation_id,
                    user_id=user_id,
                    language=language,
                    voice_meta=voice_meta
                )
                result["success"] = True
                return jsonify(result), 200

            # JSON transcript path (Browser Web Speech API)
            data = request.get_json(silent=True)
            if not data or not isinstance(data, dict):
                return jsonify({
                    "success": False,
                    "error": "Invalid request payload. Expected JSON with 'transcript' or multipart 'audio'."
                }), 400

            transcript = (data.get("transcript") or data.get("message") or "").strip()
            if not transcript:
                return jsonify({
                    "success": False,
                    "error": "Voice transcript cannot be empty."
                }), 400
            if len(transcript) > 4000:
                return jsonify({
                    "success": False,
                    "error": "Voice transcript exceeds 4000 characters limit."
                }), 400

            voice_meta = {
                "confidence": data.get("confidence"),
                "duration_ms": data.get("duration_ms"),
                "asr_engine": data.get("asr_engine", "web_speech_api")
            }

            result = assistant_service.process_turn(
                text=transcript,
                input_mode="voice",
                conversation_id=data.get("conversation_id"),
                user_id=data.get("user_id"),
                language=data.get("language", "en-US"),
                voice_meta=voice_meta
            )
            result["success"] = True
            return jsonify(result), 200

        except Exception as exc:
            logger.exception("Error processing /api/voice: %s", exc)
            return jsonify({
                "success": False,
                "error": f"Failed to process voice interaction: {str(exc)}"
            }), 500

    @assistant_bp.route("/conversations", methods=["GET"])
    def get_conversations():
        try:
            user_id = request.args.get("user_id")
            limit = request.args.get("limit", default=30, type=int)
            conversations = assistant_service.list_conversations(user_id=user_id, limit=limit)
            return jsonify({
                "success": True,
                "conversations": conversations,
                "total": len(conversations)
            }), 200
        except Exception as exc:
            logger.exception("Error listing conversations: %s", exc)
            return jsonify({
                "success": False,
                "error": f"Failed to fetch conversations: {str(exc)}"
            }), 500

    @assistant_bp.route("/conversations/<conversation_id>", methods=["GET"])
    def get_conversation(conversation_id):
        try:
            detail = assistant_service.get_conversation_detail(conversation_id)
            if not detail:
                return jsonify({
                    "success": False,
                    "error": "Conversation not found."
                }), 404
            detail["success"] = True
            return jsonify(detail), 200
        except Exception as exc:
            logger.exception("Error fetching conversation %s: %s", conversation_id, exc)
            return jsonify({
                "success": False,
                "error": f"Failed to fetch conversation: {str(exc)}"
            }), 500

    @assistant_bp.route("/conversations/<conversation_id>", methods=["DELETE"])
    def delete_conversation(conversation_id):
        try:
            deleted = assistant_service.delete_conversation(conversation_id)
            if not deleted:
                return jsonify({
                    "success": False,
                    "error": "Conversation not found."
                }), 404
            return jsonify({
                "success": True,
                "deleted": True,
                "conversation_id": conversation_id
            }), 200
        except Exception as exc:
            logger.exception("Error deleting conversation %s: %s", conversation_id, exc)
            return jsonify({
                "success": False,
                "error": f"Failed to delete conversation: {str(exc)}"
            }), 500

    return assistant_bp
