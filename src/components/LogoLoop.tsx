import React, { useState } from 'react';
import './LogoLoop.css';

export interface LogoLoopItem {
  id: string;
  label: string;
  href: string;
  hoverColor: string;
  icon: React.ReactNode;
}

export interface LogoLoopProps {
  logos: LogoLoopItem[];
  speed?: number;
  direction?: 'left' | 'right';
  logoHeight?: number;
  gap?: number;
  hoverSpeed?: number;
  fadeOut?: boolean;
  scaleOnHover?: boolean;
  layout?: 'line' | 'grid';
  focus?: number;
  magnify?: number;
  muted?: number;
  labels?: 'hover' | 'always' | 'none';
  draggable?: boolean;
  scrollBoost?: number;
  intro?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function LogoLoop({
  logos,
  logoHeight = 25,
  gap = 40,
  scaleOnHover = true,
  magnify = 0.18,
  labels = 'hover',
  ariaLabel = 'Social media links',
  className = '',
}: LogoLoopProps) {
  const [paused, setPaused] = useState(false);
  const hoverScale = scaleOnHover ? 1 + magnify : 1;

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      data-paused={paused ? 'true' : 'false'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`gmkx-logoloop ${className}`.trim()}
    >
      <ul className="gmkx-logoloop-list" style={{ gap: `${gap}px` }}>
        {logos.map((logo, idx) => {
          const isExternal = logo.href.startsWith('http');
          return (
            <li
              key={logo.id}
              className="gmkx-logoloop-item"
              style={
                {
                  '--ll-delay': `${-(idx * 0.55).toFixed(2)}s`,
                  '--ll-dur': `${(3.9 + (idx % 3) * 0.45).toFixed(2)}s`,
                } as React.CSSProperties
              }
            >
              <a
                href={logo.href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                aria-label={logo.label}
                className="gmkx-logoloop-link"
                style={
                  {
                    '--ll-hover-color': logo.hoverColor,
                    '--ll-scale': hoverScale,
                    fontSize: `${logoHeight}px`,
                  } as React.CSSProperties
                }
              >
                {labels === 'hover' && (
                  <span className="gmkx-logoloop-label">{logo.label}</span>
                )}
                {logo.icon}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
