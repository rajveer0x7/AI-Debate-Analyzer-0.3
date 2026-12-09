"""
Debate NLP Pipeline Orchestrator.
Executes the sequential end-to-end NLP analysis:
Input
→ Text preprocessing
→ Tokenization
→ Stop-word removal
→ Lemmatization
→ Sentiment analysis
→ Keyword extraction
→ Topic identification
→ Relevance analysis
→ Clarity analysis
→ Argument-strength analysis
→ Final analysis
"""

from .preprocessor import TextPreprocessor
from .sentiment import SentimentAnalyzer
from .keywords import KeywordExtractor
from .topics import TopicIdentifier
from .relevance import RelevanceAnalyzer
from .clarity import ClarityAnalyzer
from .argument_strength import ArgumentStrengthAnalyzer
from .counterargument import CounterargumentGenerator

class DebateNLPPipeline:
    def __init__(self):
        self.preprocessor = TextPreprocessor()
        self.sentiment_analyzer = SentimentAnalyzer()
        self.keyword_extractor = KeywordExtractor()
        self.topic_identifier = TopicIdentifier()
        self.relevance_analyzer = RelevanceAnalyzer()
        self.clarity_analyzer = ClarityAnalyzer()
        self.strength_analyzer = ArgumentStrengthAnalyzer()
        self.counter_generator = CounterargumentGenerator()

    def analyze_argument(self, topic: str, argument: str, position: str = "PRO") -> dict:
        """
        Execute full NLP pipeline on topic and argument.
        Returns rich structured dictionary complying with API contract.
        """
        topic = (topic or "").strip()
        argument = (argument or "").strip()
        position = (position or "PRO").strip().upper()
        if position not in ("PRO", "CON"):
            position = "PRO"

        # Step 1: Preprocessing, Tokenization, Stop-word removal, Lemmatization
        preprocessed = self.preprocessor.preprocess(argument)

        # Step 2: Sentiment Analysis
        sentiment = self.sentiment_analyzer.analyze(
            preprocessed["cleaned_text"],
            preprocessed["filtered_tokens"]
        )

        # Step 3: Keyword Extraction
        keywords = self.keyword_extractor.extract_keywords(
            preprocessed["cleaned_text"],
            top_n=8,
            topic=topic
        )

        # Step 4: Topic Identification
        topics = self.topic_identifier.identify_topics(
            preprocessed["cleaned_text"],
            topic=topic,
            keywords=keywords
        )

        # Step 5: Relevance Analysis
        relevance = self.relevance_analyzer.analyze(
            topic,
            preprocessed["cleaned_text"],
            preprocessed
        )

        # Step 6: Clarity Analysis
        clarity = self.clarity_analyzer.analyze(
            preprocessed["cleaned_text"],
            preprocessed
        )

        # Step 7: Argument Strength Analysis
        strength = self.strength_analyzer.analyze(
            preprocessed["cleaned_text"],
            position=position,
            preprocessed=preprocessed,
            relevance_score=relevance["score"]
        )

        # Step 8: Counterargument & Improvement Suggestions
        counterargument = self.counter_generator.generate_counterargument(
            topic=topic,
            argument=argument,
            position=position,
            domain=topics["primary_domain"],
            keywords=keywords
        )

        # Aggregate intermediate results to create context-aware suggestions
        intermediate_data = {
            "argument_strength": strength,
            "clarity": clarity,
            "relevance": relevance,
            "sentiment": sentiment
        }
        suggestions = self.counter_generator.generate_suggestions(intermediate_data, position)

        # Step 9: Final Overall Score Computation
        # 35% Relevance, 35% Argument Strength, 20% Clarity, 10% Empirical / Logical Bonus
        logic_bonus = min(100, int((strength.get("evidence_score", 0) * 0.5) + (strength.get("logic_score", 0) * 0.5)))
        overall_raw = (
            (relevance["score"] * 0.35) +
            (strength["score"] * 0.35) +
            (clarity["score"] * 0.20) +
            (logic_bonus * 0.10)
        )
        overall_score = int(round(min(100, max(20, overall_raw))))

        # Qualitative assessment of final score
        if overall_score >= 85:
            overall_rating = "Excellent / Highly Persuasive"
        elif overall_score >= 70:
            overall_rating = "Solid / Well-Supported"
        elif overall_score >= 55:
            overall_rating = "Moderate / Plausible"
        else:
            overall_rating = "Developing / Needs Substantiation"

        return {
            "topic": topic,
            "argument": argument,
            "position": position,
            "overall_score": overall_score,
            "overall_rating": overall_rating,
            "sentiment": sentiment,
            "relevance": relevance,
            "clarity": clarity,
            "argument_strength": strength,
            "keywords": keywords,
            "topics": topics,
            "strengths": strength["strengths"],
            "weaknesses": strength["weaknesses"],
            "counterargument": counterargument,
            "suggestions": suggestions,
            "pipeline_meta": {
                "word_count": preprocessed["word_count"],
                "sentence_count": preprocessed["sentence_count"],
                "vocabulary_size": preprocessed["vocabulary_size"],
                "version": "1.0.0-nlp"
            }
        }
