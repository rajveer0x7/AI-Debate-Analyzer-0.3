"""
Argument Comparison Service.
Compares PRO and CON debate arguments using NLP metrics,
semantic cosine similarity, topical divergence, and objective synthesis.
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from backend.nlp.pipeline import DebateNLPPipeline

class ComparisonService:
    def __init__(self, pipeline: DebateNLPPipeline = None):
        self.pipeline = pipeline or DebateNLPPipeline()

    def compare_arguments(self, topic: str, pro_argument: str, con_argument: str) -> dict:
        """
        Compare PRO and CON arguments side-by-side objectively.
        """
        topic = (topic or "").strip()
        pro_text = (pro_argument or "").strip()
        con_text = (con_argument or "").strip()

        # Run independent NLP analyses
        pro_analysis = self.pipeline.analyze_argument(topic, pro_text, "PRO")
        con_analysis = self.pipeline.analyze_argument(topic, con_text, "CON")

        # 1. Cosine similarity between PRO and CON
        try:
            vectorizer = TfidfVectorizer(token_pattern=r'(?u)\b\w+\b', stop_words='english')
            tfidf = vectorizer.fit_transform([pro_text, con_text])
            sim_score = float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])
            similarity_percentage = int(round(sim_score * 100))
        except Exception:
            sim_score = 0.0
            similarity_percentage = 0

        # Similarity interpretation
        if similarity_percentage >= 50:
            similarity_desc = "High thematic overlap; both arguments engage with similar core terminology and concepts."
        elif similarity_percentage >= 25:
            similarity_desc = "Moderate conceptual intersection; arguments touch on common themes from opposing angles."
        else:
            similarity_desc = "Distinct focal points; arguments approach the topic through fundamentally divergent premises."

        # 2. Extract shared and distinct keywords
        pro_kw = {k["word"].lower() for k in pro_analysis["keywords"]}
        con_kw = {k["word"].lower() for k in con_analysis["keywords"]}

        shared_keywords = list(pro_kw.intersection(con_kw))
        pro_unique_keywords = list(pro_kw - con_kw)
        con_unique_keywords = list(con_kw - pro_kw)

        # 3. Objective Comparative Synthesis
        # Objective, non-ideological observation of rhetorical styles
        observations = []

        # Clarity comparison
        pro_clarity = pro_analysis["clarity"]["score"]
        con_clarity = con_analysis["clarity"]["score"]
        if abs(pro_clarity - con_clarity) >= 8:
            higher_side = "PRO" if pro_clarity > con_clarity else "CON"
            lower_side = "CON" if higher_side == "PRO" else "PRO"
            observations.append(
                f"The {higher_side} argument demonstrates more streamlined sentence flow and higher readability than the {lower_side} argument."
            )
        else:
            observations.append(
                "Both arguments demonstrate comparable levels of syntactic clarity and accessibility."
            )

        # Evidence comparison
        pro_ev = pro_analysis["argument_strength"]["evidence_score"]
        con_ev = con_analysis["argument_strength"]["evidence_score"]
        if pro_ev > con_ev + 15:
            observations.append("The PRO argument incorporates more explicit empirical markers and evidentiary references.")
        elif con_ev > pro_ev + 15:
            observations.append("The CON argument incorporates more explicit empirical markers and evidentiary references.")

        # Logic comparison
        pro_logic = pro_analysis["argument_strength"]["logic_score"]
        con_logic = con_analysis["argument_strength"]["logic_score"]
        if pro_logic > con_logic + 15:
            observations.append("The PRO argument utilizes more explicit causal connectors linking premises to claims.")
        elif con_logic > pro_logic + 15:
            observations.append("The CON argument utilizes more explicit causal connectors linking premises to claims.")

        # Sentiment contrast
        pro_sent = pro_analysis["sentiment"]["label"]
        con_sent = con_analysis["sentiment"]["label"]
        observations.append(
            f"The PRO argument adopts a {pro_sent.lower()} stance ({pro_analysis['sentiment']['tone']}), "
            f"whereas the CON argument adopts a {con_sent.lower()} stance ({con_analysis['sentiment']['tone']})."
        )

        return {
            "topic": topic,
            "pro_analysis": pro_analysis,
            "con_analysis": con_analysis,
            "comparison": {
                "similarity_score": similarity_percentage,
                "similarity_description": similarity_desc,
                "shared_keywords": [k.title() for k in shared_keywords[:5]],
                "pro_unique_keywords": [k.title() for k in pro_unique_keywords[:5]],
                "con_unique_keywords": [k.title() for k in con_unique_keywords[:5]],
                "metrics_comparison": {
                    "overall_score": {
                        "pro": pro_analysis["overall_score"],
                        "con": con_analysis["overall_score"]
                    },
                    "relevance": {
                        "pro": pro_analysis["relevance"]["score"],
                        "con": con_analysis["relevance"]["score"]
                    },
                    "clarity": {
                        "pro": pro_analysis["clarity"]["score"],
                        "con": con_analysis["clarity"]["score"]
                    },
                    "argument_strength": {
                        "pro": pro_analysis["argument_strength"]["score"],
                        "con": con_analysis["argument_strength"]["score"]
                    },
                    "sentiment_polarity": {
                        "pro": pro_analysis["sentiment"]["compound"],
                        "con": con_analysis["sentiment"]["compound"]
                    },
                    "word_count": {
                        "pro": pro_analysis["pipeline_meta"]["word_count"],
                        "con": con_analysis["pipeline_meta"]["word_count"]
                    }
                },
                "objective_synthesis": observations
            }
        }
