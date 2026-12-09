import React, { useState } from 'react';
import { 
  GitCompare, 
  Scale, 
  Sparkles, 
  RotateCcw, 
  CheckCircle2, 
  BookOpen, 
  Target, 
  TrendingUp, 
  Layers, 
  ShieldCheck, 
  ArrowRight,
  Zap
} from 'lucide-react';
import { compareArguments } from '../services/api';
import ScoreMeter from '../components/ScoreMeter';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import TopicBrowser from '../components/TopicBrowser';
import { DEBATE_TOPICS } from '../data/topicsData';

export default function Compare() {
  const [topic, setTopic] = useState('');
  const [proArgument, setProArgument] = useState('');
  const [conArgument, setConArgument] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleSelectFromBrowser = (selected) => {
    if (selected.topic) setTopic(selected.topic);
    if (selected.proArgument) setProArgument(selected.proArgument);
    if (selected.conArgument) setConArgument(selected.conArgument);
    setError(null);
  };

  const handleLoadPreset = (preset) => {
    setTopic(preset.topic);
    setProArgument(preset.pro_argument || preset.pro);
    setConArgument(preset.con_argument || preset.con);
    setError(null);
  };

  const handleClear = () => {
    setTopic('');
    setProArgument('');
    setConArgument('');
    setResult(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please provide a debate topic.');
      return;
    }
    if (!proArgument.trim()) {
      setError('Please enter the PRO argument.');
      return;
    }
    if (!conArgument.trim()) {
      setError('Please enter the CON argument.');
      return;
    }
    if (proArgument.trim().split(/\s+/).length < 3) {
      setError('PRO argument is too brief (minimum 3 words).');
      return;
    }
    if (conArgument.trim().split(/\s+/).length < 3) {
      setError('CON argument is too brief (minimum 3 words).');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const data = await compareArguments({ topic, proArgument, conArgument });
      setResult(data);
      setTimeout(() => {
        const el = document.getElementById('comparison-results-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError(err.message || 'Failed to compare debate arguments.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 transition-colors">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-semibold liquid-glass-subtle text-purple-700 dark:text-purple-200 border border-purple-300 dark:border-purple-400/25 mb-3 shadow-sm">
          <GitCompare className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" />
          <span>Side-by-Side Argument Evaluation</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Compare PRO vs CON Arguments
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-purple-200/70">
          Contrast opposing perspectives on the same topic. Compare relevance, clarity, empirical support, and semantic similarity with complete objectivity.
        </p>
      </div>

      {/* Curated Topic Library Browser Drawer (Compare Mode) */}
      <TopicBrowser onSelectTopic={handleSelectFromBrowser} isCompareMode={true} />

      {/* Preset Quick Chips */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-slate-500 dark:text-purple-300/60 font-medium">Quick debate presets:</span>
        {DEBATE_TOPICS.slice(0, 5).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleLoadPreset(p)}
            className="text-xs liquid-glass liquid-glass-interactive text-purple-700 dark:text-purple-200 hover:text-purple-900 dark:hover:text-white font-semibold px-3 py-1.5 rounded-xl transition-all shadow-sm border border-purple-200 dark:border-purple-500/20"
          >
            {p.topic.split('?')[0].replace(/^(should|is|will)\s+/i, '')}
          </button>
        ))}
      </div>

      {/* Error Alert */}
      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      {/* Comparison Form */}
      <div className="liquid-glass rounded-3xl p-6 sm:p-8 transition-colors border border-purple-200/70 dark:border-purple-500/25">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Topic */}
          <div>
            <label htmlFor="compare-topic-input" className="block text-sm font-bold text-slate-900 dark:text-white mb-2">
              Debate Topic <span className="text-pink-500 dark:text-pink-400">*</span>
            </label>
            <input
              id="compare-topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Should AI be used in education?"
              className="w-full px-4 py-3 rounded-2xl bg-white/70 dark:bg-purple-950/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-purple-300/40 focus:outline-none focus:ring-2 focus:ring-purple-400/50 text-sm transition-all border border-purple-200 dark:border-purple-500/20"
              required
            />
          </div>

          {/* Dual Textareas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* PRO Column */}
            <div className="liquid-glass-subtle rounded-2xl p-4 sm:p-5 ring-1 ring-purple-500/30 border border-purple-200/80 dark:border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 dark:bg-purple-500/25 text-purple-800 dark:text-purple-200 border border-purple-300 dark:border-purple-400/30">
                  <span className="w-2 h-2 rounded-full bg-purple-500 dark:bg-purple-400" />
                  <span>PRO Argument (Supporting)</span>
                </span>
                <span className="text-xs text-slate-500 dark:text-purple-300/70 font-mono">
                  {proArgument.trim() ? proArgument.trim().split(/\s+/).length : 0} words
                </span>
              </div>
              <textarea
                rows={5}
                value={proArgument}
                onChange={(e) => setProArgument(e.target.value)}
                placeholder="Enter affirmative position claims, benefits, and evidence..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-purple-300/40 focus:outline-none focus:ring-2 focus:ring-purple-400/50 text-sm transition-all"
                required
              />
            </div>

            {/* CON Column */}
            <div className="liquid-glass-subtle rounded-2xl p-4 sm:p-5 ring-1 ring-pink-500/30 border border-pink-200/80 dark:border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-100 dark:bg-pink-500/25 text-pink-800 dark:text-pink-200 border border-pink-300 dark:border-pink-400/30">
                  <span className="w-2 h-2 rounded-full bg-pink-500 dark:bg-pink-400" />
                  <span>CON Argument (Opposing)</span>
                </span>
                <span className="text-xs text-slate-500 dark:text-purple-300/70 font-mono">
                  {conArgument.trim() ? conArgument.trim().split(/\s+/).length : 0} words
                </span>
              </div>
              <textarea
                rows={5}
                value={conArgument}
                onChange={(e) => setConArgument(e.target.value)}
                placeholder="Enter counter-claims, risks, objections, and caveats..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-purple-950/40 border border-pink-200 dark:border-purple-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-purple-300/40 focus:outline-none focus:ring-2 focus:ring-pink-400/50 text-sm transition-all"
                required
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-500 dark:text-purple-300/70 hover:text-slate-800 dark:hover:text-white transition-colors flex items-center justify-center space-x-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-sm text-white shadow-xl transition-all flex items-center justify-center space-x-2 ring-1 ring-white/20 ${
                loading
                  ? 'bg-purple-800 cursor-not-allowed opacity-80'
                  : 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-purple-600/30 hover:scale-[1.02]'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Evaluating Both Arguments...</span>
                </>
              ) : (
                <>
                  <GitCompare className="w-4 h-4 text-pink-200" />
                  <span>Compare Arguments</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Loading Spinner */}
      {loading && <LoadingSpinner title="Comparing Arguments Side-by-Side..." />}

      {/* Comparison Results */}
      {result && !loading && (
        <section id="comparison-results-section" className="space-y-8 pt-4">
          {/* Similarity & Topic Card */}
          <div className="liquid-glass rounded-3xl p-6 sm:p-8 transition-colors border border-purple-200/70 dark:border-purple-500/25">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300/70 block mb-1">
                  Debate Comparison Synthesis
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-2">
                  {result.topic}
                </h2>
                <p className="text-xs text-slate-600 dark:text-purple-200/80 max-w-xl leading-relaxed">
                  {result.comparison?.similarity_description}
                </p>
              </div>

              {/* Semantic Similarity Gauge */}
              <div className="liquid-glass-subtle rounded-2xl p-4 text-center shrink-0 min-w-[200px] ring-1 ring-purple-500/30 border border-purple-200/80 dark:border-purple-500/20">
                <span className="text-xs font-bold text-slate-500 dark:text-purple-300/70 uppercase tracking-wider block mb-1">
                  Vector Similarity
                </span>
                <span className="text-3xl font-black text-pink-500 dark:text-pink-400 drop-shadow-sm">
                  {result.comparison?.similarity_score}%
                </span>
                <span className="text-xs text-slate-500 dark:text-purple-300/60 block mt-1">
                  TF-IDF Cosine Overlap
                </span>
              </div>
            </div>
          </div>

          {/* Metric Comparison Table with Liquid Glass Styling */}
          <div className="liquid-glass rounded-3xl p-6 sm:p-8 overflow-hidden transition-colors border border-purple-200/70 dark:border-purple-500/25">
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4 flex items-center space-x-2">
              <Scale className="w-4 h-4 text-pink-500 dark:text-pink-400" />
              <span>Head-to-Head Metric Comparison</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-purple-200 dark:border-purple-500/20 text-xs text-slate-600 dark:text-purple-300/70 uppercase font-semibold">
                    <th className="py-3 px-4">Evaluation Dimension</th>
                    <th className="py-3 px-4 text-purple-800 dark:text-purple-200 bg-purple-100/70 dark:bg-purple-500/15 rounded-t-xl">PRO Stance</th>
                    <th className="py-3 px-4 text-pink-800 dark:text-pink-200 bg-pink-100/70 dark:bg-pink-500/15 rounded-t-xl">CON Stance</th>
                    <th className="py-3 px-4">Differential</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-100 dark:divide-purple-500/15 text-sm text-slate-700 dark:text-purple-100">
                  {/* Overall Quality */}
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">Overall Quality</td>
                    <td className="py-3.5 px-4 bg-purple-50 dark:bg-purple-500/10 font-bold text-purple-700 dark:text-purple-300">
                      {result.comparison?.metrics_comparison?.overall_score?.pro}/100
                    </td>
                    <td className="py-3.5 px-4 bg-pink-50 dark:bg-pink-500/10 font-bold text-pink-700 dark:text-pink-300">
                      {result.comparison?.metrics_comparison?.overall_score?.con}/100
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 dark:text-purple-300/70">
                      {Math.abs(result.comparison?.metrics_comparison?.overall_score?.pro - result.comparison?.metrics_comparison?.overall_score?.con)} pts
                    </td>
                  </tr>

                  {/* Topical Relevance */}
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">Topical Relevance</td>
                    <td className="py-3.5 px-4 bg-purple-50 dark:bg-purple-500/10 text-slate-700 dark:text-purple-200">
                      {result.comparison?.metrics_comparison?.relevance?.pro}%
                    </td>
                    <td className="py-3.5 px-4 bg-pink-50 dark:bg-pink-500/10 text-slate-700 dark:text-purple-200">
                      {result.comparison?.metrics_comparison?.relevance?.con}%
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 dark:text-purple-300/70">
                      {Math.abs(result.comparison?.metrics_comparison?.relevance?.pro - result.comparison?.metrics_comparison?.relevance?.con)}%
                    </td>
                  </tr>

                  {/* Syntactic Clarity */}
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">Syntactic Clarity</td>
                    <td className="py-3.5 px-4 bg-purple-50 dark:bg-purple-500/10 text-slate-700 dark:text-purple-200">
                      {result.comparison?.metrics_comparison?.clarity?.pro}/100
                    </td>
                    <td className="py-3.5 px-4 bg-pink-50 dark:bg-pink-500/10 text-slate-700 dark:text-purple-200">
                      {result.comparison?.metrics_comparison?.clarity?.con}/100
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 dark:text-purple-300/70">
                      {Math.abs(result.comparison?.metrics_comparison?.clarity?.pro - result.comparison?.metrics_comparison?.clarity?.con)} pts
                    </td>
                  </tr>

                  {/* Argument Strength */}
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">Argument Strength</td>
                    <td className="py-3.5 px-4 bg-purple-50 dark:bg-purple-500/10 text-slate-700 dark:text-purple-200">
                      {result.comparison?.metrics_comparison?.argument_strength?.pro}/100
                    </td>
                    <td className="py-3.5 px-4 bg-pink-50 dark:bg-pink-500/10 text-slate-700 dark:text-purple-200">
                      {result.comparison?.metrics_comparison?.argument_strength?.con}/100
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 dark:text-purple-300/70">
                      {Math.abs(result.comparison?.metrics_comparison?.argument_strength?.pro - result.comparison?.metrics_comparison?.argument_strength?.con)} pts
                    </td>
                  </tr>

                  {/* Sentiment Polarity */}
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">Sentiment Polarity</td>
                    <td className="py-3.5 px-4 bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-200 font-mono text-xs">
                      {result.comparison?.metrics_comparison?.sentiment_polarity?.pro} ({result.pro_analysis?.sentiment?.label})
                    </td>
                    <td className="py-3.5 px-4 bg-pink-50 dark:bg-pink-500/10 text-pink-700 dark:text-pink-200 font-mono text-xs">
                      {result.comparison?.metrics_comparison?.sentiment_polarity?.con} ({result.con_analysis?.sentiment?.label})
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 dark:text-purple-300/70">
                      Opposite Stances
                    </td>
                  </tr>

                  {/* Word Count */}
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">Word Count</td>
                    <td className="py-3.5 px-4 bg-purple-50 dark:bg-purple-500/10 text-slate-700 dark:text-purple-200">
                      {result.comparison?.metrics_comparison?.word_count?.pro} words
                    </td>
                    <td className="py-3.5 px-4 bg-pink-50 dark:bg-pink-500/10 text-slate-700 dark:text-purple-200">
                      {result.comparison?.metrics_comparison?.word_count?.con} words
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 dark:text-purple-300/70">
                      {Math.abs(result.comparison?.metrics_comparison?.word_count?.pro - result.comparison?.metrics_comparison?.word_count?.con)} words
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Keywords Comparison Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Shared Keywords */}
            <div className="liquid-glass rounded-3xl p-6 transition-colors border border-purple-200/70 dark:border-purple-500/25">
              <span className="text-xs font-bold text-purple-700 dark:text-purple-300/70 uppercase tracking-wider block mb-1">
                Common Ground
              </span>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">Shared Keywords</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.comparison?.shared_keywords && result.comparison.shared_keywords.length > 0 ? (
                  result.comparison.shared_keywords.map((kw, i) => (
                    <span key={i} className="px-2.5 py-1 liquid-glass-subtle text-purple-800 dark:text-purple-200 border border-purple-300 dark:border-purple-400/30 rounded-xl text-xs font-medium">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 dark:text-purple-300/50">No direct lexical overlap.</span>
                )}
              </div>
            </div>

            {/* PRO Distinct Terms */}
            <div className="liquid-glass rounded-3xl p-6 ring-1 ring-purple-500/30 transition-colors border border-purple-200/70 dark:border-purple-500/20">
              <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider block mb-1">
                PRO Distinct Focal Areas
              </span>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">PRO Keywords</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.comparison?.pro_unique_keywords && result.comparison.pro_unique_keywords.length > 0 ? (
                  result.comparison.pro_unique_keywords.map((kw, i) => (
                    <span key={i} className="px-2.5 py-1 liquid-glass-subtle text-purple-800 dark:text-purple-200 border border-purple-300 dark:border-purple-400/30 rounded-xl text-xs font-medium">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 dark:text-purple-300/50">All terms shared.</span>
                )}
              </div>
            </div>

            {/* CON Distinct Terms */}
            <div className="liquid-glass rounded-3xl p-6 ring-1 ring-pink-500/30 transition-colors border border-pink-200/70 dark:border-purple-500/20">
              <span className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider block mb-1">
                CON Distinct Focal Areas
              </span>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">CON Keywords</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.comparison?.con_unique_keywords && result.comparison.con_unique_keywords.length > 0 ? (
                  result.comparison.con_unique_keywords.map((kw, i) => (
                    <span key={i} className="px-2.5 py-1 liquid-glass-subtle text-pink-800 dark:text-pink-200 border border-pink-300 dark:border-pink-400/30 rounded-xl text-xs font-medium">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 dark:text-purple-300/50">All terms shared.</span>
                )}
              </div>
            </div>
          </div>

          {/* Objective Rhetorical Synthesis Cards */}
          <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-purple-500/30 bg-gradient-to-br from-[#1a082b]/95 via-[#260e3d]/95 to-[#150724]/95 backdrop-blur-2xl transition-colors">
            <div className="flex items-center space-x-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-pink-400" />
              <h3 className="font-bold text-base text-white">Objective Linguistic & Rhetorical Synthesis</h3>
            </div>
            <p className="text-xs text-purple-200/70 mb-6">
              Our NLP pipeline analyzes stylistic derivation and syntactic variance without favoring political or ideological positions.
            </p>

            <div className="space-y-3">
              {result.comparison?.objective_synthesis && result.comparison.objective_synthesis.map((item, i) => (
                <div key={i} className="bg-purple-950/60 backdrop-blur-xs p-4 rounded-2xl border border-purple-400/20 text-xs text-purple-100 leading-relaxed flex items-start space-x-3">
                  <span className="w-2 h-2 rounded-full bg-pink-400 mt-1 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
