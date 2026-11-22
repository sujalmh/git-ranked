type GitRankedLogoProps = {
  /** Intrinsic size in CSS pixels. Keep in sync with the className box. */
  size?: number;
  className?: string;
  /** When set, the mark is exposed to assistive tech with this accessible name. */
  title?: string;
};

/**
 * Inline GitRanked mark: a black plate with ascending accent bars (a leaderboard /
 * rank motif) sitting on a baseline. Pure SVG, no external asset, so it can never
 * 404 and it paints crisply from 16px favicons up to large brand uses.
 *
 * `width`/`height` attributes are always present so a pre-stylesheet paint can
 * never let the SVG fall back to its 100% x 100% default size.
 */
export function GitRankedLogo({ size = 32, className, title }: GitRankedLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}

      {/* Plate */}
      <rect width="32" height="32" fill="#000000" />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.14"
        strokeWidth="1"
      />

      {/* Ascending rank bars */}
      <rect x="4" y="19" width="4.5" height="7" fill="#ccff00" fillOpacity="0.4" />
      <rect x="10.5" y="15" width="4.5" height="11" fill="#ccff00" fillOpacity="0.6" />
      <rect x="17" y="10.5" width="4.5" height="15.5" fill="#ccff00" fillOpacity="0.8" />
      <rect x="23.5" y="5" width="4.5" height="21" fill="#ccff00" />

      {/* Baseline */}
      <rect x="4" y="27.5" width="24" height="1.5" fill="#ccff00" fillOpacity="0.9" />
    </svg>
  );
}
