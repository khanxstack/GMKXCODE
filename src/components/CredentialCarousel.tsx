import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Hash,
} from 'lucide-react';
import type { CredentialItem } from '../data/portfolioData';
import { SafeImage } from './SafeImage';
import { TiltedCard, TiltedCardLayer } from './TiltedCard';
import './CredentialCarousel.css';

export interface CredentialCarouselProps {
  items: CredentialItem[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onInspect: (item: CredentialItem, trigger: HTMLButtonElement | null) => void;
  preset?: 'liquid' | 'flat';
  intro?: 'rise' | 'none';
  focusOnClick?: boolean;
  captions?: boolean;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  paused?: boolean;
}

function getIssuerMonogram(issuer: string): string {
  const firstSegment = issuer.split('/')[0]?.trim() || issuer;
  const words = firstSegment.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

export function CredentialCarousel({
  items,
  activeIndex,
  onActiveIndexChange,
  onInspect,
  preset = 'liquid',
  intro = 'rise',
  focusOnClick = true,
  captions = true,
  autoPlay = true,
  autoPlayInterval = 2000,
  paused = false,
}: CredentialCarouselProps) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileCardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Direct physics state (avoids 60 FPS React re-renders)
  const posRef = useRef(activeIndex);
  const targetRef = useRef(activeIndex);
  const velRef = useRef(0); // cards per second
  const phaseRef = useRef<'idle' | 'coast' | 'snap'>('idle');
  const lastFrameTsRef = useRef(0);
  const rafRef = useRef(0);
  const inViewRef = useRef(true);
  const reducedRef = useRef(false);
  const pointerPendingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragCapturedRef = useRef(false);
  const dragClearTimerRef = useRef<number>(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const dragMovedRef = useRef(false);
  const dragSamplesRef = useRef<Array<{ pos: number; t: number }>>([]);
  const liveReportedIdxRef = useRef(activeIndex);
  const lastWheelTsRef = useRef(0);
  const userPauseUntilRef = useRef(0);
  const itemsLenRef = useRef(items.length);
  itemsLenRef.current = items.length;

  const noteUserInteraction = useCallback((cooldownMs = 0) => {
    if (cooldownMs > 0) {
      userPauseUntilRef.current = Math.max(
        userPauseUntilRef.current,
        Date.now() + cooldownMs
      );
    }
    setInteractionTick((tick) => tick + 1);
  }, []);

  const total = items.length;
  const safeIndex = Math.max(0, Math.min(total - 1, activeIndex));
  const activeItem = items[safeIndex];

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  // Apply curved liquid-glass CSS transforms directly to card DOM nodes
  const applyTransforms = useCallback(
    (pos: number) => {
      const len = itemsLenRef.current;
      const isTablet = window.innerWidth < 1024;
      const spacing = isTablet ? 280 : 395;
      const isLiquid = preset === 'liquid' && !reducedRef.current;

      for (let i = 0; i < len; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const diff = i - pos;
        const absDiff = Math.abs(diff);

        // Hide distant off-stage cards cleanly for crisp performance
        if (absDiff > 3.6) {
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        el.style.visibility = 'visible';
        el.style.pointerEvents = 'auto';

        const clamped = Math.max(-3.2, Math.min(3.2, diff));
        const x = isLiquid
          ? clamped * spacing - Math.sign(clamped) * Math.pow(Math.min(absDiff, 3), 1.45) * 18
          : clamped * spacing;
        const y = isLiquid ? Math.min(38, absDiff * absDiff * 5.2) : 0;
        const z = isLiquid ? -Math.min(260, absDiff * 86) : 0;
        const rotY = isLiquid ? Math.max(-32, Math.min(32, -clamped * 14.5)) : 0;
        const scale = Math.max(0.68, 1 - Math.min(absDiff, 3) * (isLiquid ? 0.145 : 0.1));
        const opacity = Math.max(0, 1 - absDiff * 0.34);

        el.style.zIndex = String(Math.round(50 - absDiff * 10));
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
    },
    [preset]
  );

  const stopRaf = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const stepPhysics = useCallback(
    (now: number) => {
      rafRef.current = 0;
      if (!inViewRef.current || document.hidden || isMobile) {
        lastFrameTsRef.current = 0;
        return;
      }

      if (reducedRef.current) {
        posRef.current = targetRef.current;
        velRef.current = 0;
        phaseRef.current = 'idle';
        lastFrameTsRef.current = 0;
        applyTransforms(posRef.current);
        return;
      }

      const prevTs = lastFrameTsRef.current || now - 16.67;
      lastFrameTsRef.current = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) * 0.001));
      const maxIdx = Math.max(0, itemsLenRef.current - 1);

      if (!draggingRef.current) {
        if (phaseRef.current === 'coast') {
          const isOutOfBounds = posRef.current < 0 || posRef.current > maxIdx;
          // Responsive exponential velocity damping (heavier when beyond edges)
          const damping = isOutOfBounds ? 11.5 : 4.2;
          velRef.current *= Math.exp(-damping * dt);
          posRef.current += velRef.current * dt;

          // Pull gently back when coasting past boundaries
          if (posRef.current < 0) {
            velRef.current += -posRef.current * 42 * dt;
          } else if (posRef.current > maxIdx) {
            velRef.current += (maxIdx - posRef.current) * 42 * dt;
          }

          // Keep active caption/counter synced as cards glide past center
          const nearest = Math.max(0, Math.min(maxIdx, Math.round(posRef.current)));
          if (nearest !== liveReportedIdxRef.current) {
            liveReportedIdxRef.current = nearest;
            onActiveIndexChange(nearest);
          }

          // Hand off to magnetic snap spring once momentum naturally decays
          const atEdge =
            (posRef.current <= -0.18 && velRef.current < 0) ||
            (posRef.current >= maxIdx + 0.18 && velRef.current > 0);
          if (Math.abs(velRef.current) < 0.85 || atEdge) {
            const snapTarget = Math.max(
              0,
              Math.min(maxIdx, Math.round(posRef.current + velRef.current * 0.11))
            );
            targetRef.current = snapTarget;
            phaseRef.current = 'snap';
            if (snapTarget !== liveReportedIdxRef.current) {
              liveReportedIdxRef.current = snapTarget;
              onActiveIndexChange(snapTarget);
            }
          }
        } else if (phaseRef.current === 'snap') {
          // Near-critically damped spring for smooth, responsive magnetic settling
          const omega = 12.5;
          const zeta = 0.94;
          const disp = posRef.current - targetRef.current;
          const accel = -(omega * omega) * disp - 2 * zeta * omega * velRef.current;
          velRef.current += accel * dt;
          posRef.current += velRef.current * dt;

          if (Math.abs(disp) < 0.0018 && Math.abs(velRef.current) < 0.008) {
            posRef.current = targetRef.current;
            velRef.current = 0;
            phaseRef.current = 'idle';
          }
        }
      }

      applyTransforms(posRef.current);

      if (draggingRef.current || phaseRef.current !== 'idle') {
        rafRef.current = requestAnimationFrame(stepPhysics);
      } else {
        lastFrameTsRef.current = 0;
      }
    },
    [applyTransforms, isMobile, onActiveIndexChange]
  );

  const wakePhysics = useCallback(() => {
    if (!rafRef.current && !isMobile && inViewRef.current && !document.hidden) {
      lastFrameTsRef.current = 0;
      rafRef.current = requestAnimationFrame(stepPhysics);
    }
  }, [isMobile, stepPhysics]);

  // Sync target whenever external activeIndex changes (arrows, auto-slide, filter, keys)
  useEffect(() => {
    liveReportedIdxRef.current = safeIndex;
    if (draggingRef.current || phaseRef.current === 'coast') {
      return;
    }
    targetRef.current = safeIndex;
    if (isMobile) {
      const card = mobileCardRefs.current[safeIndex];
      const track = mobileTrackRef.current;
      if (card && track) {
        const targetLeft =
          card.offsetLeft - (track.clientWidth - card.clientWidth) * 0.5;
        track.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: reducedRef.current ? 'auto' : 'smooth',
        });
      }
      return;
    }
    if (reducedRef.current) {
      posRef.current = safeIndex;
      velRef.current = 0;
      phaseRef.current = 'idle';
      applyTransforms(safeIndex);
    } else if (Math.abs(safeIndex - posRef.current) > 0.002) {
      phaseRef.current = 'snap';
      wakePhysics();
    }
  }, [safeIndex, isMobile, applyTransforms, wakePhysics]);

  // Initial layout, reduced-motion, visibility & resize observers
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedRef.current = mq.matches;
    setIsReducedMotion(mq.matches);
    const onMq = () => {
      reducedRef.current = mq.matches;
      setIsReducedMotion(mq.matches);
      applyTransforms(posRef.current);
    };
    mq.addEventListener?.('change', onMq);

    const observed = isMobile ? mobileTrackRef.current : stageWrapRef.current;
    let io: IntersectionObserver | null = null;
    if (observed) {
      io = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((e) => e.isIntersecting);
          inViewRef.current = visible;
          setIsInView(visible);
          if (visible) wakePhysics();
          else stopRaf();
        },
        { rootMargin: '80px 0px' }
      );
      io.observe(observed);
      if (!isMobile) applyTransforms(posRef.current);
    }

    const onVisibility = () => {
      const hidden = document.hidden;
      setIsTabHidden(hidden);
      if (hidden) stopRaf();
      else if (inViewRef.current) wakePhysics();
    };
    const onResize = () => {
      if (!isMobile) applyTransforms(posRef.current);
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      stopRaf();
      io?.disconnect();
      mq.removeEventListener?.('change', onMq);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, [applyTransforms, isMobile, stopRaf, wakePhysics]);

  // Auto-slide certificates left every autoPlayInterval ms
  useEffect(() => {
    if (
      !autoPlay ||
      paused ||
      total <= 1 ||
      isHovered ||
      isDragging ||
      isTouching ||
      !isInView ||
      isTabHidden ||
      isReducedMotion
    ) {
      return;
    }

    const remainingCooldown = Math.max(0, userPauseUntilRef.current - Date.now());
    const delay = Math.max(autoPlayInterval, remainingCooldown);

    const timer = window.setTimeout(() => {
      if (
        draggingRef.current ||
        pointerPendingRef.current ||
        document.hidden ||
        !inViewRef.current
      ) {
        return;
      }
      const nextIdx = (safeIndex + 1) % total;
      targetRef.current = nextIdx;
      onActiveIndexChange(nextIdx);
      wakePhysics();
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    autoPlay,
    autoPlayInterval,
    paused,
    total,
    safeIndex,
    isHovered,
    isDragging,
    isTouching,
    isInView,
    isTabHidden,
    isReducedMotion,
    interactionTick,
    onActiveIndexChange,
    wakePhysics,
  ]);

  // Reset physics immediately when filter changes (items list changes)
  useEffect(() => {
    posRef.current = 0;
    targetRef.current = 0;
    velRef.current = 0;
    phaseRef.current = 'idle';
    liveReportedIdxRef.current = 0;
    dragSamplesRef.current = [];
    if (isMobile) {
      mobileTrackRef.current?.scrollTo({ left: 0, behavior: 'auto' });
    } else {
      requestAnimationFrame(() => applyTransforms(0));
    }
  }, [items, isMobile, applyTransforms]);

  const goTo = useCallback(
    (idx: number) => {
      if (total === 0) return;
      const clamped = Math.max(0, Math.min(total - 1, idx));
      targetRef.current = clamped;
      liveReportedIdxRef.current = clamped;
      phaseRef.current = 'snap';
      onActiveIndexChange(clamped);
      wakePhysics();
    },
    [onActiveIndexChange, total, wakePhysics]
  );

  // Desktop Pointer Drag Handlers (defer setPointerCapture until real drag starts so clicks reach child cards)
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || total <= 1 || e.button !== 0) return;
    if (dragClearTimerRef.current) {
      window.clearTimeout(dragClearTimerRef.current);
      dragClearTimerRef.current = 0;
    }
    pointerPendingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    draggingRef.current = false;
    dragMovedRef.current = false;
    dragCapturedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = posRef.current;
    // Catch mid-flight carousel immediately where the user grabs it
    velRef.current = 0;
    phaseRef.current = 'idle';
    dragSamplesRef.current = [{ pos: posRef.current, t: performance.now() }];
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      (!pointerPendingRef.current && !draggingRef.current) ||
      e.pointerId !== activePointerIdRef.current
    ) {
      return;
    }
    const dx = e.clientX - dragStartXRef.current;
    if (!draggingRef.current) {
      if (Math.abs(dx) <= 6) return;
      draggingRef.current = true;
      dragMovedRef.current = true;
      velRef.current = 0;
      phaseRef.current = 'idle';
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        dragCapturedRef.current = true;
      } catch {
        dragCapturedRef.current = false;
      }
      wakePhysics();
    }
    const pxPerCard = window.innerWidth < 1024 ? 260 : 340;
    const rawPos = dragStartPosRef.current - dx / pxPerCard;
    const maxIdx = Math.max(0, total - 1);
    // Progressive rubber-band resistance beyond start/end boundaries
    let nextPos = rawPos;
    if (rawPos < 0) {
      const over = -rawPos;
      nextPos = -over / (1 + over * 1.9);
    } else if (rawPos > maxIdx) {
      const over = rawPos - maxIdx;
      nextPos = maxIdx + over / (1 + over * 1.9);
    }

    const now = performance.now();
    const samples = dragSamplesRef.current;
    samples.push({ pos: nextPos, t: now });
    // Keep a rolling 110ms sample window for smooth, jitter-free release velocity
    while (samples.length > 2 && now - samples[0].t > 110) {
      samples.shift();
    }

    posRef.current = nextPos;
    applyTransforms(nextPos);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      (!pointerPendingRef.current && !draggingRef.current) ||
      e.pointerId !== activePointerIdRef.current
    ) {
      return;
    }
    pointerPendingRef.current = false;
    activePointerIdRef.current = null;

    if (!draggingRef.current) {
      dragSamplesRef.current = [];
      return;
    }

    draggingRef.current = false;
    setIsDragging(false);
    if (dragCapturedRef.current) {
      dragCapturedRef.current = false;
      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if browser already released capture
      }
    }

    // Compute smooth flick velocity (cards/sec) from rolling window
    const now = performance.now();
    const samples = dragSamplesRef.current.filter((s) => now - s.t <= 120);
    dragSamplesRef.current = [];
    let releaseVel = 0;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dtSec = Math.max(0.012, (last.t - first.t) * 0.001);
      releaseVel = Math.max(-14, Math.min(14, (last.pos - first.pos) / dtSec));
    }

    const maxIdx = Math.max(0, total - 1);
    const outOfBounds = posRef.current < 0 || posRef.current > maxIdx;
    if (!reducedRef.current && !outOfBounds && Math.abs(releaseVel) > 0.95) {
      // Launch natural momentum coast that hands off to magnetic snap when velocity decays
      velRef.current = releaseVel;
      phaseRef.current = 'coast';
      wakePhysics();
    } else {
      // Gentle release: preserve velocity into critically damped spring to nearest card
      velRef.current = releaseVel * 0.65;
      const snapIdx = Math.max(
        0,
        Math.min(maxIdx, Math.round(posRef.current + releaseVel * 0.08))
      );
      goTo(snapIdx);
    }

    noteUserInteraction(2200);
    dragClearTimerRef.current = window.setTimeout(() => {
      dragMovedRef.current = false;
      dragClearTimerRef.current = 0;
    }, 0);
  };

  // Horizontal wheel / trackpad gesture (never traps normal vertical page scroll)
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (isMobile || total <= 1) return;
    const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!isHorizontal) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;

    e.preventDefault();
    const now = performance.now();
    if (now - lastWheelTsRef.current < 240) return;
    lastWheelTsRef.current = now;
    goTo((safeIndex + (delta > 0 ? 1 : -1) + total) % total);
    noteUserInteraction();
  };

  // Mobile scroll-snap index tracking (throttled via RAF)
  const mobileScrollRaf = useRef(0);
  const onMobileScroll = () => {
    if (mobileScrollRaf.current) return;
    mobileScrollRaf.current = requestAnimationFrame(() => {
      mobileScrollRaf.current = 0;
      const track = mobileTrackRef.current;
      if (!track || total <= 1) return;
      const center = track.scrollLeft + track.clientWidth * 0.5;
      let bestIdx = safeIndex;
      let bestDist = Infinity;
      for (let i = 0; i < total; i++) {
        const el = mobileCardRefs.current[i];
        if (!el) continue;
        const elCenter = el.offsetLeft + el.clientWidth * 0.5;
        const dist = Math.abs(center - elCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      if (bestIdx !== safeIndex) {
        onActiveIndexChange(bestIdx);
      }
    });
  };

  useEffect(() => {
    return () => {
      if (mobileScrollRaf.current) cancelAnimationFrame(mobileScrollRaf.current);
      if (dragClearTimerRef.current) window.clearTimeout(dragClearTimerRef.current);
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(safeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(safeIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(total - 1);
    }
  };

  if (total === 0 || !activeItem) {
    return null;
  }

  const progressPct = total <= 1 ? 100 : ((safeIndex + 1) / total) * 100;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Credentials liquid-glass carousel"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={`gmkx-cc-root ${intro === 'rise' ? 'gmkx-cc-rise' : ''}`.trim()}
    >
      {/* Desktop Perspective Liquid-Glass Stage OR Mobile Native Snap Track */}
      {isMobile ? (
        <div
          ref={mobileTrackRef}
          onScroll={onMobileScroll}
          onTouchStart={() => setIsTouching(true)}
          onTouchEnd={() => {
            setIsTouching(false);
            noteUserInteraction(3500);
          }}
          onTouchCancel={() => {
            setIsTouching(false);
            noteUserInteraction(3500);
          }}
          data-single={total === 1 ? 'true' : 'false'}
          className="gmkx-cc-mobile-track"
        >
          {items.map((item, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  mobileCardRefs.current[idx] = el;
                }}
                type="button"
                data-active={isActive ? 'true' : 'false'}
                aria-label={
                  isActive
                    ? `View certificate: ${item.title}`
                    : `Focus certificate: ${item.title}`
                }
                onClick={(e) => {
                  if (!focusOnClick || isActive) {
                    onInspect(item, e.currentTarget);
                  } else {
                    goTo(idx);
                  }
                }}
                className="gmkx-cc-mobile-card"
              >
                <SafeImage
                  src={item.image || ''}
                  alt={`${item.title} certificate from ${item.issuer}`}
                  loading={Math.abs(idx - safeIndex) <= 2 ? 'eager' : 'lazy'}
                  fallbackLabel={getIssuerMonogram(item.issuer)}
                  className="gmkx-cc-img"
                />
                <div className="gmkx-cc-glass-sheen" aria-hidden="true" />
                <div className="gmkx-cc-card-meta">
                  {item.featured ? (
                    <span className="gmkx-cc-badge">Featured</span>
                  ) : (
                    <span />
                  )}
                  <span className="gmkx-cc-ordinal">{item.num}</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div
          ref={stageWrapRef}
          data-dragging={isDragging ? 'true' : 'false'}
          data-single={total === 1 ? 'true' : 'false'}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onWheel={onWheel}
          className="gmkx-cc-stage-wrap"
        >
          {preset === 'liquid' && <div className="gmkx-cc-lens" aria-hidden="true" />}

          <div className="gmkx-cc-stage">
            {items.map((item, idx) => {
              const isActive = idx === safeIndex;
              if (isActive) {
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    type="button"
                    data-active="true"
                    aria-label={`Open details for ${item.title}`}
                    onClick={(e) => {
                      if (dragMovedRef.current) {
                        dragMovedRef.current = false;
                        return;
                      }
                      onInspect(item, e.currentTarget);
                    }}
                    className="gmkx-cc-item"
                  >
                    <TiltedCard
                      imageSrc={item.image || ''}
                      altText={`${item.title} certificate from ${item.issuer}`}
                      objectFit="contain"
                      captionText="Click to View Certificate"
                      showTooltip
                      containerWidth="100%"
                      containerHeight="100%"
                      imageWidth="100%"
                      imageHeight="100%"
                      rotateAmplitude={11}
                      scaleOnHover={1.035}
                      perspective={920}
                      radius={16}
                      smoothness={0.62}
                      glare={0.48}
                      glareColor="#ffffff"
                      shadow={0.6}
                      parallax={0.9}
                      gyroscope={false}
                      intro={false}
                      flipOnClick={false}
                    >
                      <TiltedCardLayer depth={20}>
                        <div className="gmkx-cc-card-meta">
                          {item.featured ? (
                            <span className="gmkx-cc-badge">Featured</span>
                          ) : (
                            <span />
                          )}
                          <span className="gmkx-cc-ordinal">{item.num}</span>
                        </div>
                      </TiltedCardLayer>
                    </TiltedCard>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  data-active="false"
                  aria-label={`Focus ${item.title}`}
                  onClick={(e) => {
                    if (dragMovedRef.current) {
                      dragMovedRef.current = false;
                      return;
                    }
                    if (!focusOnClick) {
                      onInspect(item, e.currentTarget);
                    } else {
                      goTo(idx);
                    }
                  }}
                  className="gmkx-cc-item"
                >
                  <SafeImage
                    src={item.image || ''}
                    alt={`${item.title} certificate from ${item.issuer}`}
                    loading={Math.abs(idx - safeIndex) <= 3 ? 'eager' : 'lazy'}
                    fallbackLabel={getIssuerMonogram(item.issuer)}
                    className="gmkx-cc-img"
                  />
                  <div className="gmkx-cc-glass-sheen" aria-hidden="true" />
                  <div className="gmkx-cc-card-meta">
                    {item.featured ? (
                      <span className="gmkx-cc-badge">Featured</span>
                    ) : (
                      <span />
                    )}
                    <span className="gmkx-cc-ordinal">{item.num}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Certificate Caption & Actions */}
      {captions && (
        <div className="gmkx-cc-caption-panel" aria-live="polite">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#C0C0C0]">
            <span>{activeItem.categoryLabel}</span>
            {activeItem.featured && (
              <>
                <span aria-hidden="true" className="text-[#55585E]">
                  ·
                </span>
                <span className="text-[#F2F3F5]">Featured</span>
              </>
            )}
          </div>

          <h3 className="font-headline text-xl sm:text-2xl md:text-[28px] font-semibold tracking-[-0.02em] leading-snug text-[#F5F2EB] text-balance">
            {activeItem.title}
          </h3>

          <p className="text-xs sm:text-sm text-[#AFAFAF]">{activeItem.issuer}</p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 font-mono text-[11px] text-[#9A9CA3]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#77797D] shrink-0" />
              <span>{activeItem.date || 'Date not printed'}</span>
            </span>
            {activeItem.duration && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#77797D] shrink-0" />
                <span>{activeItem.duration}</span>
              </span>
            )}
            {activeItem.credentialId && (
              <span className="inline-flex items-center gap-1.5 text-[#D8D8D8] break-all">
                <Hash className="w-3.5 h-3.5 text-[#77797D] shrink-0" />
                <span>{activeItem.credentialId}</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={(e) => onInspect(activeItem, e.currentTarget)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E6E7E9] px-4 py-2.5 text-[11px] font-mono uppercase tracking-[0.13em] text-[#111113] font-semibold hover:bg-white transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Certificate</span>
            </button>

            {activeItem.verificationUrl && (
              <a
                href={activeItem.verificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/18 bg-white/[0.03] px-4 py-2.5 text-[11px] font-mono uppercase tracking-[0.13em] text-[#E5E4E2] hover:border-white/45 hover:text-white transition-colors"
              >
                <span>{activeItem.verificationLabel || 'Verify Credential'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Navigation Controls, Counter & Progress Hairline */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-white/10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={total <= 1}
            onClick={() => goTo((safeIndex - 1 + total) % total)}
            aria-label="Previous credential"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/16 bg-white/[0.02] text-[#E5E4E2] hover:bg-[#E5E4E2] hover:text-[#050507] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="font-mono text-xs tracking-[0.18em] text-[#E5E4E2] tabular-nums min-w-[74px] text-center">
            {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <button
            type="button"
            disabled={total <= 1}
            onClick={() => goTo((safeIndex + 1) % total)}
            aria-label="Next credential"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/16 bg-white/[0.02] text-[#E5E4E2] hover:bg-[#E5E4E2] hover:text-[#050507] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="gmkx-cc-progress-track" aria-hidden="true">
          <div
            className="gmkx-cc-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E9098] text-center sm:text-right">
          {total === 1
            ? 'Click Certificate to Inspect'
            : isMobile
              ? 'Swipe · Tap Center to Inspect'
              : 'Auto-slides · Hover to Pause · Click Center to Inspect'}
        </span>
      </div>
    </div>
  );
}
