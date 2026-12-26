import React, { useEffect, useRef } from 'react';
import './GradientText.css';

export interface GradientTextProps {
  children: React.ReactNode;
  colors?: string[];
  animationSpeed?: number;
  variant?: 'flow' | 'pulse';
  scale?: number;
  yoyo?: boolean;
  glow?: number;
  showBorder?: boolean;
  pauseOnHover?: boolean;
  followPointer?: boolean;
  className?: string;
}

export function GradientText({
  children,
  colors = ['#77797D', '#E5E4E2', '#FFFFFF', '#A6A8AD', '#77797D'],
  animationSpeed = 10,
  scale = 3,
  yoyo = true,
  glow = 0.12,
  pauseOnHover = true,
  className = '',
}: GradientTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let inView = true;
    let elapsed = 0;
    let lastTs = performance.now();

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView && !rafId) {
          lastTs = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    io.observe(el);

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      if (!pausedRef.current) {
        elapsed += dt;
      }
      const period = Math.max(1, animationSpeed);
      let progress = (elapsed % period) / period;
      if (yoyo) {
        const cycle = (elapsed % (period * 2)) / period;
        progress = cycle <= 1 ? cycle : 2 - cycle;
      }
      el.style.backgroundPosition = `${(progress * 100).toFixed(2)}% 50%`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [animationSpeed, yoyo]);

  const bgGradient = `linear-gradient(90deg, ${colors.join(', ')})`;

  return (
    <span
      ref={ref}
      onMouseEnter={pauseOnHover ? () => (pausedRef.current = true) : undefined}
      onMouseLeave={pauseOnHover ? () => (pausedRef.current = false) : undefined}
      className={`gmkx-gradient-text ${className}`.trim()}
      style={{
        backgroundImage: bgGradient,
        backgroundSize: `${scale * 100}% 100%`,
        filter: glow > 0 ? `drop-shadow(0 0 ${Math.round(glow * 42)}px rgba(229,228,226,${glow}))` : undefined,
      }}
    >
      {children}
    </span>
  );
}
