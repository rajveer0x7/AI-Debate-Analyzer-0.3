import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Scale, GitCompare, RefreshCw, Calendar, ArrowRight, Tag, Database, Zap } from 'lucide-react';
import { getHistory } from '../services/api';
import ErrorAlert from '../components/ErrorAlert';

export default function History({ setActivePage, setPreloadDebate }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [comparisons, setComparisons] = useState([]);
  const [activeTab, setActiveTab] = useState('all');

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getHistory(25);
      setAnalyses(data.analyses || []);
      setComparisons(data.comparisons || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch history from database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleOpenAnalysis = (item) => {
    if (setPreloadDebate) {
      setPreloadDebate({
        topic: item.topic,
        argument: item.argument,
        position: item.position
      });
    }
    setActivePage('analyzer');
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'Just now';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-semibold liquid-glass-subtle text-purple-700 dark:text-purple-200 border border-purple-300 dark:border-purple-400/25 mb-2 shadow-sm">
            <Database className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" />
            <span>MongoDB Persistent Store</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Debate History</h1>
          <p className="text-xs text-slate-600 dark:text-purple-300/70 mt-1">
            Browse previously analyzed arguments and comparisons saved in MongoDB.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="px-4 py-2.5 rounded-2xl liquid-glass liquid-glass-interactive text-xs font-semibold text-purple-700 dark:text-purple-200 hover:text-purple-900 dark:hover:text-white flex items-center space-x-2 transition-all shadow-sm border border-purple-200 dark:border-purple-500/20"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-pink-400' : 'text-purple-600 dark:text-purple-300'}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-purple-200 dark:border-purple-500/20 pb-3">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 text-white shadow-md shadow-purple-500/25 ring-1 ring-white/20'
              : 'liquid-glass-subtle text-slate-700 dark:text-purple-200 hover:text-purple-900 dark:hover:text-white border border-purple-200 dark:border-purple-500/15'
          }`}
        >
          All Records ({analyses.length + comparisons.length})
        </button>
        <button
          onClick={() => setActiveTab('analyses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'analyses'
              ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 text-white shadow-md shadow-purple-500/25 ring-1 ring-white/20'
              : 'liquid-glass-subtle text-slate-700 dark:text-purple-200 hover:text-purple-900 dark:hover:text-white border border-purple-200 dark:border-purple-500/15'
          }`}
        >
          Single Analyses ({analyses.length})
        </button>
        <button
          onClick={() => setActiveTab('comparisons')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'comparisons'
              ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 text-white shadow-md shadow-purple-500/25 ring-1 ring-white/20'
              : 'liquid-glass-subtle text-slate-700 dark:text-purple-200 hover:text-purple-900 dark:hover:text-white border border-purple-200 dark:border-purple-500/15'
          }`}
        >
          Comparisons ({comparisons.length})
        </button>
      </div>

      {/* Error Alert */}
      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      {/* Content */}
      {loading ? (
        <div className="py-16 text-center text-slate-600 dark:text-purple-300">
          <div className="w-8 h-8 border-2 border-pink-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs">Loading records from MongoDB...</p>
        </div>
      ) : analyses.length === 0 && comparisons.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center transition-colors border border-purple-200/70 dark:border-purple-500/20">
          <HistoryIcon className="w-12 h-12 text-purple-600 dark:text-purple-400 mx-auto mb-3" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">No debates stored yet</h3>
          <p className="text-xs text-slate-600 dark:text-purple-300/70 max-w-sm mx-auto mb-6">
            Run an argument analysis or compare two arguments to generate your first stored debate records.
          </p>
          <button
            onClick={() => setActivePage('analyzer')}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white text-xs font-bold rounded-2xl transition-all shadow-lg shadow-purple-500/30 ring-1 ring-white/20"
          >
            Start First Analysis
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Analyses List */}
          {(activeTab === 'all' || activeTab === 'analyses') && (
            <div className="space-y-3">
              {analyses.map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="liquid-glass liquid-glass-interactive rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-purple-200/70 dark:border-purple-500/20"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        item.position === 'PRO'
                          ? 'bg-purple-100 dark:bg-purple-500/25 text-purple-800 dark:text-purple-200 border border-purple-300 dark:border-purple-400/30'
                          : 'bg-pink-100 dark:bg-pink-500/25 text-pink-800 dark:text-pink-200 border border-pink-300 dark:border-pink-400/30'
                      }`}>
                        {item.position}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-purple-300/60 font-mono flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(item.created_at)}</span>
                      </span>
                      {item.topics?.primary_domain && (
                        <span className="px-2.5 py-0.5 liquid-glass-subtle rounded-md text-[10px] text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-500/15">
                          {item.topics.primary_domain}
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {item.topic}
                    </h4>

                    <p className="text-xs text-slate-600 dark:text-purple-200/80 line-clamp-2 italic">
                      "{item.argument}"
                    </p>
                  </div>

                  <div className="flex items-center space-x-4 shrink-0 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-purple-200 dark:border-purple-500/20">
                    <div className="text-right">
                      <span className="text-xs text-slate-500 dark:text-purple-300/60 block">Overall Score</span>
                      <span className="text-xl font-bold text-pink-500 dark:text-pink-400">
                        {item.overall_score || 0}/100
                      </span>
                    </div>

                    <button
                      onClick={() => handleOpenAnalysis(item)}
                      className="px-3.5 py-2 liquid-glass-subtle hover:bg-purple-100 dark:hover:bg-purple-500/20 text-purple-800 dark:text-purple-200 text-xs font-semibold rounded-xl flex items-center space-x-1.5 transition-all ring-1 ring-purple-300 dark:ring-purple-400/25"
                    >
                      <span>Reload</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Comparisons List */}
          {(activeTab === 'all' || activeTab === 'comparisons') && comparisons.length > 0 && (
            <div className="space-y-3 pt-4">
              <h3 className="font-bold text-sm text-purple-700 dark:text-purple-300/70 uppercase tracking-wider">
                Saved Argument Comparisons
              </h3>
              {comparisons.map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="liquid-glass liquid-glass-interactive rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-purple-200/70 dark:border-purple-500/20"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 dark:bg-purple-500/25 text-purple-800 dark:text-purple-200 border border-purple-300 dark:border-purple-400/30">
                        PRO vs CON Comparison
                      </span>
                      <span className="text-xs text-slate-500 dark:text-purple-300/60 font-mono flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(item.created_at)}</span>
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {item.topic}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-purple-200/90 pt-1">
                      <p className="line-clamp-2 liquid-glass-subtle p-2.5 rounded-xl border border-purple-200/80 dark:border-purple-500/25">
                        <strong className="text-purple-700 dark:text-purple-300">PRO:</strong> {item.pro_argument}
                      </p>
                      <p className="line-clamp-2 liquid-glass-subtle p-2.5 rounded-xl border border-pink-200/80 dark:border-pink-500/25">
                        <strong className="text-pink-700 dark:text-pink-300">CON:</strong> {item.con_argument}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs text-slate-500 dark:text-purple-300/60 block">Similarity</span>
                    <span className="text-xl font-bold text-pink-500 dark:text-pink-400">
                      {item.comparison?.similarity_score || 0}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
