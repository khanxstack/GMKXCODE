import React, { useEffect, useRef, useState } from 'react';
import './GooeyNav.css';

export interface GooeyNavProps {
  items: string[];
  activeIndex: number;
  onChange: (index: number) => void;
  theme?: 'dark' | 'light';
  color?: string;
  colors?: string[];
  activeTextColor?: string;
  size?: 'sm' | 'md' | 'lg';
  frame?: boolean;
  scrollable?: boolean;
  particleCount?: number;
  spread?: number;
  animationTime?: number;
  timeVariance?: number;
  gooeyness?: number;
  wobble?: number;
  hoverEffect?: boolean;
  className?: string;
  ariaLabel?: string;
}

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

const GN_VS = `#version 300 es
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const GN_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform vec2 uRes;
  uniform vec4 uPill;       // cx, cy, halfW, halfH in px (from bottom-left)
  uniform vec3 uColor;
  uniform vec3 uDropColors[3];
  uniform float uGooey;
  uniform vec3 uDrops[16];  // x, y, r in px
  uniform int uDropCount;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / max(0.001, k);
    return min(a, b) - h * h * k * 0.25;
  }

  void main() {
    vec2 px = vUv * uRes;
    float d = sdRoundedBox(px - uPill.xy, uPill.zw, uPill.w);
    float k = mix(6.0, 26.0, uGooey);
    vec3 col = uColor;

    for (int i = 0; i < 16; i++) {
      if (i >= uDropCount) break;
      vec3 dr = uDrops[i];
      if (dr.z > 0.2) {
        float cd = length(px - dr.xy) - dr.z;
        float blend = clamp(1.0 - max(0.0, cd) / max(1.0, k * 1.4), 0.0, 1.0);
        int ci = i - (i / 3) * 3;
        vec3 dc = ci == 0 ? uDropColors[0] : (ci == 1 ? uDropColors[1] : uDropColors[2]);
        col = mix(col, dc, blend * 0.55);
        d = smin(d, cd, k);
      }
    }

    float alpha = smoothstep(1.2, -1.2, d);
    fragColor = vec4(col * alpha, alpha);
  }
`;

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.75, 0.75, 0.75];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function GooeyNav({
  items,
  activeIndex,
  onChange,
  color = '#C0C0C0',
  colors,
  activeTextColor = '#090A0D',
  size = 'md',
  frame = false,
  scrollable = false,
  particleCount = 12,
  spread = 34,
  animationTime = 500,
  timeVariance = 180,
  gooeyness = 0.42,
  wobble = 0.32,
  hoverEffect = true,
  className = '',
  ariaLabel = 'Category navigation',
}: GooeyNavProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [fallback, setFallback] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [pillRect, setPillRect] = useState({ left: 0, top: 0, width: 92, height: 36 });

  const animRef = useRef({
    cx: 46,
    cy: 44,
    hw: 44,
    hh: 18,
    tcx: 46,
    tcy: 44,
    thw: 44,
    thh: 18,
    vx: 0,
    vy: 0,
    drops: [] as Droplet[],
    pad: 26,
  });
  const wakeRef = useRef<() => void>(() => {});

  const measureActive = (idx: number, burst: boolean) => {
    const nav = navRef.current;
    const btn = btnRefs.current[idx];
    if (!nav || !btn) return;
    const nRect = nav.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const left = bRect.left - nRect.left;
    const top = bRect.top - nRect.top;
    const width = bRect.width;
    const height = bRect.height;

    setPillRect({ left, top, width, height });

    const st = animRef.current;
    const pad = st.pad;
    const newCx = left + width * 0.5 + pad;
    // Flip Y for WebGL bottom-left origin
    const newCy = nRect.height + pad * 2 - (top + height * 0.5 + pad);
    const oldCx = st.tcx;
    const oldCy = st.tcy;

    st.tcx = newCx;
    st.tcy = newCy;
    st.thw = width * 0.5;
    st.thh = height * 0.5;

    if (burst) {
      const count = Math.min(16, Math.max(4, particleCount));
      const newDrops: Droplet[] = [];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const speed = (0.4 + Math.random() * 0.85) * (spread * 0.065);
        const startX = i % 2 === 0 ? newCx : oldCx + (newCx - oldCx) * 0.55;
        const startY = i % 2 === 0 ? newCy : oldCy + (newCy - oldCy) * 0.55;
        const maxLife = Math.max(240, animationTime + (Math.random() - 0.5) * timeVariance);
        newDrops.push({
          x: startX,
          y: startY,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed * 0.72,
          r: 4 + Math.random() * 6,
          life: 0,
          maxLife,
        });
      }
      st.drops = newDrops;
    }
    wakeRef.current();
  };

  useEffect(() => {
    measureActive(activeIndex, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, items.length]);

  useEffect(() => {
    const nav = navRef.current;
    const canvas = canvasRef.current;
    if (!nav || !canvas || fallback) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileOrTouch =
      window.innerWidth < 768 || window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (prefersReduced || isMobileOrTouch) {
      setFallback(true);
      return;
    }

    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true });
    if (!gl) {
      setFallback(true);
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, GN_VS);
    const fs = compile(gl.FRAGMENT_SHADER, GN_FS);
    if (!vs || !fs) {
      setFallback(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setFallback(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      setFallback(true);
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uPill = gl.getUniformLocation(prog, 'uPill');
    const uColor = gl.getUniformLocation(prog, 'uColor');
    const uDropColors = gl.getUniformLocation(prog, 'uDropColors');
    const uGooey = gl.getUniformLocation(prog, 'uGooey');
    const uDrops = gl.getUniformLocation(prog, 'uDrops');
    const uDropCount = gl.getUniformLocation(prog, 'uDropCount');
    const rgb = hexToRgbNorm(color);
    const palette = [
      hexToRgbNorm(colors?.[0] ?? color),
      hexToRgbNorm(colors?.[1] ?? color),
      hexToRgbNorm(colors?.[2] ?? '#FFFFFF'),
    ];
    const dropColorsArray = new Float32Array([
      palette[0][0], palette[0][1], palette[0][2],
      palette[1][0], palette[1][1], palette[1][2],
      palette[2][0], palette[2][1], palette[2][2],
    ]);
    gl.clearColor(0, 0, 0, 0);

    const resize = () => {
      const nRect = nav.getBoundingClientRect();
      const pad = animRef.current.pad;
      const w = Math.max(20, Math.floor(nRect.width + pad * 2));
      const h = Math.max(20, Math.floor(nRect.height + pad * 2));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      measureActive(activeIndex, false);
      const st = animRef.current;
      st.cx = st.tcx;
      st.cy = st.tcy;
      st.hw = st.thw;
      st.hh = st.thh;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(nav);

    let lastTs = performance.now();
    let rafId = 0;
    let inView = true;
    let destroyed = false;
    const dropArray = new Float32Array(16 * 3);

    const tick = (now: number) => {
      rafId = 0;
      if (destroyed || !inView || document.hidden) return;
      const dt = Math.min(48, Math.max(1, now - lastTs));
      lastTs = now;
      const st = animRef.current;

      const stiffness = 0.16;
      const damping = 0.72 + wobble * 0.12;
      st.vx = (st.vx + (st.tcx - st.cx) * stiffness) * damping;
      st.vy = (st.vy + (st.tcy - st.cy) * stiffness) * damping;
      st.cx += st.vx;
      st.cy += st.vy;
      st.hw += (st.thw - st.hw) * 0.2;
      st.hh += (st.thh - st.hh) * 0.2;

      dropArray.fill(0);
      let alive = 0;
      for (let i = 0; i < st.drops.length && i < 16; i++) {
        const d = st.drops[i];
        d.life += dt;
        const p = d.life / d.maxLife;
        if (p < 1) {
          d.x += d.vx;
          d.y += d.vy;
          d.vx *= 0.94;
          d.vy *= 0.94;
          const r = d.r * Math.sin(p * Math.PI);
          dropArray[alive * 3] = d.x;
          dropArray[alive * 3 + 1] = d.y;
          dropArray[alive * 3 + 2] = Math.max(0, r);
          alive++;
        }
      }
      if (alive === 0 && st.drops.length > 0) st.drops = [];

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform4f(uPill, st.cx, st.cy, st.hw, st.hh);
      gl.uniform3f(uColor, rgb[0], rgb[1], rgb[2]);
      gl.uniform3fv(uDropColors, dropColorsArray);
      gl.uniform1f(uGooey, gooeyness);
      gl.uniform3fv(uDrops, dropArray);
      gl.uniform1i(uDropCount, alive);

      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const moving =
        alive > 0 ||
        Math.abs(st.tcx - st.cx) > 0.15 ||
        Math.abs(st.tcy - st.cy) > 0.15 ||
        Math.abs(st.vx) > 0.05 ||
        Math.abs(st.vy) > 0.05 ||
        Math.abs(st.thw - st.hw) > 0.15 ||
        Math.abs(st.thh - st.hh) > 0.15;

      if (moving) {
        rafId = requestAnimationFrame(tick);
      } else {
        st.cx = st.tcx;
        st.cy = st.tcy;
        st.hw = st.thw;
        st.hh = st.thh;
      }
    };

    const wake = () => {
      if (destroyed || rafId || !inView || document.hidden) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) wake();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '60px 0px' }
    );
    io.observe(nav);

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && inView) {
        wake();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    wake();

    return () => {
      destroyed = true;
      wakeRef.current = () => {};
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color, fallback, gooeyness, wobble]);

  return (
    <div
      className="gmkx-gooey-scroll-wrap"
      data-scrollable={scrollable ? 'true' : 'false'}
    >
      <div
        ref={navRef}
        role="tablist"
        aria-label={ariaLabel}
        data-frame={frame ? 'true' : 'false'}
        data-size={size}
        className={`gmkx-gooey-nav ${className}`.trim()}
      >
        {fallback ? (
          <span
            aria-hidden="true"
            className="gmkx-gooey-pill-fallback"
            style={{
              backgroundColor: color,
              width: pillRect.width,
              height: pillRect.height,
              transform: `translate3d(${pillRect.left}px, ${pillRect.top}px, 0)`,
              left: 0,
              top: 0,
            }}
          />
        ) : (
          <canvas ref={canvasRef} className="gmkx-gooey-canvas" aria-hidden="true" />
        )}

        {items.map((label, idx) => {
          const isActive = idx === activeIndex;
          const isHovered = hoverEffect && hoverIdx === idx && !isActive;
          return (
            <button
              key={label}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(idx)}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="gmkx-gooey-btn"
              style={{
                color: isActive ? activeTextColor : isHovered ? '#E5E4E2' : '#9E9FA5',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
