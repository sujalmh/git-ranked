'use client';

import React, { useEffect, useState, useRef } from 'react';

/**
 * Deterministic, dependency-free noise so the same tiles light up on the server
 * and in the browser (no hydration mismatch, no mounted-gate empty first frame).
 */
function getBaseOpacity(index: number) {
  const seed = Math.sin(index * 12.9898) * 43758.5453;
  const rand = seed - Math.floor(seed);

  if (rand < 0.6) return 0.05; // mostly empty
  if (rand < 0.8) return 0.15; // some light
  if (rand < 0.95) return 0.3; // some medium
  return 0.6; // rare heavy
}

export function ContributionGrid() {
  // The glow layer is a pointer-tracking enhancement only; it is not in the
  // server HTML (the static tiles above are), so first paint stays cheap.
  const [isGlowMounted, setIsGlowMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const glowMountedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const rows = 20;
  const cols = 40;
  const totalTiles = rows * cols;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    // Drive the glow mask through CSS custom properties + rAF instead of React
    // state, so moving the mouse never re-renders 800 glow tiles per frame.
    let nextX = -1000;
    let nextY = -1000;

    const flush = () => {
      rafRef.current = null;
      el.style.setProperty('--gr-glow-x', `${nextX}px`);
      el.style.setProperty('--gr-glow-y', `${nextY}px`);

      if (!glowMountedRef.current && nextX > -500) {
        glowMountedRef.current = true;
        setIsGlowMounted(true);
      }
    };

    const scheduleFlush = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(flush);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (
        e.clientX >= rect.left - 100 &&
        e.clientX <= rect.right + 100 &&
        e.clientY >= rect.top - 100 &&
        e.clientY <= rect.bottom + 100
      ) {
        nextX = x;
        nextY = y;
      } else {
        nextX = -1000;
        nextY = -1000;
      }
      scheduleFlush();
    };

    const handleMouseLeave = () => {
      nextX = -1000;
      nextY = -1000;
      scheduleFlush();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Combined masks to fade out the middle and top/bottom edges, leaving the sides visible */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(to right, transparent 0%, rgba(0,0,0,0.6) 20%, rgba(0,0,0,0.85) 50%, rgba(0,0,0,0.6) 80%, transparent 100%),
            linear-gradient(to bottom, black 0%, transparent 20%, transparent 80%, black 100%)
          `,
          zIndex: 2
        }}
      />

      {/* Base Grid Wrapper */}
      <div
        className="relative pointer-events-none"
        style={{
          width: '120vw',
          height: '100vh',
          transform: 'rotate(-5deg) scale(1.2)', // Slight tilt for a dynamic feel
        }}
      >
        <div
          className="absolute inset-0 grid gap-1.5 opacity-60 pointer-events-none"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: totalTiles }).map((_, i) => (
            <div
              key={i}
              className="w-full aspect-square rounded-[2px]"
              style={{ backgroundColor: `rgba(204, 255, 0, ${getBaseOpacity(i)})` }}
            />
          ))}
        </div>
      </div>

      {/* Hover Glow Mask Wrapper (Un-transformed for accurate mouse coordinates) */}
      {isGlowMounted && (
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
          style={{
            WebkitMaskImage:
              'radial-gradient(140px circle at var(--gr-glow-x, -1000px) var(--gr-glow-y, -1000px), black 0%, transparent 100%)',
            maskImage:
              'radial-gradient(140px circle at var(--gr-glow-x, -1000px) var(--gr-glow-y, -1000px), black 0%, transparent 100%)',
          }}
        >
          {/* Hover Glow Grid (Same transform as base grid so tiles perfectly align) */}
          <div
            className="grid gap-1.5 opacity-70 pointer-events-none"
            style={{
              width: '120vw',
              height: '100vh',
              transform: 'rotate(-5deg) scale(1.2)',
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: totalTiles }).map((_, i) => (
              <div
                key={i}
                className="w-full aspect-square rounded-[2px] bg-accent"
                style={{
                  boxShadow: '0 0 10px rgba(204, 255, 0, 0.4)',
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
