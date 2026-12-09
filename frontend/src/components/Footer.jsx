import React from 'react';
import { Scale } from 'lucide-react';

export default function Footer({ setActivePage }) {
  return (
    <footer className="mt-auto relative z-10 border-t border-purple-200 dark:border-purple-500/20 liquid-glass text-slate-600 dark:text-purple-300/70 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand & Mission */}
          <div className="flex items-center space-x-2.5 text-xs sm:text-sm">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-purple-500/25">
              <Scale className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-slate-900 dark:text-white tracking-wide">AI DEBATE</span>
            <span className="text-purple-400/50">|</span>
            <span className="text-slate-600 dark:text-purple-300/80">Objective, non-partisan argument evaluation</span>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-wider font-semibold">
            <button 
              onClick={() => setActivePage('analyzer')} 
              className="text-slate-600 dark:text-purple-200/70 hover:text-purple-700 dark:hover:text-white transition-colors"
            >
              Analyze Argument
            </button>
            <button 
              onClick={() => setActivePage('compare')} 
              className="text-slate-600 dark:text-purple-200/70 hover:text-purple-700 dark:hover:text-white transition-colors"
            >
              Compare Arguments
            </button>
            <button 
              onClick={() => setActivePage('voice')} 
              className="text-slate-600 dark:text-purple-200/70 hover:text-purple-700 dark:hover:text-white transition-colors"
            >
              Voice Assistant
            </button>
            <button 
              onClick={() => setActivePage('history')} 
              className="text-slate-600 dark:text-purple-200/70 hover:text-purple-700 dark:hover:text-white transition-colors"
            >
              Debate History
            </button>
            <button 
              onClick={() => setActivePage('about')} 
              className="text-slate-600 dark:text-purple-200/70 hover:text-purple-700 dark:hover:text-white transition-colors"
            >
              NLP Methodology
            </button>
          </div>

          {/* Stack pills */}
          <div className="flex items-center space-x-2 text-[11px]">
            <span className="px-2.5 py-0.5 liquid-glass-subtle rounded-full text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-400/20 font-mono">React</span>
            <span className="px-2.5 py-0.5 liquid-glass-subtle rounded-full text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-400/20 font-mono">Flask</span>
            <span className="px-2.5 py-0.5 liquid-glass-subtle rounded-full text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-400/20 font-mono">NLTK</span>
            <span className="px-2.5 py-0.5 liquid-glass-subtle rounded-full text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-400/20 font-mono">MongoDB</span>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-purple-200 dark:border-purple-500/15 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 dark:text-purple-300/50">
          <p>© {new Date().getFullYear()} AI DEBATE. Powered by Natural Language Processing.</p>
          <p className="mt-2 sm:mt-0 font-medium">Designed for educational discourse & rhetorical rigor</p>
        </div>
      </div>
    </footer>
  );
}
