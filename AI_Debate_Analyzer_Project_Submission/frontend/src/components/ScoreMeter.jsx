import React from 'react';

export default function ScoreMeter({ score = 0, size = 120, strokeWidth = 10, label = "Score", subtitle = "" }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safeScore / 100) * circumference;

  // Determine color theme based on score matching the purple/magenta/amber palette
  let strokeColor = "#a855f7"; // purple
  let textClass = "text-purple-300";
  let badgeColor = "bg-purple-950/60 text-purple-300 border-purple-500/30";

  if (safeScore >= 80) {
    strokeColor = "#ec4899"; // pink/fuchsia
    textClass = "text-pink-300";
    badgeColor = "bg-pink-950/60 text-pink-300 border-pink-500/30";
  } else if (safeScore >= 65) {
    strokeColor = "#c084fc"; // bright violet
    textClass = "text-purple-200";
    badgeColor = "bg-purple-900/50 text-purple-200 border-purple-400/30";
  } else if (safeScore >= 50) {
    strokeColor = "#f59e0b"; // sunset amber
    textClass = "text-amber-300";
    badgeColor = "bg-amber-950/60 text-amber-300 border-amber-500/30";
  } else {
    strokeColor = "#f43f5e"; // rose
    textClass = "text-rose-400";
    badgeColor = "bg-rose-950/60 text-rose-300 border-rose-500/30";
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="text-purple-950/70"
          />
          {/* Progress circle with glowing stroke */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              filter: `drop-shadow(0 0 8px ${strokeColor}88)`
            }}
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-3xl font-extrabold tracking-tight drop-shadow-sm ${textClass}`}>
            {safeScore}
          </span>
          <span className="text-[10px] font-mono font-medium text-purple-300/60 uppercase tracking-widest">
            / 100
          </span>
        </div>
      </div>

      {label && (
        <span className="mt-2 text-xs font-bold uppercase tracking-wider text-purple-200">
          {label}
        </span>
      )}
      {subtitle && (
        <span className={`mt-1 px-2.5 py-0.5 text-[11px] font-semibold rounded-full border backdrop-blur-md ${badgeColor}`}>
          {subtitle}
        </span>
      )}
    </div>
  );
}
