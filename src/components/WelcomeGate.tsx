import React, { useEffect, useRef, useState } from 'react';
import { audioSynth } from '../utils/audioSynth';

interface WelcomeGateProps {
  onEnter: (targetSection?: string, options?: { skipBoot?: boolean }) => void;
  onOpenResume: () => void;
}

const WELCOME_ROLES = [
  'Python Full Stack Developer',
  'AI & Machine Learning Enthusiast',
  'Cloud, Networking & Cybersecurity',
  'B.E. IT • Osmania University',
];

export const WelcomeGate: React.FC<WelcomeGateProps> = ({ onEnter, onOpenResume }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  const [clockText, setClockText] = useState<string>(() => {
    const now = new Date();
    return now.toTimeString().slice(0, 8);
  });
  const [roleIndex, setRoleIndex] = useState(0);
  const [roleOpacity, setRoleOpacity] = useState(1);
  const [scrambleTitle, setScrambleTitle] = useState('GMKXCODE');
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });
  const [warping, setWarping] = useState(false);

  // Live HUD clock
  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockText(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Role cycler
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleOpacity(0);
      window.setTimeout(() => {
        setRoleIndex((prev) => (prev + 1) % WELCOME_ROLES.length);
        setRoleOpacity(1);
      }, 220);
    }, 2800);
    return () => window.clearInterval(interval);
  }, []);

  // Title scramble effect on mount
  useEffect(() => {
    const target = 'GMKXCODE';
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%';
    let iteration = 0;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setScrambleTitle(target);
      return;
    }
    const timer = window.setInterval(() => {
      setScrambleTitle(
        target
          .split('')
          .map((ch, idx) => {
            if (idx < iteration) return target[idx];
            return glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join('')
      );
      iteration += 0.35;
      if (iteration >= target.length) {
        setScrambleTitle(target);
        window.clearInterval(timer);
      }
    }, 36);
    return () => window.clearInterval(timer);
  }, []);

  // Enter key shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        triggerLaunch('#hero');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  // Neural Constellation Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      accent: boolean;
    }

    let particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 34 : 62;
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.48,
        vy: (Math.random() - 0.5) * 0.48,
        r: Math.random() * 1.8 + 1.1,
        accent: i % 5 === 0,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          if (ptr.active) {
            const dx = ptr.x - p.x;
            const dy = ptr.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 150 && dist > 1) {
              p.x += (dx / dist) * 0.35;
              p.y += (dy / dist) * 0.35;
            }
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.accent ? 'rgba(163, 230, 53, 0.72)' : 'rgba(76, 215, 246, 0.72)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            const alpha = (1 - dist / 135) * 0.24;
            ctx.strokeStyle = p.accent || q.accent ? `rgba(163, 230, 53, ${alpha})` : `rgba(76, 215, 246, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 165) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(ptr.x, ptr.y);
            ctx.strokeStyle = `rgba(76, 215, 246, ${(1 - dist / 165) * 0.4})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (!reduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({ rx: -y * 7, ry: x * 8 });
  };

  const triggerLaunch = (target = '#hero', options?: { skipBoot?: boolean }) => {
    audioSynth.play('nav');
    if (options?.skipBoot) {
      onEnter(target, options);
      return;
    }
    setWarping(true);
    window.setTimeout(() => {
      onEnter(target, options);
    }, 320);
  };

  return (
    <section
      id="welcome-gate"
      aria-label="Welcome Landing Screen"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between px-6 md:px-page-margin py-6 md:py-8 bg-surface-dim border-b border-outline-variant/60"
    >
      {/* Kinetic Warp Overlay */}
      {warping && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 pointer-events-none bg-gradient-to-br from-primary/25 via-surface-dim/80 to-secondary/20 backdrop-blur-sm transition-opacity duration-300"
        />
      )}

      {/* Interactive Neural Constellation Canvas */}
      <canvas
        ref={canvasRef}
        id="welcome-constellation-canvas"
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
          <span className="hidden sm:inline-block font-label text-label-sm text-primary tabular-nums">
            {clockText}
          </span>
        </div>

        <button
          type="button"
          id="skip-intro-btn"
          onClick={() => triggerLaunch('#hero', { skipBoot: true })}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-surface-container-low/90 backdrop-blur-md text-on-surface-variant border border-outline-variant hover:border-primary hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <span>Skip Intro</span>
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">east</span>
        </button>
      </div>

      {/* Centerpiece Interactive 3D Stage */}
      <div className="relative z-10 max-w-5xl w-full mx-auto my-auto py-8 md:py-12 flex flex-col items-center text-center">
        <div
          id="welcome-stage-card"
          onMouseMove={handleStageMove}
          onMouseLeave={() => setCardTilt({ rx: 0, ry: 0 })}
          style={{
            transform: `perspective(1200px) rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="w-full rounded-xl bg-surface-container-low/75 backdrop-blur-xl border border-outline-variant/80 p-6 sm:p-10 md:p-12 shadow-2xl flex flex-col items-center gap-6"
        >
          {/* Role Cycler Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-high border electric-lime-border">
            <span className="material-symbols-outlined text-body-md electric-lime-text" aria-hidden="true">bolt</span>
            <span
              className="font-label text-label-md electric-lime-text transition-opacity duration-200"
              style={{ opacity: roleOpacity }}
            >
              {WELCOME_ROLES[roleIndex]}
            </span>
          </div>

          {/* Monumental Scramble Title */}
          <div className="flex flex-col items-center gap-2">
            <span className="font-label text-label-md text-primary tracking-widest">
              GHULAM MOHAMMED KHAN ASIM
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg welcome-gradient-text tracking-tight select-none">
              {scrambleTitle}
            </h1>
          </div>

          <p className="font-body text-body-md text-on-surface-variant max-w-2xl text-balance">
            Interactive engineering portfolio showcasing Python full-stack systems, machine learning research, cloud architecture, and cybersecurity foundations.
          </p>

          {/* Primary Action Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              id="enter-portfolio-btn"
              onClick={() => triggerLaunch('#hero')}
              className="inline-flex items-center justify-center gap-2.5 px-9 py-4 rounded-full bg-primary text-on-primary font-headline text-label-lg tracking-wide transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-[0_0_28px_rgba(76,215,246,0.32)] cursor-pointer"
            >
              <span>ENTER PORTFOLIO</span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_forward</span>
            </button>

            <button
              type="button"
              id="welcome-resume-btn"
              onClick={() => {
                audioSynth.play('modal');
                onOpenResume();
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-surface-container-high/80 text-on-surface-variant border border-outline-variant/70 hover:border-primary hover:text-primary font-body text-label-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">description</span>
              <span>View Resume</span>
            </button>
          </div>

          {/* Subtle Quick-Access Shortcuts */}
          <div className="w-full pt-4 mt-1 border-t border-outline-variant/40 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => triggerLaunch('#projects')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/75 border border-outline-variant/70 hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">rocket_launch</span>
              <span>Projects</span>
            </button>

            <button
              type="button"
              onClick={() => triggerLaunch('#skills')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/75 border border-outline-variant/70 hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md electric-lime-text" aria-hidden="true">hub</span>
              <span>Expertise</span>
            </button>

            <button
              type="button"
              onClick={() => triggerLaunch('#journey')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/75 border border-outline-variant/70 hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md text-secondary" aria-hidden="true">work_outline</span>
              <span>Experience</span>
            </button>

            <button
              type="button"
              onClick={() => triggerLaunch('#certifications')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/75 border border-outline-variant/70 hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">verified</span>
              <span>Credentials</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Launch Cue */}
      <div className="relative z-10 max-w-7xl w-full mx-auto flex items-center justify-center">
        <button
          type="button"
          onClick={() => triggerLaunch('#hero')}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-low/90 backdrop-blur-md border border-outline-variant font-label text-label-sm text-on-surface-variant hover:border-primary hover:text-primary transition-colors cursor-pointer"
        >
          <span>SCROLL OR PRESS ENTER TO LAUNCH PORTFOLIO</span>
          <span className="material-symbols-outlined text-body-md leading-none" aria-hidden="true">keyboard_arrow_down</span>
        </button>
      </div>
    </section>
  );
};

interface BootSequenceOverlayProps {
  onComplete: () => void;
}

const BOOT_LINES = [
  '> MOUNTING GMKXCODE_CORE_V4...',
  '[OK] KINETIC MOTION ENGINE & WEBGL STAGE READY',
  '[OK] 20 VERIFIED CREDENTIALS & 4 INTERNSHIP RECORDS MOUNTED',
  '[OK] PROJECT LAB, TERMINAL & GMKX AI CENTER ONLINE',
];

export const BootSequenceOverlay: React.FC<BootSequenceOverlayProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(12);
  const [visibleLines, setVisibleLines] = useState(1);

  useEffect(() => {
    const p1 = window.setTimeout(() => {
      setProgress(48);
      setVisibleLines(2);
    }, 200);
    const p2 = window.setTimeout(() => {
      setProgress(82);
      setVisibleLines(3);
    }, 450);
    const p3 = window.setTimeout(() => {
      setProgress(100);
      setVisibleLines(4);
    }, 700);
    const done = window.setTimeout(() => {
      onComplete();
    }, 1050);

    return () => {
      window.clearTimeout(p1);
      window.clearTimeout(p2);
      window.clearTimeout(p3);
      window.clearTimeout(done);
    };
  }, [onComplete]);

  return (
    <div
      id="gmkx-boot-overlay"
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[110] bg-surface-dim/95 backdrop-blur-xl flex flex-col items-center justify-center px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-20 bg-gradient-to-b from-primary/15 to-transparent boot-scan-beam"
      />
      <div className="w-full max-w-lg rounded-xl bg-surface-container-low border border-primary/40 p-6 md:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.75)] flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            <span className="font-headline text-title-lg text-on-surface">GMKXCODE // BOOT</span>
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors cursor-pointer"
          >
            Skip
          </button>
        </div>

        <div className="flex flex-col gap-2 font-mono text-label-md text-on-surface-variant min-h-[104px]">
          {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
            <div
              key={line}
              className={i === 0 ? 'text-primary' : i === BOOT_LINES.length - 1 ? 'electric-lime-text' : 'text-success'}
            >
              {line}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between font-label text-label-sm text-outline">
            <span>LOADING COMMAND CENTER</span>
            <span className="tabular-nums text-primary">{progress}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-[#A3E635] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
