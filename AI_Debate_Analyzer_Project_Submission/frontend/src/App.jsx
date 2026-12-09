import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Analyzer from './pages/Analyzer';
import Compare from './pages/Compare';
import History from './pages/History';
import About from './pages/About';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [preloadDebate, setPreloadDebate] = useState(null);

  // Initialize dark mode - check saved or default to dark
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('debate_analyzer_theme');
    if (saved) return saved === 'dark';
    return true;
  });

  // Apply or remove 'dark' class on document root
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('debate_analyzer_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('debate_analyzer_theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return (
          <Home 
            setActivePage={setActivePage} 
            setPreloadDebate={setPreloadDebate} 
          />
        );
      case 'analyzer':
        return (
          <Analyzer 
            preloadDebate={preloadDebate} 
            setPreloadDebate={setPreloadDebate} 
          />
        );
      case 'compare':
        return <Compare />;
      case 'history':
        return (
          <History 
            setActivePage={setActivePage} 
            setPreloadDebate={setPreloadDebate} 
          />
        );
      case 'about':
        return <About />;
      default:
        return (
          <Home 
            setActivePage={setActivePage} 
            setPreloadDebate={setPreloadDebate} 
          />
        );
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#f8f7fc] dark:bg-[#0c0414] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300 selection:bg-purple-200 dark:selection:bg-purple-900 selection:text-purple-950 dark:selection:text-purple-200 overflow-x-hidden">
      {/* Chromatic Liquid Ambient Orbs (Background Glow Layer) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {/* Ambient Radial Center Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_25%,rgba(168,85,247,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_25%,rgba(168,85,247,0.22),transparent_70%)]" />

        {/* Liquid Orb 1 - Top Center / Electric Violet */}
        <div className="absolute -top-32 left-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-purple-300/40 via-pink-200/35 to-transparent dark:from-purple-600/35 dark:via-fuchsia-600/20 blur-3xl animate-liquid-1" />

        {/* Liquid Orb 2 - Center Right / Sunset Amber & Magenta */}
        <div className="absolute top-1/3 -right-32 w-[650px] h-[650px] rounded-full bg-gradient-to-bl from-pink-300/35 via-amber-200/30 to-transparent dark:from-pink-600/25 dark:via-amber-500/15 blur-3xl animate-liquid-2" />

        {/* Liquid Orb 3 - Bottom Left / Deep Royal Plum */}
        <div className="absolute -bottom-36 left-10 w-[580px] h-[580px] rounded-full bg-gradient-to-tr from-violet-300/35 via-purple-200/30 to-transparent dark:from-violet-800/30 dark:via-purple-900/25 blur-3xl animate-liquid-3" />

        {/* Subtle glass refraction dot mesh */}
        <div className="absolute inset-0 bg-[radial-gradient(#a855f7_1px,transparent_1px)] dark:bg-[radial-gradient(#c084fc_0.8px,transparent_0.8px)] [background-size:36px_36px] opacity-10" />
      </div>

      {/* Navigation (Liquid Glass Topbar) */}
      <Navbar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

      {/* Main Page Content */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderPage()}
      </main>

      {/* Footer */}
      <Footer setActivePage={setActivePage} />
    </div>
  );
}
