import React, { useEffect, useRef, useState } from 'react';
import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import './WarpText.css';

export interface WarpTextProps {
  text: string;
  warpStrength?: number;
  warpScale?: number;
  speed?: number;
  lens?: 'bulge' | 'pinch' | 'none';
  pointerInfluence?: number;
  pointerStrength?: number;
  refraction?: number;
  chromatic?: number;
  idleDrift?: number;
  ripple?: boolean;
  clickRipple?: boolean;
  intro?: boolean;
  height?: number | string;
  className?: string;
}

const WARP_VERT = `
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const WARP_FRAG = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uTex;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uTime;
  uniform float uWarpStrength;
  uniform float uWarpScale;
  uniform float uPointerInfluence;
  uniform float uPointerStrength;
  uniform float uRefraction;
  uniform float uChromatic;
  uniform float uIdleDrift;
  uniform float uIntro;
  uniform vec3 uRipple; // xy = pos, z = elapsed time

  float waveNoise(vec2 p, float t) {
    float a = sin(p.x * 2.1 + t * 0.9) * cos(p.y * 1.9 - t * 0.7);
    float b = sin((p.x + p.y) * 1.5 - t * 0.6);
    return (a * 0.65 + b * 0.35);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(1.0, uResolution.y);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Subtle idle ambient drift
    float n1 = waveNoise(p * uWarpScale, uTime);
    float n2 = waveNoise(p * uWarpScale + vec2(3.7, 1.9), uTime * 1.15);
    vec2 warp = vec2(n1, n2) * uWarpStrength * (0.28 + uIdleDrift * 0.9) * mix(2.2, 1.0, uIntro);

    // Bulge lens around pointer
    vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);
    vec2 dVec = p - ptr;
    float dist = length(dVec);
    float lensRad = max(0.08, uPointerInfluence * 0.9);
    float falloff = smoothstep(lensRad, 0.0, dist) * uPointerActive;
    vec2 dir = dist > 0.001 ? dVec / dist : vec2(0.0);
    warp -= dir * falloff * uPointerStrength * 0.14;

    // Click ripple wave
    if (uRipple.z > 0.0 && uRipple.z < 1.6) {
      vec2 rPos = (uRipple.xy - 0.5) * vec2(aspect, 1.0);
      vec2 rVec = p - rPos;
      float rDist = length(rVec);
      float ring = sin((rDist - uRipple.z * 0.9) * 28.0) * exp(-abs(rDist - uRipple.z * 0.9) * 8.0) * exp(-uRipple.z * 1.8);
      vec2 rDir = rDist > 0.001 ? rVec / rDist : vec2(0.0);
      warp += rDir * ring * 0.025;
    }

    vec2 sampleUv = uv + warp;
    vec2 refractOff = dir * falloff * uRefraction;

    // Sample monochrome platinum/silver texture with optional chromatic split (0 for pure monochrome)
    vec4 base = texture2D(uTex, clamp(sampleUv, 0.001, 0.999));
    float r = base.r;
    float g = base.g;
    float b = base.b;
    float a = base.a;

    if (uChromatic > 0.0001) {
      r = texture2D(uTex, clamp(sampleUv + refractOff * uChromatic, 0.001, 0.999)).r;
      b = texture2D(uTex, clamp(sampleUv - refractOff * uChromatic, 0.001, 0.999)).b;
    }

    // Subtle specular glass glint near pointer edge
    float glint = falloff * (1.0 - falloff) * 4.0 * 0.18;
    vec3 col = vec3(r, g, b) + vec3(0.92, 0.92, 0.91) * glint * a;

    gl_FragColor = vec4(col * a, a);
  }
`;

