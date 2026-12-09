"""
NLP Argument Strength Analysis Module.
Evaluates empirical indicators, logical reasoning connectors,
positional consistency, premise elaboration, and fallacious extremes.
Dynamically extracts specific strengths and weaknesses.
"""

import re

EVIDENCE_MARKERS = {
    "study", "studies", "research", "researchers", "data", "percent", "%",
    "statistic", "statistics", "evidence", "survey", "findings", "proven",
    "demonstrated", "experiment", "trials", "source", "according to", "report",
    "analysis", "documented", "empirical", "investigation"
}

CAUSAL_MARKERS = {
    "because", "due to", "leads to", "resulting in", "results in", "therefore",
    "thus", "consequently", "causes", "enables", "prevents", "as a result",
    "creates", "fosters", "drives", "triggers", "yields", "stems from"
}

PRO_MARKERS = {
    "benefit", "benefits", "advantage", "advantages", "improve", "improves",
    "enhance", "enhances", "essential", "crucial", "positive", "foster",
    "effective", "valuable", "opportunity", "solutions", "progress", "helps"
}

CON_MARKERS = {
    "risk", "risks", "harm", "harms", "danger", "dangers", "drawback",
    "drawbacks", "negative", "threaten", "threatens", "flawed", "costly",
    "detrimental", "hazard", "problem", "adverse", "limiting", "loss"
}

ABSOLUTE_MARKERS = {
    "always", "never", "everyone", "nobody", "impossible", "100%",
    "undeniably", "purely", "without exception", "absolutely"
}

NUANCE_MARKERS = {
    "likely", "tends to", "suggests", "potential", "potentially",
    "primarily", "substantially", "often", "in many cases", "can be"
}

class ArgumentStrengthAnalyzer:
    def __init__(self):
        pass

    def analyze(self, text: str, position: str, preprocessed: dict, relevance_score: int) -> dict:
        """
        Evaluate argument strength and generate empirical strengths and weaknesses.
        """
        text_lower = text.lower()
        words = set(re.findall(r'\b[a-z%]{2,}\b', text_lower))
        sentences = preprocessed.get("sentences", [])
        word_count = preprocessed.get("word_count", 0)

        # 1. Evidence Score
        evidence_found = [m for m in EVIDENCE_MARKERS if m in text_lower]
        has_numbers = bool(re.search(r'\b\d+(\.\d+)?%?\b', text))
        evidence_score = min(100, (len(evidence_found) * 25) + (25 if has_numbers else 0))

        # 2. Causal / Logical Reasoning Score
        causal_found = [m for m in CAUSAL_MARKERS if m in text_lower]
        causal_score = min(100, len(causal_found) * 30)

        # 3. Position Alignment
        pos_upper = (position or "").upper()
        if pos_upper == "PRO":
            pos_matches = [m for m in PRO_MARKERS if m in text_lower]
            contra_matches = [m for m in CON_MARKERS if m in text_lower]
        elif pos_upper == "CON":
            pos_matches = [m for m in CON_MARKERS if m in text_lower]
            contra_matches = [m for m in PRO_MARKERS if m in text_lower]
        else:
            pos_matches = []
            contra_matches = []

        # 4. Fallacy vs Nuance
        absolutes_found = [m for m in ABSOLUTE_MARKERS if m in text_lower]
        nuances_found = [m for m in NUANCE_MARKERS if m in text_lower]

        # 5. Elaboration Depth
        if word_count >= 80:
            depth_score = 95
        elif word_count >= 40:
            depth_score = 80
        elif word_count >= 20:
            depth_score = 65
        else:
            depth_score = 40

        # Base Strength Composite
        # Weights: Logic (30%), Depth (25%), Relevance (20%), Evidence (15%), Position Clarity (10%)
        composite = (
            (max(40, causal_score) * 0.30) +
            (depth_score * 0.25) +
            (relevance_score * 0.20) +
            (max(30, evidence_score) * 0.15) +
            (min(100, 50 + len(pos_matches) * 15) * 0.10)
        )

        # Absolute penalty
        if len(absolutes_found) >= 2:
            composite -= 10

        # Nuance bonus
        if len(nuances_found) >= 1:
            composite += 5

        strength_score = int(round(min(100, max(20, composite))))

        # Rating label
        if strength_score >= 82:
            rating = "Compelling & Well-Formed"
        elif strength_score >= 68:
            rating = "Moderate / Reasoned"
        elif strength_score >= 50:
            rating = "Developing Argument"
        else:
            rating = "Weak / Unsubstantiated"

        # Generate Dynamic Strengths
        strengths = []
        if causal_found:
            strengths.append(f"Employs causal and logical connectors ({', '.join(causal_found[:3])}) to substantiate claims.")
        if evidence_found or has_numbers:
            strengths.append(f"Includes empirical or evidentiary framing ({', '.join(evidence_found[:2]) or 'quantitative references'}).")
        if nuances_found:
            strengths.append(f"Uses measured rhetorical qualifiers ({', '.join(nuances_found[:2])}) to maintain intellectual credibility.")
        if pos_matches:
            strengths.append(f"Firmly reinforces the declared {pos_upper} stance with targeted evaluative vocabulary.")
        if len(sentences) >= 2:
            strengths.append("Features structured multi-sentence progression from premise to conclusion.")
        if not strengths:
            strengths.append("Presents an intuitive claim aligned with the central subject matter.")

        # Generate Dynamic Weaknesses
        weaknesses = []
        if not evidence_found and not has_numbers:
            weaknesses.append("Lacks specific empirical evidence, academic studies, or statistical data to back the assertion.")
        if not causal_found:
            weaknesses.append("Few explicit causal connectors; relies on juxtaposed statements rather than structured logical derivation.")
        if absolutes_found:
            weaknesses.append(f"Contains sweeping absolutist terms ({', '.join(absolutes_found[:2])}), which invite easy refutation.")
        if word_count < 30:
            weaknesses.append("Brief statement with limited argumentative elaboration; vulnerable to under-specification.")
        if relevance_score < 60:
            weaknesses.append("Loose topical connection; drifts away from the primary debate resolution.")
        if not weaknesses:
            weaknesses.append("Could further pre-empt anticipated counterarguments to reinforce resilience.")

        return {
            "score": strength_score,
            "rating": rating,
            "evidence_score": evidence_score,
            "logic_score": causal_score,
            "depth_score": depth_score,
            "evidence_markers": evidence_found[:4],
            "causal_markers": causal_found[:4],
            "strengths": strengths[:4],
            "weaknesses": weaknesses[:4]
        }
