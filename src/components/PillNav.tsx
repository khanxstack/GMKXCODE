import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import './PillNav.css';

export interface PillNavItem {
  label: string;
  href: string;
}

export interface PillNavProps {
  items: PillNavItem[];
  defaultActiveIndex?: number;
  activeIndex?: number;
  theme?: 'dark' | 'light';
  layout?: 'joined' | 'separated';
  itemStyle?: 'pill' | 'underline';
  hoverEffect?: 'fill' | 'subtle';
  indicator?: 'dot' | 'none';
  surface?: 'glass' | 'solid';
  size?: 'sm' | 'md' | 'lg';
  highlightColor?: string;
  highlightTextColor?: string;
  textColor?: string;
  bounce?: number;
  stretch?: number;
  collapse?: 'auto' | 'mobile' | 'never';
  intro?: boolean;
  ariaLabel?: string;
  className?: string;
  onItemSelect?: (index: number, item: PillNavItem) => void;
}

export function PillNav({
  items,
  defaultActiveIndex = 0,
  activeIndex: controlledIndex,
  theme = 'dark',
  layout = 'joined',
  itemStyle = 'pill',
  hoverEffect = 'fill',
  indicator = 'dot',
  surface = 'glass',
  size = 'md',
  highlightColor = '#D8D8D5',
  highlightTextColor = '#090909',
  textColor = '#E7E7E5',
  bounce = 0.3,
  stretch = 0.5,
  collapse = 'auto',
  intro = true,
  ariaLabel = 'GMKXCODE Main Navigation',
  className = '',
  onItemSelect,
}: PillNavProps) {
  const [internalIndex, setInternalIndex] = useState(defaultActiveIndex);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeIdx = controlledIndex !== undefined ? controlledIndex : internalIndex;

  const navRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const hoverPillRef = useRef<HTMLSpanElement>(null);
  const manualScrollUntilRef = useRef<number>(0);

  const updateIndicator = useCallback(
    (animateStretch = false) => {
      const track = trackRef.current;
      const ind = indicatorRef.current;
      const activeEl = itemRefs.current[activeIdx];
      if (!track || !ind || !activeEl) return;

      const left = activeEl.offsetLeft;
      const width = activeEl.offsetWidth;
      ind.style.width = `${width}px`;
      ind.style.opacity = '1';

      if (animateStretch && stretch > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const stretchScale = 1 + Math.min(0.24, stretch * 0.16);
        ind.style.transform = `translate3d(${left}px, 0, 0) scaleX(${stretchScale})`;
        window.setTimeout(() => {
          if (indicatorRef.current) {
            indicatorRef.current.style.transform = `translate3d(${left}px, 0, 0) scaleX(1)`;
          }
        }, 120);
      } else {
        ind.style.transform = `translate3d(${left}px, 0, 0) scaleX(1)`;
      }
    },
    [activeIdx, stretch]
  );

  // Measure responsive collapse
  useEffect(() => {
    const checkCollapse = () => {
      if (collapse === 'never') {
        setIsCollapsed(false);
        return;
      }
      if (collapse === 'mobile' || collapse === 'auto') {
        setIsCollapsed(window.innerWidth < 640);
      }
    };
    checkCollapse();
    window.addEventListener('resize', checkCollapse, { passive: true });
    return () => window.removeEventListener('resize', checkCollapse);
  }, [collapse]);

  // Close drawer when switching to desktop or pressing Escape or clicking outside
  useEffect(() => {
    if (!isCollapsed && drawerOpen) setDrawerOpen(false);
  }, [isCollapsed, drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [drawerOpen]);

  // Position sliding highlight pill
  useLayoutEffect(() => {
    if (isCollapsed) return;
    updateIndicator(true);
  }, [activeIdx, isCollapsed, items.length, updateIndicator]);

  useEffect(() => {
    if (isCollapsed || !trackRef.current) return;
    const ro = new ResizeObserver(() => updateIndicator(false));
    ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [isCollapsed, updateIndicator]);

  // Hover fill indicator
  useEffect(() => {
    const hoverEl = hoverPillRef.current;
    if (!hoverEl || hoverEffect !== 'fill' || isCollapsed) return;
    if (hoveredIndex === null || hoveredIndex === activeIdx) {
      hoverEl.style.opacity = '0';
      return;
    }
    const target = itemRefs.current[hoveredIndex];
    if (!target) {
      hoverEl.style.opacity = '0';
      return;
    }
    hoverEl.style.width = `${target.offsetWidth}px`;
    hoverEl.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
    hoverEl.style.opacity = '1';
  }, [hoveredIndex, activeIdx, hoverEffect, isCollapsed]);

  // Scroll-spy syncing active indicator to visible section
  useEffect(() => {
    if (controlledIndex !== undefined) return;
    const sectionEntries = items
      .map((item, idx) => {
        if (!item.href.startsWith('#')) return null;
        const el = document.querySelector<HTMLElement>(item.href);
        return el ? { el, idx } : null;
      })
      .filter((entry): entry is { el: HTMLElement; idx: number } => entry !== null);

    if (sectionEntries.length === 0) return;

    const ratios = new Map<number, number>();
    const io = new IntersectionObserver(
      (entries) => {
        if (performance.now() < manualScrollUntilRef.current) return;
        entries.forEach((entry) => {
          const match = sectionEntries.find((s) => s.el === entry.target);
          if (match) {
            ratios.set(match.idx, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        });

        let bestIdx = -1;
        let bestScore = 0;
        ratios.forEach((ratio, idx) => {
          if (ratio > bestScore) {
            bestScore = ratio;
            bestIdx = idx;
          }
        });

        if (bestIdx >= 0) {
          setInternalIndex(bestIdx);
        }
      },
      {
        rootMargin: '-18% 0px -38% 0px',
        threshold: [0.05, 0.2, 0.45, 0.7],
      }
    );

    sectionEntries.forEach(({ el }) => io.observe(el));

    // Also handle initial URL hash
    if (window.location.hash) {
      const hashIdx = items.findIndex((i) => i.href === window.location.hash);
      if (hashIdx >= 0) setInternalIndex(hashIdx);
    }

    return () => io.disconnect();
  }, [items, controlledIndex]);

  const handleSelect = (e: React.MouseEvent<HTMLAnchorElement>, idx: number, item: PillNavItem) => {
    if (controlledIndex === undefined) {
      setInternalIndex(idx);
    }
    onItemSelect?.(idx, item);
    setDrawerOpen(false);

    if (item.href.startsWith('#')) {
      const target = document.querySelector<HTMLElement>(item.href);
      if (target) {
        e.preventDefault();
        manualScrollUntilRef.current = performance.now() + 850;
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'start',
        });
        window.history.replaceState(null, '', item.href);
      }
    }
  };

  const easeOvershoot = 1 + Math.min(0.65, Math.max(0, bounce) * 1.35);
  const rootStyle = {
    '--pill-highlight': highlightColor,
    '--pill-highlight-text': highlightTextColor,
    '--pill-text': textColor,
    '--pill-ease': `cubic-bezier(0.34, ${easeOvershoot.toFixed(2)}, 0.64, 1)`,
    '--pill-duration': '420ms',
  } as React.CSSProperties;

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      data-theme={theme}
      data-layout={layout}
      data-surface={surface}
      data-size={size}
      data-item-style={itemStyle}
      style={rootStyle}
      className={`gmkx-pillnav-root ${intro ? 'gmkx-pillnav-intro' : ''} ${className}`.trim()}
    >
      {isCollapsed ? (
        <>
          <button
            type="button"
            className="gmkx-pillnav-mobile-btn"
            aria-expanded={drawerOpen}
            aria-controls="gmkx-pillnav-mobile-drawer"
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <span>{items[activeIdx]?.label ?? 'Menu'}</span>
            {drawerOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
          </button>

          {drawerOpen && (
            <div
              id="gmkx-pillnav-mobile-drawer"
              role="menu"
              className="gmkx-pillnav-drawer"
            >
              {items.map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  aria-current={idx === activeIdx ? 'true' : undefined}
                  onClick={(e) => handleSelect(e, idx, item)}
                  className="gmkx-pillnav-drawer-link"
                >
                  <span>{item.label}</span>
                  {indicator === 'dot' && idx === activeIdx && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-current"
                    />
                  )}
                </a>
              ))}
            </div>
          )}
        </>
      ) : (
        <div
          ref={trackRef}
          className="gmkx-pillnav-track"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {hoverEffect === 'fill' && (
            <span ref={hoverPillRef} className="gmkx-pillnav-hover-pill" aria-hidden="true" />
          )}
          <span ref={indicatorRef} className="gmkx-pillnav-indicator" aria-hidden="true" />
          {items.map((item, idx) => (
            <a
              key={item.href}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              href={item.href}
              aria-current={idx === activeIdx ? 'true' : undefined}
              onMouseEnter={() => setHoveredIndex(idx)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              onClick={(e) => handleSelect(e, idx, item)}
              className="gmkx-pillnav-item"
            >
              {indicator === 'dot' && <span className="gmkx-pillnav-dot" aria-hidden="true" />}
              <span>{item.label}</span>
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
