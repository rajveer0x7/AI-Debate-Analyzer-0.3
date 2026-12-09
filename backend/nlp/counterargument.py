"""
NLP Counterargument Synthesis and Improvement Suggestions Module.
Synthesizes context-grounded opposing perspectives and formulates
targeted recommendations to enhance rhetorical and analytical rigor.
"""

import re

# Domain-specific rebuttal templates
DOMAIN_COUNTER_THEMES = {
    "Technology & AI": {
        "PRO": [
            "Over-reliance on automation risks eroding foundational critical thinking and interpersonal mentorship.",
            "Algorithmic decision-making often inherits systemic biases and lacks transparency or ethical accountability.",
            "Significant data privacy concerns arise when proprietary learning metrics and behavioral tracking are centralized.",
            "The high cost of implementation can exacerbate digital divides between well-funded and underserved institutions."
        ],
        "CON": [
            "Prohibiting technological innovation leaves students unprepared for modern AI-driven professional landscapes.",
            "Well-regulated AI tools reduce administrative burdens on educators, liberating time for 1-on-1 human connection.",
            "Adaptive algorithms provide customized pacing for neurodiverse learners who fall behind in standardized curricula.",
            "Intelligent platforms democratize access to world-class tutoring for students unable to afford private human tutors."
        ]
    },
    "Education & Learning": {
        "PRO": [
            "Standardized digital interventions often prioritize mechanical metrics over holistic emotional development.",
            "Human guidance and classroom debate cultivate empathy and social skills that software cannot replicate.",
            "Excessive screen exposure contributes to cognitive fatigue and shorter attention spans.",
            "Vulnerable student demographics may suffer from algorithmic bias and inconsistent internet infrastructure."
        ],
        "CON": [
            "Personalized diagnostic feedback addresses individual learning gaps far faster than traditional one-size-fits-all instruction.",
            "Modern tools empower teachers with actionable student progress analytics to prevent dropouts.",
            "Universal online learning resources enable equitable access to educational materials globally."
        ]
    },
    "Ethics & Morality": {
        "PRO": [
            "Moral reasoning requires genuine human conscience, moral agency, and empathetic responsibility that no algorithm possesses.",
            "Delegating consequential choices to automated mechanisms obscures accountability when moral harm occurs.",
            "Consequentialist benefits often disproportionately sideline the rights and autonomy of marginalized individuals."
        ],
        "CON": [
            "Human judgments are frequently tainted by unconscious bias, emotional fatigue, and systemic prejudice.",
            "Standardized, auditable decision rules can enhance procedural fairness across diverse populations.",
            "Failing to utilize helpful tools when they demonstrably reduce human suffering constitutes an ethical lapse."
        ]
    },
    "Economy & Employment": {
        "PRO": [
            "Rapid automation without safety nets disrupts labor markets and displaces vulnerable workers into precarious roles.",
            "Capital concentration intensifies as technological monopolies capture the economic surplus of productivity gains."
        ],
        "CON": [
            "Productivity enhancements historically spur long-term job creation and lower the consumer cost of vital goods.",
            "Automation handles dangerous or repetitive tasks, allowing the workforce to transition to higher-leverage creative work."
        ]
    }
}

DEFAULT_REBUTTALS = {
    "PRO": [
        "While the presented advantages are noteworthy, opponents argue that unforeseen secondary effects and implementation costs outweigh the immediate benefits.",
        "A critical counterpoint contends that this perspective understates systemic inequities, execution friction, and the loss of essential qualitative safeguards.",
        "Critics emphasize that institutional dependence on this approach creates single points of failure and diminishes resilience in changing conditions."
    ],
    "CON": [
        "While the highlighted risks and challenges are valid, proponents maintain that proactive governance and adaptive safeguards can mitigate downside outcomes.",
        "An opposing perspective emphasizes that inaction incurs severe opportunity costs, allowing existing inefficiencies and inequities to persist unaddressed.",
        "Supporters demonstrate that empirical precedents have successfully overcome these obstacles through iterative adjustments and collaborative standards."
    ]
}

