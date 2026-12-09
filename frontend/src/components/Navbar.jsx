import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Sparkles, 
  GitCompare, 
  History, 
  HelpCircle, 
  Activity, 
  Menu, 
  X, 
  Sun, 
  Moon,
  Zap
} from 'lucide-react';
import { checkHealth } from '../services/api';

export default function Navbar({ activePage, setActivePage, darkMode, toggleDarkMode }) {
  const [backendStatus, setBackendStatus] = useState('checking');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    checkHealth()
      .then((data) => {
        if (mounted) {
          setBackendStatus(data.status === 'healthy' ? 'online' : 'degraded');
        }
      })
      .catch(() => {
        if (mounted) setBackendStatus('offline');
      });
    return () => {
      mounted = false;
    };
  }, []);

  const navItems = [
    { id: 'home', label: 'HOME' },
    { id: 'analyzer', label: 'ANALYZER' },
    { id: 'compare', label: 'COMPARE' },
    { id: 'voice', label: 'VOICE AI' },
    { id: 'history', label: 'HISTORY' },
    { id: 'about', label: 'NLP PIPELINE' },
  ];

  return (
    <header className="sticky top-0 z-50 liquid-glass border-b border-purple-200/60 dark:border-purple-500/20 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div 
            onClick={() => { setActivePage('home'); setMobileMenuOpen(false); }}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-fuchsia-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-purple-500/25 group-hover:scale-105 transition-transform duration-200 ring-1 ring-white/30">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-display font-extrabold text-lg text-slate-900 dark:text-white tracking-tight">
                  AI DEBATE
                </span>
                <span className="hidden sm:inline-block px-2 py-0.2 text-[10px] font-bold bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-400/30 rounded-full tracking-wider">
                  NLP CORE
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-purple-300/60 hidden sm:block font-medium tracking-wide">
                Objective Natural Language Argument Evaluation
              </p>
            </div>
          </div>

          {/* Desktop Navigation (Sleek Uppercase Tracking from Reference) */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold tracking-[0.16em] transition-all duration-200 ${
                    isActive
                      ? 'bg-purple-600/15 dark:bg-purple-500/25 text-purple-900 dark:text-white font-bold ring-1 ring-purple-500/30 dark:ring-purple-400/40 shadow-xs'
                      : 'text-slate-600 dark:text-purple-200/70 hover:text-slate-950 dark:hover:text-white hover:bg-purple-100/50 dark:hover:bg-white/10'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Pill Action Buttons + Theme Toggle */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Quick Action Capsule */}
            <div className="hidden sm:flex items-center p-1 rounded-full liquid-glass-subtle border border-purple-300/40 dark:border-purple-400/25 shadow-inner">
              <button
                onClick={() => setActivePage('analyzer')}
                className="capsule-active-pill px-4 py-1.5 rounded-full text-xs flex items-center space-x-1.5"
              >
                <Zap className="w-3 h-3 text-purple-900 fill-purple-900" />
                <span>Analyze</span>
              </button>
              <button
                onClick={() => setActivePage('compare')}
                className="capsule-glass-pill px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-700 dark:text-purple-200"
              >
                <span>Compare</span>
              </button>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-slate-600 dark:text-purple-200 hover:text-slate-900 dark:hover:text-white liquid-glass-subtle hover:scale-105 transition-all cursor-pointer"
              aria-label="Toggle theme"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-purple-700" />
              )}
            </button>

            {/* Backend Status Pulse */}
            <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium liquid-glass-subtle text-slate-700 dark:text-purple-200">
              <span className={`w-2 h-2 rounded-full ${
                backendStatus === 'online' ? 'bg-emerald-500 animate-pulse' :
                backendStatus === 'checking' ? 'bg-amber-400' : 'bg-rose-500'
              }`} />
              <span className="text-slate-600 dark:text-purple-300/80 font-mono text-[10px]">
                {backendStatus === 'online' ? 'API ONLINE' : 'API OFFLINE'}
              </span>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-700 dark:text-purple-200 hover:text-slate-900 dark:hover:text-white liquid-glass-subtle"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-purple-200/60 dark:border-purple-500/20 liquid-glass px-4 pt-3 pb-4 space-y-2 shadow-xl">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-colors ${
                  isActive
                    ? 'bg-purple-600/15 dark:bg-purple-600/30 text-purple-900 dark:text-white border border-purple-400/40'
                    : 'text-slate-700 dark:text-purple-200 hover:text-slate-900 dark:hover:text-white hover:bg-purple-50 dark:hover:bg-white/5'
                }`}
              >
                <span>{item.label}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />}
              </button>
            );
          })}
          <div className="pt-2 border-t border-purple-200/60 dark:border-purple-500/20 flex items-center justify-between text-xs text-slate-500 dark:text-purple-300/80 px-2">
            <span>Server Status</span>
            <span className="flex items-center space-x-1 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{backendStatus}</span>
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
