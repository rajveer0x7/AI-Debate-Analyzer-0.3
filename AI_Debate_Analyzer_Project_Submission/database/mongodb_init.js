// MongoDB Initialization Script for AI Debate Analyzer Using NLP
// Usage: mongosh < mongodb_init.js

db = db.getSiblingDB("debate_analyzer");

db.createCollection("analyses");
db.createCollection("comparisons");

// Indexes matching backend/services/db_service.py sort queries
db.analyses.createIndex({ created_at: -1 });
db.analyses.createIndex({ position: 1 });
db.comparisons.createIndex({ created_at: -1 });

print("Initialized database 'debate_analyzer' with collections 'analyses' and 'comparisons'.");
