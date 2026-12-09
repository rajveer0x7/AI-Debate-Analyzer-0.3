"""
Database Service for AI Debate Analyzer & Voice Assistant.
Interacts with MongoDB Atlas (or local MongoDB) across collections:
- analyses, comparisons (debate evaluator)
- users, conversations, messages, chat_history (voice NLP assistant)
Includes resilient in-memory fallback if MongoDB is unreachable.
"""

import os
import uuid
import logging
from datetime import datetime
from typing import Dict, Any, List, Optional
import pymongo
from pymongo.errors import PyMongoError

logger = logging.getLogger(__name__)


class DatabaseService:
    def __init__(self, uri: Optional[str] = None, db_name: Optional[str] = None):
        self.uri = (
            uri
            or os.getenv("MONGO_URI")
            or os.getenv("MONGODB_URI")
            or "mongodb://localhost:27017/debate_analyzer"
        )
        self.db_name = (
            db_name
            or os.getenv("DATABASE_NAME")
            or os.getenv("MONGODB_DB_NAME")
            or "debate_analyzer"
        )
        self.client = None
        self.db = None
        self.is_connected = False

        # In-memory resilient fallback storage
        self._fallback_analyses: List[Dict[str, Any]] = []
        self._fallback_comparisons: List[Dict[str, Any]] = []
        self._fallback_users: Dict[str, Dict[str, Any]] = {}
        self._fallback_conversations: Dict[str, Dict[str, Any]] = {}
        self._fallback_messages: List[Dict[str, Any]] = []
        self._fallback_chat_history: List[Dict[str, Any]] = []

        self._connect()

    def _connect(self):
        """Attempt connection to MongoDB Atlas / local MongoDB."""
        try:
            self.client = pymongo.MongoClient(
                self.uri,
                serverSelectionTimeoutMS=3000,
                connectTimeoutMS=3000
            )
            self.client.admin.command("ping")
            self.db = self.client[self.db_name]
            self.is_connected = True
            self._ensure_indexes()
            logger.info("Successfully connected to MongoDB database: %s", self.db_name)
        except Exception as e:
            self.is_connected = False
            logger.warning(
                "MongoDB not reachable (%s). Operating in graceful fallback mode. "
                "Set valid MONGO_URI in backend/.env for MongoDB Atlas persistence.",
                str(e)
            )

    def _ensure_indexes(self):
        """Create indexes on assistant collections when connected."""
        if not (self.is_connected and self.db is not None):
            return
        try:
            self.db.users.create_index("user_id", unique=True)
            self.db.conversations.create_index("conversation_id", unique=True)
            self.db.conversations.create_index([("updated_at", -1)])
            self.db.messages.create_index([("conversation_id", 1), ("created_at", 1)])
            self.db.chat_history.create_index([("conversation_id", 1), ("created_at", -1)])
        except PyMongoError as e:
            logger.warning("Could not ensure MongoDB indexes: %s", e)

    @staticmethod
    def _serialize_doc(doc: Dict[str, Any]) -> Dict[str, Any]:
        out = dict(doc)
        if "_id" in out:
            out["_id"] = str(out["_id"])
        return out

    # ------------------------------------------------------------------
    # Existing Debate Analysis & Comparison Methods
    # ------------------------------------------------------------------
    def save_analysis(self, record: Dict[str, Any]) -> Dict[str, Any]:
        doc = dict(record)
        doc.setdefault("created_at", datetime.utcnow().isoformat() + "Z")

        if self.is_connected and self.db is not None:
            try:
                res = self.db.analyses.insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except PyMongoError as e:
                logger.error("Error inserting analysis into MongoDB: %s. Using fallback.", e)

        doc["_id"] = str(uuid.uuid4())
        self._fallback_analyses.insert(0, doc)
        return doc

    def get_recent_analyses(self, limit: int = 15) -> List[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                cursor = self.db.analyses.find().sort("created_at", -1).limit(limit)
                return [self._serialize_doc(doc) for doc in cursor]
            except PyMongoError as e:
                logger.error("Error fetching analyses from MongoDB: %s. Using fallback.", e)

        return self._fallback_analyses[:limit]

    def save_comparison(self, record: Dict[str, Any]) -> Dict[str, Any]:
        doc = dict(record)
        doc.setdefault("created_at", datetime.utcnow().isoformat() + "Z")

        if self.is_connected and self.db is not None:
            try:
                res = self.db.comparisons.insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except PyMongoError as e:
                logger.error("Error inserting comparison into MongoDB: %s. Using fallback.", e)

        doc["_id"] = str(uuid.uuid4())
        self._fallback_comparisons.insert(0, doc)
        return doc

    def get_recent_comparisons(self, limit: int = 15) -> List[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                cursor = self.db.comparisons.find().sort("created_at", -1).limit(limit)
                return [self._serialize_doc(doc) for doc in cursor]
            except PyMongoError as e:
                logger.error("Error fetching comparisons from MongoDB: %s. Using fallback.", e)

        return self._fallback_comparisons[:limit]

    # ------------------------------------------------------------------
    # Voice Assistant Collections: users, conversations, messages, chat_history
    # ------------------------------------------------------------------
    def upsert_user(self, user_id: str, preferred_language: str = "en-US") -> Dict[str, Any]:
        now = datetime.utcnow().isoformat() + "Z"
        if self.is_connected and self.db is not None:
            try:
                self.db.users.update_one(
                    {"user_id": user_id},
                    {
                        "$set": {
                            "preferred_language": preferred_language,
                            "last_active_at": now
                        },
                        "$inc": {"interaction_count": 1},
                        "$setOnInsert": {"created_at": now, "user_id": user_id}
                    },
                    upsert=True
                )
                doc = self.db.users.find_one({"user_id": user_id})
                return self._serialize_doc(doc) if doc else {"user_id": user_id}
            except PyMongoError as e:
                logger.error("Error upserting user: %s. Using fallback.", e)

        existing = self._fallback_users.get(user_id)
        if existing:
            existing["preferred_language"] = preferred_language
            existing["last_active_at"] = now
            existing["interaction_count"] = existing.get("interaction_count", 0) + 1
            return dict(existing)

        user_doc = {
            "_id": str(uuid.uuid4()),
            "user_id": user_id,
            "preferred_language": preferred_language,
            "interaction_count": 1,
            "created_at": now,
            "last_active_at": now
        }
        self._fallback_users[user_id] = user_doc
        return dict(user_doc)

    def create_conversation(self, record: Dict[str, Any]) -> Dict[str, Any]:
        doc = dict(record)
        if self.is_connected and self.db is not None:
            try:
                res = self.db.conversations.insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except PyMongoError as e:
                logger.error("Error creating conversation: %s. Using fallback.", e)

        doc["_id"] = str(uuid.uuid4())
        self._fallback_conversations[doc["conversation_id"]] = doc
        return dict(doc)

    def get_conversation_by_id(self, conversation_id: str) -> Optional[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                doc = self.db.conversations.find_one({"conversation_id": conversation_id})
                return self._serialize_doc(doc) if doc else None
            except PyMongoError as e:
                logger.error("Error fetching conversation %s: %s", conversation_id, e)

        doc = self._fallback_conversations.get(conversation_id)
        return dict(doc) if doc else None

    def update_conversation(self, conversation_id: str, updates: Dict[str, Any]) -> None:
        updates = dict(updates)
        updates["updated_at"] = datetime.utcnow().isoformat() + "Z"

        if self.is_connected and self.db is not None:
            try:
                self.db.conversations.update_one(
                    {"conversation_id": conversation_id},
                    {"$set": updates}
                )
                return
            except PyMongoError as e:
                logger.error("Error updating conversation %s: %s", conversation_id, e)

        if conversation_id in self._fallback_conversations:
            self._fallback_conversations[conversation_id].update(updates)

    def get_conversations(
        self,
        user_id: Optional[str] = None,
        limit: int = 30
    ) -> List[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                query = {"user_id": user_id} if user_id else {}
                cursor = (
                    self.db.conversations.find(query)
                    .sort("updated_at", -1)
                    .limit(limit)
                )
                return [self._serialize_doc(doc) for doc in cursor]
            except PyMongoError as e:
                logger.error("Error listing conversations: %s", e)

        items = list(self._fallback_conversations.values())
        if user_id:
            items = [c for c in items if c.get("user_id") == user_id]
        items.sort(key=lambda x: x.get("updated_at", ""), reverse=True)
        return [dict(c) for c in items[:limit]]

    def delete_conversation(self, conversation_id: str) -> bool:
        deleted = False
        if self.is_connected and self.db is not None:
            try:
                res = self.db.conversations.delete_one({"conversation_id": conversation_id})
                self.db.messages.delete_many({"conversation_id": conversation_id})
                self.db.chat_history.delete_many({"conversation_id": conversation_id})
                return res.deleted_count > 0
            except PyMongoError as e:
                logger.error("Error deleting conversation %s: %s", conversation_id, e)

        if conversation_id in self._fallback_conversations:
            del self._fallback_conversations[conversation_id]
            deleted = True
        self._fallback_messages = [
            m for m in self._fallback_messages if m.get("conversation_id") != conversation_id
        ]
        self._fallback_chat_history = [
            h for h in self._fallback_chat_history if h.get("conversation_id") != conversation_id
        ]
        return deleted

    def save_message(self, record: Dict[str, Any]) -> Dict[str, Any]:
        doc = dict(record)
        doc.setdefault("created_at", datetime.utcnow().isoformat() + "Z")

        if self.is_connected and self.db is not None:
            try:
                res = self.db.messages.insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except PyMongoError as e:
                logger.error("Error inserting message: %s. Using fallback.", e)

        doc["_id"] = str(uuid.uuid4())
        self._fallback_messages.append(doc)
        return dict(doc)

    def get_conversation_messages(
        self,
        conversation_id: str,
        limit: int = 100
    ) -> List[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                cursor = (
                    self.db.messages.find({"conversation_id": conversation_id})
                    .sort("created_at", 1)
                    .limit(limit)
                )
                return [self._serialize_doc(doc) for doc in cursor]
            except PyMongoError as e:
                logger.error("Error fetching messages for %s: %s", conversation_id, e)

        msgs = [
            dict(m)
            for m in self._fallback_messages
            if m.get("conversation_id") == conversation_id
        ]
        return msgs[-limit:]

    def save_chat_history(self, record: Dict[str, Any]) -> Dict[str, Any]:
        doc = dict(record)
        doc.setdefault("created_at", datetime.utcnow().isoformat() + "Z")

        if self.is_connected and self.db is not None:
            try:
                res = self.db.chat_history.insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except PyMongoError as e:
                logger.error("Error inserting chat_history: %s. Using fallback.", e)

        doc["_id"] = str(uuid.uuid4())
        self._fallback_chat_history.insert(0, doc)
        return dict(doc)

    def get_chat_history(
        self,
        conversation_id: Optional[str] = None,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                query = {"conversation_id": conversation_id} if conversation_id else {}
                cursor = (
                    self.db.chat_history.find(query)
                    .sort("created_at", -1)
                    .limit(limit)
                )
                return [self._serialize_doc(doc) for doc in cursor]
            except PyMongoError as e:
                logger.error("Error fetching chat_history: %s", e)

        items = list(self._fallback_chat_history)
        if conversation_id:
            items = [h for h in items if h.get("conversation_id") == conversation_id]
        return [dict(h) for h in items[:limit]]

    # ------------------------------------------------------------------
    # Health Status
    # ------------------------------------------------------------------
    def get_status(self) -> Dict[str, Any]:
        if self.is_connected and self.db is not None:
            try:
                self.client.admin.command("ping")
                return {
                    "database": "MongoDB Atlas / MongoDB",
                    "database_name": self.db_name,
                    "status": "connected",
                    "uri": self.uri.split("@")[-1] if "@" in self.uri else self.uri,
                    "collections": {
                        "analyses": self.db.analyses.count_documents({}),
                        "comparisons": self.db.comparisons.count_documents({}),
                        "users": self.db.users.count_documents({}),
                        "conversations": self.db.conversations.count_documents({}),
                        "messages": self.db.messages.count_documents({}),
                        "chat_history": self.db.chat_history.count_documents({})
                    },
                    "analyses_count": self.db.analyses.count_documents({}),
                    "comparisons_count": self.db.comparisons.count_documents({})
                }
            except Exception:
                self.is_connected = False

        return {
            "database": "MongoDB (Fallback Mode)",
            "database_name": self.db_name,
            "status": "fallback",
            "message": "MongoDB is not reachable at configured URI. Records are held in-memory.",
            "collections": {
                "analyses": len(self._fallback_analyses),
                "comparisons": len(self._fallback_comparisons),
                "users": len(self._fallback_users),
                "conversations": len(self._fallback_conversations),
                "messages": len(self._fallback_messages),
                "chat_history": len(self._fallback_chat_history)
            },
            "analyses_count": len(self._fallback_analyses),
            "comparisons_count": len(self._fallback_comparisons)
        }
