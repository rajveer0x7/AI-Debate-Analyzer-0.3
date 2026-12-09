"""
NLP Relevance Analysis Module.
Measures semantic similarity, lexical overlap, and topical alignment
between the debate topic and the user argument using TF-IDF, Cosine Similarity,
morphological stem/lemma matching, and conceptual concept linking.
"""

import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

CONCEPT_CLUSTERS = {
    "education": {"student", "students", "teacher", "teachers", "school", "schools", "learn", "learning", "classroom", "curriculum", "tutor", "tutoring", "academic", "pedagogy", "educate", "educational"},
    "school": {"education", "student", "students", "teacher", "learn", "learning", "classroom", "academic"},
    "ai": {"artificial intelligence", "algorithm", "algorithms", "machine learning", "automation", "automated", "neural", "bot", "intelligent", "model"},
    "technology": {"tech", "software", "computer", "digital", "automation", "device", "devices", "system", "internet", "ai", "algorithm"},
    "healthcare": {"health", "medical", "medicine", "doctor", "doctors", "patient", "patients", "hospital", "therapy", "clinical", "disease", "treatment", "mental health"},
    "health": {"healthcare", "medical", "medicine", "doctor", "patient", "wellness", "disease", "treatment"},
    "economy": {"economic", "jobs", "employment", "wage", "wages", "market", "cost", "costs", "money", "business", "financial", "finance", "wealth", "inflation"},
    "environment": {"climate", "climate change", "pollution", "carbon", "emissions", "nature", "warming", "energy", "sustainability", "renewable", "planet"},
    "climate": {"environment", "warming", "carbon", "emissions", "greenhouse", "pollution", "weather"},
    "government": {"policy", "policies", "law", "laws", "legal", "regulation", "regulations", "state", "public", "court", "rights", "democracy", "citizen", "citizens"},
    "ethics": {"moral", "morality", "ethical", "fairness", "justice", "bias", "harm", "right", "wrong", "values", "duty"}
}

class RelevanceAnalyzer:
    def __init__(self):
        try:
            self.stop_words = set(stopwords.words('english'))
        except Exception:
            nltk.download('stopwords', quiet=True)
            self.stop_words = set(stopwords.words('english'))

        self.stemmer = PorterStemmer()

        self.ignore_terms = {
            "should", "would", "could", "is", "are", "do", "does", "did", "can",
            "why", "how", "what", "which", "who", "whom", "where", "when",
            "the", "a", "an", "be", "used", "allowed", "banned", "good", "bad",
            "has", "have", "had", "will", "shall", "may", "might"
        }

    def _extract_core_terms(self, text: str) -> dict:
        """
        Extract meaningful content words and return mapping from stemmed form to display form.
        """
        tokens = re.findall(r'\b[a-zA-Z0-9]{2,}\b', text.lower())
        core_terms = {}
        for w in tokens:
            if w not in self.stop_words and w not in self.ignore_terms:
                stem = self.stemmer.stem(w)
                if stem not in core_terms or len(w) < len(core_terms[stem]):
                    core_terms[stem] = w
        return core_terms

    def analyze(self, topic: str, argument: str, preprocessed_arg: dict = None) -> dict:
        """
        Compute multi-faceted relevance score between topic and argument.
        """
        if not topic or not topic.strip():
            return {
                "score": 100,
                "rating": "Independent Analysis",
                "cosine_similarity": 1.0,
                "keyword_overlap_ratio": 1.0,
                "shared_terms": [],
                "unaddressed_topic_terms": [],
                "explanation": "No topic specified; evaluating argument independently."
            }

        if not argument or not argument.strip():
            return {
                "score": 0,
                "rating": "No Content",
                "cosine_similarity": 0.0,
                "keyword_overlap_ratio": 0.0,
                "shared_terms": [],
                "unaddressed_topic_terms": list(self._extract_core_terms(topic).values()),
                "explanation": "Argument is empty."
            }

        topic_dict = self._extract_core_terms(topic)
        arg_dict = self._extract_core_terms(argument)

        topic_stems = set(topic_dict.keys())
        arg_stems = set(arg_dict.keys())

        # 1. Cosine Similarity via TF-IDF with custom token pattern
        try:
            vectorizer = TfidfVectorizer(
                token_pattern=r'(?u)\b\w+\b',
                stop_words='english',
                ngram_range=(1, 2)
            )
            tfidf = vectorizer.fit_transform([topic, argument])
            cos_sim = float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])
        except Exception:
            cos_sim = 0.0

        # 2. Exact Stem Overlap
        direct_stems = topic_stems.intersection(arg_stems)
        shared_terms = [topic_dict[s] for s in direct_stems]
        unaddressed_stems = topic_stems - direct_stems

        # 3. Concept Cluster / Semantic Synonym Matching
        arg_words = set(re.findall(r'\b[a-zA-Z0-9]{2,}\b', argument.lower()))
        concept_matches = []
        still_unaddressed = []

        for stem in unaddressed_stems:
            topic_word = topic_dict[stem].lower()
            cluster = CONCEPT_CLUSTERS.get(topic_word, set())
            matched_in_arg = cluster.intersection(arg_words)
            if matched_in_arg:
                concept_matches.append(f"{topic_word} (via {', '.join(list(matched_in_arg)[:2])})")
            else:
                still_unaddressed.append(topic_dict[stem])

        all_recognized_matches = shared_terms + concept_matches
        total_topic_points = len(topic_stems)
        addressed_count = len(direct_stems) + (len(concept_matches) * 0.9)
        effective_coverage = addressed_count / total_topic_points if total_topic_points else 0.5

        # 4. Composite Relevance Score calculation (0 - 100)
        raw_score = (cos_sim * 35) + (effective_coverage * 55) + (min(len(all_recognized_matches), 3) * 5.0)
        score = int(min(100, max(25, round(raw_score))))

        # High coverage boosts
        if effective_coverage >= 0.8:
            score = max(score, 88)
        elif effective_coverage >= 0.5:
            score = max(score, 76)
        elif effective_coverage >= 0.3:
            score = max(score, 62)

        # Rating categorization
        if score >= 80:
            rating = "Highly Relevant"
            explanation = (
                f"The argument directly addresses the primary core debate concepts. "
                f"Key aligned terms: {', '.join(all_recognized_matches[:4])}."
            )
        elif score >= 60:
            rating = "Moderately Relevant"
            unaddressed_str = f", but could more directly incorporate: {', '.join(still_unaddressed[:3])}" if still_unaddressed else ""
            explanation = (
                f"The argument touches on key facets of the debate topic ({', '.join(all_recognized_matches[:3]) if all_recognized_matches else 'contextual domain'}){unaddressed_str}."
            )
        elif score >= 40:
            rating = "Tangentially Relevant"
            explanation = (
                f"The argument touches on related ideas, but lacks strong lexical grounding in the specific topic prompt."
            )
        else:
            rating = "Low Relevance"
            explanation = (
                f"The argument does not sufficiently engage with the specified topic. "
                f"Consider explicitly referencing topic concepts such as: {', '.join(still_unaddressed[:4])}."
            )

        return {
            "score": score,
            "rating": rating,
            "cosine_similarity": round(cos_sim, 3),
            "keyword_overlap_ratio": round(min(1.0, effective_coverage), 2),
            "shared_terms": [t.title() if '(' not in t else t for t in all_recognized_matches],
            "unaddressed_topic_terms": [t.title() for t in still_unaddressed],
            "explanation": explanation
        }
