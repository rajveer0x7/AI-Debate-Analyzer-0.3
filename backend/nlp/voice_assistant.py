"""
Voice-Based NLP Assistant Engine (NLU + NLG).
Pipeline:
Recognized Text -> NLU (Language, Intent, Entities/Keywords, Context)
-> DebateNLPPipeline Integration -> NLG (Context-Aware English/Hindi Response + TTS Text).
"""

import os
import re
import logging
from typing import Dict, Any, List, Optional, Tuple
from backend.nlp.pipeline import DebateNLPPipeline

logger = logging.getLogger(__name__)

CURATED_TOPICS = [
    {
        "topic": "Should AI be used in education?",
        "domain": "Technology & AI",
        "pro_hint": "Personalized tutoring and immediate diagnostic feedback accelerate learning.",
        "con_hint": "Over-reliance risks eroding critical thinking and student data privacy."
    },
    {
        "topic": "Should social media algorithms be legally regulated?",
        "domain": "Governance, Law & Policy",
        "pro_hint": "Oversight reduces algorithmic amplification of harmful misinformation.",
        "con_hint": "State mandates risk censorship and chill open public discourse."
    },
    {
        "topic": "Should a 4-day workweek be mandated for full-time workers?",
        "domain": "Economy & Employment",
        "pro_hint": "Higher focus reduces burnout while maintaining overall output.",
        "con_hint": "Shift-based industries face higher staffing and operational costs."
    },
    {
        "topic": "Should nuclear energy be expanded to reach net-zero emissions?",
        "domain": "Environment & Sustainability",
        "pro_hint": "Zero-carbon baseload power complements intermittent renewables.",
        "con_hint": "High capital costs and long-term waste storage remain challenges."
    },
    {
        "topic": "Should universal basic income be adopted to address automation?",
        "domain": "Economy & Employment",
        "pro_hint": "Provides a stable safety net as AI transforms labor markets.",
        "con_hint": "Significant fiscal cost may trigger inflation or reduce labor supply."
    }
]

HINDI_KEYWORDS = {
    "namaste", "namaskar", "kaise", "kya", "kyunki", "batao", "bataiye",
    "samjhao", "madad", "shukriya", "dhanyavaad", "mera", "meri", "tark",
    "bahas", "paksh", "vipaksh", "chahiye", "nahi", "haan", "achha",
    "sudharo", "vishleshan", "tulna", "aur", "hindi", "alvida"
}

GREETING_PATTERNS = [
    r"\b(hi|hello|hey|greetings|good morning|good afternoon|good evening|namaste|namaskar)\b"
]
GOODBYE_PATTERNS = [
    r"\b(bye|goodbye|see you|take care|alvida|quit|exit)\b"
]
HELP_PATTERNS = [
    r"\b(help|what can you do|how do you work|features|commands|guide|madad|kaise use)\b"
]
TOPIC_SUGGEST_PATTERNS = [
    r"\b(suggest|recommend|give me|new|pick)\b.*\b(topic|debate|motion|question)\b",
    r"\b(debate topics?|topic ideas?|koi topic|naya topic|topic chahiye)\b"
]
COUNTER_PATTERNS = [
    r"\b(counter\s*argument|counterargument|rebut|rebuttal|opposing view|other side|vipaksh|against that|criticize|critique)\b"
]
IMPROVE_PATTERNS = [
    r"\b(improve (?:my|this|the|it)|make (?:it|this|my)(?: \w+)? (?:stronger|better)|how (?:can|to) (?:i )?(?:improve|strengthen)|strengthen (?:my|this)|rewrite|refine|weakness|weaknesses|suggestions|sudharo|behtar banao)\b"
]
EXPLAIN_PATTERNS = [
    r"\b(explain (?:the|my|this)|why (?:is|did|was) (?:my|the)|score breakdown|clarity score|relevance score|what keywords|samjhao)\b"
]
COMPARE_PATTERNS = [
    r"\b(compare|comparison|pro and con|pros and cons|both sides|versus|vs|tulna)\b"
]
FOLLOWUP_PATTERNS = [
    r"^(more|elaborate|continue|go on|next|example|examples|aur batao|aur samjhao|what about that|tell me more)\b"
]


