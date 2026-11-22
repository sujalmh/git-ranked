import Link from 'next/link';
import { ContributionGrid } from '@/components/ContributionGrid';
import { AppSnapshots } from '@/components/AppSnapshots';
import { ArrowRight } from 'lucide-react';
import { GithubIcon } from '@/components/icons/GithubIcon';

/**
 * Hero content is server-rendered fully visible (no `opacity: 0` initial state),
 * so there is no invisible-first-paint then pop-in on hydration. `.gr-rise` only
 * nudges the elements a few pixels into place and never hides them.
 */
export function AnimatedHeroContent({ isSignedIn }: { isSignedIn?: boolean }) {
  return (
    <div className="relative w-full">
      <ContributionGrid />
      <div className="flex flex-col lg:flex-row items-center justify-between gap-12 w-full px-6 md:px-12 lg:px-16 pt-12 pb-20 relative z-10 min-h-[75vh]">
        {/* Left Column: Hero Headline & CTAs */}
        <div className="flex-1 text-left w-full">
          <h1 className="gr-rise text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.95] mb-6 relative z-10">
            RANK YOUR <br />
            <span className="text-accent">CONTRIBUTORS</span>.
          </h1>

          <p className="gr-rise gr-rise-1 text-base sm:text-lg lg:text-xl text-zinc-400 max-w-2xl mb-8 font-medium relative z-10 leading-relaxed">
            Evaluating true developer impact through AI fact extraction, multi-dimension scoring (Impact, Quality, Collaboration, Consistency), and team health metrics.
          </p>

          <div className="gr-rise gr-rise-2 flex flex-col sm:flex-row gap-4 relative z-10 pointer-events-auto">
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="px-8 py-4 bg-accent text-black border-2 border-accent font-black uppercase tracking-wider hover:bg-white hover:border-white transition-colors flex items-center justify-center gap-2 text-sm"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <a
                href={`https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG || 'git-ranked-dev'}/installations/new`}
                className="px-8 py-4 bg-white text-black border-2 border-white font-black uppercase tracking-wider hover:bg-accent hover:border-accent transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <GithubIcon className="w-5 h-5" />
                CONNECT TO GITHUB
              </a>
            )}
          </div>
        </div>

        {/* Right Column: Workflow Interactive Snapshots */}
        <div className="gr-rise gr-rise-2 w-full lg:flex-1">
          <AppSnapshots />
        </div>
      </div>
    </div>
  );
}
