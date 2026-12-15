import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { audioSynth } from '../utils/audioSynth';

interface Hero3DCanvasProps {
  onOpenContact: () => void;
}

const ROTATING_ROLES = [
  'Python Full Stack Developer',
  'Machine Learning & Data Engineer',
  'Cloud & Networking Specialist',
  'Cybersecurity-Aware Web Architect',
];

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({ onOpenContact }) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetRotRef = useRef<{ x: number; y: number }>({ x: 0.3, y: 0.4 });
  const [roleIdx, setRoleIdx] = useState(0);
  const [roleOpacity, setRoleOpacity] = useState(1);

  // Rotating hero role
  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleOpacity(0);
      window.setTimeout(() => {
        setRoleIdx((p) => (p + 1) % ROTATING_ROLES.length);
        setRoleOpacity(1);
      }, 240);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  // Interactive Three.js 3D Mesh
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4.6;

    const icoGeo = new THREE.IcosahedronGeometry(1.35, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0x4cd7f6,
      wireframe: true,
      transparent: true,
      opacity: 0.68,
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    scene.add(icoMesh);

    const octGeo = new THREE.OctahedronGeometry(0.78, 0);
    const octMat = new THREE.MeshBasicMaterial({
      color: 0xffb2b7,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    const octMesh = new THREE.Mesh(octGeo, octMat);
    scene.add(octMesh);

    const partCount = 110;
    const positions = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 5.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0xa3e635,
      size: 0.045,
      transparent: true,
      opacity: 0.75,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    const resize = () => {
      const w = wrapper.clientWidth || 400;
      const h = wrapper.clientHeight || 400;
      renderer?.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer?.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(wrapper);

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || !renderer) return;

      if (!reduced) {
        icoMesh.rotation.y += 0.0045;
        icoMesh.rotation.x += (targetRotRef.current.x - icoMesh.rotation.x) * 0.04;
        icoMesh.rotation.z += (targetRotRef.current.y - icoMesh.rotation.z) * 0.03;

        octMesh.rotation.y -= 0.009;
        octMesh.rotation.x += 0.006;

        particles.rotation.y += 0.0018;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
      icoGeo.dispose();
      icoMat.dispose();
      octGeo.dispose();
      octMat.dispose();
      partGeo.dispose();
      partMat.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <section id="hero" className="py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
      <div className="lg:col-span-7 flex flex-col gap-6">
        <div className="inline-flex items-center gap-2.5 self-start px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant">
          <span className="w-2 h-2 rounded-full bg-success inline-block" />
          <span className="font-label text-label-md text-on-surface-variant">
            AVAILABLE FOR SOFTWARE DEVELOPER | PYTHON DEVELOPER | NETWORK &amp; IT SUPPORT.
          </span>
        </div>

        <h1
          id="hero-headline"
          className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
        >
          Full-Stack AI Engineer
          <br />
          &amp; Web Architect.
        </h1>

        <div className="flex items-center gap-3 min-h-[32px]">
          <span className="font-label text-label-md text-primary">&gt;_</span>
          <p
            id="rotating-role"
            className="font-headline text-headline-lg-mobile md:text-headline-md text-primary transition-opacity duration-300"
            style={{ opacity: roleOpacity }}
          >
            {ROTATING_ROLES[roleIdx]}
          </p>
        </div>

        <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
          I build end-to-end web applications, machine learning models, and automated workflows—combining clean Python backends, responsive React &amp; TypeScript interfaces, and cybersecurity-aware architecture.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              audioSynth.play('nav');
              document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_downward</span>
            <span>Explore Projects</span>
          </a>

          <button
            type="button"
            onClick={() => {
              audioSynth.play('modal');
              onOpenContact();
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-body text-label-lg transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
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
          ref={wrapperRef}
          id="hero-3d-wrapper"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            targetRotRef.current = { x: ny * 1.8, y: nx * 1.8 };
          }}
          className="relative w-full max-w-md aspect-square rounded-xl bg-surface-container-low border border-outline-variant overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing"
        >
          <canvas ref={canvasRef} id="hero-3d-canvas" className="w-full h-full block" />
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between px-3.5 py-2 rounded-full bg-surface-dim/80 border border-outline-variant pointer-events-none">
            <span className="font-label text-label-sm text-primary">KHXN.CORE // 3D MESH</span>
            <span className="font-label text-label-sm text-on-surface-variant">MOVE POINTER TO ROTATE</span>
          </div>
        </div>
      </div>
    </section>
  );
};
