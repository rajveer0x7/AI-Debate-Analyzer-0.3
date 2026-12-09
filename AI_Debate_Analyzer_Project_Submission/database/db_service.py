"""
Database Service for AI Debate Analyzer.
Interacts with MongoDB for persisting and retrieving debate analyses and comparisons.
Includes resilient fallback storage if MongoDB is not currently reachable.
"""

import os
import uuid
import logging
from datetime import datetime
from typing import Dict, Any, List, Optional
import pymongo
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError

logger = logging.getLogger(__name__)

class DatabaseService:
    def __init__(self, uri: Optional[str] = None, db_name: Optional[str] = None):
        self.uri = uri or os.getenv("MONGODB_URI", "mongodb://localhost:27017/debate_analyzer")
        self.db_name = db_name or os.getenv("MONGODB_DB_NAME", "debate_analyzer")
        self.client = None
        self.db = None
        self.is_connected = False
        
        # In-memory resilient fallback storage
        self._fallback_analyses: List[Dict[str, Any]] = []
        self._fallback_comparisons: List[Dict[str, Any]] = []

        self._connect()

    def _connect(self):
        """Attempt connection to MongoDB with a short timeout."""
        try:
            self.client = pymongo.MongoClient(self.uri, serverSelectionTimeoutMS=1500)
            # Ping to verify active connection
            self.client.admin.command('ping')
            self.db = self.client[self.db_name]
            self.is_connected = True
            logger.info("Successfully connected to MongoDB database: %s", self.db_name)
        except Exception as e:
            self.is_connected = False
            logger.warning(
                "MongoDB not reachable (%s). Operating in graceful fallback mode. "
                "Set valid MONGODB_URI in backend/.env for full MongoDB persistence.", str(e)
            )

    def save_analysis(self, record: Dict[str, Any]) -> Dict[str, Any]:
        """Save debate analysis record to MongoDB or fallback storage."""
        doc = dict(record)
        doc.setdefault("created_at", datetime.utcnow().isoformat() + "Z")

        if self.is_connected and self.db is not None:
            try:
                res = self.db.analyses.insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except PyMongoError as e:
                logger.error("Error inserting analysis into MongoDB: %s. Using fallback.", e)

        # Fallback storage
        doc["_id"] = str(uuid.uuid4())
        self._fallback_analyses.insert(0, doc)
        return doc

    def get_recent_analyses(self, limit: int = 15) -> List[Dict[str, Any]]:
        """Retrieve recent debate analyses."""
        if self.is_connected and self.db is not None:
            try:
                cursor = self.db.analyses.find().sort("created_at", -1).limit(limit)
                results = []
                for doc in cursor:
                    doc["_id"] = str(doc["_id"])
                    results.append(doc)
                return results
            except PyMongoError as e:
                logger.error("Error fetching analyses from MongoDB: %s. Using fallback.", e)

        return self._fallback_analyses[:limit]

    def save_comparison(self, record: Dict[str, Any]) -> Dict[str, Any]:
        """Save debate comparison record to MongoDB or fallback storage."""
        doc = dict(record)
        doc.setdefault("created_at", datetime.utcnow().isoformat() + "Z")

        if self.is_connected and self.db is not None:
            try:
                res = self.db.comparisons.insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except PyMongoError as e:
                logger.error("Error inserting comparison into MongoDB: %s. Using fallback.", e)

        # Fallback storage
        doc["_id"] = str(uuid.uuid4())
        self._fallback_comparisons.insert(0, doc)
        return doc

    def get_recent_comparisons(self, limit: int = 15) -> List[Dict[str, Any]]:
        """Retrieve recent debate comparisons."""
        if self.is_connected and self.db is not None:
            try:
                cursor = self.db.comparisons.find().sort("created_at", -1).limit(limit)
                results = []
                for doc in cursor:
                    doc["_id"] = str(doc["_id"])
                    results.append(doc)
                return results
            except PyMongoError as e:
                logger.error("Error fetching comparisons from MongoDB: %s. Using fallback.", e)

        return self._fallback_comparisons[:limit]

    def get_status(self) -> Dict[str, Any]:
        """Return connectivity and counts."""
        if self.is_connected and self.db is not None:
            try:
                self.client.admin.command('ping')
                analyses_count = self.db.analyses.count_documents({})
                comparisons_count = self.db.comparisons.count_documents({})
                return {
                    "database": "MongoDB",
                    "status": "connected",
                    "uri": self.uri.split("@")[-1] if "@" in self.uri else self.uri,
                    "analyses_count": analyses_count,
                    "comparisons_count": comparisons_count
                }
            except Exception:
                self.is_connected = False

        return {
            "database": "MongoDB (Fallback Mode)",
            "status": "fallback",
            "message": "MongoDB is not reachable at configured URI. Records are held in-memory.",
            "analyses_count": len(self._fallback_analyses),
            "comparisons_count": len(self._fallback_comparisons)
        }
