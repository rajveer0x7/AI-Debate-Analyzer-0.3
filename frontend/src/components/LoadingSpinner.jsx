import React, { useState, useEffect } from 'react';
import { Cpu, Sparkles, Brain, Scale, Layers } from 'lucide-react';

const PIPELINE_STEPS = [
  { label: 'Tokenizing, removing stop-words & lemmatizing...', icon: Layers },
  { label: 'Analyzing sentiment polarity & rhetorical tone...', icon: Sparkles },
  { label: 'Extracting TF-IDF keyphrases & domain themes...', icon: Brain },
  { label: 'Calculating Cosine relevance & Flesch-Kincaid clarity...', icon: Scale },
  { label: 'Evaluating argument strength & causal connectors...', icon: Cpu },
  { label: 'Synthesizing counterargument & actionable feedback...', icon: Sparkles },
];

export default function LoadingSpinner({ title = "Running NLP Debate Analysis..." }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % PIPELINE_STEPS.length);
    }, 700);
    return () => clearInterval(interval);
  }, []);

  const CurrentIcon = PIPELINE_STEPS[stepIndex].icon;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-blue-100 dark:border-slate-800 shadow-md text-center max-w-md mx-auto my-8 transition-colors">
      {/* Animated Center Icon */}
      <div className="relative w-20 h-20 mx-auto mb-6 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-blue-100 dark:border-slate-800 border-t-blue-600 dark:border-t-blue-400 animate-spin" />
        <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/80 flex items-center justify-center text-blue-600 dark:text-blue-400">
          <CurrentIcon className="w-6 h-6 animate-pulse" />
        </div>
      </div>

      <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-1">{title}</h3>
      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium transition-all duration-300 min-h-[20px]">
        {PIPELINE_STEPS[stepIndex].label}
      </p>

      {/* Progress dots */}
      <div className="flex justify-center space-x-1.5 mt-5">
        {PIPELINE_STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === stepIndex ? 'w-6 bg-blue-600 dark:bg-blue-400' : 'w-2 bg-slate-200 dark:bg-slate-800'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
