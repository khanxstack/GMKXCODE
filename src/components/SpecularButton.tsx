import React, { useEffect, useRef, useState } from 'react';
import './SpecularButton.css';

export interface SpecularButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  tint?: string;
  tintOpacity?: number;
  textColor?: string;
  edgeLightColor?: string;
  baseEdgeColor?: string;
  radius?: number;
  size?: 'sm' | 'md' | 'lg';
  intensity?: number;
  idleIntensity?: number;
  shineSize?: number;
  shineFade?: number;
  thickness?: number;
  glow?: number;
  followMouse?: boolean;
  proximity?: number;
  autoAnimate?: boolean;
  blur?: number;
  className?: string;
}

const SB_VS = `#version 300 es
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const SB_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform vec2 uRes;
  uniform vec2 uBoxSize;
  uniform float uRadius;
  uniform vec2 uLightPos;
  uniform float uLightStrength;
  uniform float uThickness;
  uniform float uGlow;
  uniform vec3 uEdgeLight;
  uniform vec3 uBaseEdge;
  uniform vec3 uTint;
  uniform float uTintAlpha;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uRes;
    vec2 halfB = uBoxSize * 0.5;
    float d = sdRoundedBox(p, halfB, min(uRadius, min(halfB.x, halfB.y)));

    // Subtle interior tint fill
    float fillMask = smoothstep(0.8, -0.8, d);
    vec4 fill = vec4(uTint * uTintAlpha, uTintAlpha) * fillMask;

    // Sharp edge rim
    float distToEdge = abs(d);
    float edgeMask = smoothstep(uThickness + 0.9, 0.0, distToEdge);

    // Mouse-following specular sheen along perimeter
    float lpDist = length(p - uLightPos);
    float sheen = exp(-pow(lpDist / max(32.0, halfB.x * 0.9), 2.0)) * uLightStrength;

    vec3 rimCol = mix(uBaseEdge, uEdgeLight, clamp(sheen * 1.35, 0.0, 1.0));
    float rimAlpha = clamp((0.35 + sheen * 0.75) * edgeMask, 0.0, 1.0);

    // Restrained outer platinum glow near the specular highlight
    float halo = exp(-max(0.0, d) * 0.14) * sheen * uGlow * step(0.0, d) * 0.55;
    vec3 col = fill.rgb * (1.0 - rimAlpha) + rimCol * rimAlpha + uEdgeLight * halo;
    float a = clamp(fill.a + rimAlpha + halo, 0.0, 1.0);
    fragColor = vec4(col, a);
  }
`;

