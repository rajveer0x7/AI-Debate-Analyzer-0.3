import React, { useState, useMemo } from 'react';
import { BookOpen, Search, Sparkles, ArrowRight, Tag, Check, Filter } from 'lucide-react';
import { DEBATE_TOPICS, TOPIC_CATEGORIES } from '../data/topicsData';

export default function TopicBrowser({ onSelectTopic, isCompareMode = false }) {
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const filteredTopics = useMemo(() => {
    return DEBATE_TOPICS.filter((item) => {
      const matchesCategory = 
        selectedCategory === "All Categories" || item.category === selectedCategory;
      const matchesSearch = 
        searchQuery.trim() === "" ||
        item.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="w-full">
      {/* Drawer Toggle Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl liquid-glass-subtle text-xs font-bold text-purple-700 dark:text-purple-200 border border-purple-300 dark:border-purple-400/25 hover:text-purple-900 dark:hover:text-white transition-all shadow-sm hover:scale-[1.01]"
        >
          <BookOpen className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" />
          <span>{isOpen ? "Hide Curated Debate Library" : "Browse Curated Debate Topics Library (16+ Topics)"}</span>
          <span className="px-1.5 py-0.2 rounded-md bg-purple-100 dark:bg-purple-500/30 text-[10px] font-mono text-purple-800 dark:text-purple-200">
            {filteredTopics.length}
          </span>
        </button>

        {isOpen && (
          <span className="text-xs text-slate-500 dark:text-purple-300/60 hidden sm:inline">
            Click any topic to pre-fill resolution & arguments
          </span>
        )}
      </div>

      {/* Expanded Browser Drawer */}
      {isOpen && (
        <div className="mt-4 liquid-glass rounded-3xl p-5 sm:p-6 transition-all duration-300 space-y-4 border border-purple-200/70 dark:border-purple-500/25">
          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 dark:text-purple-300/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics, themes, or #tags..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/80 dark:bg-purple-950/40 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-purple-300/40 focus:outline-none focus:ring-2 focus:ring-purple-400/50 border border-purple-200 dark:border-purple-500/20"
              />
            </div>

            {/* Category Select Buttons (Horizontal Scrollable) */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 max-w-full">
              {TOPIC_CATEGORIES.map((cat, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? "bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 text-white shadow-md shadow-purple-500/30"
                      : "liquid-glass-subtle text-slate-700 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white border border-purple-200 dark:border-purple-500/15"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Topics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
            {filteredTopics.map((item) => (
              <div
                key={item.id}
                className="liquid-glass-subtle rounded-2xl p-4 flex flex-col justify-between hover:border-pink-400/40 border border-purple-200/70 dark:border-purple-500/20 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider font-mono">
                      {item.category}
                    </span>
                    <div className="flex items-center space-x-1">
                      {item.tags.map((t, idx) => (
                        <span key={idx} className="text-[9px] text-slate-500 dark:text-purple-300/60 font-mono">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm mb-2 group-hover:text-pink-600 dark:group-hover:text-pink-300 transition-colors">
                    {item.topic}
                  </h4>
                </div>

                {/* Quick Selection Buttons */}
                <div className="mt-3 pt-2.5 border-t border-purple-200 dark:border-purple-500/20 flex flex-wrap items-center gap-1.5">
                  {!isCompareMode ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTopic({ topic: item.topic });
                          setIsOpen(false);
                        }}
                        className="px-2 py-1 rounded-md bg-purple-50 dark:bg-white/10 hover:bg-purple-100 dark:hover:bg-white/20 text-purple-700 dark:text-purple-200 text-[10px] font-semibold transition-colors border border-purple-200 dark:border-transparent"
                      >
                        Topic Only
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectTopic({
                            topic: item.topic,
                            argument: item.pro_argument,
                            position: "PRO",
                          });
                          setIsOpen(false);
                        }}
                        className="px-2.5 py-1 rounded-md bg-purple-100 dark:bg-purple-500/25 hover:bg-purple-200 dark:hover:bg-purple-500/40 text-purple-800 dark:text-purple-200 border border-purple-300 dark:border-purple-400/30 text-[10px] font-bold transition-colors"
                      >
                        + Sample PRO
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectTopic({
                            topic: item.topic,
                            argument: item.con_argument,
                            position: "CON",
                          });
                          setIsOpen(false);
                        }}
                        className="px-2.5 py-1 rounded-md bg-pink-100 dark:bg-pink-500/25 hover:bg-pink-200 dark:hover:bg-pink-500/40 text-pink-800 dark:text-pink-200 border border-pink-300 dark:border-pink-400/30 text-[10px] font-bold transition-colors"
                      >
                        + Sample CON
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTopic({
                          topic: item.topic,
                          proArgument: item.pro_argument,
                          conArgument: item.con_argument,
                        });
                        setIsOpen(false);
                      }}
                      className="px-3 py-1 rounded-lg bg-purple-600/20 dark:bg-purple-600/30 hover:bg-purple-600/30 dark:hover:bg-purple-600/50 text-purple-900 dark:text-white border border-purple-300 dark:border-purple-400/30 text-[10px] font-bold transition-colors flex items-center space-x-1"
                    >
                      <span>Load into PRO vs CON Comparison</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
