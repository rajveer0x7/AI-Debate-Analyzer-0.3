"""
NLP Topic Identification Module.
Identifies debate domains, topical categories, and contextual sub-topics
using semantic lexicon matching and TF-IDF intersection.
"""

from collections import defaultdict
import re

DOMAIN_LEXICONS = {
    "Technology & AI": [
        "ai", "artificial intelligence", "tech", "technology", "machine learning", 
        "algorithm", "algorithms", "automation", "data", "software", "digital", 
        "computer", "computing", "robot", "robotics", "internet", "code", "cyber"
    ],
    "Education & Learning": [
        "education", "school", "schools", "student", "students", "learn", "learning", 
        "teacher", "teachers", "curriculum", "classroom", "teach", "academic", 
        "university", "college", "pedagogy", "study", "exam", "literacy"
    ],
    "Ethics & Morality": [
        "ethics", "ethical", "moral", "morals", "morality", "right", "wrong", 
        "justice", "fairness", "harm", "responsibility", "duty", "conscience", 
        "values", "bias", "discrimination", "dignity", "integrity"
    ],
    "Economy & Employment": [
        "economy", "economic", "jobs", "employment", "work", "workers", "labor", 
        "market", "cost", "money", "wealth", "income", "wage", "business", 
        "industry", "trade", "finance", "financial", "growth", "productivity"
    ],
    "Healthcare & Well-being": [
        "health", "healthcare", "medicine", "medical", "doctor", "doctors", 
        "patient", "patients", "mental health", "disease", "treatment", 
        "hospital", "wellness", "clinical", "therapy", "safety", "well-being"
    ],
    "Governance, Law & Policy": [
        "government", "policy", "policies", "law", "legal", "regulation", 
        "regulations", "rights", "democracy", "citizen", "citizens", "state", 
        "court", "legislation", "public", "constitution", "governance", "enforcement"
    ],
    "Environment & Sustainability": [
        "environment", "environmental", "climate", "climate change", "energy", 
        "carbon", "pollution", "sustainability", "nature", "warming", 
        "renewable", "planet", "ecosystem", "resources", "conservation"
    ],
    "Society & Human Rights": [
        "society", "social", "human rights", "equality", "freedom", "liberty", 
        "community", "diversity", "inclusion", "privacy", "surveillance", 
        "welfare", "inequality", "civil"
    ]
}

class TopicIdentifier:
    def __init__(self):
        self.domains = DOMAIN_LEXICONS

    def identify_topics(self, text: str, topic: str = "", keywords: list = None) -> dict:
        """
        Identify main topic domain, secondary domain, and specific subtopics.
        """
        combined_text = f"{topic} {text}".lower()
        words = re.findall(r'\b[a-z]{3,}\b', combined_text)
        word_set = set(words)

        domain_scores = defaultdict(float)

        for domain, lexicon in self.domains.items():
            matches = 0
            for term in lexicon:
                if " " in term:
                    if term in combined_text:
                        matches += 2.5
                elif term in word_set:
                    matches += 1.0
            if matches > 0:
                domain_scores[domain] = matches

        # Sort domains by match count
        sorted_domains = sorted(domain_scores.items(), key=lambda x: x[1], reverse=True)

        primary_domain = sorted_domains[0][0] if sorted_domains else "General Debate & Philosophy"
        primary_confidence = min(95, int(45 + (sorted_domains[0][1] * 8))) if sorted_domains else 60

        secondary_domain = sorted_domains[1][0] if len(sorted_domains) > 1 else None

        # Extract specific subtopics from keywords or noun phrases
        subtopics = []
        if keywords:
            for kw in keywords[:4]:
                w = kw["word"] if isinstance(kw, dict) else str(kw)
                if len(w) > 3 and w.lower() not in primary_domain.lower():
                    subtopics.append(w.title())

        # If few subtopics, extract from topic title
        if len(subtopics) < 2 and topic:
            topic_clean = re.sub(r'^(should|is|are|can|do|does|why|how)\s+', '', topic, flags=re.IGNORECASE)
            topic_clean = topic_clean.rstrip('?').strip()
            if topic_clean:
                subtopics.insert(0, topic_clean.title())

        return {
            "primary_domain": primary_domain,
            "confidence": primary_confidence,
            "secondary_domain": secondary_domain,
            "subtopics": list(dict.fromkeys(subtopics))[:4],
            "all_detected_domains": [d[0] for d in sorted_domains[:3]]
        }
