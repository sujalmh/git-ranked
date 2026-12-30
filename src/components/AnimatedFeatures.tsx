import React from 'react';

/**
 * Server-rendered and fully visible from first paint. The reveal is a
 * transform-only CSS nudge (`.gr-rise`), never a hidden `opacity: 0` state, so
 * there is no invisible-then-pop-in flicker while JS hydrates.
 */
function FeatureCard({ title, description, delayClass, index }: { title: string, description: string, delayClass: string, index: number }) {
  return (
    <div
      className={`gr-rise ${delayClass} bg-black border-2 border-white p-6 sm:p-10 flex flex-col group cursor-default relative overflow-hidden shadow-[4px_4px_0_0_#fff] sm:shadow-[6px_6px_0_0_#fff] hover:shadow-[8px_8px_0_0_#ccff00] hover:-translate-y-1 hover:border-accent transition-all duration-300`}
    >
      <div className="absolute -top-6 -right-4 text-7xl sm:text-9xl font-black text-white/10 group-hover:text-accent/10 transition-colors select-none z-0 pointer-events-none">
        0{index}
      </div>
      <div className="relative z-10">
        <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-3 sm:mb-4 text-white group-hover:text-accent transition-colors">{title}</h3>
        <div className="w-10 sm:w-12 h-1.5 sm:h-2 bg-white mb-4 sm:mb-6 group-hover:bg-accent transition-colors" />
        <p className="text-base sm:text-lg font-medium leading-relaxed text-zinc-400 group-hover:text-white transition-colors">{description}</p>
      </div>
    </div>
  );
}

export function AnimatedFeatures() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left mt-20">
      <FeatureCard
        index={1}
        title="Role Detection"
        description="Automatically identify who acts as a core architect, a critical reviewer, or a bug-fixer based on their actual PR activity."
        delayClass=""
      />
      <FeatureCard
        index={2}
        title="True Impact"
        description="Scoring rewards deep code reviews and complex architectural contributions, ignoring meaningless commit spam."
        delayClass="gr-rise-1"
      />
      <FeatureCard
        index={3}
        title="Leaderboards"
        description="Clear, undeniable, data-backed rankings of contributor value across your entire codebase."
        delayClass="gr-rise-2"
      />
    </div>
  );
}
