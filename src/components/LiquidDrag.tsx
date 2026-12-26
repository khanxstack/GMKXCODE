import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SafeImage } from './SafeImage';
import './LiquidDrag.css';

export interface LiquidDragItem {
  id: string;
  title: string;
  image: string;
  alt?: string;
}

export interface LiquidDragProps {
  items: LiquidDragItem[];
  initialIndex?: number;
  duration?: number;
  dragSensitivity?: number;
  distortion?: number;
  dispersion?: number;
  shine?: number;
  titleSize?: number;
  imageSize?: number;
  rotateImages?: boolean;
  fontFamily?: string;
  fontWeight?: number;
  maxDpr?: number;
  draggable?: boolean;
  keyboard?: boolean;
  showArrows?: boolean;
  loop?: boolean;
  ariaLabel?: string;
  onIndexChange?: (index: number) => void;
  className?: string;
}

const LD_VS = `#version 300 es
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// True transparent alpha-composited WebGL2 liquid transition shader
const LD_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform sampler2D uCurrTex;
  uniform sampler2D uNextTex;
  uniform float uProgress;
  uniform float uDir;
  uniform float uDistortion;
  uniform float uDispersion;
  uniform float uShine;
  uniform float uImageScale;
  uniform vec2 uResolution;
  uniform vec2 uCurrAspect;
  uniform vec2 uNextAspect;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  vec4 sampleCard(sampler2D tex, vec2 uv, vec2 imgSize, vec2 boxRes, float dispAmt) {
    float ra = boxRes.x / max(1.0, boxRes.y);
    float ta = imgSize.x / max(1.0, imgSize.y);
    vec2 local = uv - 0.5;
    vec2 boxHalf = vec2(min(0.41, 0.36 * uImageScale), min(0.36, 0.32 * uImageScale));
    vec2 aspectCorr = vec2(ra, 1.0);
    float sdf = roundedBox(local * aspectCorr, boxHalf * aspectCorr, 0.025);
    float mask = smoothstep(0.008, -0.004, sdf);

    // Subtle glass rim around image perimeter
    float rim = exp(-pow(abs(sdf) * 85.0, 2.0)) * 0.42;

    if (mask <= 0.001 && rim <= 0.005) {
      return vec4(0.0);
    }

    vec2 innerUv = local / (boxHalf * 2.0) + 0.5;
    vec2 cover = innerUv;
    float boxA = (boxHalf.x * ra) / max(0.001, boxHalf.y);
    if (boxA > ta) {
      float s = ta / boxA;
      cover.y = (innerUv.y - 0.5) * s + 0.5;
    } else {
      float s = boxA / ta;
      cover.x = (innerUv.x - 0.5) * s + 0.5;
    }
    cover = clamp(vec2(cover.x, 1.0 - cover.y), 0.002, 0.998);

    float ch = dispAmt * uDispersion * 0.022;
    vec3 rgb;
    rgb.r = texture(tex, clamp(cover + vec2(ch, 0.0), 0.002, 0.998)).r;
    rgb.g = texture(tex, cover).g;
    rgb.b = texture(tex, clamp(cover - vec2(ch, 0.0), 0.002, 0.998)).b;

    // Restrained liquid-silver highlight streak on transition
    float streak = smoothstep(0.18, 0.0, abs(local.x * 0.9 + local.y * 0.5 - (uProgress - 0.5) * uDir)) * abs(dispAmt) * uShine;
    rgb += vec3(0.88, 0.88, 0.87) * (rim * 0.55 + streak * 0.35);

    float a = clamp(mask + rim * 0.35, 0.0, 1.0);
    return vec4(rgb * a, a);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float ease = p < 0.5 ? 2.0 * p * p : 1.0 - pow(-2.0 * p + 2.0, 2.0) * 0.5;
    float waveAmt = sin(ease * 3.14159265) * uDistortion;

    float n = vnoise(vUv * 5.0 + vec2(ease * 1.8 * uDir, 0.0)) - 0.5;
    vec2 swirl = vec2(n, sin(vUv.x * 8.0 + ease * 4.0) * 0.25) * waveAmt * 0.085;

    vec2 currUv = vUv + vec2(ease * 0.42 * uDir, 0.0) + swirl;
    vec2 nextUv = vUv - vec2((1.0 - ease) * 0.42 * uDir, 0.0) + swirl * 0.85;

    vec4 cCurr = sampleCard(uCurrTex, currUv, uCurrAspect, uResolution, waveAmt);
    vec4 cNext = sampleCard(uNextTex, nextUv, uNextAspect, uResolution, waveAmt);

    // Crossfade premultiplied RGBA preserving transparent background everywhere outside card
    vec4 outCol = cCurr * (1.0 - ease) + cNext * ease;
    fragColor = outCol;
  }
`;