function hexRgb(hex: string): [number, number, number] {
  const c = hex.replace('#', '');
  const f = c.length === 3 ? c.split('').map((x) => x + x).join('') : c;
  const n = parseInt(f, 16);
  if (Number.isNaN(n)) return [1, 1, 1];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function SpecularButton({
  children,
  href,
  onClick,
  tint = '#FFFFFF',
  tintOpacity = 0.025,
  textColor = '#E5E4E2',
  edgeLightColor = '#FFFFFF',
  baseEdgeColor = '#77797D',
  radius = 18,
  intensity = 0.85,
  idleIntensity = 0.22,
  thickness = 1.2,
  glow = 0.45,
  followMouse = true,
  proximity = 180,
  className = '',
}: SpecularButtonProps) {
  const elRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = elRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas || fallback) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOrMobile =
      window.innerWidth < 768 || window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (prefersReduced || isTouchOrMobile) {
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
    const vs = compile(gl.VERTEX_SHADER, SB_VS);
    const fs = compile(gl.FRAGMENT_SHADER, SB_FS);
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

    const u = {
      res: gl.getUniformLocation(prog, 'uRes'),
      box: gl.getUniformLocation(prog, 'uBoxSize'),
      radius: gl.getUniformLocation(prog, 'uRadius'),
      lightPos: gl.getUniformLocation(prog, 'uLightPos'),
      lightStrength: gl.getUniformLocation(prog, 'uLightStrength'),
      thickness: gl.getUniformLocation(prog, 'uThickness'),
      glow: gl.getUniformLocation(prog, 'uGlow'),
      edgeLight: gl.getUniformLocation(prog, 'uEdgeLight'),
      baseEdge: gl.getUniformLocation(prog, 'uBaseEdge'),
      tint: gl.getUniformLocation(prog, 'uTint'),
      tintAlpha: gl.getUniformLocation(prog, 'uTintAlpha'),
    };

    const edgeRGB = hexRgb(edgeLightColor);
    const baseRGB = hexRgb(baseEdgeColor);
    const tintRGB = hexRgb(tint);
    const pad = 16;

    gl.clearColor(0, 0, 0, 0);

    let boxW = 160;
    let boxH = 48;
    const light = { x: 0, y: 0, s: idleIntensity, tx: 0, ty: 0, ts: idleIntensity };
    let rafId = 0;

    const resize = () => {
      const rect = el.getBoundingClientRect();
      boxW = Math.max(40, rect.width);
      boxH = Math.max(24, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor((boxW + pad * 2) * dpr);
      canvas.height = Math.floor((boxH + pad * 2) * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };

    const draw = () => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(u.res, boxW + pad * 2, boxH + pad * 2);
      gl.uniform2f(u.box, boxW, boxH);
      gl.uniform1f(u.radius, radius);
      gl.uniform2f(u.lightPos, light.x, light.y);
      gl.uniform1f(u.lightStrength, light.s);
      gl.uniform1f(u.thickness, thickness);
      gl.uniform1f(u.glow, glow);
      gl.uniform3f(u.edgeLight, edgeRGB[0], edgeRGB[1], edgeRGB[2]);
      gl.uniform3f(u.baseEdge, baseRGB[0], baseRGB[1], baseRGB[2]);
      gl.uniform3f(u.tint, tintRGB[0], tintRGB[1], tintRGB[2]);
      gl.uniform1f(u.tintAlpha, tintOpacity);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = () => {
      light.x += (light.tx - light.x) * 0.16;
      light.y += (light.ty - light.y) * 0.16;
      light.s += (light.ts - light.s) * 0.12;
      draw();
      if (
        Math.abs(light.tx - light.x) > 0.25 ||
        Math.abs(light.ty - light.y) > 0.25 ||
        Math.abs(light.ts - light.s) > 0.005
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!followMouse) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = e.clientX - cx;
      const dy = -(e.clientY - cy); // flip Y for WebGL
      const dist = Math.hypot(
        Math.max(0, Math.abs(dx) - rect.width * 0.5),
        Math.max(0, Math.abs(dy) - rect.height * 0.5)
      );
      if (dist < proximity) {
        const factor = 1 - dist / Math.max(1, proximity);
        light.tx = Math.max(-rect.width * 0.6, Math.min(rect.width * 0.6, dx));
        light.ty = Math.max(-rect.height * 0.6, Math.min(rect.height * 0.6, dy));
        light.ts = idleIntensity + factor * (intensity - idleIntensity);
      } else {
        light.ts = idleIntensity;
      }
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [
    baseEdgeColor,
    edgeLightColor,
    fallback,
    followMouse,
    glow,
    idleIntensity,
    intensity,
    proximity,
    radius,
    thickness,
    tint,
    tintOpacity,
  ]);

  const style: React.CSSProperties = {
    color: textColor,
    borderRadius: `${radius}px`,
    ...(fallback
      ? {
          border: `1px solid ${baseEdgeColor}`,
          background: 'rgba(255,255,255,0.03)',
        }
      : {}),
  };

  if (href) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        style={style}
        className={`gmkx-spec-btn ${className}`.trim()}
      >
        {!fallback && <canvas ref={canvasRef} className="gmkx-spec-canvas" aria-hidden="true" />}
        <span className="gmkx-spec-label">{children}</span>
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      style={style}
      className={`gmkx-spec-btn ${className}`.trim()}
    >
      {!fallback && <canvas ref={canvasRef} className="gmkx-spec-canvas" aria-hidden="true" />}
      <span className="gmkx-spec-label">{children}</span>
    </button>
  );
}
