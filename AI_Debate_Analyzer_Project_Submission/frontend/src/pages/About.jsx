import React from 'react';
import { 
  Brain, 
  Layers, 
  Scale, 
  Sparkles, 
  BookOpen, 
  ShieldCheck, 
  Database, 
  Code, 
  CheckCircle2, 
  FileText,
  Sliders,
  Cpu,
  Zap
} from 'lucide-react';

const PIPELINE_STAGES = [
  {
    step: "01",
    title: "Input Ingestion & Normalization",
    tech: "Regex & Contraction Expansion",
    desc: "Strips noisy formatting, standardizes whitespace, and expands colloquial contractions (e.g. 'can't' → 'cannot') to establish clean textual tokens."
  },
  {
    step: "02",
    title: "Sentence & Word Tokenization",
    tech: "NLTK sent_tokenize & word_tokenize",
    desc: "Segments unstructured paragraphs into discrete grammatical clauses and words, preserving acronyms and numerical indicators."
  },
  {
    step: "03",
    title: "Stop-Word Filtering & Lemmatization",
    tech: "NLTK WordNetLemmatizer & pos_tag",
    desc: "Removes syntactic filler words while tagging lexical parts of speech (nouns, verbs, adjectives). Lemmatizes words to canonical dictionary forms based on POS context."
  },
  {
    step: "04",
    title: "Sentiment & Tone Intensity",
    tech: "NLTK VADER Lexicon",
    desc: "Evaluates positive, negative, and neutral polarity scores alongside rhetorical tone (Analytical, Assertive, Cautious, Impassioned) and subjectivity."
  },
  {
    step: "05",
    title: "TF-IDF Keyword & Keyphrase Extraction",
    tech: "Scikit-Learn TfidfVectorizer",
    desc: "Extracts high-importance unigrams and bigrams weighted by term frequency and inverse document frequency, categorizing them into core entities and modifiers."
  },
  {
    step: "06",
    title: "Domain Topic Identification",
    tech: "Semantic Lexicons & Cosine Intersection",
    desc: "Classifies the argument across 8 debate domains (Technology, Education, Ethics, Economy, Healthcare, Law, Environment, Rights) and derives subtopics."
  },
  {
    step: "07",
    title: "Relevance & Semantic Overlap",
    tech: "TF-IDF Vector Cosine Similarity",
    desc: "Measures cosine distance and stem coverage between topic resolution and argument claims, highlighting addressed vs unaddressed concepts."
  },
  {
    step: "08",
    title: "Syntactic Clarity & Readability",
    tech: "Flesch Reading Ease & Flesch-Kincaid Grade",
    desc: "Computes readability formulas, syllable-per-word ratios, sentence length variance, and discourse transition markers to determine clarity."
  },
  {
    step: "09",
    title: "Argument Strength & Empirical Logic",
    tech: "Linguistic Heuristics & Causal Markers",
    desc: "Scans for quantitative citations, causal connectors ('because', 'results in'), stance consistency, and absolutes vs nuanced qualifiers."
  },
  {
    step: "10",
    title: "Counterargument Synthesis & Feedback",
    tech: "Context-Aware Rebuttal Engine",
    desc: "Formulates intellectually rigorous counterpoints representing the opposing stance (PRO/CON) and generates actionable suggestions."
  }
];

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-12 transition-colors">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-semibold liquid-glass-subtle text-purple-700 dark:text-purple-200 border border-purple-300 dark:border-purple-400/25 mb-3 shadow-sm">
          <BookOpen className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" />
          <span>System Architecture & Linguistic Science</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          About AI DEBATE
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-purple-200/70 leading-relaxed">
          AI DEBATE is a full-stack, objective reasoning platform engineered to evaluate debate arguments using computational linguistics and Natural Language Processing.
        </p>
      </div>

      {/* Non-Partisanship Philosophy with Liquid Glass Sheen */}
      <div className="relative overflow-hidden rounded-3xl p-8 text-white shadow-2xl border border-purple-500/30 bg-gradient-to-br from-[#1a082b]/90 via-[#280e3d]/90 to-[#120621]/90 backdrop-blur-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex items-center space-x-3 mb-4">
          <ShieldCheck className="w-7 h-7 text-pink-400" />
          <h2 className="text-xl font-bold text-white">The Non-Partisan Philosophy</h2>
        </div>
        <p className="relative z-10 text-sm text-purple-100 leading-relaxed">
          Traditional debate discussions often suffer from subjective bias, partisan confirmation traps, or rhetoric trumping evidence. AI DEBATE does <strong>not</strong> declare a political winner or favor any specific ideology. Instead, arguments are evaluated strictly through empirical linguistic rubrics: syntactic clarity, topical relevance, causal connectivity, and evidentiary substantiation.
        </p>
      </div>

      {/* 10-Stage NLP Pipeline */}
      <div>
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-pink-500 dark:text-pink-400 block mb-1">
            Real NLP Execution
          </span>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            The 10-Stage NLP Pipeline
          </h2>
          <p className="text-xs text-slate-600 dark:text-purple-300/70 mt-1 max-w-xl mx-auto">
            Every debate submission passes through an automated multi-stage computational pipeline without hardcoded results.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PIPELINE_STAGES.map((s, idx) => (
            <div
              key={idx}
              className="liquid-glass liquid-glass-interactive rounded-3xl p-5 flex items-start space-x-4 border border-purple-200/70 dark:border-purple-500/20"
            >
              <div className="w-10 h-10 rounded-2xl liquid-glass-subtle text-pink-600 dark:text-pink-300 font-mono font-bold flex items-center justify-center shrink-0 text-sm ring-1 ring-purple-200 dark:ring-purple-400/30 border border-purple-200 dark:border-purple-500/20">
                {s.step}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">{s.title}</h3>
                </div>
                <span className="inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-semibold liquid-glass-subtle text-purple-800 dark:text-purple-200 mb-2 border border-purple-200 dark:border-purple-500/15">
                  {s.tech}
                </span>
                <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Technology Stack Grid with Frosted Glass Container */}
      <div className="liquid-glass rounded-3xl p-8 transition-colors border border-purple-200/70 dark:border-purple-500/20">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center space-x-2">
          <Cpu className="w-5 h-5 text-pink-500 dark:text-pink-400" />
          <span>Technology Stack</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">Frontend</span>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">React.js & Tailwind CSS</h4>
            <p className="text-xs text-slate-600 dark:text-purple-200/70 leading-relaxed">
              Reactive single-page application with modular components, dynamic SVG score gauges, liquid glassmorphism, and mobile-first responsive styling.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-pink-700 dark:text-pink-300">Backend API</span>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Python Flask REST API</h4>
            <p className="text-xs text-slate-600 dark:text-purple-200/70 leading-relaxed">
              Lightweight, modular REST architecture with CORS support, input validation schemas, and route blueprints.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">NLP Libraries</span>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">NLTK & Scikit-Learn</h4>
            <p className="text-xs text-slate-600 dark:text-purple-200/70 leading-relaxed">
              Tokenization, POS tagging, WordNet lemmatization, VADER sentiment, and TF-IDF cosine similarity calculations.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Database</span>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">MongoDB with PyMongo</h4>
            <p className="text-xs text-slate-600 dark:text-purple-200/70 leading-relaxed">
              Document store preserving debate topics, structured scores, keywords, and comparisons with graceful fallback capability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
