import React, { useEffect, useMemo, useRef } from 'react';
import './VariableProximity.css';

export interface VariableProximityProps {
  label: string;
  fromFontVariationSettings?: string;
  toFontVariationSettings?: string;
  containerRef: React.RefObject<HTMLElement | null>;
  radius?: number;
  falloff?: 'linear' | 'exponential' | 'gaussian';
  smoothing?: number;
  scale?: number;
  lift?: number;
  idleWave?: boolean;
  fontSize?: string;
  className?: string;
  style?: React.CSSProperties;
}

function parseVariationSettings(settings: string): Map<string, number> {
  const map = new Map<string, number>();
  settings.split(',').forEach((entry) => {
    const match = entry.trim().match(/['"]?([a-zA-Z0-9]{4})['"]?\s+([-+]?\d*\.?\d+)/);
    if (match) {
      map.set(match[1], parseFloat(match[2]));
    }
  });
  return map;
}

export function VariableProximity({
  label,
  fromFontVariationSettings = "'wght' 400, 'opsz' 9",
  toFontVariationSettings = "'wght' 750, 'opsz' 28",
  containerRef,
  radius = 115,
  falloff = 'exponential',
  smoothing = 0.18,
  scale = 1.015,
  lift = 0.015,
  idleWave = false,
  fontSize = 'inherit',
  className = '',
  style,
}: VariableProximityProps) {
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const valuesRef = useRef<number[]>([]);
  const centersRef = useRef<Array<{ x: number; y: number }>>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const rafRef = useRef<number>(0);

  const parsedAxes = useMemo(() => {
    const fromMap = parseVariationSettings(fromFontVariationSettings);
    const toMap = parseVariationSettings(toFontVariationSettings);
    const keys = Array.from(new Set([...fromMap.keys(), ...toMap.keys()]));
    return keys.map((axis) => ({
      axis,
      from: fromMap.get(axis) ?? 0,
      to: toMap.get(axis) ?? fromMap.get(axis) ?? 0,
    }));
  }, [fromFontVariationSettings, toFontVariationSettings]);

  const words = useMemo(() => label.split(' '), [label]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (prefersReduced || isTouchOnly) return;

    const letters = letterRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
    if (valuesRef.current.length !== letters.length) {
      valuesRef.current = new Array(letters.length).fill(0);
    }

    const measure = () => {
      centersRef.current = letters.map((el) => {
        const rect = el.getBoundingClientRect();
        return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
      });
    };

    measure();

    let dirtyMeasure = false;
    let running = false;

    const computeInfluence = (dist: number) => {
      if (dist >= radius) return 0;
      const norm = 1 - Math.max(0, dist) / Math.max(1, radius);
      if (falloff === 'linear') return norm;
      if (falloff === 'gaussian') return Math.exp(-Math.pow(dist / (radius * 0.52), 2));
      return norm * norm;
    };

    const tick = (now: number) => {
      if (dirtyMeasure) {
        measure();
        dirtyMeasure = false;
      }

      let maxDelta = 0;
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const pActive = pointerRef.current.active;

      for (let i = 0; i < letters.length; i++) {
        const el = letters[i];
        let target = 0;
        if (pActive && centersRef.current[i]) {
          const c = centersRef.current[i];
          const dist = Math.hypot(px - c.x, py - c.y);
          target = computeInfluence(dist);
        } else if (idleWave) {
          target = Math.max(0, Math.sin(now * 0.002 + i * 0.42) * 0.28 + 0.12);
        }

        const curr = valuesRef.current[i] ?? 0;
        const next = curr + (target - curr) * Math.max(0.05, Math.min(1, smoothing));
        valuesRef.current[i] = Math.abs(next - target) < 0.002 ? target : next;
        maxDelta = Math.max(maxDelta, Math.abs(valuesRef.current[i] - curr));

        const v = valuesRef.current[i];
        const setting = parsedAxes
          .map(({ axis, from, to }) => `'${axis}' ${(from + (to - from) * v).toFixed(1)}`)
          .join(', ');
        el.style.fontVariationSettings = setting;

        if (scale !== 1 || lift !== 0) {
          const s = 1 + (scale - 1) * v;
          const yEm = -lift * v;
          el.style.transform = v > 0.003 ? `translateY(${yEm.toFixed(4)}em) scale(${s.toFixed(4)})` : '';
        }
      }

      if (pActive || idleWave || maxDelta > 0.001) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const ensureLoop = () => {
      if (!running) {
        running = true;
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      const pad = radius + 40;
      const inside =
        e.clientX >= rect.left - pad &&
        e.clientX <= rect.right + pad &&
        e.clientY >= rect.top - pad &&
        e.clientY <= rect.bottom + pad;

      if (inside) {
        if (!pointerRef.current.active) dirtyMeasure = true;
        pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
        ensureLoop();
      } else if (pointerRef.current.active) {
        pointerRef.current.active = false;
        ensureLoop();
      }
    };

    const onScroll = () => {
      dirtyMeasure = true;
    };

    const onResize = () => {
      dirtyMeasure = true;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    if (idleWave) ensureLoop();

    const fontsReady = document.fonts?.ready;
    let mounted = true;
    fontsReady?.then(() => {
      if (mounted) dirtyMeasure = true;
    });

    return () => {
      mounted = false;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [containerRef, falloff, idleWave, lift, parsedAxes, radius, scale, smoothing]);

  let charCounter = 0;

  return (
    <span
      className={`gmkx-vp-root ${className}`.trim()}
      style={{ fontSize, ...style }}
      aria-label={label}
    >
      {words.map((word, wIdx) => (
        <React.Fragment key={`${word}-${wIdx}`}>
          <span className="gmkx-vp-word" aria-hidden="true">
            {word.split('').map((ch) => {
              const i = charCounter++;
              return (
                <span
                  key={i}
                  ref={(el) => {
                    letterRefs.current[i] = el;
                  }}
                  className="gmkx-vp-char"
                  style={{ fontVariationSettings: fromFontVariationSettings }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
          {wIdx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  );
}
