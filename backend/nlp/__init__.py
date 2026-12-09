"""
NLP Package for AI Debate Analyzer.
Provides modular components for text preprocessing, sentiment analysis,
keyword extraction, topic identification, relevance scoring,
clarity metrics, argument strength assessment, and counterargument generation.
"""

from .pipeline import DebateNLPPipeline
from .voice_assistant import VoiceNLPAssistant

__all__ = ["DebateNLPPipeline", "VoiceNLPAssistant"]
