import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { SafeImage } from './SafeImage';
import './FlyingPosters.css';

export interface FlyingPosterItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  src: string;
}

export interface FlyingPostersProps {
  items: FlyingPosterItem[];
  className?: string;
}

const FP_VS = `#version 300 es
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Ambient WebGL2 3D perspective silver-mesh depth field behind flying posters
const FP_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform float uScroll;
  uniform float uVel;
  uniform vec2 uRes;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float curve = p.x * p.x * (0.14 + abs(uVel) * 0.08);
    float yShift = (p.y + curve) * 6.5 + uScroll * 0.008;
    float xShift = p.x * 5.0;

    float hLine = smoothstep(0.96, 1.0, abs(cos(yShift * 3.14159)));
    float vLine = smoothstep(0.975, 1.0, abs(cos(xShift * 3.14159)));
    float mask = smoothstep(1.1, 0.15, length(p * vec2(0.85, 1.0)));

    float intensity = (hLine * 0.22 + vLine * 0.14) * mask * (0.45 + min(0.55, abs(uVel) * 0.08));
    vec3 col = vec3(0.82, 0.82, 0.81) * intensity;
    fragColor = vec4(col, intensity);
  }
`;

export function FlyingPosters({ items, className = '' }: FlyingPostersProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [selected, setSelected] = useState<FlyingPosterItem | null>(null);
  const [colCount, setColCount] = useState(3);

  const motionRef = useRef({
    scroll: 0,
    target: 0,
    vel: 0,
    dragging: false,
    startY: 0,
    startTarget: 0,
    moved: false,
  });

  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      if (w < 560) setColCount(1);
      else if (w < 900) setColCount(2);
      else setColCount(3);
    };
    updateCols();
    window.addEventListener('resize', updateCols, { passive: true });
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Split and softly duplicate posters so vertical columns stay balanced when scrolling
  const columns = useMemo(() => {
    const cols: FlyingPosterItem[][] = Array.from({ length: colCount }, () => []);
    const expanded = [...items, ...items];
    expanded.forEach((item, idx) => {
      cols[idx % colCount].push(item);
    });
    return cols;
  }, [colCount, items]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let gl: WebGL2RenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let buf: WebGLBuffer | null = null;
    let uScroll: WebGLUniformLocation | null = null;
    let uVel: WebGLUniformLocation | null = null;
    let uRes: WebGLUniformLocation | null = null;

    const isMobile = window.innerWidth < 768;
    if (canvas && !isMobile) {
      try {
        gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true });
        if (gl) {
          const compile = (type: number, src: string) => {
            const sh = gl!.createShader(type);
            if (!sh) return null;
            gl!.shaderSource(sh, src);
            gl!.compileShader(sh);
            if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
              gl!.deleteShader(sh);
              return null;
            }
            return sh;
          };
          const vs = compile(gl.VERTEX_SHADER, FP_VS);
          const fs = compile(gl.FRAGMENT_SHADER, FP_FS);
          if (vs && fs) {
            prog = gl.createProgram();
            if (prog) {
              gl.attachShader(prog, vs);
              gl.attachShader(prog, fs);
              gl.linkProgram(prog);
              gl.deleteShader(vs);
              gl.deleteShader(fs);
              if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
                uScroll = gl.getUniformLocation(prog, 'uScroll');
                uVel = gl.getUniformLocation(prog, 'uVel');
                uRes = gl.getUniformLocation(prog, 'uRes');
                vao = gl.createVertexArray();
                gl.bindVertexArray(vao);
                buf = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, buf);
                gl.bufferData(
                  gl.ARRAY_BUFFER,
                  new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
                  gl.STATIC_DRAW
                );
                gl.enableVertexAttribArray(0);
                gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
                gl.clearColor(0, 0, 0, 0);
              } else {
                gl.deleteProgram(prog);
                prog = null;
              }
            }
          }
        }
      } catch {
        gl = null;
      }
    }

    const resize = () => {
      if (gl && canvas) {
        const rect = stage.getBoundingClientRect();
        canvas.width = Math.max(2, Math.floor(rect.width));
        canvas.height = Math.max(2, Math.floor(rect.height));
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      gl = null;
      prog = null;
      vao = null;
      buf = null;
    };
    if (canvas) canvas.addEventListener('webglcontextlost', onContextLost);

    let inView = true;
    let rafId = 0;
    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    const tick = () => {
      rafId = 0;
      if (!inView || document.hidden) return;
      const m = motionRef.current;
      if (!m.dragging) {
        m.target += 0.22; // gentle idle vertical glide
      }
      const prev = m.scroll;
      m.scroll += (m.target - m.scroll) * 0.09;
      m.vel = m.scroll - prev;

      const maxLoop = 560;
      colRefs.current.forEach((colEl, idx) => {
        if (!colEl) return;
        const dir = idx % 2 === 0 ? -1 : 1;
        const raw = ((m.scroll * (0.85 + idx * 0.12)) % maxLoop + maxLoop) % maxLoop;
        const offset = dir < 0 ? -raw * 0.55 : raw * 0.55 - maxLoop * 0.55;
        const tilt = Math.max(-9, Math.min(9, m.vel * 0.45 * dir));
        colEl.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) rotateX(${tilt.toFixed(2)}deg)`;
      });

      if (gl && prog && vao && canvas) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);
        gl.uniform1f(uScroll, m.scroll);
        gl.uniform1f(uVel, m.vel);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      rafId = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!rafId && inView && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView && !document.hidden) wake();
        else stop();
      },
      { threshold: 0.05 }
    );
    io.observe(stage);

    const onVisibility = () => {
      if (document.hidden) stop();
      else wake();
    };
    document.addEventListener('visibilitychange', onVisibility);
    wake();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (canvas) canvas.removeEventListener('webglcontextlost', onContextLost);
      if (gl) {
        if (buf) gl.deleteBuffer(buf);
        if (vao) gl.deleteVertexArray(vao);
        if (prog) gl.deleteProgram(prog);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }, [colCount]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = motionRef.current;
    m.dragging = true;
    m.moved = false;
    m.startY = e.clientY;
    m.startTarget = m.target;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = motionRef.current;
    if (!m.dragging) return;
    const dy = e.clientY - m.startY;
    if (Math.abs(dy) > 6) m.moved = true;
    m.target = m.startTarget - dy * 1.4;
  };

  const handlePointerUp = () => {
    motionRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) > 0) {
      motionRef.current.target += e.deltaY * 0.65;
    }
  };

  return (
    <div className={`gmkx-fp-root ${className}`.trim()}>
      <div
        ref={stageRef}
        className="gmkx-fp-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        role="region"
        aria-label="Interactive expertise posters gallery"
      >
        <canvas ref={canvasRef} className="gmkx-fp-gl-canvas" aria-hidden="true" />

        <div className="gmkx-fp-grid">
          {columns.map((colItems, cIdx) => (
            <div
              key={cIdx}
              ref={(el) => {
                colRefs.current[cIdx] = el;
              }}
              className="gmkx-fp-col"
            >
              {colItems.map((item, iIdx) => (
                <button
                  key={`${item.id}-${cIdx}-${iIdx}`}
                  type="button"
                  className="gmkx-fp-poster"
                  onClick={() => {
                    if (!motionRef.current.moved) {
                      setSelected(item);
                    }
                  }}
                  aria-label={`View ${item.title} expertise details`}
                >
                  <SafeImage
                    src={item.src}
                    alt={`${item.title} — ${item.subtitle}`}
                    loading="lazy"
                    fallbackLabel={item.title}
                    className="gmkx-fp-img"
                  />
                  <div className="gmkx-fp-scrim" aria-hidden="true" />
                  <div className="gmkx-fp-meta">
                    <span className="gmkx-fp-title">{item.title}</span>
                    <span className="gmkx-fp-sub">{item.subtitle}</span>
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Minimal Expertise Detail Overlay */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fp-overlay-title"
          className="gmkx-fp-overlay"
          onClick={() => setSelected(null)}
        >
          <div className="gmkx-fp-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[16/10] w-full bg-[#090A0D] overflow-hidden">
              <SafeImage
                src={selected.src}
                alt={selected.title}
                fallbackLabel={selected.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close expertise details"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#090A0D]/80 border border-[#E5E4E2]/25 text-[#E5E4E2] hover:bg-[#E5E4E2] hover:text-[#090A0D] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#92949A]">
                {selected.subtitle}
              </span>
              <h3 id="fp-overlay-title" className="font-headline text-xl font-bold text-[#E5E4E2]">
                {selected.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#AFAFAF] pt-1">{selected.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
