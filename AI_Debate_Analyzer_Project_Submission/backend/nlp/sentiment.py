"""
NLP Sentiment Analysis Module.
Uses NLTK VADER sentiment analyzer alongside rhetorical tone detection
and subjectivity estimation.
"""

import nltk
from nltk.sentiment.vader import SentimentIntensityAnalyzer

class SentimentAnalyzer:
    def __init__(self):
        try:
            self.sia = SentimentIntensityAnalyzer()
        except Exception:
            nltk.download('vader_lexicon', quiet=True)
            self.sia = SentimentIntensityAnalyzer()

        # Discourse tone markers
        self.assertive_markers = {"must", "crucial", "essential", "undeniable", "clearly", "certainly", "definitely", "imperative", "vital"}
        self.cautious_markers = {"might", "could", "perhaps", "possibly", "tentatively", "suggests", "tends", "potentially"}
        self.persuasive_markers = {"consider", "imagine", "demonstrates", "proves", "shows", "highlights", "reveals", "illustrates"}
        self.formal_markers = {"furthermore", "moreover", "consequently", "subsequently", "heretofore", "accordingly", "therefore"}

    def analyze(self, text: str, tokens: list[str] = None) -> dict:
        """
        Analyze sentiment, polarity, subjectivity, and rhetorical tone.
        """
        if not text or not text.strip():
            return {
                "compound": 0.0,
                "positive": 0.0,
                "neutral": 1.0,
                "negative": 0.0,
                "label": "Neutral",
                "tone": "Neutral",
                "polarity_percentage": 50,
                "subjectivity": 0.0,
                "explanation": "No text provided for sentiment analysis."
            }

        scores = self.sia.polarity_scores(text)
        compound = scores["compound"]
        pos = scores["pos"]
        neu = scores["neu"]
        neg = scores["neg"]

        # Polarity label
        if compound >= 0.5:
            label = "Strongly Positive"
        elif compound >= 0.1:
            label = "Moderately Positive"
        elif compound <= -0.5:
            label = "Strongly Negative"
        elif compound <= -0.1:
            label = "Moderately Negative"
        else:
            label = "Neutral / Balanced"

        # Tone identification
        lower_tokens = set(t.lower() for t in (tokens or text.split()))
        assertive_count = len(lower_tokens.intersection(self.assertive_markers))
        cautious_count = len(lower_tokens.intersection(self.cautious_markers))
        persuasive_count = len(lower_tokens.intersection(self.persuasive_markers))
        formal_count = len(lower_tokens.intersection(self.formal_markers))

        if assertive_count > cautious_count and assertive_count > 0:
            tone = "Assertive & Direct"
        elif cautious_count > assertive_count and cautious_count > 0:
            tone = "Cautious & Nuanced"
        elif persuasive_count > 0:
            tone = "Persuasive & Evidentiary"
        elif formal_count > 0 or neu > 0.8:
            tone = "Analytical & Objective"
        elif abs(compound) > 0.4:
            tone = "Impassioned"
        else:
            tone = "Balanced & Informative"

        # Subjectivity indicator: non-neutral emotional weight
        subjectivity = round(min(1.0, (pos + neg) * 1.5), 2)
        # Scaled 0 - 100 for intuitive UI display (50 = perfectly neutral, >50 = positive, <50 = negative)
        polarity_percentage = int(round((compound + 1.0) / 2.0 * 100))

        # Contextual explanation
        if compound > 0.1:
            explanation = (
                f"Argument carries an optimistic/favorable sentiment (polarity: {compound:+.2f}). "
                f"The rhetorical tone is {tone.lower()}, emphasizing constructive aspects."
            )
        elif compound < -0.1:
            explanation = (
                f"Argument presents a critical/adversarial sentiment (polarity: {compound:+.2f}). "
                f"The rhetorical tone is {tone.lower()}, emphasizing risks or shortcomings."
            )
        else:
            explanation = (
                f"Argument maintains a measured, neutral stance (polarity: {compound:+.2f}). "
                f"The rhetorical tone is {tone.lower()} with low emotional bias."
            )

        return {
            "compound": round(compound, 3),
            "positive": round(pos, 3),
            "neutral": round(neu, 3),
            "negative": round(neg, 3),
            "label": label,
            "tone": tone,
            "polarity_percentage": polarity_percentage,
            "subjectivity": subjectivity,
            "explanation": explanation
        }
