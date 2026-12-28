import React, { useEffect, useRef, useState } from 'react';
import './ParticleText.css';

export interface ParticleTextProps {
  text: string;
  particleSize?: number;
  density?: number;
  color?: string;
  highlightColor?: string;
  highlightMode?: 'motion' | 'none';
  shape?: 'circle' | 'square';
  intro?: 'gather' | 'none';
  scatter?: number;
  gatherDuration?: number;
  stagger?: number;
  clickBurst?: boolean;
  burstStrength?: number;
  pointerRepel?: number;
  repelRadius?: number;
  idleDrift?: number;
  trigger?: 'mount' | 'inView';
  fontSize?: string;
  fontWeight?: number | string;
  fontFamily?: string;
  glow?: boolean;
  className?: string;
  compact?: boolean;
}

interface DustParticle {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  delay: number;
  phase: number;
}

export function ParticleText({
  text,
  particleSize = 1.6,
  density = 5,
  color = '#E7E7E5',
  highlightColor = '#D8D8D5',
  highlightMode = 'motion',
  shape = 'circle',
  intro = 'gather',
  scatter = 48,
  gatherDuration = 1000,
  stagger = 120,
  pointerRepel = 10,
  repelRadius = 70,
  idleDrift = 0,
  fontSize = 'inherit',
  fontWeight = 600,
  fontFamily = 'inherit',
  className = '',
}: ParticleTextProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const measureEl = measureRef.current;
    if (!wrap || !canvas || !measureEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const isMobile = window.innerWidth < 768;

    if (prefersReduced) {
      setFallback(true);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFallback(true);
      return;
    }

    let rafId = 0;
    let destroyed = false;
    let inView = true;
    let particles: DustParticle[] = [];
    let cssW = 80;
    let cssH = 24;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerInside = false;
    let startTime = performance.now();
    let settled = false;

    const scheduleFrame = () => {
      if (destroyed || rafId || !inView || document.hidden) return;
      rafId = requestAnimationFrame(draw);
    };

    const buildParticles = () => {
      const comp = window.getComputedStyle(measureEl);
      const rect = measureEl.getBoundingClientRect();
      cssW = Math.max(18, Math.ceil(rect.width) + 12);
      cssH = Math.max(14, Math.ceil(rect.height) + 8);
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2);

      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      // Rasterize crisp text on offscreen buffer to sample dot targets
      const off = document.createElement('canvas');
      off.width = Math.max(1, cssW);
      off.height = Math.max(1, cssH);
      const octx = off.getContext('2d');
      if (!octx) return;

      const resolvedFont = `${comp.fontWeight || fontWeight} ${comp.fontSize || '14px'} ${comp.fontFamily || 'sans-serif'}`;
      octx.font = resolvedFont;
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(text, cssW * 0.5, cssH * 0.52);

      const img = octx.getImageData(0, 0, off.width, off.height).data;
      const effDensity = Math.max(2, Math.round(isMobile ? density * 0.72 : density * 0.55));
      const pts: DustParticle[] = [];
      const maxPts = isMobile ? 420 : 950;

      for (let y = 0; y < off.height; y += effDensity) {
        for (let x = 0; x < off.width; x += effDensity) {
          const alpha = img[(y * off.width + x) * 4 + 3];
          if (alpha > 110) {
            const ang = Math.random() * Math.PI * 2;
            const dist = (0.35 + Math.random() * 0.85) * scatter;
            const sx = intro === 'gather' ? x + Math.cos(ang) * dist : x;
            const sy = intro === 'gather' ? y + Math.sin(ang) * dist : y;
            pts.push({
              tx: x,
              ty: y,
              sx,
              sy,
              x: sx,
              y: sy,
              vx: 0,
              vy: 0,
              delay: Math.random() * stagger,
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }

      // Downsample evenly if too many particles
      if (pts.length > maxPts) {
        const stride = pts.length / maxPts;
        particles = [];
        for (let i = 0; i < maxPts; i++) {
          particles.push(pts[Math.floor(i * stride)]);
        }
      } else {
        particles = pts;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      startTime = performance.now();
      settled = false;
    };

    const draw = (now: number) => {
      rafId = 0;
      if (destroyed || !inView || document.hidden) return;
      ctx.clearRect(0, 0, cssW, cssH);

      const elapsed = now - startTime;
      const allGathered = elapsed > gatherDuration + stagger + 120;
      const useStaticFast = allGathered && !pointerInside && idleDrift <= 0.001;

      if (useStaticFast) {
        // Draw crisp settled vector text on top for razor-sharp readability & stop loop
        const comp = window.getComputedStyle(measureEl);
        ctx.font = `${comp.fontWeight || fontWeight} ${comp.fontSize || '14px'} ${comp.fontFamily || 'sans-serif'}`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, cssW * 0.5, cssH * 0.52);
        settled = true;
        return;
      }

      const r = Math.max(0.75, particleSize * 0.55);
      let anyMoving = !allGathered || idleDrift > 0.001;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const localT = Math.max(0, Math.min(1, (elapsed - p.delay) / Math.max(120, gatherDuration)));
        const ease = 1 - Math.pow(1 - localT, 3);

        let gx = p.sx + (p.tx - p.sx) * ease;
        let gy = p.sy + (p.ty - p.sy) * ease;

        if (idleDrift > 0.001 && localT >= 1) {
          gx += Math.sin(now * 0.0018 + p.phase) * idleDrift * 2.2;
          gy += Math.cos(now * 0.0015 + p.phase * 1.3) * idleDrift * 2.2;
        }

        if (pointerInside && !isTouchOnly && pointerRepel > 0) {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          const dist = Math.hypot(dx, dy);
          if (dist < repelRadius && dist > 0.01) {
            const push = (1 - dist / repelRadius) * pointerRepel;
            gx += (dx / dist) * push;
            gy += (dy / dist) * push;
            anyMoving = true;
          }
        }

        p.x += (gx - p.x) * 0.24;
        p.y += (gy - p.y) * 0.24;

        const speed = Math.hypot(gx - p.x, gy - p.y);
        if (speed > 0.08) anyMoving = true;

        ctx.fillStyle =
          highlightMode === 'motion' && speed > 0.85 ? highlightColor : color;

        if (shape === 'square') {
          ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (anyMoving || pointerInside) {
        scheduleFrame();
      } else {
        settled = true;
      }
    };

    buildParticles();
    scheduleFrame();

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        inView = visible;
        if (visible && !document.hidden) {
          if (!settled) scheduleFrame();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '80px 0px' }
    );
    io.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (inView && !settled) {
        scheduleFrame();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onPointerMove = (e: PointerEvent) => {
      if (!inView || document.hidden || e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left - 12 &&
        e.clientX <= rect.right + 12 &&
        e.clientY >= rect.top - 12 &&
        e.clientY <= rect.bottom + 12;
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      if (inside !== pointerInside) {
        pointerInside = inside;
        if (settled) {
          settled = false;
          scheduleFrame();
        }
      } else if (inside && settled) {
        settled = false;
        scheduleFrame();
      }
    };

    const listenPointer = !isTouchOnly && pointerRepel > 0;
    if (listenPointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    document.fonts?.ready.then(() => {
      if (!destroyed) {
        buildParticles();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        scheduleFrame();
      }
    });

    return () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (listenPointer) {
        window.removeEventListener('pointermove', onPointerMove);
      }
    };
  }, [
    color,
    density,
    fontFamily,
    fontSize,
    fontWeight,
    gatherDuration,
    highlightColor,
    highlightMode,
    idleDrift,
    intro,
    particleSize,
    pointerRepel,
    repelRadius,
    scatter,
    shape,
    stagger,
    text,
  ]);

  if (fallback) {
    return (
      <span
        className={`gmkx-pt-fallback ${className}`.trim()}
        style={{ fontSize, fontWeight, fontFamily, color }}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      ref={wrapRef}
      className={`gmkx-pt-root ${className}`.trim()}
      style={{ fontSize, fontWeight, fontFamily }}
    >
      <span ref={measureRef} className="gmkx-pt-measure" aria-hidden="false">
        {text}
      </span>
      <canvas
        ref={canvasRef}
        className="gmkx-pt-canvas"
        style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
        aria-hidden="true"
      />
    </span>
  );
}