export function WarpText({
  text,
  warpStrength = 0.075,
  warpScale = 1.7,
  speed = 0.4,
  pointerInfluence = 0.38,
  pointerStrength = 0.32,
  refraction = 0.012,
  chromatic = 0,
  idleDrift = 0.12,
  clickRipple = true,
  intro = true,
  height = 260,
  className = '',
}: WarpTextProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setFallback(true);
      return;
    }

    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const isMobileViewport = window.innerWidth < 768;
    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: true,
        dpr: Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1 : 2),
      });
    } catch {
      setFallback(true);
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.canvas.className = 'gmkx-warptext-canvas';
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    gl.canvas.addEventListener('webglcontextlost', onContextLost);
    root.appendChild(gl.canvas);

    // Offscreen 2D canvas to rasterize crisp platinum-silver headline text
    const textCanvas = document.createElement('canvas');
    const tctx = textCanvas.getContext('2d');
    if (!tctx) {
      setFallback(true);
      return;
    }

    const texture = new Texture(gl, {
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      generateMipmaps: false,
      premultiplyAlpha: false,
    });

    const drawTextTexture = () => {
      const w = Math.max(320, Math.floor(root.clientWidth || 960));
      const h = Math.max(140, Math.floor(root.clientHeight || 260));
      const dpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1 : 2);
      textCanvas.width = Math.floor(w * dpr);
      textCanvas.height = Math.floor(h * dpr);

      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tctx.clearRect(0, 0, w, h);

      const isMobile = w < 640;
      const fontFamily = '"Radio Canada Big", "Plus Jakarta Sans", sans-serif';
      let fontSize = Math.min(isMobile ? 46 : 86, Math.max(30, Math.floor(w * 0.088)));
      tctx.font = `700 ${fontSize}px ${fontFamily}`;

      const maxW = w * 0.92;
      const measured = tctx.measureText(text).width;
      const lines: string[] = [];

      if (measured <= maxW) {
        lines.push(text);
      } else {
        const words = text.split(' ');
        let curr = '';
        for (const word of words) {
          const test = curr ? `${curr} ${word}` : word;
          if (curr && tctx.measureText(test).width > maxW) {
            lines.push(curr);
            curr = word;
          } else {
            curr = test;
          }
        }
        if (curr) lines.push(curr);
        let widest = 0;
        lines.forEach((l) => {
          widest = Math.max(widest, tctx.measureText(l).width);
        });
        if (widest > maxW) {
          fontSize = Math.max(24, Math.floor(fontSize * (maxW / widest)));
          tctx.font = `700 ${fontSize}px ${fontFamily}`;
        }
      }

      const lineH = fontSize * 1.08;
      const startY = h * 0.5 - ((lines.length - 1) * lineH) * 0.5;

      // Subtle monochrome liquid-silver vertical gradient
      const grad = tctx.createLinearGradient(0, startY - fontSize * 0.6, 0, startY + lines.length * lineH);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.45, '#E5E4E2');
      grad.addColorStop(1, '#92949A');

      tctx.fillStyle = grad;
      tctx.textAlign = 'center';
      tctx.textBaseline = 'middle';
      lines.forEach((line, idx) => {
        tctx.fillText(line, w * 0.5, startY + idx * lineH);
      });

      texture.image = textCanvas;
      texture.needsUpdate = true;
    };

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: WARP_VERT,
      fragment: WARP_FRAG,
      transparent: true,
      uniforms: {
        uTex: { value: texture },
        uResolution: { value: [1, 1] },
        uPointer: { value: [0.5, 0.5] },
        uPointerActive: { value: 0 },
        uTime: { value: 0 },
        uWarpStrength: { value: warpStrength },
        uWarpScale: { value: warpScale },
        uPointerInfluence: { value: pointerInfluence },
        uPointerStrength: { value: pointerStrength },
        uRefraction: { value: refraction },
        uChromatic: { value: chromatic },
        uIdleDrift: { value: idleDrift },
        uIntro: { value: intro ? 0 : 1 },
        uRipple: { value: [0.5, 0.5, 99] },
      },
    });
    const mesh = new Mesh(gl, { geometry, program });

    const resize = () => {
      const w = Math.max(200, Math.floor(root.clientWidth));
      const h = Math.max(120, Math.floor(root.clientHeight));
      renderer.setSize(w, h);
      program.uniforms.uResolution.value = [w, h];
      drawTextTexture();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(root);

    let inView = true;
    let rafId = 0;
    let wake = () => {};
    let stop = () => {};
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView && !document.hidden) wake();
        else stop();
      },
      { threshold: 0.05 }
    );
    io.observe(root);

    const targetPtr = { x: 0.5, y: 0.5, active: 0 };
    const currPtr = { x: 0.5, y: 0.5, active: 0 };
    let rippleOrigin = [0.5, 0.5];
    let rippleStart = -9999;

    const onPointerMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      targetPtr.x = (e.clientX - rect.left) / Math.max(1, rect.width);
      targetPtr.y = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
      targetPtr.active = 1;
    };

    const onPointerLeave = () => {
      targetPtr.active = 0;
    };

    const onClick = (e: MouseEvent) => {
      if (!clickRipple) return;
      const rect = root.getBoundingClientRect();
      rippleOrigin = [
        (e.clientX - rect.left) / Math.max(1, rect.width),
        1 - (e.clientY - rect.top) / Math.max(1, rect.height),
      ];
      rippleStart = performance.now();
    };

    if (!isTouchOnly) {
      root.addEventListener('pointermove', onPointerMove, { passive: true });
      root.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }
    root.addEventListener('click', onClick);

    document.fonts?.ready.then(drawTextTexture);

    const startTs = performance.now();
    const loop = (now: number) => {
      rafId = 0;
      if (!inView || document.hidden) return;
      const elapsed = (now - startTs) * 0.001;
      currPtr.x += (targetPtr.x - currPtr.x) * 0.1;
      currPtr.y += (targetPtr.y - currPtr.y) * 0.1;
      currPtr.active += (targetPtr.active - currPtr.active) * 0.08;

      program.uniforms.uTime.value = elapsed * speed * 1.4;
      program.uniforms.uPointer.value = [currPtr.x, currPtr.y];
      program.uniforms.uPointerActive.value = currPtr.active;
      program.uniforms.uIntro.value = intro ? Math.min(1, elapsed / 1.1) : 1;
      program.uniforms.uRipple.value = [
        rippleOrigin[0],
        rippleOrigin[1],
        rippleStart > 0 ? (now - rippleStart) * 0.001 : 99,
      ];

      renderer.render({ scene: mesh });
      rafId = requestAnimationFrame(loop);
    };

    stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    wake = () => {
      if (!rafId && inView && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    };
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
      gl.canvas.removeEventListener('webglcontextlost', onContextLost);
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
      root.removeEventListener('click', onClick);
      if (root.contains(gl.canvas)) root.removeChild(gl.canvas);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [
    chromatic,
    clickRipple,
    idleDrift,
    intro,
    pointerInfluence,
    pointerStrength,
    refraction,
    speed,
    text,
    warpScale,
    warpStrength,
  ]);

  const resolvedHeight = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      ref={rootRef}
      style={{ height: resolvedHeight }}
      className={`gmkx-warptext-root ${className}`.trim()}
      aria-hidden="true"
    >
      {fallback && <div className="gmkx-warptext-fallback">{text}</div>}
    </div>
  );
}
