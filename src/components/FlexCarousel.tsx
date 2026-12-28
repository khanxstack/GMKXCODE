import React, { useEffect, useState } from 'react';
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

export function FlexCarousel({
  items,
  cardHeight = 0.5,
  gap = 12,
  radius = 2,
  focusOnClick = true,
  captions = true,
  className = '',
}: FlexCarouselProps) {
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const total = items.length;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const cardH = isMobile ? 240 : Math.round(520 * Math.max(0.45, Math.min(0.85, cardHeight + 0.18)));
  const cardW = isMobile ? 210 : Math.round(cardH * 0.82);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      setFocusedKey(null);
    }
  };

  const renderGroup = (groupIndex: number) => (
    <div
      key={groupIndex}
      className="gmkx-fc-group"
      style={{ gap: `${gap}px`, paddingRight: `${gap}px` }}
      aria-hidden={groupIndex === 1 ? 'true' : undefined}
    >
      {items.map((item, idx) => {
        const key = `${groupIndex}-${idx}`;
        const isFocused = focusedKey === key;
        return (
          <div
            key={key}
            role={groupIndex === 0 ? 'button' : undefined}
            tabIndex={groupIndex === 0 ? 0 : -1}
            aria-label={groupIndex === 0 ? `${item.title} — ${item.subtitle}` : undefined}
            aria-pressed={groupIndex === 0 ? isFocused : undefined}
            data-focused={isFocused ? 'true' : 'false'}
            onClick={() => {
              if (!focusOnClick) return;
              setActiveIdx(idx);
              setFocusedKey((curr) => (curr === key ? null : key));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!focusOnClick) return;
                setActiveIdx(idx);
                setFocusedKey((curr) => (curr === key ? null : key));
              }
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              borderRadius: `${radius}px`,
            }}
            className="gmkx-fc-card"
          >
            <SafeImage
              src={item.src}
              alt={groupIndex === 0 ? item.alt : ''}
              loading="lazy"
              fallbackLabel={item.title}
              ariaHidden={groupIndex === 1}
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
  );

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="The Manifesto visual carousel"
      onKeyDown={handleKeyDown}
      className={`gmkx-flex-carousel ${className}`.trim()}
    >
      <div className="gmkx-fc-viewport">
        <div
          className="gmkx-fc-marquee"
          style={{ ['--gmkx-fc-duration' as string]: isMobile ? '28s' : '36s' }}
        >
          {renderGroup(0)}
          {renderGroup(1)}
        </div>
      </div>

      <div className="gmkx-fc-footer">
        <span className="tabular-nums">
          {String(activeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span className="gmkx-fc-hint">Hover to Pause · Click to Focus</span>
      </div>
    </div>
  );
}
