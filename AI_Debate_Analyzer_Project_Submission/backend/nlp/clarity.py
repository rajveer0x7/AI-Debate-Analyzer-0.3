"""
NLP Clarity and Readability Analysis Module.
Calculates readability metrics (Flesch Reading Ease, Flesch-Kincaid Grade Level),
syntactic structure, lexical diversity, and discourse coherence.
"""

import re
import string

TRANSITION_WORDS = {
    "furthermore", "moreover", "however", "nonetheless", "nevertheless",
    "consequently", "therefore", "thus", "accordingly", "specifically",
    "for example", "for instance", "in addition", "on the other hand",
    "as a result", "in contrast", "ultimately", "similarly", "notably"
}

class ClarityAnalyzer:
    def __init__(self):
        self.transitions = TRANSITION_WORDS

    def _count_syllables(self, word: str) -> int:
        """Estimate syllable count of an English word."""
        word = word.lower().strip(string.punctuation)
        if not word:
            return 0
        if len(word) <= 3:
            return 1
        # Remove silent 'e' at the end
        if word.endswith('e') and not word.endswith('le') and not word.endswith('ee'):
            word = word[:-1]
        vowels = "aeiouy"
        count = 0
        prev_is_vowel = False
        for char in word:
            is_vowel = char in vowels
            if is_vowel and not prev_is_vowel:
                count += 1
            prev_is_vowel = is_vowel
        return max(1, count)

    def analyze(self, text: str, preprocessed: dict) -> dict:
        """
        Analyze readability, sentence flow, structural clarity, and transitions.
        """
        sentences = preprocessed.get("sentences", [])
        sentence_count = max(1, len(sentences))
        all_words = [w for w in preprocessed.get("all_tokens", []) if any(c.isalpha() for c in w)]
        word_count = max(1, len(all_words))

        # Syllable counting
        total_syllables = sum(self._count_syllables(w) for w in all_words)
        avg_syllables_per_word = total_syllables / word_count
        avg_sentence_length = word_count / sentence_count

        # 1. Flesch Reading Ease
        # Formula: 206.835 - 1.015 * (total words / total sentences) - 84.6 * (total syllables / total words)
        flesch_reading_ease = 206.835 - (1.015 * avg_sentence_length) - (84.6 * avg_syllables_per_word)
        flesch_reading_ease = round(min(100.0, max(0.0, flesch_reading_ease)), 1)

        # 2. Flesch-Kincaid Grade Level
        # Formula: 0.39 * (total words / total sentences) + 11.8 * (total syllables / total words) - 15.59
        fk_grade = (0.39 * avg_sentence_length) + (11.8 * avg_syllables_per_word) - 15.59
        fk_grade = round(max(1.0, fk_grade), 1)

        # 3. Lexical Diversity: Type-Token Ratio
        lemmas = preprocessed.get("lemmatized_tokens", [])
        unique_lemmas = set(lemmas)
        ttr = len(unique_lemmas) / len(lemmas) if lemmas else 1.0

        # 4. Transition & Discourse Markers
        text_lower = text.lower()
        found_transitions = [t for t in self.transitions if t in text_lower]
        transition_density = len(found_transitions) / sentence_count

        # 5. Sentence Length Diagnostics
        sentence_lengths = [len(s.split()) for s in sentences]
        run_on_count = sum(1 for l in sentence_lengths if l > 35)
        fragment_count = sum(1 for l in sentence_lengths if l < 4)

        # 6. Composite Clarity Score (0 - 100)
        # Optimal sentence length is 12-24 words
        if 10 <= avg_sentence_length <= 25:
            len_score = 95
        elif 6 <= avg_sentence_length < 10 or 25 < avg_sentence_length <= 32:
            len_score = 80
        else:
            len_score = 60

        # Penalize excessive run-ons
        len_score -= (run_on_count * 10)
        len_score = max(30, len_score)

        # Transition bonus
        trans_score = min(100, 70 + (len(found_transitions) * 10))

        # Readability factor (Flesch 50-80 is ideal for persuasive debate)
        if 50 <= flesch_reading_ease <= 85:
            readability_factor = 95
        elif flesch_reading_ease > 85:
            readability_factor = 85  # Slightly basic
        else:
            readability_factor = max(40, flesch_reading_ease)

        clarity_score = int(round(
            (readability_factor * 0.40) + 
            (len_score * 0.30) + 
            (trans_score * 0.15) + 
            (min(1.0, ttr * 1.5) * 100 * 0.15)
        ))
        clarity_score = min(100, max(25, clarity_score))

        # Reading Level Category
        if fk_grade <= 8:
            reading_level = f"Grade {int(fk_grade)} (Standard / Accessible)"
        elif fk_grade <= 12:
            reading_level = f"Grade {int(fk_grade)} (High School / Professional)"
        elif fk_grade <= 16:
            reading_level = f"Grade {int(fk_grade)} (Collegiate / Analytical)"
        else:
            reading_level = f"Grade {int(fk_grade)}+ (Advanced Academic)"

        # Rating label
        if clarity_score >= 82:
            rating = "Excellent Clarity"
            explanation = "Arguments are phrased with crisp syntax, well-paced sentences, and effective transitions."
        elif clarity_score >= 68:
            rating = "Good Clarity"
            explanation = "Clear and articulate expression. Sentences are generally coherent with reasonable structural flow."
        elif clarity_score >= 50:
            rating = "Moderate Clarity"
            explanation = "Comprehensible, but sentence length variance or dense vocabulary occasionally impedes rapid comprehension."
        else:
            rating = "Needs Refinement"
            explanation = "Contains convoluted sentence structures or unclear phrasing that detracts from argumentative impact."

        return {
            "score": clarity_score,
            "rating": rating,
            "reading_ease": flesch_reading_ease,
            "grade_level": reading_level,
            "avg_sentence_length": round(avg_sentence_length, 1),
            "word_count": word_count,
            "sentence_count": sentence_count,
            "transition_count": len(found_transitions),
            "found_transitions": found_transitions[:4],
            "run_on_sentences": run_on_count,
            "lexical_diversity": round(ttr, 2),
            "explanation": explanation
        }
