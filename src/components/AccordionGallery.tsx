import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SafeImage } from './SafeImage';
import './AccordionGallery.css';

export interface AccordionGalleryItem {
  id: string;
  num: string;
  label: string;
  subtitle?: string;
  image: string;
  alt: string;
}

export interface AccordionGalleryProps {
  items: AccordionGalleryItem[];
  defaultIndex?: number;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  grayscale?: boolean;
  showLabels?: boolean;
  duration?: number;
  ease?: string;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  trigger?: 'hover' | 'click';
  height?: number;
  gap?: number;
  radius?: number;
  expandRatio?: number;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function AccordionGallery({
  items,
  defaultIndex = 0,
  accentColor = '#D8D8D5',
  overlayColor = '#090A0D',
  textColor = '#E7E7E5',
  grayscale = true,
  showLabels = true,
  duration = 0.7,
  ease = 'power3.out',
  parallax = 0.35,
  tilt = 5,
  stagger = 0.08,
  trigger = 'hover',
  height = 440,
  gap = 8,
  radius = 12,
  expandRatio = 0.48,
  orientation = 'horizontal',
  className = '',
}: AccordionGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(
    Math.min(Math.max(0, defaultIndex), Math.max(0, items.length - 1))
  );
  const [isMobile, setIsMobile] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mediaRefs = useRef<Array<HTMLDivElement | null>>([]);
  const hasEnteredRef = useRef(false);

  const effectiveOrientation = isMobile ? 'vertical' : orientation;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  // Subtle entrance reveal
  useEffect(() => {
    const root = rootRef.current;
    if (!root || hasEnteredRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      hasEnteredRef.current = true;
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !hasEnteredRef.current) {
          hasEnteredRef.current = true;
          const panels = panelRefs.current.filter(Boolean);
          gsap.fromTo(
            panels,
            { opacity: 0.15, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger,
              ease: 'power3.out',
              clearProps: 'opacity,y',
            }
          );
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(root);
    return () => io.disconnect();
  }, [stagger]);

  // Animate panel flex weights smoothly via GSAP
  useEffect(() => {
    const panels = panelRefs.current.filter((p): p is HTMLButtonElement => Boolean(p));
    if (panels.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = panels.length;
    const activeFlex = Math.max(2.2, (expandRatio * count) / Math.max(0.2, 1 - expandRatio));
    const inactiveFlex = 1;

    panels.forEach((panel, idx) => {
      const targetFlex = idx === activeIndex ? activeFlex : inactiveFlex;
      if (effectiveOrientation === 'vertical') {
        const targetH = idx === activeIndex ? 228 : 66;
        if (prefersReduced) {
          gsap.set(panel, { height: targetH, flexGrow: 0, flexBasis: 'auto' });
        } else {
          gsap.to(panel, {
            height: targetH,
            flexGrow: 0,
            flexBasis: 'auto',
            duration: Math.max(0.35, duration * 0.8),
            ease,
            overwrite: 'auto',
          });
        }
      } else {
        if (prefersReduced) {
          gsap.set(panel, { flexGrow: targetFlex, height: '100%', flexBasis: 0 });
        } else {
          gsap.to(panel, {
            flexGrow: targetFlex,
            height: '100%',
            flexBasis: 0,
            duration,
            ease,
            overwrite: 'auto',
          });
        }
      }
    });
  }, [activeIndex, effectiveOrientation, expandRatio, duration, ease, items.length]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, idx: number) => {
      if (e.pointerType === 'touch' || isMobile) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const el = e.currentTarget;
      const media = mediaRefs.current[idx];
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;

      if (tilt > 0 && idx === activeIndex) {
        gsap.to(el, {
          rotateY: px * tilt * 1.4,
          rotateX: -py * tilt * 1.2,
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
      if (media && parallax > 0) {
        const shift = parallax * 26;
        gsap.to(media, {
          x: -px * shift,
          y: -py * shift,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    },
    [activeIndex, isMobile, parallax, tilt]
  );

  const handlePointerLeave = useCallback((e: React.PointerEvent<HTMLButtonElement>, idx: number) => {
    const media = mediaRefs.current[idx];
    gsap.to(e.currentTarget, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.55,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    if (media) {
      gsap.to(media, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const max = items.length - 1;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = idx === max ? 0 : idx + 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = idx === 0 ? max : idx - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = max;
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setActiveIndex(idx);
      return;
    }

    if (next >= 0) {
      e.preventDefault();
      setActiveIndex(next);
      panelRefs.current[next]?.focus();
    }
  };

  const containerStyle: React.CSSProperties = {
    gap: `${gap}px`,
    height: effectiveOrientation === 'horizontal' ? `${height}px` : 'auto',
  };

  return (
    <div
      ref={rootRef}
      role="tablist"
      aria-label="Core engineering disciplines"
      aria-orientation={effectiveOrientation}
      data-orientation={effectiveOrientation}
      style={containerStyle}
      className={`accordion-gallery-root ${className}`.trim()}
    >
      {items.map((item, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={item.id}
            ref={(el) => {
              panelRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`${item.num} ${item.label}`}
            data-active={isActive ? 'true' : 'false'}
            data-grayscale={grayscale ? 'true' : 'false'}
            style={{ borderRadius: `${radius}px` }}
            className="accordion-gallery-panel"
            onMouseEnter={() => {
              if (trigger === 'hover' && !isMobile) setActiveIndex(idx);
            }}
            onClick={() => setActiveIndex(idx)}
            onFocus={() => setActiveIndex(idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onPointerMove={(e) => handlePointerMove(e, idx)}
            onPointerLeave={(e) => handlePointerLeave(e, idx)}
          >
            <div
              ref={(el) => {
                mediaRefs.current[idx] = el;
              }}
              className="accordion-gallery-media"
            >
              <SafeImage
                src={item.image}
                alt={item.alt}
                loading="lazy"
                fallbackLabel={item.label}
                className="accordion-gallery-img"
              />
            </div>

            {/* Controlled dark scrim so labels remain crisp without blue/neon glow */}
            <div
              className="accordion-gallery-overlay"
              style={{
                background: isActive
                  ? `linear-gradient(180deg, rgba(9, 10, 13, 0.14) 0%, rgba(9, 10, 13, 0.34) 48%, ${overlayColor}E8 100%)`
                  : `linear-gradient(180deg, ${overlayColor}78 0%, ${overlayColor}9E 50%, ${overlayColor}DE 100%)`,
              }}
              aria-hidden="true"
            />

            {showLabels && (
              <>
                {/* Collapsed label strip */}
                <div className="accordion-gallery-collapsed-meta" aria-hidden="true">
                  <span className="accordion-gallery-collapsed-num">{item.num}</span>
                  <span className="accordion-gallery-collapsed-title">{item.label}</span>
                </div>

                {/* Expanded caption */}
                <div className="accordion-gallery-caption" style={{ color: textColor }}>
                  <span
                    className="accordion-gallery-accent-bar"
                    style={{ backgroundColor: accentColor }}
                    aria-hidden="true"
                  />
                  <span className="accordion-gallery-num" style={{ color: accentColor }}>
                    {item.num} / {String(items.length).padStart(2, '0')}
                  </span>
                  <h3 className="accordion-gallery-title" style={{ color: textColor }}>
                    {item.label}
                  </h3>
                  {item.subtitle && <p className="accordion-gallery-desc">{item.subtitle}</p>}
                </div>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
