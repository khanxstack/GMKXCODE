import React, { useEffect, useRef } from 'react';
import './Magnet.css';

export interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  magnetStrength?: number;
  maxOffset?: number;
  axis?: 'both' | 'x' | 'y';
  tilt?: number;
  scale?: number;
  exclusive?: boolean;
  disabled?: boolean;
  wrapperClassName?: string;
  innerClassName?: string;
}

export function Magnet({
  children,
  padding = 90,
  magnetStrength = 3,
  maxOffset = 18,
  axis = 'both',
  tilt = 3,
  scale = 1.035,
  disabled = false,
  wrapperClassName = '',
  innerClassName = '',
}: MagnetProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const inner = innerRef.current;
    if (!wrapper || !inner || disabled) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (prefersReduced || isTouchOnly) return;

    let tx = 0;
    let ty = 0;
    let rx = 0;
    let ry = 0;
    let sc = 1;
    let cx = 0;
    let cy = 0;
    let crx = 0;
    let cry = 0;
    let csc = 1;
    let rafId = 0;
    let running = false;

    const clamp = (v: number, lim: number) => Math.max(-lim, Math.min(lim, v));

    const tick = () => {
      const k = 0.14;
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      crx += (rx - crx) * k;
      cry += (ry - cry) * k;
      csc += (sc - csc) * k;

      inner.style.transform = `perspective(700px) translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) rotateX(${crx.toFixed(2)}deg) rotateY(${cry.toFixed(2)}deg) scale(${csc.toFixed(4)})`;

      const settled =
        Math.abs(tx - cx) < 0.04 &&
        Math.abs(ty - cy) < 0.04 &&
        Math.abs(rx - crx) < 0.04 &&
        Math.abs(ry - cry) < 0.04 &&
        Math.abs(sc - csc) < 0.001;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
        if (tx === 0 && ty === 0 && sc === 1) {
          inner.style.transform = '';
        }
      }
    };

    const start = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = wrapper.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.5;
      const withinX = Math.abs(e.clientX - centerX) < rect.width * 0.5 + padding;
      const withinY = Math.abs(e.clientY - centerY) < rect.height * 0.5 + padding;

      if (withinX && withinY) {
        const dx = (e.clientX - centerX) / Math.max(1, magnetStrength);
        const dy = (e.clientY - centerY) / Math.max(1, magnetStrength);
        tx = axis === 'y' ? 0 : clamp(dx, maxOffset);
        ty = axis === 'x' ? 0 : clamp(dy, maxOffset);
        rx = tilt > 0 ? clamp((-dy / Math.max(1, maxOffset)) * tilt, tilt) : 0;
        ry = tilt > 0 ? clamp((dx / Math.max(1, maxOffset)) * tilt, tilt) : 0;
        sc = scale;
      } else {
        tx = 0;
        ty = 0;
        rx = 0;
        ry = 0;
        sc = 1;
      }
      start();
    };

    const onPointerLeave = () => {
      tx = 0;
      ty = 0;
      rx = 0;
      ry = 0;
      sc = 1;
      start();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [axis, disabled, magnetStrength, maxOffset, padding, scale, tilt]);

  return (
    <div ref={wrapperRef} className={`gmkx-magnet-wrapper ${wrapperClassName}`.trim()}>
      <div ref={innerRef} className={`gmkx-magnet-inner ${innerClassName}`.trim()}>
        {children}
      </div>
    </div>
  );
}
