import React, { useMemo } from 'react';
import './ShinyText.css';

export interface ShinyTextProps {
  children?: React.ReactNode;
  text?: string;
  color?: string;
  shineColor?: string;
  angle?: number;
  glow?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function ShinyText({
  children,
  text,
  color = '#B8BAC0',
  shineColor = '#FFFFFF',
  angle = 125,
  glow = 0,
  className = '',
  style,
}: ShinyTextProps) {
  const gradient = useMemo(
    () =>
      `linear-gradient(${angle}deg, ${color} 0%, ${shineColor} 32%, #D8DADF 54%, ${shineColor} 76%, ${color} 100%)`,
    [angle, color, shineColor]
  );

  const inlineStyle: React.CSSProperties = {
    ['--shiny-base' as string]: shineColor,
    ['--shiny-gradient' as string]: gradient,
    filter:
      glow > 0
        ? `drop-shadow(0 0 ${Math.round(glow * 12)}px rgba(255,255,255,${Math.min(0.45, glow * 0.4)}))`
        : undefined,
    ...style,
  };

  return (
    <span className={`gmkx-shiny-text ${className}`.trim()} style={inlineStyle}>
      {children ?? text}
    </span>
  );
}
