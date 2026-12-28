import { useEffect, useRef } from 'react';
import './TechText.css';

export interface TechTextProps {
  text: string;
  fontWeight?: number;
  fontSize?: number;
  letterSpacing?: number;
  align?: 'left' | 'center' | 'right';
  color?: string;
  accentColor?: string;
  reveal?: 'letter' | 'none';
  reach?: number;
  softness?: number;
  dashLength?: number;
  dashGap?: number;
  strokeWidth?: number;
  specks?: number;
  selection?: boolean;
  labels?: boolean;
  draggable?: boolean;
  bounce?: number;
  clickKick?: boolean;
  intro?: 'none' | 'fade';
  guides?: boolean;
  sweep?: boolean;
  className?: string;
  fontFamily?: string;
}

interface GlyphBox {
  char: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  amount: number;
}

export function TechText({
  text,
  fontWeight = 600,
  fontSize = 82,
  letterSpacing = -0.03,
  align = 'center',
  color = '#E7E7E5',
  accentColor = '#D8D8D5',
  reveal = 'letter',
  reach = 140,
  softness = 0.7,
  dashLength = 4,
  dashGap = 2,
  strokeWidth = 1.4,
  specks = 6,
  selection = true,
  className = '',
  fontFamily = '"Radio Canada Big", "Plus Jakarta Sans", sans-serif',
}: TechTextProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    const isMobile = window.innerWidth < 768;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    let cssW = 300;
    let cssH = 100;
    let activeFontSize = fontSize;
    let glyphs: GlyphBox[] = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let inView = false;
    let rafId = 0;
    let running = false;

    const layout = () => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(200, Math.floor(rect.width || wrap.parentElement?.clientWidth || 600));
      dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);

      // Fit text responsively into 1 or 2 crisp lines
      let fSize = Math.min(fontSize, Math.max(26, Math.floor(cssW * 0.13)));
      const measureWidth = (str: string, sz: number) => {
        ctx.font = `${fontWeight} ${sz}px ${fontFamily}`;
        let total = 0;
        const ls = sz * letterSpacing;
        for (let i = 0; i < str.length; i++) {
          total += ctx.measureText(str[i]).width + (i < str.length - 1 ? ls : 0);
        }
        return total;
      };

      const maxLineW = cssW * 0.96;
      const lines: string[] = [];

      // Try single line first; wrap neatly if text would get too small
      if (measureWidth(text, fSize) <= maxLineW) {
        lines.push(text);
      } else {
        // Reduce slightly up to 0.72 before wrapping
        const singleFit = fSize * (maxLineW / Math.max(1, measureWidth(text, fSize)));
        if (singleFit >= Math.max(30, fontSize * 0.66)) {
          fSize = Math.floor(singleFit);
          lines.push(text);
        } else {
          // Wrap into balanced lines by words
          const words = text.split(' ');
          let curr = '';
          fSize = Math.min(fontSize * 0.85, Math.max(28, Math.floor(cssW * 0.115)));
          for (const word of words) {
            const test = curr ? `${curr} ${word}` : word;
            if (curr && measureWidth(test, fSize) > maxLineW) {
              lines.push(curr);
              curr = word;
            } else {
              curr = test;
            }
          }
          if (curr) lines.push(curr);
          // Ensure widest line fits
          let widest = 0;
          lines.forEach((l) => {
            widest = Math.max(widest, measureWidth(l, fSize));
          });
          if (widest > maxLineW) {
            fSize = Math.max(24, Math.floor(fSize * (maxLineW / widest)));
          }
        }
      }

      activeFontSize = fSize;
      const lineH = Math.ceil(fSize * 1.16);
      const padY = Math.ceil(fSize * 0.22);
      cssH = lines.length * lineH + padY * 2;

      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      glyphs = [];
      ctx.font = `${fontWeight} ${fSize}px ${fontFamily}`;
      ctx.textBaseline = 'alphabetic';
      const ls = fSize * letterSpacing;

      lines.forEach((line, lIdx) => {
        const lineW = measureWidth(line, fSize);
        let startX = 0;
        if (align === 'center') startX = (cssW - lineW) * 0.5;
        else if (align === 'right') startX = cssW - lineW;
        const baseY = padY + lIdx * lineH + fSize * 0.88;

        let cursorX = startX;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          const cw = ctx.measureText(ch).width;
          glyphs.push({
            char: ch,
            x: cursorX,
            y: baseY,
            w: cw,
            h: fSize * 0.84,
            cx: cursorX + cw * 0.5,
            cy: baseY - fSize * 0.36,
            amount: 0,
          });
          cursorX += cw + ls;
        }
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.font = `${fontWeight} ${activeFontSize}px ${fontFamily}`;
      ctx.textBaseline = 'alphabetic';

      let stillMoving = false;
      let focusGlyph: GlyphBox | null = null;
      let maxAmt = 0;

      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        let target = 0;
        if (reveal === 'letter' && pointerActive && g.char.trim() !== '') {
          const dist = Math.hypot(pointerX - g.cx, pointerY - g.cy);
          if (dist < reach) {
            const norm = 1 - dist / Math.max(1, reach);
            target = Math.pow(norm, Math.max(0.4, 1.4 - softness));
          }
        }
        g.amount += (target - g.amount) * 0.18;
        if (Math.abs(target - g.amount) > 0.005) stillMoving = true;
        else g.amount = target;

        if (g.amount > maxAmt) {
          maxAmt = g.amount;
          focusGlyph = g;
        }

        if (g.char.trim() === '') continue;

        if (g.amount <= 0.04) {
          ctx.fillStyle = color;
          ctx.fillText(g.char, g.x, g.y);
        } else {
          // Crossfade from solid silver fill to delicate dashed vector outline
          ctx.save();
          ctx.globalAlpha = Math.max(0.08, 1 - g.amount * 0.88);
          ctx.fillStyle = color;
          ctx.fillText(g.char, g.x, g.y);
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = Math.min(1, g.amount * 1.1);
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = strokeWidth;
          ctx.setLineDash([dashLength, dashGap]);
          ctx.lineJoin = 'round';
          ctx.strokeText(g.char, g.x, g.y);
          ctx.restore();
        }
      }

      // Subtle dashed selection box & specks on the active letter (no labels)
      if (selection && focusGlyph && maxAmt > 0.25) {
        const pad = 4;
        const bx = focusGlyph.x - pad;
        const by = focusGlyph.y - focusGlyph.h - pad;
        const bw = focusGlyph.w + pad * 2;
        const bh = focusGlyph.h + pad * 2.2;

        ctx.save();
        ctx.globalAlpha = Math.min(0.65, maxAmt * 0.72);
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 0.9;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(bx, by, bw, bh);

        // Corner node handles
        ctx.setLineDash([]);
        ctx.fillStyle = accentColor;
        const s = 3;
        ctx.fillRect(bx - s / 2, by - s / 2, s, s);
        ctx.fillRect(bx + bw - s / 2, by - s / 2, s, s);
        ctx.fillRect(bx - s / 2, by + bh - s / 2, s, s);
        ctx.fillRect(bx + bw - s / 2, by + bh - s / 2, s, s);

        // Subtle deterministic specks
        for (let k = 0; k < specks; k++) {
          const ang = (k / Math.max(1, specks)) * Math.PI * 2 + 0.4;
          const r = Math.max(bw, bh) * (0.58 + (k % 3) * 0.14);
          const sx = focusGlyph.cx + Math.cos(ang) * r;
          const sy = focusGlyph.cy + Math.sin(ang) * r * 0.75;
          ctx.globalAlpha = (0.25 + (k % 2) * 0.25) * maxAmt;
          ctx.fillRect(sx, sy, 1.5, 1.5);
        }
        ctx.restore();
      }

      if ((pointerActive || stillMoving) && inView && !prefersReduced && !isTouchOnly) {
        rafId = requestAnimationFrame(draw);
      } else {
        running = false;
      }
    };

    const ensureDraw = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(draw);
      }
    };

    layout();
    draw();

    const ro = new ResizeObserver(() => {
      layout();
      draw();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) draw();
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced || isTouchOnly || e.pointerType === 'touch' || !inView) return;
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      const wasActive = pointerActive;
      pointerActive =
        pointerX >= -reach &&
        pointerX <= rect.width + reach &&
        pointerY >= -reach &&
        pointerY <= rect.height + reach;
      if (pointerActive || wasActive) ensureDraw();
    };

    const onPointerLeave = () => {
      if (!pointerActive) return;
      pointerActive = false;
      ensureDraw();
    };

    if (!prefersReduced && !isTouchOnly) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }

    document.fonts?.ready.then(() => {
      layout();
      draw();
    });

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      if (!prefersReduced && !isTouchOnly) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeave);
      }
    };
  }, [
    accentColor,
    align,
    color,
    dashGap,
    dashLength,
    fontFamily,
    fontSize,
    fontWeight,
    letterSpacing,
    reach,
    reveal,
    selection,
    softness,
    specks,
    strokeWidth,
    text,
  ]);

  return (
    <div ref={wrapRef} className={`gmkx-techtext-root ${className}`.trim()}>
      <canvas ref={canvasRef} className="gmkx-techtext-canvas" aria-hidden="true" />
    </div>
  );
}
