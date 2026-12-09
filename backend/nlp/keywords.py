"""
NLP Keyword and Keyphrase Extraction Module.
Uses TF-IDF vectorization, N-grams, and Part-of-Speech filtering
to surface high-value concepts, arguments, and terminology.
"""

import string
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
import nltk
from nltk import pos_tag

class KeywordExtractor:
    def __init__(self):
        # Generic non-informative debate filler words
        self.debate_stopwords = {
            "think", "believe", "thing", "things", "argument", "people", "say", 
            "make", "use", "also", "well", "much", "many", "way", "even", "like", 
            "good", "bad", "point", "issue", "take", "give", "said", "one", "two"
        }

    def extract_keywords(self, text: str, top_n: int = 8, topic: str = None) -> list[dict]:
        """
        Extract meaningful keywords and bigrams with TF-IDF weights and POS categorization.
        """
        if not text or not text.strip():
            return []

        # Corpus for TF-IDF: includes topic (if provided) and text
        corpus = [text]
        if topic and topic.strip():
            corpus.append(topic)

        # Vectorize with 1-gram and 2-gram
        vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            stop_words='english',
            min_df=1,
            max_features=40
        )

        try:
            tfidf_matrix = vectorizer.fit_transform(corpus)
            feature_names = vectorizer.get_feature_names_out()
            scores = tfidf_matrix[0].toarray()[0]
        except Exception:
            # Fallback to frequency-based
            return self._fallback_frequency_keywords(text, top_n)

        # Pair features with scores
        scored_terms = []
        for name, score in zip(feature_names, scores):
            if score <= 0.05:
                continue
            words = name.split()
            # Skip if consists entirely of debate fillers
            if all(w in self.debate_stopwords for w in words):
                continue
            # Skip pure numbers or single-character words
            if all(not w.isalpha() for w in words) or any(len(w) < 3 for w in words):
                continue
            scored_terms.append((name, float(score), len(words)))

        # Sort: give slight boost to meaningful bigrams
        scored_terms.sort(key=lambda x: (x[1] * (1.2 if x[2] > 1 else 1.0)), reverse=True)

        results = []
        seen = set()

        for term, score, word_count in scored_terms:
            # Check redundancy (e.g. don't add "student" if "student learning" is already top)
            if term in seen:
                continue

            # Assign category based on POS or structure
            if word_count > 1:
                category = "Key Phrase"
            else:
                try:
                    tag = pos_tag([term])[0][1]
                    if tag.startswith('N'):
                        category = "Core Entity"
                    elif tag.startswith('J'):
                        category = "Modifier"
                    else:
                        category = "Concept"
                except Exception:
                    category = "Concept"

            # Scaled score 0-100
            ui_score = int(min(100, round(score * 120)))

            results.append({
                "word": term.title() if category == "Core Entity" else term.lower(),
                "score": max(ui_score, 40),
                "category": category,
                "is_bigram": word_count > 1
            })
            seen.add(term)
            if len(results) >= top_n:
                break

        # If sparse, augment with fallback
        if len(results) < 3:
            fallback = self._fallback_frequency_keywords(text, top_n - len(results))
            for item in fallback:
                if item["word"].lower() not in seen:
                    results.append(item)
                    seen.add(item["word"].lower())

        return results

    def _fallback_frequency_keywords(self, text: str, top_n: int = 5) -> list[dict]:
        """Simple frequency fallback for very short or non-standard inputs."""
        words = [
            w.strip(string.punctuation).lower() 
            for w in text.split() 
            if len(w) > 3 and w.lower() not in self.debate_stopwords
        ]
        counts = Counter(words)
        res = []
        for word, cnt in counts.most_common(top_n):
            res.append({
                "word": word,
                "score": min(95, 50 + cnt * 10),
                "category": "Keyword",
                "is_bigram": False
            })
        return res