class CounterargumentGenerator:
    def __init__(self):
        self.domain_themes = DOMAIN_COUNTER_THEMES
        self.default_rebuttals = DEFAULT_REBUTTALS

    def generate_counterargument(
        self,
        topic: str,
        argument: str,
        position: str,
        domain: str,
        keywords: list[dict]
    ) -> dict:
        """
        Synthesize a sharp, contextually grounded counterargument opposing the user's stance.
        """
        pos_upper = (position or "PRO").upper()
        opposing_pos = "CON" if pos_upper == "PRO" else "PRO"

        # Extract top 2 key phrases from user argument to reflect in counterargument
        key_terms = []
        for kw in keywords[:3]:
            w = kw.get("word") if isinstance(kw, dict) else str(kw)
            if len(w) > 3:
                key_terms.append(w.lower())
        key_context = f"regarding {', '.join(key_terms[:2])}" if key_terms else ""

        # Select domain-specific themes
        themes = self.domain_themes.get(domain, {}).get(pos_upper, [])
        if not themes:
            themes = self.default_rebuttals.get(pos_upper, self.default_rebuttals["PRO"])

        primary_point = themes[0]
        secondary_point = themes[1] if len(themes) > 1 else themes[0]

        counter_text = (
            f"From the {opposing_pos} standpoint on \"{topic}\"{f' ({key_context})' if key_context else ''}, "
            f"challengers argue that {primary_point.lower().rstrip('.')} Furthermore, {secondary_point.lower()}"
        )

        return {
            "opposing_position": opposing_pos,
            "summary": counter_text,
            "core_objections": themes[:3],
            "rebuttal_strategy": (
                f"To defend your {pos_upper} stance, address whether the benefits of "
                f"{key_terms[0] if key_terms else 'your claim'} can be achieved while mitigating "
                f"these {opposing_pos.lower()} risks."
            )
        }

    def generate_suggestions(
        self,
        analysis_data: dict,
        position: str
    ) -> list[str]:
        """
        Produce tailored, high-leverage improvement suggestions based on actual NLP metrics.
        """
        suggestions = []
        strength = analysis_data.get("argument_strength", {})
        clarity = analysis_data.get("clarity", {})
        relevance = analysis_data.get("relevance", {})
        sentiment = analysis_data.get("sentiment", {})

        # 1. Evidence suggestions
        if strength.get("evidence_score", 0) < 50:
            suggestions.append(
                "Integrate empirical evidence: Cite specific academic research, statistical percentages, or real-world case studies to transform intuitive claims into authoritative proof."
            )

        # 2. Logical connection suggestions
        if strength.get("logic_score", 0) < 60:
            suggestions.append(
                "Strengthen causal mechanisms: Use connective phrasing such as 'Consequently, this results in...', 'Empirical precedent shows...', or 'Due to this asymmetry...' to explicitly trace premises to conclusions."
            )

        # 3. Clarity & Readability suggestions
        if clarity.get("reading_ease", 100) < 45:
            suggestions.append(
                "De-densify complex sentences: Break longer sentences into crisp declarative propositions to elevate readability and retention."
            )
        elif clarity.get("transition_count", 0) == 0:
            suggestions.append(
                "Incorporate discourse markers: Add transitional signposts (e.g., 'Furthermore', 'In contrast', 'Therefore') to guide the reader seamlessly across your argument."
            )

        # 4. Relevance suggestions
        unaddressed = relevance.get("unaddressed_topic_terms", [])
        if unaddressed:
            suggestions.append(
                f"Directly tackle core debate dimensions: Explicitly incorporate key resolution elements ({', '.join(unaddressed[:2])}) to tighten topical relevance."
            )

        # 5. Nuance and Counterargument pre-emption
        if abs(sentiment.get("compound", 0)) > 0.6:
            suggestions.append(
                "Modulate rhetoric for objectivity: Temper strongly emotional wording with analytical qualifiers ('tends to', 'substantially', 'in observed instances') to disarm skeptical debaters."
            )

        suggestions.append(
            f"Pre-empt the { 'CON' if position.upper() == 'PRO' else 'PRO' } objection: Acknowledge the opposing concern upfront and demonstrate why your position remains superior."
        )

        return suggestions[:5]
