import React, { useEffect, useRef, useState } from 'react';
import { SPIRAL_ITEMS } from '../data/portfolioData';
import { SafeImage } from './SafeImage';

export function InfiniteSpiralGallery() {
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragRef = useRef<{ active: boolean; startY: number; startPhase: number }>({
    active: false,
    startY: 0,
    startPhase: 0,
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || paused) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => p + dt * 0.36);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  const count = SPIRAL_ITEMS.length;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, startY: e.clientY, startPhase: phase };
    setPaused(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const delta = (dragRef.current.startY - e.clientY) * 0.012;
    setPhase(dragRef.current.startPhase + delta);
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
    setPaused(false);
  };

  return (
    <div
      role="region"
      aria-label="Engineering disciplines 3D spiral gallery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        if (!dragRef.current.active) setPaused(false);
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      className="relative w-full h-[420px] sm:h-[480px] flex items-center justify-center overflow-hidden select-none cursor-grab active:cursor-grabbing"
      style={{ perspective: '1150px' }}
    >
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {SPIRAL_ITEMS.map((item, idx) => {
          const angle = ((idx / count) * Math.PI * 2) + phase;
          const x = Math.sin(angle) * 145;
          const z = Math.cos(angle) * 165;
          const y = Math.sin(angle + Math.PI * 0.25) * 112;
          const depth = (z + 165) / 330; // 0 (back) -> 1 (front)
          const scale = 0.72 + depth * 0.44;
          const opacity = 0.34 + depth * 0.66;
          const rotateY = -Math.sin(angle) * 24;
          const zIndex = Math.round(depth * 100);

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setPhase(-(idx / count) * Math.PI * 2)}
              aria-label={`Focus ${item.label}`}
              className="absolute w-[190px] sm:w-[228px] h-[136px] sm:h-[160px] rounded-2xl overflow-hidden bg-[#0A0C10] border-2 border-white/90 shadow-[0_24px_52px_-14px_rgba(0,0,0,0.92),0_0_18px_rgba(255,255,255,0.12)] transition-[border-color,box-shadow] duration-200 hover:border-white hover:shadow-[0_24px_52px_-14px_rgba(0,0,0,0.92),0_0_24px_rgba(255,255,255,0.25)] cursor-pointer"
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex,
                filter: depth < 0.35 ? 'blur(1px)' : 'none',
              }}
            >
              <SafeImage
                src={item.src}
                alt={item.alt}
                fallbackLabel={item.label}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none"
              />
              <span className="absolute left-3 bottom-2.5 right-3 text-left text-[11px] font-medium text-[#F5F2EB] tracking-wide truncate">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
