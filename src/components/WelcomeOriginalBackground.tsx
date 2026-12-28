import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';

export interface WelcomeOriginalBackgroundHandle {
  triggerExit: () => void;
}

const GALAXY_VS = `#version 300 es
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const GALAXY_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uIntro;
  uniform float uExitDim;
  uniform float uWarpOffset;
  uniform float uWarpBoost;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform float uLayers;
  uniform float uDensity;

  #define PI 3.14159265359

  float Hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  mat2 Rot(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  float Star(vec2 uv, float flare, float seed) {
    float d = length(uv);
    float core = smoothstep(0.085, 0.008, d);
    float halo = (0.024 * 1.38) / (d + 0.011);
    float m = (core * 1.15 + halo * 0.62) * smoothstep(0.96, 0.06, d);
    if (flare > 0.01) {
      float rays = max(0.0, 1.0 - abs(uv.x * uv.y * 900.0));
      m += rays * flare * 0.54 * smoothstep(0.9, 0.04, d);
      vec2 ruv = uv * Rot(PI * 0.25);
      float diag = max(0.0, 1.0 - abs(ruv.x * ruv.y * 1300.0));
      m += diag * flare * 0.21 * smoothstep(0.75, 0.04, d);
    }
    float tw = 1.0 - 0.3 * (0.5 + 0.5 * sin(uTime * (2.2 + seed * 2.6) + seed * 6.28318));
    return m * tw;
  }

  vec3 PickColor(float s) {
    if (s < 0.40) return vec3(0.961, 0.949, 0.922);
    if (s < 0.68) return vec3(0.847, 0.847, 0.847);
    if (s < 0.82) return vec3(0.639, 0.639, 0.639);
    return vec3(0.663, 0.725, 0.839);
  }

  vec3 StarLayer(vec2 uv, float layerIdx, float spotFactor) {
    vec3 col = vec3(0.0);
    vec2 gv = fract(uv) - 0.5;
    vec2 id = floor(uv);
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 offs = vec2(float(x), float(y));
        float n = Hash21(id + offs + layerIdx * 17.31);
        float n2 = fract(n * 345.32);
        float n3 = fract(n * 713.19);
        float keep = smoothstep(0.0, 0.42, n2 - (1.0 - spotFactor) * 0.21);
        float weight = mix(0.62, 1.0, spotFactor) * mix(0.45, 1.0, keep);
        vec2 jitter = vec2(n - 0.5, n2 - 0.5) * 0.78;
        jitter += vec2(sin(uTime * 0.36 + n * 6.283), cos(uTime * 0.32 + n2 * 6.283)) * 0.04;
        float size = (0.48 + n2 * 0.85) * 0.95;
        float flare = smoothstep(0.78, 1.0, n2) * step(0.55, n3) * mix(0.45, 1.0, spotFactor);
        float star = Star((gv - offs - jitter) / max(0.35, size), flare, n3);
        float bright = mix(0.45, 1.35, n2 * n2);
        col += star * PickColor(n3) * bright * weight;
      }
    }
    return col;
  }

  void main() {
    float minDim = max(1.0, min(uResolution.x, uResolution.y));
    vec2 focalPx = 0.5 * uResolution;
    vec2 uv = (gl_FragCoord.xy - focalPx) / minDim;

    vec2 screenUv = gl_FragCoord.xy / max(vec2(1.0), uResolution);
    vec2 spotDelta = (screenUv - vec2(0.5, 0.55)) / vec2(0.28, 0.2);
    float spotFactor = smoothstep(0.18, 2.15, length(spotDelta));

    uv *= Rot(uTime * 0.035);

    if (uMouseActive > 0.001) {
      vec2 mousePos = (uMouse * uResolution - focalPx) / minDim;
      mousePos *= Rot(uTime * 0.035);
      vec2 diff = uv - mousePos;
      float dist = length(diff);
      float repel = 0.077 / (dist * dist + 0.085);
      uv += normalize(diff + 1e-4) * min(repel, 0.28) * uMouseActive;
    }

    float introRadius = mix(0.0, 1.65, smoothstep(0.0, 1.0, uIntro));
    float introMask = smoothstep(introRadius, introRadius - 0.35, length(uv));
    if (uIntro <= 0.001) {
      fragColor = vec4(0.0);
      return;
    }

    vec3 accum = vec3(0.0);
    float travel = uTime * 0.042 + uWarpOffset;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      if (fi >= uLayers) break;
      float depth = fract(fi / uLayers + travel);
      float scale = mix(17.5 * uDensity, 0.85 * uDensity, depth);
      float fade = depth * smoothstep(1.0, 0.84, depth);
      accum += StarLayer(uv * scale + vec2(fi * 13.7, fi * 29.3), fi, spotFactor) * fade * mix(0.45, 1.0, depth);
    }

    accum *= mix(0.50, 1.14, spotFactor);
    accum *= (1.0 + uWarpBoost * 0.28) * introMask * 0.9 * uExitDim;
    float alpha = clamp(max(accum.r, max(accum.g, accum.b)) * 1.15, 0.0, 1.0);
    fragColor = vec4(accum, alpha);
  }
`;

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const WelcomeOriginalBackground = forwardRef<WelcomeOriginalBackgroundHandle>(
  function WelcomeOriginalBackground(_, ref) {
    const galaxyCanvasRef = useRef<HTMLCanvasElement>(null);
    const threeMountRef = useRef<HTMLDivElement>(null);
    const [galaxyFallback, setGalaxyFallback] = useState(false);

    const warpRef = useRef({ velocity: 0, exitWarp: 0, exitDim: 1, intro: 1 });
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const glassGroupRef = useRef<THREE.Group | null>(null);

    useImperativeHandle(ref, () => ({
      triggerExit: () => {
        gsap.to(warpRef.current, { exitWarp: 1.25, duration: 0.4, ease: 'power2.out' });
        gsap.to(warpRef.current, { exitDim: 0, duration: 0.5, ease: 'power2.in' });
        if (cameraRef.current) {
          gsap.to(cameraRef.current.position, { z: -2.2, duration: 0.5, ease: 'power3.in' });
        }
        if (glassGroupRef.current) {
          gsap.to(glassGroupRef.current.rotation, {
            y: glassGroupRef.current.rotation.y + 0.65,
            duration: 0.5,
            ease: 'power2.in',
          });
        }
      },
    }));

    // Layer 1: Original WebGL2 Galaxy Starfield Shader
    useEffect(() => {
      const canvas = galaxyCanvasRef.current;
      if (!canvas) return;
      const isSoftwareGl = detectSoftwareGl();
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
      });
      if (!gl) {
        setGalaxyFallback(true);
        return;
      }

      const onGalaxyContextLost = (e: Event) => {
        e.preventDefault();
        setGalaxyFallback(true);
      };
      canvas.addEventListener('webglcontextlost', onGalaxyContextLost);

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

      const vs = compile(gl.VERTEX_SHADER, GALAXY_VS);
      const fs = compile(gl.FRAGMENT_SHADER, GALAXY_FS);
      if (!vs || !fs) {
        setGalaxyFallback(true);
        return;
      }

      const prog = gl.createProgram();
      if (!prog) {
        setGalaxyFallback(true);
        return;
      }
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        setGalaxyFallback(true);
        return;
      }

      const u = {
        res: gl.getUniformLocation(prog, 'uResolution'),
        time: gl.getUniformLocation(prog, 'uTime'),
        intro: gl.getUniformLocation(prog, 'uIntro'),
        exitDim: gl.getUniformLocation(prog, 'uExitDim'),
        warpOffset: gl.getUniformLocation(prog, 'uWarpOffset'),
        warpBoost: gl.getUniformLocation(prog, 'uWarpBoost'),
        mouse: gl.getUniformLocation(prog, 'uMouse'),
        mouseActive: gl.getUniformLocation(prog, 'uMouseActive'),
        layers: gl.getUniformLocation(prog, 'uLayers'),
        density: gl.getUniformLocation(prog, 'uDensity'),
      };

      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      let width = 1;
      let height = 1;
      const resize = () => {
        const dpr = isSoftwareGl
          ? 1
          : Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1 : 2);
        width = Math.max(2, Math.floor(window.innerWidth * dpr));
        height = Math.max(2, Math.floor(window.innerHeight * dpr));
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      };
      resize();

      let targetMX = 0.5;
      let targetMY = 0.5;
      let smoothMX = 0.5;
      let smoothMY = 0.5;
      let mouseActive = 0;
      let targetMA = 0;
      let warpOffset = 0;
      let simTime = prefersReduced ? 3.5 : 0;
      let lastTs = performance.now();
      let frameId = 0;
      let destroyed = false;

      const onPointerMove = (e: PointerEvent) => {
        if (prefersReduced || e.pointerType === 'touch') return;
        targetMX = e.clientX / Math.max(1, window.innerWidth);
        targetMY = 1 - e.clientY / Math.max(1, window.innerHeight);
        targetMA = 1;
      };
      const onPointerLeave = () => {
        targetMA = 0;
      };
      const onBackgroundClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest('a, button, header, nav, .accordion-gallery-root, .gmkx-dc-root')) return;
        if (!prefersReduced) warpRef.current.velocity = 1.15;
      };

      const draw = () => {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);
        gl.uniform2f(u.res, width, height);
        gl.uniform1f(u.time, simTime);
        gl.uniform1f(u.intro, warpRef.current.intro);
        gl.uniform1f(u.exitDim, warpRef.current.exitDim);
        gl.uniform1f(u.warpOffset, warpOffset);
        gl.uniform1f(u.warpBoost, warpRef.current.velocity + warpRef.current.exitWarp);
        gl.uniform2f(u.mouse, smoothMX, smoothMY);
        gl.uniform1f(u.mouseActive, mouseActive);
        gl.uniform1f(u.layers, window.innerWidth < 768 ? 2.5 : 4);
        gl.uniform1f(u.density, window.innerWidth < 768 ? 0.78 : 1.0);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      const afterDraw = (cb: () => void) => {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (destroyed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = (now?: number) => {
        if (destroyed) return;
        if (document.hidden && !prefersReduced) {
          frameId = window.setTimeout(() => tick(), 250);
          return;
        }
        const t = now ?? performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (t - lastTs) / 1000));
        lastTs = t;

        smoothMX += (targetMX - smoothMX) * 0.08;
        smoothMY += (targetMY - smoothMY) * 0.08;
        mouseActive += (targetMA - mouseActive) * 0.08;

        if (warpRef.current.velocity > 0.001 || warpRef.current.exitWarp > 0.001) {
          warpOffset += dt * (warpRef.current.velocity * 0.42 + warpRef.current.exitWarp * 0.55);
          warpRef.current.velocity *= Math.pow(0.08, dt);
        } else {
          warpRef.current.velocity = 0;
        }

        if (!prefersReduced) simTime += dt;
        draw();

        if (prefersReduced) return;
        if (isSoftwareGl) {
          afterDraw(() => tick());
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
      window.addEventListener('resize', resize);
      if (!isTouchOnly) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        document.addEventListener('mouseleave', onPointerLeave);
      }
      window.addEventListener('click', onBackgroundClick);

      tick();

      return () => {
        destroyed = true;
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        window.removeEventListener('resize', resize);
        if (!isTouchOnly) {
          window.removeEventListener('pointermove', onPointerMove);
          document.removeEventListener('mouseleave', onPointerLeave);
        }
        window.removeEventListener('click', onBackgroundClick);
        canvas.removeEventListener('webglcontextlost', onGalaxyContextLost);
        gl.deleteBuffer(buf);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(prog);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    }, []);

    // Layer 2: Original Three.js Floating Glass Environment
    useEffect(() => {
      const mount = threeMountRef.current;
      if (!mount) return;
      const isSoftwareGl = detectSoftwareGl();
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isMobile = window.innerWidth < 768;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 2)
      );
      renderer.setSize(window.innerWidth, window.innerHeight);
      const onThreeContextLost = (e: Event) => {
        e.preventDefault();
      };
      renderer.domElement.addEventListener('webglcontextlost', onThreeContextLost);
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const baseCamZ = isMobile ? 8.2 : 6.4;
      const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(0, 0, baseCamZ);
      cameraRef.current = camera;

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const env = new RoomEnvironment();
      const envTex = pmremGenerator.fromScene(env, 0.04);
      scene.environment = envTex.texture;
      env.dispose();
      pmremGenerator.dispose();

      const hemi = new THREE.HemisphereLight(0xf5f2eb, 0x1a1d24, 0.55);
      const keyLight = new THREE.DirectionalLight(0xf5f2eb, 1.85);
      keyLight.position.set(4, 5, 5);
      const rimLight = new THREE.DirectionalLight(0xa9b9d6, 1.25);
      rimLight.position.set(-5, -3, -4);
      scene.add(hemi, keyLight, rimLight);

      const darkGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x181a1f,
        metalness: 0.85,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.45,
        transparent: true,
        opacity: 0.68,
      });

      const ivoryGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0xf5f2eb,
        metalness: 0.72,
        roughness: 0.24,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.3,
        transparent: true,
        opacity: 0.52,
      });

      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xd8d8d8,
        metalness: 0.92,
        roughness: 0.26,
        transparent: true,
        opacity: 0.28,
      });

      const glassGroup = new THREE.Group();
      scene.add(glassGroup);
      glassGroupRef.current = glassGroup;

      const knotSculpture = new THREE.Group();
      const knotGeo = new THREE.TorusKnotGeometry(
        1.05,
        0.24,
        isMobile ? 64 : 112,
        isMobile ? 12 : 20,
        2,
        3
      );
      const knotMesh = new THREE.Mesh(knotGeo, darkGlassMat);
      const knotCollarGeo = new THREE.TorusGeometry(1.48, 0.015, 10, 64);
      const knotCollar = new THREE.Mesh(knotCollarGeo, ringMat);
      knotCollar.rotation.x = Math.PI / 2.4;
      knotSculpture.add(knotMesh, knotCollar);
      knotSculpture.position.set(isMobile ? 0 : 2.35, isMobile ? 1.5 : 0.35, -1.2);
      glassGroup.add(knotSculpture);

      const icoSculpture = new THREE.Group();
      const icoGeo = new THREE.IcosahedronGeometry(0.76, 0);
      const icoMesh = new THREE.Mesh(icoGeo, ivoryGlassMat);
      const icoRingGeo = new THREE.TorusGeometry(1.12, 0.012, 8, 56);
      const icoRing = new THREE.Mesh(icoRingGeo, ringMat);
      icoRing.rotation.set(0.8, 0.4, 0);
      icoSculpture.add(icoMesh, icoRing);
      icoSculpture.position.set(isMobile ? -1.4 : -2.65, isMobile ? -1.2 : 0.65, -1.8);
      glassGroup.add(icoSculpture);

      const octSculpture = new THREE.Group();
      const octGeo = new THREE.OctahedronGeometry(0.58, 0);
      const octMesh = new THREE.Mesh(octGeo, darkGlassMat);
      const octHaloGeo = new THREE.TorusGeometry(0.88, 0.01, 8, 48);
      const octHalo = new THREE.Mesh(octHaloGeo, ringMat);
      octHalo.rotation.set(-0.6, 0.5, 0.2);
      octSculpture.add(octMesh, octHalo);
      octSculpture.position.set(isMobile ? 1.3 : 2.75, -1.6, -0.9);
      glassGroup.add(octSculpture);

      const orbitRing1 = new THREE.Mesh(
        new THREE.TorusGeometry(2.65, 0.011, 10, isMobile ? 56 : 100),
        ringMat
      );
      orbitRing1.rotation.set(1.1, 0.3, 0);
      orbitRing1.position.set(0, 0, -2.2);
      glassGroup.add(orbitRing1);

      const orbitRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(3.45, 0.008, 10, isMobile ? 56 : 100),
        ringMat
      );
      orbitRing2.rotation.set(0.6, -0.5, 0.2);
      orbitRing2.position.set(0, 0, -3.0);
      glassGroup.add(orbitRing2);

      const glassItems = [
        { obj: knotSculpture, baseY: knotSculpture.position.y, speed: 0.32, amp: 0.16 },
        { obj: icoSculpture, baseY: icoSculpture.position.y, speed: 0.42, amp: 0.18 },
        { obj: octSculpture, baseY: octSculpture.position.y, speed: 0.48, amp: 0.14 },
      ];

      const particleCount = isMobile ? 28 : 65;
      const pBasePos = new Float32Array(particleCount * 3);
      const pCurrPos = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const x = (Math.random() - 0.5) * 13;
        const y = (Math.random() - 0.5) * 9;
        const z = (Math.random() - 0.5) * 5 - 1;
        pBasePos[i * 3] = x;
        pBasePos[i * 3 + 1] = y;
        pBasePos[i * 3 + 2] = z;
        pCurrPos[i * 3] = x;
        pCurrPos[i * 3 + 1] = y;
        pCurrPos[i * 3 + 2] = z;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pCurrPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xf5f2eb,
        size: 0.028,
        transparent: true,
        opacity: 0.22,
      });
      scene.add(new THREE.Points(pGeo, pMat));

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      let pointerX = 0;
      let pointerY = 0;
      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        pointerX = (e.clientX / window.innerWidth) * 2 - 1;
        pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
      };
      const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
      if (!isTouchOnly) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
      }

      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();
      let frameId = 0;
      let destroyed = false;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (destroyed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = () => {
        if (destroyed) return;
        if (document.hidden && !prefersReduced) {
          frameId = window.setTimeout(tick, 250);
          return;
        }
        const dt = Math.min(0.05, clock.getDelta());
        const elapsed = clock.elapsedTime;

        if (!prefersReduced) {
          const sr = Math.min(
            1,
            (window.scrollY || 0) /
              Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
          );
          const targetX = pointerX * 0.45;
          const targetY = pointerY * 0.3 - sr * 1.1;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 3.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, baseCamZ - sr * 1.2, 3.2, dt);
          camera.lookAt(0, -sr * 0.4, -1);

          for (let i = 0; i < glassItems.length; i++) {
            const item = glassItems[i];
            item.obj.rotation.x = elapsed * item.speed * 0.5 + i;
            item.obj.rotation.y = elapsed * item.speed * 0.7;
            item.obj.position.y = item.baseY + Math.sin(elapsed * 0.9 + i * 1.4) * item.amp;
          }
          orbitRing1.rotation.z = elapsed * 0.08;
          orbitRing2.rotation.z = -elapsed * 0.06;

          const worldPX = pointerX * 4.5;
          const worldPY = pointerY * 3.0;
          for (let i = 0; i < particleCount; i++) {
            const ix = i * 3;
            const bx = pBasePos[ix];
            const by = pBasePos[ix + 1] + Math.sin(elapsed * 0.5 + i) * 0.12;
            const dx = bx - worldPX;
            const dy = by - worldPY;
            const distSq = dx * dx + dy * dy;
            let ox = 0;
            let oy = 0;
            if (distSq < 4.5 && distSq > 0.001) {
              const f = (1 - distSq / 4.5) * 0.55;
              const inv = 1 / Math.sqrt(distSq);
              ox = dx * inv * f;
              oy = dy * inv * f;
            }
            pCurrPos[ix] += (bx + ox - pCurrPos[ix]) * 0.08;
            pCurrPos[ix + 1] += (by + oy - pCurrPos[ix + 1]) * 0.08;
          }
          pGeo.getAttribute('position').needsUpdate = true;
        }

        renderer.render(scene, camera);

        if (prefersReduced) return;
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        destroyed = true;
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('webglcontextlost', onThreeContextLost);
        if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
        knotGeo.dispose();
        knotCollarGeo.dispose();
        icoGeo.dispose();
        icoRingGeo.dispose();
        octGeo.dispose();
        octHaloGeo.dispose();
        orbitRing1.geometry.dispose();
        orbitRing2.geometry.dispose();
        pGeo.dispose();
        darkGlassMat.dispose();
        ivoryGlassMat.dispose();
        ringMat.dispose();
        pMat.dispose();
        envTex.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      };
    }, []);

    return (
      <>
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {!galaxyFallback ? (
            <canvas ref={galaxyCanvasRef} className="block w-full h-full pointer-events-none" />
          ) : (
            <div className="absolute inset-0 galaxy-fallback" />
          )}
        </div>
        <div
          ref={threeMountRef}
          className="fixed inset-0 z-[1] pointer-events-none overflow-hidden"
          aria-hidden="true"
        />
      </>
    );
  }
);
