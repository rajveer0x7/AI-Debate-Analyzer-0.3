import React from 'react';
import { 
  Scale, 
  Sparkles, 
  ArrowRight, 
  GitCompare, 
  Layers, 
  ShieldCheck, 
  Brain, 
  Target, 
  CheckCircle2, 
  BarChart3, 
  HelpCircle, 
  Globe, 
  BookOpen, 
  Cpu, 
  Zap 
} from 'lucide-react';
import { DEBATE_TOPICS } from '../data/topicsData';

export default function Home({ setActivePage, setPreloadDebate }) {
  const handleSelectSample = (sample) => {
    if (setPreloadDebate) {
      setPreloadDebate({
        topic: sample.topic,
        argument: sample.pro_argument || sample.argument,
        position: sample.position || "PRO"
      });
    }
    setActivePage('analyzer');
  };

  const featuredTopics = DEBATE_TOPICS.slice(0, 3);

  return (
    <div className="space-y-16 py-4 sm:py-8 transition-colors">
      {/* 
        ====================================================================
        HERO SHOWCASE: EXACT COMPOSITION MATCHING THE USER'S REFERENCE DESIGN
        - Sleek rectangular glass frame (not overly round)
        - Natural organic 3D metallic ribbon knot (NO circular lens/crop)
        - Giant embossed "AI DEBATE" typography
        - No Sign Up, No Sign In, No Watch Tutorial button
        ====================================================================
      */}
      <section className="relative max-w-6xl mx-auto px-2 sm:px-4">
        {/* Background Ambient Depth Glows */}
        <div className="absolute -top-12 -left-12 w-80 h-80 bg-purple-500/25 dark:bg-purple-600/30 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute -bottom-12 -right-12 w-96 h-96 bg-pink-500/20 dark:bg-pink-600/25 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-fuchsia-500/15 dark:bg-fuchsia-600/15 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* 
          The Floating Glass Viewport Frame
        */}
        <div 
          className="hero-frame-glass-deep relative overflow-hidden rounded-2xl min-h-[540px] sm:min-h-[600px] flex flex-col justify-between p-6 sm:p-10 transition-colors duration-300 border border-purple-400/25"
          style={{
            backgroundImage: `radial-gradient(ellipse at center, rgba(30, 11, 52, 0.4) 0%, rgba(10, 3, 18, 0.9) 100%), url('/images/purple-liquid-clean.jpg')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          {/* Subtle Top Specular Glass Sheen */}
          <div className="absolute inset-0 bg-gradient-to-b from-purple-900/15 via-transparent to-black/60 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.1),transparent_70%)] pointer-events-none" />

          {/* 
            TOP BAR INSIDE HERO FRAME (Navigation Links)
          */}
          <div className="relative z-30 flex items-center justify-between">
            {/* Left Nav items */}
            <div className="flex items-center space-x-5 sm:space-x-8 text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-purple-200/80 drop-shadow-sm">
              <span className="text-white hover:text-pink-300 cursor-pointer transition-colors" onClick={() => setActivePage('home')}>HOME</span>
              <span className="hover:text-white cursor-pointer transition-colors" onClick={() => setActivePage('about')}>ABOUT US</span>
              <span className="hover:text-white cursor-pointer transition-colors" onClick={() => setActivePage('analyzer')}>FEATURES</span>
              <span className="hover:text-white cursor-pointer transition-colors" onClick={() => setActivePage('compare')}>COMPARE</span>
            </div>

            {/* Right Status Indicator */}
            <div className="hidden sm:flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-950/60 backdrop-blur-md border border-purple-400/20 text-purple-200/80 text-[11px] font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>NLP CORE v1.0</span>
            </div>
          </div>

          {/* 
            CENTER DISPLAY: "AI" [NATURAL ORGANIC 3D METALLIC KNOT] "ERA"
            - No artificial circle or round frame around the sculpture
            - Organic ribbon curves flow freely in the center
          */}
          <div className="relative z-20 my-auto py-12 sm:py-20 text-center select-none">
            <div className="flex items-center justify-between max-w-4xl mx-auto px-2 sm:px-8">
              {/* Left Embossed Letters: "AI" */}
              <div className="transform select-none">
                <span className="embossed-hero-text-deep text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight block">
                  AI
                </span>
              </div>

              {/* 
                Center Organic Spacer:
                Allows the background's organic 3D metallic liquid ribbon sculpture to be fully 
                visible with its natural curves, loops, and glowing amber reflections.
                NO CIRCLE, NO ROUND FRAME!
              */}
              <div className="w-28 sm:w-44 md:w-60 h-28 sm:h-44 md:h-56 flex items-center justify-center pointer-events-none">
                <div className="w-24 sm:w-36 md:w-48 h-24 sm:h-36 md:h-48 bg-purple-500/10 blur-2xl pointer-events-none" />
              </div>

              {/* Right Embossed Letters: "DEBATE" */}
              <div className="transform select-none">
                <span className="embossed-hero-text-deep text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight block">
                  DEBATE
                </span>
              </div>
            </div>
          </div>

          {/* 
            VERTICAL ACCENTS (Floating on Left & Right Margins)
          */}
          {/* Left Vertical Stamp: 2026 */}
          <div className="absolute left-6 top-1/2 -translate-y-1/2 hidden sm:flex flex-col items-center space-y-3 z-30 pointer-events-none">
            <div className="w-px h-12 bg-gradient-to-b from-transparent via-purple-300/50 to-transparent" />
            <span className="text-[11px] font-mono font-bold tracking-widest text-purple-200/70 -rotate-90 origin-center py-2 select-none drop-shadow-sm">
              2026
            </span>
            <div className="w-px h-12 bg-gradient-to-b from-transparent via-purple-300/50 to-transparent" />
          </div>

          {/* Right Vertical Tool / Social Icons */}
          <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden sm:flex flex-col items-center space-y-5 z-30 text-purple-200/70">
            <a 
              href="https://github.com/rajveer0x7/AI-Debate-Analyzer-0.3" 
              target="_blank" 
              rel="noreferrer"
              className="hover:text-white hover:scale-110 transition-all p-1.5 rounded-md hover:bg-white/10"
              title="GitHub Repository"
            >
              <Globe className="w-4 h-4" />
            </a>
            <button 
              onClick={() => setActivePage('about')}
              className="hover:text-white hover:scale-110 transition-all p-1.5 rounded-md hover:bg-white/10"
              title="NLP Documentation"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setActivePage('analyzer')}
              className="hover:text-white hover:scale-110 transition-all p-1.5 rounded-md hover:bg-white/10"
              title="NLP Processing Engine"
            >
              <Cpu className="w-4 h-4" />
            </button>
          </div>

          {/* 
            BOTTOM BAR (About Us Statement - Tutorial button removed)
          */}
          <div className="relative z-30 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pt-5 border-t border-purple-500/20">
            {/* Bottom Left: • ABOUT US with Statement */}
            <div className="max-w-md">
              <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-widest text-purple-300">
                <span className="w-2 h-2 rounded-full bg-pink-400 shadow-[0_0_10px_#f472b6] animate-pulse" />
                <span>ABOUT US</span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-purple-100/90 font-medium leading-relaxed drop-shadow-sm">
                Objective argument evaluation powered by Natural Language Processing.
              </p>
            </div>

            {/* Quick Action Link */}
            <button
              onClick={() => setActivePage('analyzer')}
              className="text-xs font-semibold text-purple-300 hover:text-white transition-colors flex items-center space-x-1.5 cursor-pointer pb-0.5"
            >
              <span>Explore Debate Engine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 
        ====================================================================
        CURATED DEBATE PROMPTS (Volumetric Depth & High Contrast)
        ====================================================================
      */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-10 card-depth-glow border border-purple-300/40 dark:border-purple-500/30 bg-[#17092c] dark:bg-[#140827]/90 backdrop-blur-2xl text-white">
          {/* Iridescent Ambient Glows */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-600/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center space-x-2 text-xs font-mono font-bold tracking-widest uppercase text-pink-400">
                <Zap className="w-3.5 h-3.5" />
                <span>Instant Demonstration</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Explore Curated Debate Prompts</h2>
              <p className="text-xs sm:text-sm text-purple-200/70 mt-1 max-w-xl">
                Choose any structured debate below to evaluate empirical evidence, lexical sentiment, and counter-perspectives through our Python NLP engine.
              </p>
            </div>

            <button
              onClick={() => setActivePage('analyzer')}
              className="self-start md:self-auto px-5 py-2.5 rounded-xl liquid-glass liquid-glass-interactive text-purple-200 hover:text-white text-xs font-bold tracking-wider uppercase border border-purple-400/30 flex items-center space-x-2 shadow-md hover:shadow-purple-500/25"
            >
              <span>Custom Argument</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredTopics.map((item) => (
              <div
                key={item.id}
                onClick={() => handleSelectSample(item)}
                className="bg-purple-950/40 hover:bg-purple-900/50 backdrop-blur-md border border-purple-500/25 hover:border-pink-400/60 rounded-xl p-5 cursor-pointer transition-all duration-300 flex flex-col justify-between group shadow-[0_10px_25px_rgba(0,0,0,0.5)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.8),0_0_30px_rgba(168,85,247,0.25)] hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold text-pink-300 font-mono tracking-wider uppercase">{item.category}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                      PRO Stance
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-base mb-2 group-hover:text-pink-300 transition-colors">
                    {item.topic}
                  </h4>
                  <p className="text-xs text-purple-200/80 line-clamp-3 leading-relaxed">
                    "{item.pro_argument}"
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-purple-500/20 flex items-center justify-between text-xs text-pink-300 font-semibold group-hover:text-white">
                  <span>Analyze with NLP</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 
        ====================================================================
        FEATURE HIGHLIGHTS (Responsive in Light and Dark Modes)
        ====================================================================
      */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="liquid-glass liquid-glass-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between border border-purple-200/70 dark:border-purple-500/25 card-depth-glow">
            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 dark:bg-purple-600/25 text-purple-700 dark:text-purple-300 flex items-center justify-center mb-4 ring-1 ring-purple-400/40 shadow-xs">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">10-Stage NLP Pipeline</h3>
              <p className="text-sm text-slate-600 dark:text-purple-200/70 leading-relaxed">
                Tokenization, POS tagging, lemmatization, TF-IDF vectorization, and sentiment intensity analysis calculate authentic linguistic metrics—no static mock data.
              </p>
            </div>
          </div>

          <div className="liquid-glass liquid-glass-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between border border-purple-200/70 dark:border-purple-500/25 card-depth-glow">
            <div>
              <div className="w-12 h-12 rounded-xl bg-pink-500/10 dark:bg-pink-600/25 text-pink-700 dark:text-pink-300 flex items-center justify-center mb-4 ring-1 ring-pink-400/40 shadow-xs">
                <Scale className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">Multi-Dimensional Scoring</h3>
              <p className="text-sm text-slate-600 dark:text-purple-200/70 leading-relaxed">
                Assess arguments across 4 quantitative dimensions: topical relevance, syntactic clarity, empirical strength, and emotional tone with calibrated rubrics.
              </p>
            </div>
          </div>

          <div className="liquid-glass liquid-glass-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between border border-purple-200/70 dark:border-purple-500/25 card-depth-glow">
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 dark:bg-amber-500/25 text-amber-700 dark:text-amber-300 flex items-center justify-center mb-4 ring-1 ring-amber-400/40 shadow-xs">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">Non-Partisan & Objective</h3>
              <p className="text-sm text-slate-600 dark:text-purple-200/70 leading-relaxed">
                Arguments are evaluated on structural coherence, evidence indicators, and rhetorical clarity without declaring political or ideological winners.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 
        ====================================================================
        NLP ENGINE STEP BREAKDOWN
        ====================================================================
      */}
      <section className="max-w-5xl mx-auto px-4 text-center">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">How the NLP Engine Evaluates Arguments</h3>
        <p className="text-xs text-slate-600 dark:text-purple-200/60 max-w-xl mx-auto mb-8">
          A transparent, scientific pipeline converting unstructured debate prose into structured analytical insights.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-center">
          {[
            { step: "01", name: "Text Clean", sub: "Contractions & spaces" },
            { step: "02", name: "Tokenize", sub: "Sentences & lemmas" },
            { step: "03", name: "Sentiment", sub: "VADER compound" },
            { step: "04", name: "TF-IDF", sub: "Keywords & N-grams" },
            { step: "05", name: "Cosine Sim", sub: "Topic relevance" },
            { step: "06", name: "Rhetoric", sub: "Strength & feedback" }
          ].map((item, idx) => (
            <div key={idx} className="liquid-glass-subtle p-3.5 rounded-xl border border-purple-200/80 dark:border-purple-500/20 shadow-xs hover:border-pink-400/40 hover:-translate-y-1 transition-all">
              <span className="text-[10px] font-bold text-purple-600 dark:text-pink-400 font-mono">{item.step}</span>
              <p className="text-xs font-bold text-slate-800 dark:text-white mt-1">{item.name}</p>
              <p className="text-[10px] text-slate-500 dark:text-purple-300/60">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
