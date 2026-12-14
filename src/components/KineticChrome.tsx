import { useEffect, useRef, useState } from 'react';

interface KineticChromeProps {
  warpActive: boolean;
}

export function KineticChrome({ warpActive }: KineticChromeProps) {
  const progressRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const [preloaderOpacity, setPreloaderOpacity] = useState(1);
  const [preloaderVisible, setPreloaderVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const completed = document.documentElement.classList.contains('welcome-completed');
    return !reduced && !completed;
  });
  const [preloaderScale, setPreloaderScale] = useState(0.25);

  useEffect(() => {
    if (!preloaderVisible) return;
    const t1 = window.setTimeout(() => setPreloaderScale(0.65), 120);
    const t2 = window.setTimeout(() => setPreloaderScale(1), 340);
    const t3 = window.setTimeout(() => {
      setPreloaderOpacity(0);
      window.setTimeout(() => setPreloaderVisible(false), 300);
    }, 620);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [preloaderVisible]);

  // Scroll Progress Bar
  useEffect(() => {
    const updateScrollProgress = () => {
      if (!progressRef.current) return;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressRef.current.style.transform = `scaleX(${progress})`;
    };
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();
    return () => window.removeEventListener('scroll', updateScrollProgress);
  }, []);

  // Custom Desktop Cursor + Magnetic Buttons
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopPointer = window.matchMedia('(pointer: fine)').matches;
    if (!isDesktopPointer || prefersReducedMotion) return;

    document.body.classList.add('custom-cursor-active');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target as HTMLElement | null;
      const magEl = target?.closest('[data-magnetic="true"]') as HTMLElement | null;
      if (magEl) {
        const rect = magEl.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        magEl.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const labelEl = target?.closest('[data-cursor-label]') as HTMLElement | null;
      if (labelEl && ringRef.current && labelRef.current) {
        const text = labelEl.getAttribute('data-cursor-label') || '';
        ringRef.current.style.width = '72px';
        ringRef.current.style.height = '72px';
        ringRef.current.style.backgroundColor = 'rgba(76, 215, 246, 0.9)';
        ringRef.current.style.borderColor = 'transparent';
        labelRef.current.textContent = text;
        labelRef.current.style.opacity = '1';
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const related = e.relatedTarget as HTMLElement | null;
      const fromLabel = target?.closest('[data-cursor-label]') as HTMLElement | null;
      const toLabel = related?.closest('[data-cursor-label]') as HTMLElement | null;
      if (fromLabel && fromLabel !== toLabel && ringRef.current && labelRef.current) {
        ringRef.current.style.width = '36px';
        ringRef.current.style.height = '36px';
        ringRef.current.style.backgroundColor = 'transparent';
        ringRef.current.style.borderColor = 'rgba(76, 215, 246, 0.6)';
        labelRef.current.style.opacity = '0';
      }

      const fromMag = target?.closest('[data-magnetic="true"]') as HTMLElement | null;
      const toMag = related?.closest('[data-magnetic="true"]') as HTMLElement | null;
      if (fromMag && fromMag !== toMag) {
        fromMag.style.transform = 'translate3d(0, 0, 0)';
      }
    };

    const animateCursor = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animateCursor);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);
    rafId = requestAnimationFrame(animateCursor);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Top Scroll Progress Indicator */}
      <div aria-hidden="true" className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-surface-container-lowest">
        <div
          id="scroll-progress-bar"
          ref={progressRef}
          className="h-full bg-primary origin-left"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Custom Desktop Cursor */}
      <div
        id="custom-cursor-dot"
        ref={dotRef}
        aria-hidden="true"
        className="hidden md:block fixed top-0 left-0 w-2 h-2 rounded-full bg-primary pointer-events-none z-50 -translate-x-1/2 -translate-y-1/2"
      />
      <div
        id="custom-cursor-ring"
        ref={ringRef}
        aria-hidden="true"
        className="hidden md:flex items-center justify-center fixed top-0 left-0 w-9 h-9 rounded-full border border-primary/60 pointer-events-none z-50 -translate-x-1/2 -translate-y-1/2"
      >
        <span
          id="custom-cursor-label"
          ref={labelRef}
          className="font-label text-label-sm text-on-primary opacity-0 transition-opacity duration-150"
        />
      </div>

      {/* KHXN / GMKXCODE Preloader */}
      {preloaderVisible && (
        <div
          id="khxn-preloader"
          aria-hidden="true"
          className="fixed inset-0 z-50 bg-surface-dim flex flex-col items-center justify-center gap-6 transition-opacity duration-300"
          style={{ opacity: preloaderOpacity }}
        >
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-3">
              <span className="font-headline text-display-md-mobile md:text-display-md text-primary tracking-tight">
                KHXN
              </span>
              <span className="font-label text-label-md text-outline">// GMKXCODE</span>
            </div>
            <span className="font-label text-label-sm text-on-surface-variant">
              INITIALIZING MOTION ENGINE
            </span>
          </div>
          <div className="w-48 h-1 rounded-full bg-surface-container-high overflow-hidden">
            <div
              id="preloader-bar"
              className="h-full bg-primary origin-left transition-transform duration-150"
              style={{ transform: `scaleX(${preloaderScale})` }}
            />
          </div>
        </div>
      )}

      {/* Kinetic Portal Warp Overlay */}
      <div
        id="welcome-warp-overlay"
        aria-hidden="true"
        className={`fixed inset-0 z-50 pointer-events-none opacity-0 bg-gradient-to-br from-primary/25 via-surface-dim/80 to-secondary/20 backdrop-blur-sm ${
          warpActive ? 'welcome-warp-active' : ''
        }`}
      />
    </>
  );
}
