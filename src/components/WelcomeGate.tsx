import { useCallback, useEffect, useRef, useState } from 'react';

interface WelcomeGateProps {
  visible: boolean;
  onEnterPortfolio: (targetSelector?: string) => void;
  onOpenResume: () => void;
}

const WELCOME_ROLES = [
  'Python Full Stack Developer',
  'AI & Machine Learning Enthusiast',
  'Cloud, Networking & Cybersecurity',
];

export function WelcomeGate({ visible, onEnterPortfolio, onOpenResume }: WelcomeGateProps) {
  const gateRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageCardRef = useRef<HTMLDivElement>(null);

  const [clock, setClock] = useState(() => new Date().toTimeString().slice(0, 8));
  const [titleText, setTitleText] = useState('GMKXCODE');
  const [roleIdx, setRoleIdx] = useState(0);
  const [roleOpacity, setRoleOpacity] = useState(1);

  const runTitleScramble = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTitleText('GMKXCODE');
      return;
    }
    const targetTitle = 'GMKXCODE';
    const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#';
    let frame = 0;
    const totalFrames = 26;
    const timer = window.setInterval(() => {
      frame++;
      const resolvedCount = Math.floor((frame / totalFrames) * targetTitle.length);
      let out = '';
      for (let i = 0; i < targetTitle.length; i++) {
        out +=
          i < resolvedCount
            ? targetTitle[i]
            : scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
      }
      setTitleText(out);
      if (frame >= totalFrames) {
        setTitleText(targetTitle);
        window.clearInterval(timer);
      }
    }, 36);
    return () => window.clearInterval(timer);
  }, []);

  // Scramble reveal whenever gate becomes visible
  useEffect(() => {
    if (!visible) return;
    return runTitleScramble();
  }, [visible, runTitleScramble]);

  // Live HUD Clock
  useEffect(() => {
    if (!visible) return;
    const timer = window.setInterval(() => {
      setClock(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [visible]);

  // Role Cycler
  useEffect(() => {
    if (!visible || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let fadeTimeout = 0;
    const interval = window.setInterval(() => {
      setRoleOpacity(0);
      fadeTimeout = window.setTimeout(() => {
        setRoleIdx((prev) => (prev + 1) % WELCOME_ROLES.length);
        setRoleOpacity(1);
      }, 180);
    }, 3200);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(fadeTimeout);
    };
  }, [visible]);

  // Interactive Neural Constellation Canvas & 3D Stage Card Tilt
  useEffect(() => {
    if (!visible) return;
    const gate = gateRef.current;
    const canvas = canvasRef.current;
    const stageCard = stageCardRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!gate || reduced) return;

    const handleGatePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !stageCard) return;
      const rect = gate.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      stageCard.style.transform = `perspective(1200px) rotateX(${(-ny * 4).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg)`;
    };
    const handleGatePointerLeave = () => {
      if (stageCard) {
        stageCard.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
      }
    };

    gate.addEventListener('pointermove', handleGatePointerMove);
    gate.addEventListener('pointerleave', handleGatePointerLeave);

    if (!canvas) {
      return () => {
        gate.removeEventListener('pointermove', handleGatePointerMove);
        gate.removeEventListener('pointerleave', handleGatePointerLeave);
      };
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let rafId = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    const shockwaves: Array<{ x: number; y: number; radius: number; alpha: number }> = [];
    const nodes: Array<{ x: number; y: number; vx: number; vy: number; r: number; isLime: boolean }> = [];

    const resizeCanvas = () => {
      const rect = gate.getBoundingClientRect();
      const isMobile = rect.width < 640;
      dpr = Math.min(isMobile ? 1.5 : 2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initNodes = () => {
      nodes.length = 0;
      const isMobile = w < 640;
      const count = isMobile ? 20 : 62;
      const speed = isMobile ? 0.38 : 0.55;
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          r: isMobile ? 1.3 + Math.random() * 1.6 : 1.4 + Math.random() * 2.1,
          isLime: i % 5 === 0,
        });
      }
    };

    resizeCanvas();
    initNodes();

    const handleResize = () => {
      resizeCanvas();
      initNodes();
    };
    const handleCanvasPointerMove = (e: PointerEvent) => {
      const rect = gate.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const handleCanvasPointerLeave = () => {
      pointer.active = false;
    };
    const handleCanvasClick = (e: MouseEvent) => {
      const rect = gate.getBoundingClientRect();
      shockwaves.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 8,
        alpha: 0.85,
      });
    };

    window.addEventListener('resize', handleResize);
    gate.addEventListener('pointermove', handleCanvasPointerMove);
    gate.addEventListener('pointerleave', handleCanvasPointerLeave);
    canvas.addEventListener('click', handleCanvasClick);

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      const maxConnDist = w < 640 ? 92 : 130;
      const maxPointerDist = w < 640 ? 120 : 165;

      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        sw.radius += 6;
        sw.alpha *= 0.94;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(163, 230, 53, ${sw.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (sw.alpha < 0.03) shockwaves.splice(s, 1);
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150 && dist > 1) {
            n.vx += (dx / dist) * 0.015;
            n.vy += (dy / dist) * 0.015;
          }
        }
        n.vx *= 0.992;
        n.vy *= 0.992;
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0) n.x = w;
        if (n.x > w) n.x = 0;
        if (n.y < 0) n.y = h;
        if (n.y > h) n.y = 0;
      }

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxConnDist) {
            const alpha = (1 - d / maxConnDist) * 0.24;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              a.isLime || b.isLime
                ? `rgba(163, 230, 53, ${alpha.toFixed(3)})`
                : `rgba(76, 215, 246, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (pointer.active) {
          const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pd < maxPointerDist) {
            const pAlpha = (1 - pd / maxPointerDist) * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(76, 215, 246, ${pAlpha.toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.isLime ? 'rgba(163, 230, 53, 0.85)' : 'rgba(76, 215, 246, 0.85)';
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      gate.removeEventListener('pointermove', handleGatePointerMove);
      gate.removeEventListener('pointerleave', handleGatePointerLeave);
      gate.removeEventListener('pointermove', handleCanvasPointerMove);
      gate.removeEventListener('pointerleave', handleCanvasPointerLeave);
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <section
      id="welcome-gate"
      ref={gateRef}
      aria-label="Welcome Landing Screen"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between px-gutter-lg md:px-page-margin py-6 md:py-8 bg-surface-dim border-b border-outline-variant/60"
    >
      {/* Interactive Neural Constellation Canvas */}
      <canvas
        id="welcome-constellation-canvas"
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-auto"
      />

      {/* Ambient Orbital Pulse Rings & Subtle Scanline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 w-[20rem] h-[20rem] sm:w-[28rem] sm:h-[28rem] md:w-[44rem] md:h-[44rem] rounded-full border border-primary/20 welcome-ring-pulse"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 w-[20rem] h-[20rem] sm:w-[28rem] sm:h-[28rem] md:w-[44rem] md:h-[44rem] rounded-full border electric-lime-border opacity-30 welcome-ring-pulse-delayed"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/10 to-transparent welcome-scanline"
      />

      {/* Top HUD Bar */}
      <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-surface-container-low/90 backdrop-blur-md border border-outline-variant">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
          </span>
          <span className="font-label text-label-sm text-on-surface">GMKXCODE // SYSTEM ONLINE</span>
          <span className="hidden sm:inline-block text-outline">•</span>
          <span id="welcome-hud-clock" className="hidden sm:inline-block font-label text-label-sm text-primary tabular-nums">
            {clock}
          </span>
        </div>

        <button
          type="button"
          id="skip-intro-btn"
          onClick={() => onEnterPortfolio('#hero')}
          data-cursor-label="SKIP"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-surface-container-low/90 backdrop-blur-md text-on-surface-variant border border-outline-variant hover:border-primary hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span>Skip Intro</span>
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            east
          </span>
        </button>
      </div>

      {/* Centerpiece Interactive 3D Stage */}
      <div className="relative z-10 max-w-5xl w-full mx-auto my-auto py-8 md:py-12 flex flex-col items-center text-center">
        <div
          id="welcome-stage-card"
          ref={stageCardRef}
          className="w-full rounded-xl bg-surface-container-low/75 backdrop-blur-xl border border-outline-variant/80 p-6 sm:p-10 md:p-12 shadow-2xl flex flex-col items-center gap-6"
          style={{ transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg)' }}
        >
          {/* Role Cycler Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-high border electric-lime-border">
            <span className="material-symbols-outlined text-body-md electric-lime-text" aria-hidden="true">
              bolt
            </span>
            <span
              id="welcome-role-cycler"
              className="font-label text-label-md electric-lime-text transition-opacity duration-200"
              style={{ opacity: roleOpacity }}
            >
              {WELCOME_ROLES[roleIdx]}
            </span>
          </div>

          {/* Monumental Scramble Title */}
          <div className="flex flex-col items-center gap-2">
            <span className="font-label text-label-md text-primary tracking-widest">
              GHULAM MOHAMMED KHAN ASIM
            </span>
            <h1
              id="welcome-scramble-title"
              onMouseEnter={() => runTitleScramble()}
              className="font-headline text-display-lg-mobile md:text-display-lg welcome-gradient-text tracking-tight select-none"
            >
              {titleText}
            </h1>
          </div>

          <p className="font-body text-body-md text-on-surface-variant max-w-2xl text-balance">
            Interactive engineering portfolio showcasing Python full-stack systems, machine learning research, cloud
            architecture, and cybersecurity foundations.
          </p>

          {/* Primary Action Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              id="enter-portfolio-btn"
              onClick={() => onEnterPortfolio('#hero')}
              data-magnetic="true"
              data-cursor-label="ENTER"
              className="inline-flex items-center justify-center gap-2.5 px-9 py-4 rounded-full bg-primary text-on-primary font-headline text-label-lg tracking-wide transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-[0_0_28px_rgba(76,215,246,0.32)]"
            >
              <span>ENTER PORTFOLIO</span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                arrow_forward
              </span>
            </button>

            <button
              type="button"
              id="welcome-resume-btn"
              onClick={onOpenResume}
              data-magnetic="true"
              data-cursor-label="CV"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-surface-container-high/80 text-on-surface-variant border border-outline-variant/70 hover:border-primary hover:text-primary font-body text-label-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                description
              </span>
              <span>View Resume</span>
            </button>
          </div>

          {/* Subtle Quick-Access Shortcuts */}
          <div className="w-full pt-4 mt-1 border-t border-outline-variant/40 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onEnterPortfolio('#projects')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/75 border border-outline-variant/70 hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                rocket_launch
              </span>
              <span>Projects</span>
            </button>

            <button
              type="button"
              onClick={() => onEnterPortfolio('#skills')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/75 border border-outline-variant/70 hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-body-md electric-lime-text" aria-hidden="true">
                hub
              </span>
              <span>Expertise</span>
            </button>

            <button
              type="button"
              onClick={() => onEnterPortfolio('#journey')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/75 border border-outline-variant/70 hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-body-md text-secondary" aria-hidden="true">
                work_outline
              </span>
              <span>Experience</span>
            </button>

            <button
              type="button"
              onClick={() => onEnterPortfolio('#certifications')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/75 border border-outline-variant/70 hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                verified
              </span>
              <span>Credentials</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Launch Cue */}
      <div className="relative z-10 max-w-7xl w-full mx-auto flex items-center justify-center">
        <button
          type="button"
          onClick={() => onEnterPortfolio('#hero')}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-low/90 backdrop-blur-md border border-outline-variant font-label text-label-sm text-on-surface-variant hover:border-primary hover:text-primary transition-colors"
        >
          <span>SCROLL OR PRESS ENTER TO LAUNCH PORTFOLIO</span>
          <span className="material-symbols-outlined text-body-md leading-none" aria-hidden="true">
            keyboard_arrow_down
          </span>
        </button>
      </div>
    </section>
  );
}