export function LiquidDrag({
  items,
  initialIndex = 0,
  duration = 0.85,
  dragSensitivity = 1,
  distortion = 0.85,
  dispersion = 0.15,
  shine = 0.45,
  imageSize = 0.95,
  maxDpr = 1.5,
  draggable = true,
  keyboard = true,
  showArrows = true,
  loop = true,
  ariaLabel = 'GMKXCODE interactive project showcase',
  onIndexChange,
  className = '',
}: LiquidDragProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeIndex, setActiveIndex] = useState(
    Math.max(0, Math.min(items.length - 1, initialIndex))
  );
  const [useFallback, setUseFallback] = useState(false);

  const stateRef = useRef({
    currIdx: initialIndex,
    nextIdx: initialIndex,
    progress: 0,
    dir: 1,
    animating: false,
    startTs: 0,
    dragging: false,
    dragStartX: 0,
  });

  const glCtrlRef = useRef<{ trigger: (next: number, dir: number) => void } | null>(null);
  const total = items.length;

  const commitIndex = useCallback(
    (next: number, dir = 1) => {
      if (total === 0) return;
      const resolved = loop
        ? ((next % total) + total) % total
        : Math.max(0, Math.min(total - 1, next));
      if (resolved === stateRef.current.currIdx && !stateRef.current.animating) return;

      setActiveIndex(resolved);
      onIndexChange?.(resolved);

      if (glCtrlRef.current && !useFallback) {
        glCtrlRef.current.trigger(resolved, dir);
      } else {
        stateRef.current.currIdx = resolved;
      }
    },
    [loop, onIndexChange, total, useFallback]
  );

  const goPrev = useCallback(() => commitIndex(activeIndex - 1, -1), [activeIndex, commitIndex]);
  const goNext = useCallback(() => commitIndex(activeIndex + 1, 1), [activeIndex, commitIndex]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || useFallback || total === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setUseFallback(true);
      return;
    }

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setUseFallback(true);
      return;
    }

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

    const vs = compile(gl.VERTEX_SHADER, LD_VS);
    const fs = compile(gl.FRAGMENT_SHADER, LD_FS);
    if (!vs || !fs) {
      setUseFallback(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setUseFallback(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      setUseFallback(true);
      return;
    }

    const u = {
      currTex: gl.getUniformLocation(prog, 'uCurrTex'),
      nextTex: gl.getUniformLocation(prog, 'uNextTex'),
      progress: gl.getUniformLocation(prog, 'uProgress'),
      dir: gl.getUniformLocation(prog, 'uDir'),
      distortion: gl.getUniformLocation(prog, 'uDistortion'),
      dispersion: gl.getUniformLocation(prog, 'uDispersion'),
      shine: gl.getUniformLocation(prog, 'uShine'),
      imageScale: gl.getUniformLocation(prog, 'uImageScale'),
      res: gl.getUniformLocation(prog, 'uResolution'),
      currAspect: gl.getUniformLocation(prog, 'uCurrAspect'),
      nextAspect: gl.getUniformLocation(prog, 'uNextAspect'),
    };

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    // Enable genuine transparent premultiplied alpha blending
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const textures: Array<{ tex: WebGLTexture; w: number; h: number }> = [];
    let destroyed = false;
    let failedCors = false;
    let rafId = 0;

    items.forEach((item, idx) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([18, 20, 26, 255])
      );
      textures[idx] = { tex, w: 16, h: 9 };

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (destroyed || failedCors) return;
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          textures[idx].w = Math.max(1, img.naturalWidth);
          textures[idx].h = Math.max(1, img.naturalHeight);
          draw();
        } catch {
          failedCors = true;
          setUseFallback(true);
        }
      };
      img.onerror = () => {
        if (!destroyed) {
          failedCors = true;
          setUseFallback(true);
        }
      };
      img.src = item.image;
    });

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(2, Math.floor(rect.width * dpr));
      canvas.height = Math.max(2, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const draw = () => {
      if (destroyed || failedCors) return;
      const st = stateRef.current;
      const curr = textures[st.currIdx] ?? textures[0];
      const next = textures[st.nextIdx] ?? curr;

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, curr.tex);
      gl.uniform1i(u.currTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, next.tex);
      gl.uniform1i(u.nextTex, 1);

      gl.uniform1f(u.progress, st.progress);
      gl.uniform1f(u.dir, st.dir);
      gl.uniform1f(u.distortion, distortion);
      gl.uniform1f(u.dispersion, dispersion);
      gl.uniform1f(u.shine, shine);
      gl.uniform1f(u.imageScale, imageSize);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform2f(u.currAspect, curr.w, curr.h);
      gl.uniform2f(u.nextAspect, next.w, next.h);

      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (now: number) => {
      if (destroyed || failedCors) return;
      const st = stateRef.current;
      if (st.animating) {
        const t = (now - st.startTs) / Math.max(180, duration * 1000);
        if (t >= 1) {
          st.currIdx = st.nextIdx;
          st.progress = 0;
          st.animating = false;
          draw();
          rafId = 0;
          return;
        }
        st.progress = t;
        draw();
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    glCtrlRef.current = {
      trigger: (next: number, dir: number) => {
        const st = stateRef.current;
        st.nextIdx = next;
        st.dir = dir;
        st.progress = 0;
        st.animating = true;
        st.startTs = performance.now();
        if (!rafId) rafId = requestAnimationFrame(tick);
      },
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(root);

    draw();

    return () => {
      destroyed = true;
      glCtrlRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      textures.forEach((entry) => gl.deleteTexture(entry.tex));
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, [dispersion, distortion, duration, imageSize, items, maxDpr, shine, total, useFallback]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    stateRef.current.dragging = true;
    stateRef.current.dragStartX = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || !stateRef.current.dragging) return;
    stateRef.current.dragging = false;
    const dx = (e.clientX - stateRef.current.dragStartX) * dragSensitivity;
    if (dx < -45) goNext();
    else if (dx > 45) goPrev();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!keyboard) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const currentItem = items[activeIndex] ?? items[0];

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`gmkx-ld-root ${className}`.trim()}
    >
      {useFallback ? (
        <div className="gmkx-ld-fallback">
          <div className="gmkx-ld-fallback-title">{currentItem.title}</div>
          <div className="gmkx-ld-fallback-frame">
            <SafeImage
              src={currentItem.image}
              alt={currentItem.alt || currentItem.title}
              fallbackLabel={currentItem.title}
              className="gmkx-ld-fallback-img"
            />
          </div>
        </div>
      ) : (
        <canvas ref={canvasRef} className="gmkx-ld-canvas" aria-hidden="true" />
      )}

      {showArrows && total > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous project"
            className="gmkx-ld-arrow gmkx-ld-arrow-prev"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next project"
            className="gmkx-ld-arrow gmkx-ld-arrow-next"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
    </div>
  );
}
