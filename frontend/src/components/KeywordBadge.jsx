import React from 'react';

export default function KeywordBadge({ word, score, category, isBigram }) {
  const getBadgeStyle = (cat) => {
    switch (cat) {
      case 'Core Entity':
        return 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Key Phrase':
        return 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
      case 'Modifier':
        return 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-medium border ${getBadgeStyle(category)} shadow-2xs`}>
      <span className="font-semibold">{word}</span>
      {score !== undefined && (
        <span className="px-1.5 py-0.2 bg-white/80 dark:bg-slate-900/80 rounded text-[10px] font-mono opacity-80">
          {score}%
        </span>
      )}
      {category && (
        <span className="text-[9px] uppercase tracking-wider opacity-60">
          • {category}
        </span>
      )}
    </span>
  );
}
