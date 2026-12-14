import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

interface HeroSectionProps {
  onOpenContact: () => void;
}

const HERO_ROLES = [
  'Python Full Stack Developer',
  'AI & Automation Enthusiast',
  'Machine Learning Engineer',
  'Cybersecurity-Aware Builder',
];

export function HeroSection({ onOpenContact }: HeroSectionProps) {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [roleIdx, setRoleIdx] = useState(0);
  const [roleOpacity, setRoleOpacity] = useState(1);

  // Rotating Role Text
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let fadeTimeout = 0;
    const interval = window.setInterval(() => {
      setRoleOpacity(0);
      fadeTimeout = window.setTimeout(() => {
        setRoleIdx((prev) => (prev + 1) % HERO_ROLES.length);
        setRoleOpacity(1);
      }, 260);
    }, 3200);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(fadeTimeout);
    };
  }, []);

  // GSAP Hero Character Reveal
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !headlineRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-char', {
        y: 18,
        opacity: 0,
        duration: 0.45,
        stagger: 0.018,
        ease: 'power3.out',
      });
    }, headlineRef);
    return () => ctx.revert();
  }, []);

  // Three.js Interactive 3D Hero Object
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || !wrapper || reduced) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;
    let heroObs: IntersectionObserver | null = null;

    try {
      const isMobileViewport = window.innerWidth < 640;
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.25 : 1.5));
      const width = wrapper.clientWidth || 420;
      const height = wrapper.clientHeight || 420;
      renderer.setSize(width, height, false);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.z = 5.2;

      const geoOuter = new THREE.IcosahedronGeometry(1.55, 1);
      const matOuter = new THREE.MeshBasicMaterial({
        color: 0x4cd7f6,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      });
      const outerMesh = new THREE.Mesh(geoOuter, matOuter);
      scene.add(outerMesh);

      const geoInner = new THREE.OctahedronGeometry(0.85, 0);
      const matInner = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        wireframe: true,
        transparent: true,
        opacity: 0.75,
      });
      const innerMesh = new THREE.Mesh(geoInner, matInner);
      scene.add(innerMesh);

      const particleCount = isMobileViewport ? 28 : 60;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 5.2;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0x4cd7f6,
        size: 0.045,
        transparent: true,
        opacity: 0.7,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      let targetRotX = 0.2;
      let targetRotY = 0.4;
      let isHeroVisible = true;

      const handleMouseMove = (e: MouseEvent) => {
        const rect = wrapper.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetRotY = nx * 2.2;
        targetRotX = ny * 1.6;
      };

      const handleResize = () => {
        if (!renderer || !wrapper) return;
        const w = wrapper.clientWidth || 420;
        const h = wrapper.clientHeight || 420;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };

      wrapper.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('resize', handleResize, { passive: true });

      if ('IntersectionObserver' in window) {
        heroObs = new IntersectionObserver(
          (entries) => {
            isHeroVisible = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.05 }
        );
        heroObs.observe(wrapper);
      }

      const renderLoop = () => {
        if (isHeroVisible && renderer) {
          outerMesh.rotation.y += (targetRotY - outerMesh.rotation.y) * 0.05 + 0.003;
          outerMesh.rotation.x += (targetRotX - outerMesh.rotation.x) * 0.05 + 0.002;
          innerMesh.rotation.y -= 0.008;
          innerMesh.rotation.x += 0.005;
          particles.rotation.y += 0.0015;
          renderer.render(scene, camera);
        }
        rafId = requestAnimationFrame(renderLoop);
      };
      rafId = requestAnimationFrame(renderLoop);

      return () => {
        cancelAnimationFrame(rafId);
        wrapper.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('resize', handleResize);
        heroObs?.disconnect();
        geoOuter.dispose();
        matOuter.dispose();
        geoInner.dispose();
        matInner.dispose();
        particleGeo.dispose();
        particleMat.dispose();
        renderer?.dispose();
      };
    } catch {
      // Graceful fallback if WebGL context unavailable
    }
  }, []);

  const renderAnimatedWord = (word: string, keyPrefix: string) => (
    <span key={keyPrefix} className="inline-block mr-[0.26em] whitespace-nowrap">
      {word.split('').map((ch, idx) => (
        <span key={`${keyPrefix}-${idx}`} className="hero-char inline-block">
          {ch}
        </span>
      ))}
    </span>
  );

  return (
    <section id="hero" className="py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
      <div className="lg:col-span-7 flex flex-col gap-6">
        <div className="inline-flex items-center gap-2.5 self-start px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant">
          <span className="w-2 h-2 rounded-full bg-success inline-block shrink-0" />
          <span className="font-label text-label-md text-on-surface-variant">
            AVAILABLE FOR SOFTWARE DEVELOPER | PYTHON DEVELOPER | NETWORK &amp; IT SUPPORT.
          </span>
        </div>

        <h1
          id="hero-headline"
          ref={headlineRef}
          className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
        >
          <span className="block">
            {renderAnimatedWord('Full-Stack', 'w1')}
            {renderAnimatedWord('AI', 'w2')}
            {renderAnimatedWord('Engineer', 'w3')}
          </span>
          <span className="block">
            {renderAnimatedWord('&', 'w4')}
            {renderAnimatedWord('Web', 'w5')}
            {renderAnimatedWord('Architect.', 'w6')}
          </span>
        </h1>

        <div className="flex items-center gap-3 min-h-[32px]">
          <span className="font-label text-label-md text-primary">&gt;_</span>
          <p
            id="rotating-role"
            className="font-headline text-headline-lg-mobile md:text-headline-md text-primary transition-opacity duration-300"
            style={{ opacity: roleOpacity }}
          >
            {HERO_ROLES[roleIdx]}
          </p>
        </div>

        <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
          I build end-to-end web applications, machine learning models, and automated workflows—combining clean Python
          backends, responsive React &amp; TypeScript interfaces, and cybersecurity-aware architecture.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <a
            href="#projects"
            data-magnetic="true"
            data-cursor-label="EXPLORE"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_downward
            </span>
            <span>Explore Projects</span>
          </a>

          <button
            type="button"
            onClick={onOpenContact}
            data-magnetic="true"
            data-cursor-label="MESSAGE"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-body text-label-lg transition-colors duration-200 hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>Contact GMKXCODE</span>
          </button>
        </div>

        {/* Quick Telemetry Row */}
        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-outline-variant/60 max-w-lg">
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-md text-on-surface tabular-nums">12+</span>
            <span className="font-label text-label-sm text-outline">CORE TECHNOLOGIES</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-md text-secondary tabular-nums">3rd Prize</span>
            <span className="font-label text-label-sm text-outline">IGNITED SPECTRUM-25</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-md text-primary tabular-nums">AI + Web</span>
            <span className="font-label text-label-sm text-outline">FULL-STACK FOCUS</span>
          </div>
        </div>
      </div>

      {/* Interactive 3D Hero Canvas Container */}
      <div className="lg:col-span-5 relative flex items-center justify-center">
        <div
          id="hero-3d-wrapper"
          ref={wrapperRef}
          className="relative w-full max-w-md aspect-square rounded-xl bg-surface-container-low border border-outline-variant overflow-hidden flex items-center justify-center"
          data-cursor-label="DRAG 3D"
        >
          <canvas id="hero-3d-canvas" ref={canvasRef} className="w-full h-full block" />
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between px-3.5 py-2 rounded-full bg-surface-dim/80 border border-outline-variant pointer-events-none">
            <span className="font-label text-label-sm text-primary">KHXN.CORE // 3D MESH</span>
            <span className="font-label text-label-sm text-on-surface-variant">MOVE POINTER TO ROTATE</span>
          </div>
        </div>
      </div>
    </section>
  );
}
