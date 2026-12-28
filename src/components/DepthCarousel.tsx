import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SafeImage } from './SafeImage';
import './DepthCarousel.css';

export interface DepthCarouselItem {
  id: string;
  num: string;
  title: string;
  image: string;
  alt: string;
}

export interface DepthCarouselProps {
  items: DepthCarouselItem[];
  cardWidth?: number;
  cardHeight?: number;
  radius?: number;
  tint?: string;
  depth?: number;
  spread?: number;
  tilt?: number;
  tiltDirection?: 'left' | 'right';
  perspective?: number;
  visibleCards?: number;
  falloff?: number;
  blur?: number;
  duration?: number;
  ease?: string;
  autoplay?: boolean;
  autoplayInterval?: number;
  loop?: boolean;
  showControls?: boolean;
  showIndicators?: boolean;
  onChange?: (index: number, item: DepthCarouselItem) => void;
  className?: string;
}

export function DepthCarousel({
  items,
  cardWidth = 340,
  cardHeight = 420,
  radius = 12,
  tint = '#050507',
  depth = 190,
  spread = 75,
  tilt = 20,
  tiltDirection = 'right',
  perspective = 1500,
  visibleCards = 4,
  falloff = 0.19,
  blur = 4,
  duration = 750,
  ease = 'power3.out',
  autoplay = false,
  autoplayInterval = 4200,
  loop = true,
  showControls = true,
  showIndicators = true,
  onChange,
  className = '',
}: DepthCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const total = items.length;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const responsiveW = isMobile ? Math.min(cardWidth, Math.max(240, window.innerWidth - 72)) : cardWidth;
  const responsiveH = isMobile ? Math.round((responsiveW / cardWidth) * cardHeight) : cardHeight;
  const responsiveSpread = isMobile ? Math.round(spread * 0.42) : spread;
  const responsiveDepth = isMobile ? Math.round(depth * 0.65) : depth;

  const goTo = useCallback(
    (next: number) => {
      if (total === 0) return;
      const target = loop ? ((next % total) + total) % total : Math.max(0, Math.min(total - 1, next));
      setActiveIndex(target);
      onChange?.(target, items[target]);
    },
    [items, loop, onChange, total]
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (!autoplay || total <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      goTo(activeIndex + 1);
    }, autoplayInterval);
    return () => window.clearInterval(id);
  }, [activeIndex, autoplay, autoplayInterval, goTo, total]);

  // Animate 3D perspective stack via GSAP
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dir = tiltDirection === 'right' ? 1 : -1;
    const durSec = prefersReduced ? 0 : Math.max(0.25, duration / 1000);

    cardRefs.current.forEach((el, idx) => {
      if (!el) return;
      let offset = idx - activeIndex;
      if (loop && total > 1) {
        if (offset < 0) offset += total;
      }

      const isVisible = offset >= 0 && offset < visibleCards;
      const absOff = Math.abs(offset);
      const tx = offset * responsiveSpread * dir;
      const tz = -absOff * responsiveDepth;
      const ry = offset === 0 ? 0 : -dir * Math.min(tilt, tilt * (0.45 + absOff * 0.25));
      const scale = Math.max(0.62, 1 - absOff * (falloff * 0.58));
      const opacity = isVisible ? Math.max(0, 1 - absOff * falloff) : 0;
      const blurPx = offset === 0 ? 0 : Math.min(blur * 2.2, absOff * blur * 0.72);
      const ty = absOff * (isMobile ? 6 : -8);

      gsap.to(el, {
        x: tx,
        y: ty,
        z: tz,
        xPercent: -50,
        yPercent: -50,
        rotateY: ry,
        scale,
        opacity,
        filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : 'blur(0px)',
        duration: durSec,
        ease,
        zIndex: total - absOff,
        overwrite: 'auto',
      });
    });
  }, [
    activeIndex,
    blur,
    duration,
    ease,
    falloff,
    isMobile,
    loop,
    responsiveDepth,
    responsiveSpread,
    tilt,
    tiltDirection,
    total,
    visibleCards,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(total - 1);
    }
  };

  return (
    <div
      className={`gmkx-dc-root ${className}`.trim()}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects 3D depth carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div
        className="gmkx-dc-viewport"
        style={{
          perspective: `${perspective}px`,
          minHeight: `${responsiveH + 44}px`,
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div
          className="gmkx-dc-stage"
          style={{
            width: `${responsiveW}px`,
            height: `${responsiveH}px`,
          }}
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-active={isActive ? 'true' : 'false'}
                style={{
                  width: `${responsiveW}px`,
                  height: `${responsiveH}px`,
                  borderRadius: `${radius}px`,
                  backgroundColor: tint,
                }}
                className="gmkx-dc-card"
                onClick={() => {
                  if (!isActive) goTo(idx);
                }}
              >
                <SafeImage
                  src={item.image}
                  alt={item.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fallbackLabel={item.title}
                  className="gmkx-dc-img"
                />
                <div className="gmkx-dc-tint" aria-hidden="true" />
                <span className="gmkx-dc-card-badge" aria-hidden="true">
                  {item.num}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {(showControls || showIndicators) && (
        <div className="gmkx-dc-controls">
          {showControls && (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous project"
              className="gmkx-dc-nav-btn"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {showIndicators && (
            <div className="gmkx-dc-indicators" role="tablist" aria-label="Choose project slide">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`View ${item.title}`}
                  onClick={() => goTo(idx)}
                  className="gmkx-dc-dot"
                />
              ))}
            </div>
          )}

          {showControls && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next project"
              className="gmkx-dc-nav-btn"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