class VoiceNLPAssistant:
    def __init__(self, pipeline: Optional[DebateNLPPipeline] = None):
        self.pipeline = pipeline or DebateNLPPipeline()
        self.ai_api_key = os.getenv("AI_API_KEY", "").strip()

    @staticmethod
    def _contains_devanagari(text: str) -> bool:
        return bool(re.search(r"[\u0900-\u097F]", text or ""))

    def detect_language(self, text: str, language_hint: str = "en-US") -> Tuple[str, str]:
        """Return (short_lang: 'en'|'hi', bcp47_lang: 'en-US'|'en-IN'|'hi-IN')."""
        hint = (language_hint or "en-US").strip()
        lower_words = set(re.findall(r"\b[a-z]+\b", (text or "").lower()))
        if self._contains_devanagari(text) or hint.lower().startswith("hi") or bool(lower_words & HINDI_KEYWORDS):
            return "hi", "hi-IN"
        return "en", hint if hint else "en-US"

    @staticmethod
    def _matches_any(text: str, patterns: List[str]) -> bool:
        return any(re.search(p, text, re.IGNORECASE) for p in patterns)

    @staticmethod
    def _extract_position_and_topic(text: str, context_state: Dict[str, Any]) -> Tuple[str, str]:
        pos = context_state.get("active_position") or "PRO"
        if re.search(r"\b(con|against|oppose|disagree|vipaksh)\b", text, re.IGNORECASE):
            pos = "CON"
        elif re.search(r"\b(pro|favor|favour|support|agree|paksh)\b", text, re.IGNORECASE):
            pos = "PRO"

        topic = context_state.get("active_topic") or ""
        topic_match = re.search(
            r"(?:topic|on|about|regarding)\s*[:\-]?\s*[\"']?([^\"'\n.?!]{5,90})[\"']?",
            text,
            re.IGNORECASE
        )
        if topic_match:
            candidate = topic_match.group(1).strip()
            if len(candidate.split()) >= 2:
                topic = candidate
        return pos, topic

    @staticmethod
    def _is_substantive_argument(text: str) -> bool:
        words = re.findall(r"[A-Za-z\u0900-\u097F]+", text)
        if len(words) >= 8:
            return True
        claim_markers = r"\b(because|therefore|should|must|causes|leads to|enables|risks|reduces|improves|chahiye|kyunki)\b"
        return len(words) >= 5 and bool(re.search(claim_markers, text, re.IGNORECASE))

    @staticmethod
    def _is_meaningful_input(text: str) -> bool:
        cleaned = (text or "").strip()
        if not cleaned:
            return False
        alpha_chars = re.findall(r"[A-Za-z\u0900-\u097F]", cleaned)
        return len(alpha_chars) >= 2

    def understand(
        self,
        text: str,
        language_hint: str = "en-US",
        context_state: Optional[Dict[str, Any]] = None,
        history_messages: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, Any]:
        """Run NLU: language detection, preprocessing, keyword/entity extraction, intent & context."""
        context_state = dict(context_state or {})
        history_messages = history_messages or []
        raw_text = (text or "").strip()
        lowered = raw_text.lower()

        short_lang, bcp47_lang = self.detect_language(raw_text, language_hint)

        if not self._is_meaningful_input(raw_text):
            return {
                "intent": "unknown",
                "confidence": 0.2,
                "language": short_lang,
                "bcp47_language": bcp47_lang,
                "entities": [],
                "keywords": [],
                "domain": "General",
                "sentiment": {"label": "Neutral", "tone": "Neutral", "compound": 0.0},
                "has_context": bool(context_state.get("last_analysis") or context_state.get("active_topic"))
            }

        preprocessed = self.pipeline.preprocessor.preprocess(raw_text)
        sentiment = self.pipeline.sentiment_analyzer.analyze(
            preprocessed["cleaned_text"],
            preprocessed["filtered_tokens"]
        )
        keywords_data = self.pipeline.keyword_extractor.extract_keywords(
            preprocessed["cleaned_text"],
            top_n=5,
            topic=context_state.get("active_topic", "")
        )
        topic_info = self.pipeline.topic_identifier.identify_topics(
            preprocessed["cleaned_text"],
            topic=context_state.get("active_topic", ""),
            keywords=keywords_data
        )
        keywords = [k.get("word") for k in keywords_data if k.get("word")]

        has_active_analysis = bool(context_state.get("last_analysis"))
        has_active_topic = bool(context_state.get("active_topic"))

        # Intent classification
        intent = "general_debate_query"
        confidence = 0.72

        if self._matches_any(lowered, HELP_PATTERNS):
            intent, confidence = "help", 0.93
        elif self._matches_any(lowered, TOPIC_SUGGEST_PATTERNS):
            intent, confidence = "debate_topic_suggestion", 0.92
        elif self._matches_any(lowered, GREETING_PATTERNS) and len(raw_text.split()) <= 6:
            intent, confidence = "greeting", 0.96
        elif self._matches_any(lowered, GOODBYE_PATTERNS) and len(raw_text.split()) <= 6:
            intent, confidence = "goodbye", 0.95
        elif re.match(r"^(analyze|evaluate|check|score|rate)\b", lowered):
            intent, confidence = "analyze_argument", 0.93
        elif self._matches_any(lowered, COUNTER_PATTERNS):
            intent, confidence = "counterargument", 0.9
        elif self._matches_any(lowered, IMPROVE_PATTERNS):
            intent, confidence = "improve_argument", 0.9
        elif self._matches_any(lowered, COMPARE_PATTERNS):
            intent, confidence = "compare_sides", 0.89
        elif self._matches_any(lowered, EXPLAIN_PATTERNS) and (has_active_analysis or len(raw_text.split()) <= 10):
            intent, confidence = "explain_score", 0.87
        elif self._matches_any(lowered, FOLLOWUP_PATTERNS) and (has_active_analysis or has_active_topic or len(history_messages) > 0):
            intent, confidence = "follow_up", 0.86
        elif self._is_substantive_argument(raw_text):
            intent, confidence = "analyze_argument", 0.91
        elif topic_info.get("primary_domain") == "General Debate & Philosophy" and len(preprocessed.get("filtered_tokens", [])) <= 1 and not has_active_topic:
            intent, confidence = "unknown", 0.35

        return {
            "intent": intent,
            "confidence": confidence,
            "language": short_lang,
            "bcp47_language": bcp47_lang,
            "entities": keywords[:4],
            "keywords": keywords,
            "domain": topic_info.get("primary_domain", "General Debate & Philosophy"),
            "sentiment": {
                "label": sentiment.get("label", "Neutral"),
                "tone": sentiment.get("tone", "Objective"),
                "compound": sentiment.get("compound", 0.0)
            },
            "has_context": has_active_analysis or has_active_topic,
            "history_turns": len(history_messages)
        }

    @staticmethod
    def _clean_for_tts(text: str) -> str:
        plain = re.sub(r"[*`#_]+", "", text or "")
        plain = re.sub(r"\n+", " ", plain)
        plain = re.sub(r"\s{2,}", " ", plain).strip()
        return plain

    def _build_greeting(self, lang: str) -> Tuple[str, List[str]]:
        if lang == "hi":
            reply = (
                "Namaste! Main aapka AI Debate Voice Assistant hoon. Aap English ya Hindi mein apna "
                "debate argument bol sakte hain ya likh sakte hain. Main uska NLP score, clarity, "
                "counterargument aur sudhar ke sujhav de sakta hoon."
            )
            followups = [
                "Suggest a debate topic",
                "AI education mein upyogi hai kyunki yeh personalized learning deta hai",
                "How can you help me?"
            ]
        else:
            reply = (
                "Hello! I am your AI Debate Voice Assistant. Speak or type any debate argument and I will "
                "evaluate its strength, clarity, and relevance, generate a counterargument, or help you "
                "refine your case."
            )
            followups = [
                "Suggest a debate topic",
                "AI tutors improve learning because they give immediate feedback",
                "What can you do?"
            ]
        return reply, followups

    def _build_help(self, lang: str) -> Tuple[str, List[str]]:
        if lang == "hi":
            reply = (
                "Aap mujhse yeh sab karwa sakte hain:\n"
                "1. **Argument Analysis**: Koi bhi tark bolein ya likhein — main score, relevance aur clarity bataunga.\n"
                "2. **Counterargument**: Kisi bhi paksh ka vipaksh (rebuttal) maangein.\n"
                "3. **Improve Argument**: Apne argument ko aur mazboot karne ke tips paayein.\n"
                "4. **Topic Ideas**: Naye debate topics aur PRO/CON points poochein."
            )
        else:
            reply = (
                "Here is what I can do for you:\n"
                "1. **Analyze Arguments**: Speak or type a claim and get a real-time NLP score for relevance, clarity, and logic.\n"
                "2. **Generate Counterarguments**: Ask for the opposing viewpoint on any topic or your previous point.\n"
                "3. **Strengthen Arguments**: Ask how to improve weak areas or add empirical support.\n"
                "4. **Suggest Topics & Compare Sides**: Ask for debate topics or PRO vs CON summaries."
            )
        return reply, [
            "Suggest a debate topic",
            "Analyze: Nuclear energy should expand because it cuts carbon emissions",
            "Compare both sides on AI in education"
        ]

    def _build_topic_suggestion(self, lang: str, context_state: Dict[str, Any]) -> Tuple[str, Dict[str, Any], List[str]]:
        idx = int(context_state.get("topic_cursor", 0)) % len(CURATED_TOPICS)
        chosen = CURATED_TOPICS[idx]
        context_state["topic_cursor"] = idx + 1
        context_state["active_topic"] = chosen["topic"]

        if lang == "hi":
            reply = (
                f"Yeh ek behtareen debate topic hai ({chosen['domain']}): **\"{chosen['topic']}\"**\n"
                f"- **PRO**: {chosen['pro_hint']}\n"
                f"- **CON**: {chosen['con_hint']}\n"
                "Aap is topic par apna argument bolein, main turant NLP evaluation dunga!"
            )
        else:
            reply = (
                f"Here is a strong debate topic in **{chosen['domain']}**: **\"{chosen['topic']}\"**\n"
                f"- **PRO angle**: {chosen['pro_hint']}\n"
                f"- **CON angle**: {chosen['con_hint']}\n"
                "Share your argument on this topic and I will score it and prepare a rebuttal."
            )
        return reply, context_state, [
            f"Give me a PRO argument for {chosen['topic']}",
            "Give me a counterargument for that",
            "Suggest another topic"
        ]

    def _run_argument_analysis(
        self,
        raw_text: str,
        nlu: Dict[str, Any],
        context_state: Dict[str, Any]
    ) -> Tuple[str, Dict[str, Any], List[str]]:
        cleaned_input = re.sub(r"^(analyze|evaluate|check|score|rate)\s*[:\-]?\s*", "", raw_text, flags=re.IGNORECASE).strip()
        if len(cleaned_input.split()) < 3:
            cleaned_input = raw_text

        pos, inferred_topic = self._extract_position_and_topic(cleaned_input, context_state)
        topic = inferred_topic or context_state.get("active_topic") or " ".join(nlu["keywords"][:3]) or cleaned_input[:60]

        analysis = self.pipeline.analyze_argument(topic=topic, argument=cleaned_input, position=pos)

        context_state["active_topic"] = topic
        context_state["active_argument"] = cleaned_input
        context_state["active_position"] = pos
        context_state["last_analysis"] = analysis
        context_state["last_intent"] = "analyze_argument"

        score = analysis["overall_score"]
        rating = analysis["overall_rating"]
        clarity = analysis["clarity"]["score"]
        relevance = analysis["relevance"]["score"]
        strength = analysis["argument_strength"]["score"]
        domain = analysis["topics"]["primary_domain"]
        top_suggestion = analysis["suggestions"][0] if analysis.get("suggestions") else "Add specific evidence or statistics."

        if nlu["language"] == "hi":
            reply = (
                f"Maine aapke **{pos}** argument ka **{domain}** domain mein NLP vishleshan kiya hai:\n"
                f"- **Overall Score**: {score}/100 ({rating})\n"
                f"- **Relevance**: {relevance}% | **Clarity**: {clarity}% | **Strength**: {strength}%\n"
                f"- **Main Feedback**: {top_suggestion}"
            )
        else:
            reply = (
                f"I analyzed your **{pos}** argument under **{domain}**:\n"
                f"- **Overall Score**: {score}/100 (*{rating}*)\n"
                f"- **Relevance**: {relevance}% | **Clarity**: {clarity}% | **Strength**: {strength}%\n"
                f"- **Top Tip**: {top_suggestion}"
            )

        return reply, context_state, [
            "Give me a counterargument for that",
            "How can I make this argument stronger?",
            "Explain my clarity and relevance scores"
        ]

    def _build_counterargument(
        self,
        raw_text: str,
        nlu: Dict[str, Any],
        context_state: Dict[str, Any]
    ) -> Tuple[str, Dict[str, Any], List[str]]:
        last_analysis = context_state.get("last_analysis")
        pos, extracted_topic = self._extract_position_and_topic(raw_text, context_state)
        topic = extracted_topic or (last_analysis or {}).get("topic") or context_state.get("active_topic")

        if last_analysis and not extracted_topic:
            counter = last_analysis.get("counterargument", {})
            summary = counter.get("summary", "")
            strategy = counter.get("rebuttal_strategy", "")
        elif topic:
            domain = nlu["domain"]
            kw_dicts = [{"word": w} for w in nlu["keywords"]]
            counter = self.pipeline.counter_generator.generate_counterargument(
                topic=topic,
                argument=raw_text,
                position=pos,
                domain=domain,
                keywords=kw_dicts
            )
            summary = counter.get("summary", "")
            strategy = counter.get("rebuttal_strategy", "")
            context_state["active_topic"] = topic
        else:
            if nlu["language"] == "hi":
                return (
                    "Kripya pehle koi debate topic ya argument batayein, tab main uska sateek counterargument de sakunga.",
                    context_state,
                    ["Suggest a debate topic", "AI in education should be adopted because it personalizes learning"]
                )
            return (
                "Please share a debate topic or argument first so I can generate a grounded counterargument for it.",
                context_state,
                ["Suggest a debate topic", "Counterargument for: Social media should be regulated"]
            )

        context_state["last_intent"] = "counterargument"
        if nlu["language"] == "hi":
            reply = f"**Vipaksh (Counterargument)**: {summary}\n\n**Bachav ki Ranneeti**: {strategy}"
        else:
            reply = f"**Counterargument ({counter.get('opposing_position', 'OPPOSING')})**: {summary}\n\n**Defense Strategy**: {strategy}"
        return reply, context_state, [
            "How can I defend against this?",
            "Suggest improvements for my argument",
            "Suggest a new debate topic"
        ]

    def _build_improvement(self, nlu: Dict[str, Any], context_state: Dict[str, Any]) -> Tuple[str, Dict[str, Any], List[str]]:
        last_analysis = context_state.get("last_analysis")
        if not last_analysis:
            msg = (
                "Pehle apna ek argument bolkar ya likhkar analyze karwayein, phir main usse mazboot banane ke tips dunga."
                if nlu["language"] == "hi"
                else "Share or speak an argument first so I can inspect its weaknesses and give targeted improvements."
            )
            return msg, context_state, ["Suggest a debate topic"]

        suggestions = last_analysis.get("suggestions") or []
        weaknesses = last_analysis.get("weaknesses") or []
        bullets = "\n".join(f"- {s}" for s in suggestions[:3])
        weak_line = weaknesses[0] if weaknesses else "Add concrete quantitative evidence and causal links."

        if nlu["language"] == "hi":
            reply = f"Aapke pichhle argument ko aur mazboot karne ke liye:\n- **Mukhya Kamzori**: {weak_line}\n{bullets}"
        else:
            reply = f"To strengthen your previous argument on **\"{last_analysis.get('topic', 'this topic')}\"**:\n- **Key Gap**: {weak_line}\n{bullets}"

        context_state["last_intent"] = "improve_argument"
        return reply, context_state, [
            "Give me a counterargument for that",
            "Explain my clarity score"
        ]

    def _build_explain_score(self, nlu: Dict[str, Any], context_state: Dict[str, Any]) -> Tuple[str, Dict[str, Any], List[str]]:
        last_analysis = context_state.get("last_analysis")
        if not last_analysis:
            msg = (
                "Abhi koi active analysis nahi hai. Pehle ek argument share karein."
                if nlu["language"] == "hi"
                else "There is no active argument analysis in this chat yet. Send an argument first to view its metric breakdown."
            )
            return msg, context_state, ["Suggest a debate topic"]

        rel = last_analysis["relevance"]
        clar = last_analysis["clarity"]
        sent = last_analysis["sentiment"]
        kw_list = ", ".join(k["word"] for k in last_analysis.get("keywords", [])[:4]) or "None"

        reply = (
            f"Breakdown for **\"{last_analysis.get('topic')}\"**:\n"
            f"- **Relevance ({rel['score']}%)**: {rel['rating']} (Cosine similarity: {rel.get('cosine_similarity', 0)}).\n"
            f"- **Clarity ({clar['score']}%)**: {clar['rating']} ({clar.get('grade_level', 'Standard readability')}).\n"
            f"- **Sentiment & Tone**: {sent['label']} ({sent['tone']}).\n"
            f"- **Extracted Keywords**: {kw_list}."
        )
        context_state["last_intent"] = "explain_score"
        return reply, context_state, [
            "How can I make it stronger?",
            "Give me a counterargument"
        ]

    def _build_compare_sides(self, raw_text: str, nlu: Dict[str, Any], context_state: Dict[str, Any]) -> Tuple[str, Dict[str, Any], List[str]]:
        _, extracted_topic = self._extract_position_and_topic(raw_text, context_state)
        topic = extracted_topic or context_state.get("active_topic") or CURATED_TOPICS[0]["topic"]
        matched = next((t for t in CURATED_TOPICS if topic.lower() in t["topic"].lower() or t["topic"].lower() in topic.lower()), None)

        if matched:
            reply = (
                f"Objective comparison for **\"{matched['topic']}\"**:\n"
                f"- **PRO Perspective**: {matched['pro_hint']}\n"
                f"- **CON Perspective**: {matched['con_hint']}\n"
                "You can also use the **Compare** page for full side-by-side TF-IDF vector scoring."
            )
        else:
            pro_counter = self.pipeline.counter_generator.generate_counterargument(
                topic=topic, argument=raw_text, position="CON", domain=nlu["domain"], keywords=[]
            )
            con_counter = self.pipeline.counter_generator.generate_counterargument(
                topic=topic, argument=raw_text, position="PRO", domain=nlu["domain"], keywords=[]
            )
            reply = (
                f"Balanced perspectives on **\"{topic}\"**:\n"
                f"- **PRO case**: {pro_counter.get('core_objections', ['Supports measurable benefits'])[0]}\n"
                f"- **CON case**: {con_counter.get('core_objections', ['Highlights risks and trade-offs'])[0]}"
            )
        context_state["active_topic"] = topic
        context_state["last_intent"] = "compare_sides"
        return reply, context_state, [
            "Suggest another topic",
            "Analyze my argument on this topic"
        ]

    def _build_followup(self, nlu: Dict[str, Any], context_state: Dict[str, Any]) -> Tuple[str, Dict[str, Any], List[str]]:
        last_intent = context_state.get("last_intent")
        if last_intent == "analyze_argument":
            return self._build_improvement(nlu, context_state)
        if last_intent == "counterargument":
            return self._build_improvement(nlu, context_state)
        if context_state.get("active_topic"):
            return self._build_compare_sides(context_state["active_topic"], nlu, context_state)
        return self._build_topic_suggestion(nlu["language"], context_state)

    def generate_response(
        self,
        raw_text: str,
        nlu: Dict[str, Any],
        context_state: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Run NLG to create context-aware response + speech-friendly TTS text."""
        context_state = dict(context_state or {})
        intent = nlu["intent"]
        lang = nlu["language"]
        analysis_snapshot = None

        if intent == "greeting":
            reply, followups = self._build_greeting(lang)
        elif intent == "goodbye":
            reply = (
                "Dhanyavaad! Jab bhi aapko debate practice karni ho, wapas aayein."
                if lang == "hi"
                else "Goodbye! Come back anytime you want to test or refine a debate argument."
            )
            followups = ["Suggest a debate topic"]
        elif intent == "help":
            reply, followups = self._build_help(lang)
        elif intent == "debate_topic_suggestion":
            reply, context_state, followups = self._build_topic_suggestion(lang, context_state)
        elif intent == "analyze_argument":
            reply, context_state, followups = self._run_argument_analysis(raw_text, nlu, context_state)
            la = context_state.get("last_analysis")
            if la:
                analysis_snapshot = {
                    "topic": la.get("topic"),
                    "position": la.get("position"),
                    "overall_score": la.get("overall_score"),
                    "overall_rating": la.get("overall_rating"),
                    "relevance_score": la.get("relevance", {}).get("score"),
                    "clarity_score": la.get("clarity", {}).get("score"),
                    "strength_score": la.get("argument_strength", {}).get("score")
                }
        elif intent == "counterargument":
            reply, context_state, followups = self._build_counterargument(raw_text, nlu, context_state)
        elif intent == "improve_argument":
            reply, context_state, followups = self._build_improvement(nlu, context_state)
        elif intent == "explain_score":
            reply, context_state, followups = self._build_explain_score(nlu, context_state)
        elif intent == "compare_sides":
            reply, context_state, followups = self._build_compare_sides(raw_text, nlu, context_state)
        elif intent == "follow_up":
            reply, context_state, followups = self._build_followup(nlu, context_state)
        elif intent == "unknown":
            reply = (
                "Mujhe aapka prashn samajh nahi aaya. Kripya koi debate argument bolein ya 'Suggest a debate topic' poochein."
                if lang == "hi"
                else "I couldn't identify a clear debate query from that input. Try speaking a debate argument, asking for a counterargument, or requesting a topic suggestion."
            )
            followups = ["Suggest a debate topic", "What can you do?"]
        else:
            # General debate query: ground response in detected domain & keywords without hallucinating
            kws = ", ".join(nlu["keywords"][:4]) if nlu["keywords"] else "debate reasoning"
            reply = (
                f"Is vishay ({nlu['domain']}, mukhya shabd: {kws}) par agar aap apna paksh ya argument likhein, "
                f"toh main uska score aur counterargument de sakta hoon."
                if lang == "hi"
                else (
                    f"I detected the **{nlu['domain']}** domain (keywords: {kws}). "
                    "Share a fuller claim with your reasoning (e.g., why you support or oppose it), and I will score its clarity, relevance, and generate a counterargument."
                )
            )
            followups = [
                f"Compare both sides on {kws}",
                "Suggest a debate topic",
                "What can you do?"
            ]

        return {
            "reply": reply,
            "tts_text": self._clean_for_tts(reply),
            "updated_context": context_state,
            "analysis_snapshot": analysis_snapshot,
            "suggested_followups": followups
        }
