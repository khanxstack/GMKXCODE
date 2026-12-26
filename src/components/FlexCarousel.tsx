import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { SafeImage } from './SafeImage';
import './FlexCarousel.css';

export interface FlexCarouselItem {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
}

export interface FlexCarouselProps {
  items: FlexCarouselItem[];
  preset?: 'liquid' | 'flat';
  intro?: 'rise' | 'none';
  cardHeight?: number;
  gap?: number;
  radius?: number;
  squeeze?: number;
  focusOnClick?: boolean;
  captions?: boolean;
  autoplay?: boolean;
  captureWheel?: boolean;
  className?: string;
}

const LENS_VERT = `
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const LENS_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform float uVelocity;
  uniform float uTime;
  void main() {
    // Subtle liquid-glass silver refraction band reacting to horizontal drag velocity
    float edge = pow(abs(vUv.x - 0.5) * 2.0, 2.2);
    float shimmer = sin(vUv.x * 16.0 - uTime * 1.4 + uVelocity * 0.6) * 0.5 + 0.5;
    float band = smoothstep(0.55, 0.0, abs(vUv.y - 0.5)) * edge;
    float alpha = clamp((abs(uVelocity) * 0.09 + 0.025) * band * (0.4 + shimmer * 0.6), 0.0, 0.16);
    gl_FragColor = vec4(vec3(0.90, 0.90, 0.89) * alpha, alpha);
  }
`;

export function FlexCarousel({
  items,
  preset = 'liquid',
  cardHeight = 0.5,
  gap = 12,
  radius = 2,
  squeeze = 0.2,
  focusOnClick = true,
  captions = true,
  captureWheel = true,
  className = '',
}: FlexCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const glHostRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const total = items.length;
  const scrollPosRef = useRef({ current: 0, target: 0, velocity: 0, dragging: false, startX: 0, startTarget: 0 });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const cardH = isMobile ? 240 : Math.round(520 * Math.max(0.45, Math.min(0.85, cardHeight + 0.18)));
  const cardW = isMobile ? 210 : Math.round(cardH * 0.82);

  const snapTo = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(total - 1, idx));
      setActiveIdx(clamped);
      scrollPosRef.current.target = clamped * (cardW + gap);
    },
    [cardW, gap, total]
  );

  // Subtle OGL liquid refraction lens overlay reacting to drag velocity
  useEffect(() => {
    const host = glHostRef.current;
    if (!host || preset !== 'liquid') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: 1 });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    host.appendChild(gl.canvas);
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: LENS_VERT,
      fragment: LENS_FRAG,
      transparent: true,
      uniforms: {
        uVelocity: { value: 0 },
        uTime: { value: 0 },
      },
    });
    const mesh = new Mesh(gl, { geometry, program });

    const resize = () => {
      renderer.setSize(Math.max(2, host.clientWidth), Math.max(2, host.clientHeight));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let rafId = 0;
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const startTs = performance.now();
    const loop = (now: number) => {
      if (inView && !document.hidden) {
        const s = scrollPosRef.current;
        const prev = s.current;
        s.current += (s.target - s.current) * 0.1;
        s.velocity = s.current - prev;

        if (trackRef.current) {
          const skew = Math.max(-6, Math.min(6, -s.velocity * squeeze * 0.45));
          trackRef.current.style.transform = `translate3d(${(-s.current).toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
        }

        program.uniforms.uVelocity.value = Math.min(2, Math.abs(s.velocity) * 0.15);
        program.uniforms.uTime.value = (now - startTs) * 0.001;
        renderer.render({ scene: mesh });
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      if (host.contains(gl.canvas)) host.removeChild(gl.canvas);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [preset, squeeze]);

  // Ensure smooth transform update even without OGL liquid mode
  useEffect(() => {
    if (preset === 'liquid') return;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${(-activeIdx * (cardW + gap)).toFixed(2)}px, 0, 0)`;
    }
  }, [activeIdx, cardW, gap, preset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = scrollPosRef.current;
    s.dragging = true;
    s.startX = e.clientX;
    s.startTarget = s.target;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = scrollPosRef.current;
    if (!s.dragging) return;
    const maxScroll = Math.max(0, (total - 1) * (cardW + gap));
    const dx = e.clientX - s.startX;
    s.target = Math.max(-40, Math.min(maxScroll + 40, s.startTarget - dx * 1.15));
    if (Math.abs(dx) > 12 && focusedIdx !== null) {
      setFocusedIdx(null);
    }
  };

  const handlePointerUp = () => {
    const s = scrollPosRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    const nearest = Math.round(s.target / Math.max(1, cardW + gap));
    snapTo(nearest);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!captureWheel) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      e.preventDefault();
      if (focusedIdx !== null) setFocusedIdx(null);
      const maxScroll = Math.max(0, (total - 1) * (cardW + gap));
      scrollPosRef.current.target = Math.max(
        0,
        Math.min(maxScroll, scrollPosRef.current.target + (e.deltaX || e.deltaY) * 0.85)
      );
      const nearest = Math.round(scrollPosRef.current.target / Math.max(1, cardW + gap));
      setActiveIdx(Math.max(0, Math.min(total - 1, nearest)));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      snapTo(activeIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      snapTo(activeIdx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      snapTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      snapTo(total - 1);
    } else if (e.key === 'Escape') {
      setFocusedIdx(null);
    }
  };

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="The Manifesto visual carousel"
      onKeyDown={handleKeyDown}
      className={`gmkx-flex-carousel ${className}`.trim()}
    >
      <div
        ref={viewportRef}
        className="gmkx-fc-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
      >
        <div ref={glHostRef} className="gmkx-fc-gl-layer" aria-hidden="true" />
        <div ref={trackRef} className="gmkx-fc-track" style={{ gap: `${gap}px` }}>
          {items.map((item, idx) => {
            const isFocused = focusedIdx === idx;
            const isActive = idx === activeIdx;
            const push =
              focusedIdx === null
                ? 0
                : idx < focusedIdx
                  ? -22
                  : idx > focusedIdx
                    ? 22
                    : 0;
            return (
              <div
                key={item.title}
                data-focused={isFocused ? 'true' : 'false'}
                onClick={() => {
                  if (focusOnClick) {
                    setFocusedIdx((curr) => (curr === idx ? null : idx));
                  }
                  snapTo(idx);
                }}
                style={{
                  width: `${cardW}px`,
                  height: `${cardH}px`,
                  borderRadius: `${radius}px`,
                  transform: `translateX(${push}px) scale(${isFocused ? 1.09 : isActive ? 1.0 : 0.94})`,
                  filter: isFocused || isActive ? 'grayscale(0.08) brightness(0.95)' : 'grayscale(1) brightness(0.55)',
                  opacity: isFocused || isActive ? 1 : 0.78,
                }}
                className="gmkx-fc-card"
              >
                <SafeImage
                  src={item.src}
                  alt={item.alt}
                  fallbackLabel={item.title}
                  className="gmkx-fc-img"
                />
                <div className="gmkx-fc-scrim" aria-hidden="true" />
                {captions && (
                  <div className="gmkx-fc-caption">
                    <span className="gmkx-fc-title">{item.title}</span>
                    <span className="gmkx-fc-subtitle">{item.subtitle}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="gmkx-fc-footer">
        <span className="tabular-nums">
          {String(activeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span className="gmkx-fc-hint">Drag · Click to Focus</span>
      </div>
    </div>
  );
}
