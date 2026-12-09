# Database Layer — AI Debate Analyzer Using NLP

This directory contains the database schema definitions, MongoDB initialization script, service connector, and sample exported records.

## Configuration
- **Default URI**: `mongodb://localhost:27017/debate_analyzer` (configured via `MONGODB_URI` in `backend/.env`)
- **Database Name**: `debate_analyzer` (`MONGODB_DB_NAME`)
- **Driver**: `pymongo==4.7.2`

## Collections
1. **`analyses`** (Schema defined in `debate_model.py` -> `DebateAnalysisRecord`)
   - Stores `topic`, `argument`, `position` (`PRO`/`CON`), `overall_score`, `sentiment`, `relevance`, `clarity`, `argument_strength`, `keywords`, `topics`, `strengths`, `weaknesses`, `counterargument`, `suggestions`, and `created_at`.
2. **`comparisons`** (Schema defined in `debate_model.py` -> `DebateComparisonRecord`)
   - Stores `topic`, `pro_argument`, `con_argument`, `comparison` (similarity score, shared/unique keywords, metric comparison, objective synthesis), and `created_at`.

## Resilient Fallback Mode
If a local or Atlas MongoDB instance is unreachable during startup (`ServerSelectionTimeoutMS=1500`), `DatabaseService` (`db_service.py`) automatically switches to in-memory fallback lists (`_fallback_analyses` and `_fallback_comparisons`) so the REST API remains fully functional without configuration errors.

## Files Included
- `db_service.py`: PyMongo client, CRUD helpers, and automatic in-memory fallback (`backend/services/db_service.py`).
- `debate_model.py`: Document schema factories (`backend/models/debate_model.py`).
- `mongodb_init.js`: MongoDB shell script to create collections and `created_at` indexes.
- `sample_history_export.json`: Real JSON export of analyzed debates and comparisons from `GET /api/history`.
