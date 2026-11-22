import { GitRankedLogo } from '@/components/icons/GitRankedLogo';

/**
 * Route-level loading UI for streamed dashboard/repo/showcase pages.
 *
 * Intentionally transparent (no background of its own) so it sits on the same
 * black body surface as the page it is replacing: no full-screen colour swap,
 * no layout jump, just the brand mark + a thin accent progress sweep.
 */
export default function LoadingIndicator() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="min-h-[100svh] w-full flex items-center justify-center px-6"
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="gr-loading-mark h-14 w-14 border-2 border-white/10 flex items-center justify-center">
          <GitRankedLogo size={40} className="h-10 w-10" />
        </div>

        <div className="flex flex-col items-center gap-3">
          <span className="text-2xl font-black uppercase tracking-tighter text-white">
            GitRanked
          </span>

          <div className="relative h-[2px] w-40 overflow-hidden bg-white/10" aria-hidden="true">
            <div className="gr-loading-bar absolute inset-y-0 left-0 w-1/2 bg-accent" />
          </div>

          <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-500">
            Loading
          </span>
        </div>
      </div>
    </div>
  );
}
