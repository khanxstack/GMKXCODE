import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SPIRAL_ITEMS } from '../data/portfolioData';
import { SafeImage } from './SafeImage';

export function InfiniteSpiralGallery() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const phaseRef = useRef(0);
  const pausedRef = useRef(false);
  const inViewRef = useRef(true);
  const isMobileRef = useRef(false);
  const dragRef = useRef<{ active: boolean; startY: number; startPhase: number }>({
    active: false,
    startY: 0,
    startPhase: 0,
  });
  const [, setReady] = useState(0);

  const count = SPIRAL_ITEMS.length;

  const applyPositions = useCallback((phase: number) => {
    const mobile = isMobileRef.current;
    const radiusX = mobile ? 96 : 145;
    const radiusZ = mobile ? 120 : 165;
    const radiusY = mobile ? 86 : 112;

    for (let idx = 0; idx < count; idx++) {
      const el = cardRefs.current[idx];
      if (!el) continue;
      const angle = (idx / count) * Math.PI * 2 + phase;
      const x = Math.sin(angle) * radiusX;
      const z = Math.cos(angle) * radiusZ;
      const y = Math.sin(angle + Math.PI * 0.25) * radiusY;
      const depth = (z + radiusZ) / (radiusZ * 2); // 0 (back) -> 1 (front)
      const scale = 0.72 + depth * 0.44;
      const opacity = 0.34 + depth * 0.66;
      const rotateY = -Math.sin(angle) * (mobile ? 18 : 24);
      const zIndex = Math.round(depth * 100);

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zIndex);
      el.style.filter = depth < 0.35 && !mobile ? 'blur(1px)' : 'none';
    }
  }, [count]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const updateMobile = () => {
      isMobileRef.current = window.innerWidth < 640;
      applyPositions(phaseRef.current);
    };
    updateMobile();
    setReady(1);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let last = performance.now();

    const startLoop = () => {
      if (prefersReduced || rafId || !inViewRef.current || document.hidden || pausedRef.current) return;
      last = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!inViewRef.current || document.hidden || pausedRef.current) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phaseRef.current += dt * 0.36;
      applyPositions(phaseRef.current);
      rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries.some((entry) => entry.isIntersecting);
        if (inViewRef.current) startLoop();
        else stopLoop();
      },
      { rootMargin: '80px 0px' }
    );
    io.observe(root);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    window.addEventListener('resize', updateMobile, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    startLoop();

    // Attach helper so drag/hover can cleanly wake loop without re-rendering
    (root as HTMLDivElement & { __resumeSpiral?: () => void }).__resumeSpiral = startLoop;

    return () => {
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', updateMobile);
      document.removeEventListener('visibilitychange', onVisibility);
      delete (root as HTMLDivElement & { __resumeSpiral?: () => void }).__resumeSpiral;
    };
  }, [applyPositions]);

  const resume = () => {
    const root = rootRef.current as (HTMLDivElement & { __resumeSpiral?: () => void }) | null;
    root?.__resumeSpiral?.();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, startY: e.clientY, startPhase: phaseRef.current };
    pausedRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const delta = (dragRef.current.startY - e.clientY) * 0.012;
    phaseRef.current = dragRef.current.startPhase + delta;
    applyPositions(phaseRef.current);
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
    pausedRef.current = false;
    resume();
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="Engineering disciplines 3D spiral gallery"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        if (!dragRef.current.active) {
          pausedRef.current = false;
          resume();
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="relative w-full h-[360px] sm:h-[480px] flex items-center justify-center overflow-hidden select-none cursor-grab active:cursor-grabbing"
      style={{ perspective: '1150px', touchAction: 'pan-y' }}
    >
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {SPIRAL_ITEMS.map((item, idx) => (
          <button
            key={item.label}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => {
              phaseRef.current = -(idx / count) * Math.PI * 2;
              applyPositions(phaseRef.current);
            }}
            aria-label={`Focus ${item.label}`}
            className="absolute w-[166px] sm:w-[228px] h-[118px] sm:h-[160px] rounded-2xl overflow-hidden bg-[#0A0C10] border-2 border-white/90 shadow-[0_24px_52px_-14px_rgba(0,0,0,0.92),0_0_18px_rgba(255,255,255,0.12)] transition-[border-color,box-shadow] duration-200 hover:border-white hover:shadow-[0_24px_52px_-14px_rgba(0,0,0,0.92),0_0_24px_rgba(255,255,255,0.25)] cursor-pointer will-change-transform"
          >
            <SafeImage
              src={item.src}
              alt={item.alt}
              loading="eager"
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
        ))}
      </div>
    </div>
  );
}
