import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Send, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Target, 
  BookOpen, 
  ShieldAlert, 
  Lightbulb, 
  Copy, 
  Check, 
  ArrowLeft,
  Sliders,
  TrendingUp,
  Tag,
  Zap
} from 'lucide-react';
import { analyzeArgument } from '../services/api';
import ScoreMeter from '../components/ScoreMeter';
import MetricCard from '../components/MetricCard';
import KeywordBadge from '../components/KeywordBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import TopicBrowser from '../components/TopicBrowser';
import { DEBATE_TOPICS } from '../data/topicsData';

export default function Analyzer({ preloadDebate, setPreloadDebate }) {
  const [topic, setTopic] = useState('');
  const [argument, setArgument] = useState('');
  const [position, setPosition] = useState('PRO');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preloadDebate) {
      setTopic(preloadDebate.topic || '');
      setArgument(preloadDebate.argument || '');
      setPosition(preloadDebate.position || 'PRO');
      if (setPreloadDebate) setPreloadDebate(null);
    }
  }, [preloadDebate, setPreloadDebate]);

  const wordCount = argument.trim() ? argument.trim().split(/\s+/).length : 0;
  const charCount = argument.length;

  // Find matching preset for topic if any
  const matchedTopicData = DEBATE_TOPICS.find(
    (t) => t.topic.toLowerCase() === topic.trim().toLowerCase()
  );

  const handleSelectFromBrowser = (selected) => {
    if (selected.topic) setTopic(selected.topic);
    if (selected.argument) setArgument(selected.argument);
    if (selected.position) setPosition(selected.position);
    setError(null);
  };

  const handleInsertSample = (pos) => {
    if (!matchedTopicData) return;
    setPosition(pos);
    setArgument(pos === 'PRO' ? matchedTopicData.pro_argument : matchedTopicData.con_argument);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please provide a debate topic.');
      return;
    }
    if (!argument.trim()) {
      setError('Please provide an argument to analyze.');
      return;
    }
    if (wordCount < 3) {
      setError('Argument must contain at least 3 words for meaningful NLP analysis.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const data = await analyzeArgument({ topic, argument, position });
      setResult(data);
      setTimeout(() => {
        const el = document.getElementById('analysis-results-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError(err.message || 'Failed to analyze debate argument.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setTopic('');
    setArgument('');
    setPosition('PRO');
    setResult(null);
    setError(null);
  };

  const handleCopySummary = () => {
    if (!result) return;
    const summary = `
[AI DEBATE Analysis - NLP Report]
Topic: ${result.topic}
Position: ${result.position}
Overall Score: ${result.overall_score}/100 (${result.overall_rating})

- Relevance: ${result.relevance?.score}/100 (${result.relevance?.rating})
- Clarity: ${result.clarity?.score}/100 (${result.clarity?.grade_level})
- Argument Strength: ${result.argument_strength?.score}/100 (${result.argument_strength?.rating})
- Sentiment: ${result.sentiment?.label} (${result.sentiment?.tone})

Top Keywords: ${result.keywords?.map(k => k.word).join(', ')}
Primary Topic Domain: ${result.topics?.primary_domain}

Strengths:
${result.strengths?.map(s => `• ${s}`).join('\n')}

Weaknesses:
${result.weaknesses?.map(w => `• ${w}`).join('\n')}

Counterargument:
${result.counterargument?.summary}
    `.trim();

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 transition-colors">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-semibold liquid-glass-subtle text-purple-700 dark:text-purple-200 border border-purple-300/40 dark:border-purple-400/20 mb-3 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-pink-400" />
          <span>Natural Language Debate Processor</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Debate Argument Analyzer
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-purple-200/70">
          Enter your topic, choose your stance (PRO or CON), and receive an objective, NLP-computed evaluation.
        </p>
      </div>

      {/* Curated Topic Library Browser Drawer */}
      <TopicBrowser onSelectTopic={handleSelectFromBrowser} />

      {/* Error Alert */}
      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      {/* Input Form with Liquid Glass */}
      <div className="liquid-glass rounded-3xl p-6 sm:p-8 transition-colors border border-purple-200/70 dark:border-purple-500/20 card-depth-glow">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Debate Topic */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="topic-input" className="block text-sm font-bold text-slate-800 dark:text-white">
                Debate Topic <span className="text-pink-500 dark:text-pink-400">*</span>
              </label>
              <span className="text-xs text-slate-400 dark:text-purple-300/60">e.g. "Should AI be used in education?"</span>
            </div>
            <input
              id="topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter the central debate resolution or question..."
              className="w-full px-4 py-3 rounded-2xl liquid-glass-subtle text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-purple-300/40 focus:outline-none focus:ring-2 focus:ring-purple-500/40 text-sm transition-all border border-purple-200/60 dark:border-purple-500/20"
              required
            />
          </div>

          {/* Position Selector */}
          <div>
            <label className="block text-sm font-bold text-slate-800 dark:text-white mb-2">
              Your Position <span className="text-pink-500 dark:text-pink-400">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4 max-w-md">
              {/* PRO Option */}
              <button
                type="button"
                onClick={() => setPosition('PRO')}
                className={`py-3 px-4 rounded-2xl text-sm font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                  position === 'PRO'
                    ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 text-white shadow-lg shadow-purple-500/30 ring-2 ring-white/30'
                    : 'liquid-glass-subtle text-slate-700 dark:text-purple-200/80 hover:bg-purple-100/50 dark:hover:bg-white/10'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${position === 'PRO' ? 'bg-white' : 'bg-emerald-500'}`} />
                <span>PRO (In Favor)</span>
              </button>

              {/* CON Option */}
              <button
                type="button"
                onClick={() => setPosition('CON')}
                className={`py-3 px-4 rounded-2xl text-sm font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                  position === 'CON'
                    ? 'bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 text-white shadow-lg shadow-pink-500/30 ring-2 ring-white/30'
                    : 'liquid-glass-subtle text-slate-700 dark:text-purple-200/80 hover:bg-rose-100/50 dark:hover:bg-white/10'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${position === 'CON' ? 'bg-white' : 'bg-rose-500'}`} />
                <span>CON (Opposing)</span>
              </button>
            </div>
          </div>

          {/* Argument Textarea */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="argument-input" className="block text-sm font-bold text-slate-800 dark:text-white">
                Your Argument <span className="text-pink-500 dark:text-pink-400">*</span>
              </label>

              <div className="flex items-center space-x-3">
                {/* Instant sample inserter if matching topic */}
                {matchedTopicData && (
                  <div className="hidden sm:flex items-center space-x-1.5 text-xs">
                    <span className="text-slate-500 dark:text-purple-300/60">Insert argument:</span>
                    <button
                      type="button"
                      onClick={() => handleInsertSample('PRO')}
                      className="px-2.5 py-0.5 rounded-md bg-purple-500/15 dark:bg-purple-500/25 text-purple-700 dark:text-purple-200 text-[11px] font-bold hover:bg-purple-500/30 border border-purple-300/50 dark:border-purple-400/30 transition-colors"
                    >
                      PRO
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSample('CON')}
                      className="px-2.5 py-0.5 rounded-md bg-pink-500/15 dark:bg-pink-500/25 text-pink-700 dark:text-pink-200 text-[11px] font-bold hover:bg-pink-500/30 border border-pink-300/50 dark:border-pink-400/30 transition-colors"
                    >
                      CON
                    </button>
                  </div>
                )}
                <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-purple-300/70 font-mono">
                  <span>{wordCount} words</span>
                  <span>•</span>
                  <span>{charCount} chars</span>
                </div>
              </div>
            </div>
            <textarea
              id="argument-input"
              rows={5}
              value={argument}
              onChange={(e) => setArgument(e.target.value)}
              placeholder="State your main claims, empirical rationale, evidence, and logical derivations..."
              className="w-full px-4 py-3 rounded-2xl liquid-glass-subtle text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-purple-300/40 focus:outline-none focus:ring-2 focus:ring-purple-500/40 text-sm transition-all leading-relaxed border border-purple-200/60 dark:border-purple-500/20"
              required
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-500 dark:text-purple-300/70 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Form</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-sm text-white shadow-xl transition-all flex items-center justify-center space-x-2 ring-1 ring-white/25 cursor-pointer ${
                loading
                  ? 'bg-purple-400 dark:bg-purple-800 cursor-not-allowed opacity-80'
                  : 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-purple-600/30 hover:scale-[1.02]'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Analyzing with NLP...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-pink-200" />
                  <span>Analyze Argument</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Loading State Spinner */}
      {loading && <LoadingSpinner />}

      {/* Results View */}
      {result && !loading && (
        <section id="analysis-results-section" className="space-y-8 pt-4">
          {/* Results Header Card */}
          <div className="liquid-glass rounded-3xl p-6 sm:p-8 transition-colors border border-purple-200/70 dark:border-purple-500/20 card-depth-glow">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              {/* Left: Overall Score Radial Meter */}
              <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                <ScoreMeter
                  score={result.overall_score}
                  size={130}
                  strokeWidth={12}
                  label="Overall Quality"
                  subtitle={result.overall_rating}
                />
                <div>
                  <div className="flex items-center space-x-2 mb-1 justify-center sm:justify-start">
                    <span className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-purple-300/70">
                      Topic Resolution
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      result.position === 'PRO' ? 'bg-purple-500/20 text-purple-800 dark:text-purple-200 border border-purple-400/30' : 'bg-pink-500/20 text-pink-800 dark:text-pink-200 border border-pink-400/30'
                    }`}>
                      {result.position}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-2">
                    {result.topic}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-purple-200/80 max-w-md line-clamp-2 italic">
                    "{result.argument}"
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-purple-300/70">
                    <span className="px-2.5 py-1 liquid-glass-subtle rounded-lg font-mono">
                      {result.pipeline_meta?.word_count || wordCount} words
                    </span>
                    <span className="px-2.5 py-1 liquid-glass-subtle rounded-lg font-mono">
                      {result.pipeline_meta?.sentence_count || 1} sentences
                    </span>
                    <span className="px-2.5 py-1 liquid-glass-subtle rounded-lg font-mono">
                      Domain: {result.topics?.primary_domain}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Copy & Actions */}
              <div className="flex flex-col gap-2 shrink-0">
                <button
                  onClick={handleCopySummary}
                  className="px-4 py-2.5 rounded-xl liquid-glass liquid-glass-interactive text-slate-700 dark:text-purple-200 hover:text-slate-950 dark:hover:text-white text-xs font-semibold flex items-center justify-center space-x-2 transition-all shadow-xs cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-700 dark:text-emerald-300">Report Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-purple-600 dark:text-purple-300" />
                      <span>Copy Full Report</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 4 Core Quantitative Dimension Cards */}
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-purple-600 dark:text-pink-400" />
              <span>Core NLP Dimension Rubrics</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* 1. Relevance Card */}
              <MetricCard
                title="Topical Relevance"
                icon={Target}
                score={result.relevance?.score}
                rating={result.relevance?.rating}
                accent="purple"
                explanation={result.relevance?.explanation}
                details={[
                  { label: "Cosine Sim", value: `${(result.relevance?.cosine_similarity * 100).toFixed(0)}%` },
                  { label: "Term Overlap", value: `${(result.relevance?.keyword_overlap_ratio * 100).toFixed(0)}%` }
                ]}
              />

              {/* 2. Clarity & Readability Card */}
              <MetricCard
                title="Syntactic Clarity"
                icon={BookOpen}
                score={result.clarity?.score}
                rating={result.clarity?.rating}
                accent="indigo"
                explanation={result.clarity?.explanation}
                details={[
                  { label: "Reading Ease", value: `${result.clarity?.reading_ease || 0}/100` },
                  { label: "Level", value: result.clarity?.grade_level?.split('(')[0] || 'Standard' }
                ]}
              />

              {/* 3. Argument Strength Card */}
              <MetricCard
                title="Argument Strength"
                icon={Scale}
                score={result.argument_strength?.score}
                rating={result.argument_strength?.rating}
                accent="emerald"
                explanation={
                  result.argument_strength?.evidence_score > 30 
                    ? "Substantiated with empirical and causal reasoning markers."
                    : "Plausible claim that would benefit from more concrete evidentiary derivation."
                }
                details={[
                  { label: "Logic Score", value: `${result.argument_strength?.logic_score || 0}%` },
                  { label: "Evidence Score", value: `${result.argument_strength?.evidence_score || 0}%` }
                ]}
              />

              {/* 4. Sentiment & Tone Card */}
              <MetricCard
                title="Sentiment & Tone"
                icon={TrendingUp}
                score={result.sentiment?.polarity_percentage}
                rating={result.sentiment?.label}
                accent="amber"
                explanation={result.sentiment?.explanation}
                details={[
                  { label: "Rhetorical Tone", value: result.sentiment?.tone || "Analytical" },
                  { label: "Polarity", value: `${result.sentiment?.compound > 0 ? '+' : ''}${result.sentiment?.compound}` }
                ]}
              />
            </div>
          </div>

          {/* Keywords & Topic Domains Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Keywords */}
            <div className="liquid-glass rounded-3xl p-6 transition-colors border border-purple-200/70 dark:border-purple-500/20 card-depth-glow">
              <div className="flex items-center space-x-2 mb-3">
                <Tag className="w-4 h-4 text-purple-600 dark:text-pink-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Extracted Keyphrases (TF-IDF)</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-purple-300/70 mb-4">
                High-importance N-grams and content entities identified by lexical frequency and Part-of-Speech tagging.
              </p>
              <div className="flex flex-wrap gap-2">
                {result.keywords && result.keywords.length > 0 ? (
                  result.keywords.map((kw, i) => (
                    <KeywordBadge
                      key={i}
                      word={kw.word}
                      score={kw.score}
                      category={kw.category}
                      isBigram={kw.is_bigram}
                    />
                  ))
                ) : (
                  <span className="text-xs text-slate-400 dark:text-purple-300/50">No distinctive keywords detected.</span>
                )}
              </div>
            </div>

            {/* Topics & Domain Classification */}
            <div className="liquid-glass rounded-3xl p-6 transition-colors border border-purple-200/70 dark:border-purple-500/20 card-depth-glow">
              <div className="flex items-center space-x-2 mb-3">
                <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Domain & Topical Themes</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-purple-300/70 mb-4">
                Identified semantic domain category alongside contextual sub-topics.
              </p>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-2xl liquid-glass-subtle text-xs border border-purple-200/50 dark:border-purple-500/15">
                  <span className="text-slate-600 dark:text-purple-300/70 font-medium">Primary Domain:</span>
                  <span className="font-bold text-purple-800 dark:text-purple-200 bg-purple-500/15 dark:bg-purple-500/20 border border-purple-400/30 px-2.5 py-1 rounded-lg">
                    {result.topics?.primary_domain} ({result.topics?.confidence}%)
                  </span>
                </div>

                {result.topics?.secondary_domain && (
                  <div className="flex items-center justify-between p-3 rounded-2xl liquid-glass-subtle text-xs border border-purple-200/50 dark:border-purple-500/15">
                    <span className="text-slate-600 dark:text-purple-300/70 font-medium">Secondary Domain:</span>
                    <span className="font-semibold text-slate-800 dark:text-purple-200">
                      {result.topics?.secondary_domain}
                    </span>
                  </div>
                )}

                {result.topics?.subtopics && result.topics.subtopics.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-purple-300/60 uppercase tracking-wider block mb-2">
                      Contextual Subtopics
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.topics.subtopics.map((st, i) => (
                        <span key={i} className="px-2.5 py-1 liquid-glass-subtle text-purple-700 dark:text-pink-300 text-xs font-medium rounded-lg border border-purple-200 dark:border-purple-500/15">
                          #{st}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses Split Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="liquid-glass rounded-3xl p-6 ring-1 ring-emerald-500/30 transition-colors border border-purple-200/70 dark:border-purple-500/20 card-depth-glow">
              <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 mb-3">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Argument Strengths</h3>
              </div>
              <ul className="space-y-2.5">
                {result.strengths && result.strengths.map((str, i) => (
                  <li key={i} className="flex items-start space-x-2.5 text-xs text-slate-700 dark:text-purple-200/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 mt-1.5 shrink-0" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="liquid-glass rounded-3xl p-6 ring-1 ring-amber-500/30 transition-colors border border-purple-200/70 dark:border-purple-500/20 card-depth-glow">
              <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 mb-3">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Vulnerabilities & Weaknesses</h3>
              </div>
              <ul className="space-y-2.5">
                {result.weaknesses && result.weaknesses.map((weak, i) => (
                  <li key={i} className="flex items-start space-x-2.5 text-xs text-slate-700 dark:text-purple-200/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400 mt-1.5 shrink-0" />
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Counterargument Card with Iridescent Glass Glow */}
          <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-purple-300/40 dark:border-purple-500/30 bg-gradient-to-br from-[#1a082b] via-[#260e3d] to-[#150724] backdrop-blur-2xl transition-colors">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-pink-400" />
                <h3 className="font-bold text-base text-white">
                  Synthesized Counterargument ({result.counterargument?.opposing_position} Perspective)
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-400/30 backdrop-blur-xs">
                Opposing Angle
              </span>
            </div>

            <p className="text-sm text-purple-100 leading-relaxed mb-6 font-serif italic border-l-2 border-pink-500/80 pl-4 py-1">
              "{result.counterargument?.summary}"
            </p>

            {/* Core Objections */}
            {result.counterargument?.core_objections && (
              <div className="mb-6 space-y-2">
                <span className="text-xs font-bold text-purple-300/70 uppercase tracking-wider block">
                  Anticipated Opposing Derivations:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {result.counterargument.core_objections.map((obj, i) => (
                    <div key={i} className="bg-purple-950/40 backdrop-blur-xs p-3 rounded-2xl border border-purple-500/20 text-purple-200">
                      • {obj}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rebuttal Strategy */}
            {result.counterargument?.rebuttal_strategy && (
              <div className="bg-purple-900/30 backdrop-blur-xs border border-purple-400/25 rounded-2xl p-4 text-xs text-purple-200">
                <span className="font-bold text-white block mb-1">Recommended Defense Strategy:</span>
                {result.counterargument.rebuttal_strategy}
              </div>
            )}
          </div>

          {/* Actionable Improvement Suggestions */}
          <div className="liquid-glass rounded-3xl p-6 sm:p-8 transition-colors border border-purple-200/70 dark:border-purple-500/20 card-depth-glow">
            <div className="flex items-center space-x-2 text-purple-700 dark:text-pink-400 mb-4">
              <Lightbulb className="w-5 h-5 text-purple-600 dark:text-pink-400" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">NLP-Generated Improvement Suggestions</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.suggestions && result.suggestions.map((sug, i) => (
                <div key={i} className="liquid-glass-subtle p-4 rounded-2xl text-xs text-slate-700 dark:text-purple-200/90 leading-relaxed flex items-start space-x-2.5 border border-purple-200/60 dark:border-purple-500/15">
                  <span className="w-5 h-5 rounded-full bg-purple-500/15 dark:bg-purple-500/25 text-purple-800 dark:text-pink-300 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 ring-1 ring-purple-400/30">
                    {i + 1}
                  </span>
                  <span>{sug}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
