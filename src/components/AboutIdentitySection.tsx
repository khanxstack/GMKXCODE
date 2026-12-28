import React, { useEffect, useRef, useState } from 'react';
import { Quote } from 'lucide-react';
import { ASSETS, SOCIAL_LINKS } from '../data/portfolioData';
import { SafeImage } from './SafeImage';
import { ParticleText } from './ParticleText';
import { TechText } from './TechText';
import { VariableProximity } from './VariableProximity';

function SocialLogo({ brand }: { brand: string }) {
  switch (brand) {
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none">
          <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#0A66C2" />
          <path
            d="M7.5 10.2V17M7.5 7.4V7.5M11.2 17V10.2M11.2 12.2C11.2 10.9 12.2 10.1 13.5 10.1C14.8 10.1 15.8 10.9 15.8 12.4V17"
            stroke="#FFFFFF"
            strokeWidth="1.95"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'gmail':
      return (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none">
          <path
            d="M3 7.5V17.5C3 18.33 3.67 19 4.5 19H6.5V11.2L12 15.3L17.5 11.2V19H19.5C20.33 19 21 18.33 21 17.5V7.5C21 6.1 19.4 5.3 18.28 6.14L12 10.85L5.72 6.14C4.6 5.3 3 6.1 3 7.5Z"
            fill="#4285F4"
          />
          <path d="M3 7.5V17.5C3 18.33 3.67 19 4.5 19H6.5V11.2L3 8.6V7.5Z" fill="#34A853" />
          <path d="M21 7.5V17.5C21 18.33 20.33 19 19.5 19H17.5V11.2L21 8.6V7.5Z" fill="#FBBC05" />
          <path d="M17.5 11.2V6.72L18.28 6.14C19.4 5.3 21 6.1 21 7.5V8.6L17.5 11.2Z" fill="#EA4335" />
          <path d="M6.5 11.2V6.72L5.72 6.14C4.6 5.3 3 6.1 3 7.5V8.6L6.5 11.2Z" fill="#C5221F" />
          <path d="M6.5 6.72L12 10.85L17.5 6.72V11.2L12 15.3L6.5 11.2V6.72Z" fill="#EA4335" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none">
          <defs>
            <linearGradient id="igSocialGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FCAF45" />
              <stop offset="50%" stopColor="#E1306C" />
              <stop offset="100%" stopColor="#833AB4" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#igSocialGrad)" />
          <rect x="5.5" y="5.5" width="13" height="13" rx="3.8" stroke="#FFFFFF" strokeWidth="1.65" />
          <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.65" />
          <circle cx="15.9" cy="8.1" r="0.95" fill="#FFFFFF" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <path
            d="M18.244 3H21.5L14.39 11.127L22.75 22H16.2L11.07 15.292L5.2 22H1.94L9.546 13.307L1.53 3H8.246L12.883 9.13L18.244 3ZM17.1 20.07H18.903L7.267 4.827H5.332L17.1 20.07Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none">
          <circle cx="12" cy="12" r="10" fill="#1877F2" />
          <path
            d="M13.6 21.8V13.4H16.4L16.8 10.2H13.6V8.2C13.6 7.25 13.9 6.6 15.25 6.6H16.9V3.75C16.6 3.71 15.6 3.62 14.45 3.62C12.02 3.62 10.35 5.1 10.35 7.82V10.2H7.6V13.4H10.35V21.8H13.6Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            fill="#FFFFFF"
          />
        </svg>
      );
  }
}

export function AboutIdentitySection() {
  const [flipped, setFlipped] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const assemblyRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const bioRef = useRef<HTMLParagraphElement>(null);
  const wakePhysRef = useRef<() => void>(() => {});

  const physRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    moved: false,
  });

  useEffect(() => {
    const stage = stageRef.current;
    const assembly = assemblyRef.current;
    if (!stage || !assembly) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let inView = false;

    const applyTransform = () => {
      const p = physRef.current;
      const angle = -p.x * 0.22;
      assembly.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) rotateZ(${angle.toFixed(2)}deg)`;
    };

    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const step = (now: number) => {
      rafId = 0;
      if (!inView || document.hidden) return;
      const p = physRef.current;
      if (!p.dragging) {
        const breezeX = isTouchOnly ? 0 : Math.sin(now * 0.0012) * 5;
        const ax = (breezeX - p.x) * 0.065;
        const ay = (0 - p.y) * 0.09;
        p.vx = (p.vx + ax) * 0.88;
        p.vy = (p.vy + ay) * 0.88;
        p.x += p.vx;
        p.y += p.vy;
      }
      applyTransform();
      const settled =
        isTouchOnly &&
        !p.dragging &&
        Math.abs(p.x) < 0.08 &&
        Math.abs(p.y) < 0.08 &&
        Math.abs(p.vx) < 0.05 &&
        Math.abs(p.vy) < 0.05;
      if (!settled) {
        rafId = requestAnimationFrame(step);
      } else {
        p.x = 0;
        p.y = 0;
        p.vx = 0;
        p.vy = 0;
        applyTransform();
      }
    };

    const wake = () => {
      if (rafId || !inView || document.hidden) return;
      rafId = requestAnimationFrame(step);
    };
    wakePhysRef.current = wake;

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) wake();
        else stop();
      },
      { rootMargin: '80px 0px' }
    );
    io.observe(stage);

    const onVisibility = () => {
      if (document.hidden) stop();
      else wake();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      wakePhysRef.current = () => {};
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleLanyardDown = (e: React.PointerEvent<HTMLDivElement>) => {
    physRef.current.dragging = true;
    physRef.current.moved = false;
    physRef.current.startX = e.clientX - physRef.current.x;
    physRef.current.startY = e.clientY - physRef.current.y;
    e.currentTarget.setPointerCapture(e.pointerId);
    wakePhysRef.current();
  };

  const handleLanyardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!physRef.current.dragging) return;
    const nx = Math.max(-110, Math.min(110, e.clientX - physRef.current.startX));
    const ny = Math.max(-30, Math.min(70, e.clientY - physRef.current.startY));
    if (Math.abs(nx - physRef.current.x) > 4 || Math.abs(ny - physRef.current.y) > 4) {
      physRef.current.moved = true;
    }
    physRef.current.x = nx;
    physRef.current.y = ny;
    if (assemblyRef.current) {
      const angle = -nx * 0.22;
      assemblyRef.current.style.transform = `translate3d(${nx.toFixed(2)}px, ${ny.toFixed(2)}px, 0) rotateZ(${angle.toFixed(2)}deg)`;
    }
  };

  const handleLanyardUp = () => {
    if (!physRef.current.moved) {
      setFlipped((f) => !f);
    }
    physRef.current.dragging = false;
    wakePhysRef.current();
  };

  return (
    <section
      id="about"
      className="relative w-full max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28 flex flex-col gap-16 scroll-mt-24"
    >
      {/* Identity Focal Stage */}
      <div className="flex flex-col items-center text-center gap-3">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#92949A]">
          <ParticleText
            text="Identity"
            particleSize={1.3}
            density={4}
            color="#92949A"
            highlightColor="#E5E4E2"
            scatter={28}
            gatherDuration={750}
            stagger={70}
            pointerRepel={6}
            repelRadius={52}
          />
        </span>

        <h2 className="sr-only">The Person Behind The Code</h2>
        <div className="w-full max-w-5xl">
          <TechText
            text="The Person Behind The Code"
            fontSize={82}
            fontWeight={600}
            align="center"
            color="#E5E4E2"
            accentColor="#C0C0C0"
            reach={140}
            selection
          />
        </div>

        <div
          ref={nameRef}
          className="font-title text-base sm:text-lg font-semibold tracking-[0.08em] uppercase text-[#E5E4E2] pt-1"
        >
          <VariableProximity
            label="Ghulam Mohammed Khan Asim"
            fromFontVariationSettings="'wght' 450, 'opsz' 9"
            toFontVariationSettings="'wght' 850, 'opsz' 32"
            containerRef={nameRef}
            radius={120}
            falloff="exponential"
            scale={1.015}
            lift={0.012}
          />
        </div>

        <p ref={roleRef} className="font-mono text-xs uppercase tracking-[0.14em] text-[#92949A]">
          <VariableProximity
            label="GMKXCODE · Python Developer · Network & Security Engineer"
            fromFontVariationSettings="'wght' 380, 'opsz' 9"
            toFontVariationSettings="'wght' 720, 'opsz' 24"
            containerRef={roleRef}
            radius={110}
            falloff="exponential"
            scale={1.01}
            lift={0.008}
          />
        </p>
      </div>

      {/* Interactive 3D Hanging Lanyard ID Card — Obsidian & Brushed Silver */}
      <div className="flex flex-col items-center gap-3">
        <p className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#92949A]">
          Drag to swing · Click to flip
        </p>
        <div
          ref={stageRef}
          className="relative h-[438px] w-full max-w-sm flex flex-col items-center justify-start select-none"
          style={{ perspective: '1200px' }}
        >
          {/* Anchor Point */}
          <div className="w-4 h-4 rounded-full bg-[#151619] border border-[#55585E] z-10 shadow-md" />

          {/* Hanging Strap + Card Assembly */}
          <div
            ref={assemblyRef}
            onPointerDown={handleLanyardDown}
            onPointerMove={handleLanyardMove}
            onPointerUp={handleLanyardUp}
            onPointerCancel={handleLanyardUp}
            role="button"
            tabIndex={0}
            aria-label="Interactive 3D identity badge. Click to flip."
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            className="flex flex-col items-center cursor-grab active:cursor-grabbing origin-top will-change-transform"
          >
            {/* Obsidian Woven Strap */}
            <div className="w-6 h-20 bg-[#090A0D] border-x border-[#292B30] shadow-lg flex items-center justify-center">
              <span className="text-[8px] font-mono tracking-[0.18em] text-[#92949A]/50 -rotate-90 whitespace-nowrap">
                GMKXCODE
              </span>
            </div>
            {/* Brushed Chrome Clasp */}
            <div className="w-10 h-5 rounded-md bg-gradient-to-b from-[#E5E4E2] via-[#C0C0C0] to-[#55585E] border border-[#E5E4E2]/55 shadow-md -mt-1 z-10" />

            {/* Flipping Badge */}
            <div
              className="relative w-[252px] h-[332px] -mt-1 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transformStyle: 'preserve-3d',
                transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              {/* Front Side */}
              <div
                className="absolute inset-0 rounded-2xl overflow-hidden border border-[#55585E] bg-gradient-to-b from-[#151619] to-[#090A0D] p-4 flex flex-col justify-between shadow-[0_30px_60px_-14px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(229,228,226,0.22)]"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-headline text-xs font-bold tracking-[0.14em] text-[#E5E4E2]">
                    GMKXCODE
                  </span>
                  <span className="font-mono text-[10px] text-[#92949A]">ID · 07</span>
                </div>

                <div className="w-full h-44 rounded-xl overflow-hidden border border-[#55585E]/50 bg-[#090A0D]">
                  <SafeImage
                    src={ASSETS.portrait}
                    alt="Ghulam Mohammed Khan Asim badge portrait"
                    loading="lazy"
                    fallbackLabel="GMKXCODE"
                    className="w-full h-full object-cover object-[50%_14%]"
                  />
                </div>

                <div className="flex flex-col gap-0.5 text-left">
                  <span className="font-headline text-sm font-bold text-[#E5E4E2] leading-tight">
                    Ghulam Mohammed Khan Asim
                  </span>
                  <span className="text-[11px] font-mono text-[#C0C0C0]">
                    Python · Network · Security
                  </span>
                </div>
              </div>

              {/* Back Side — GMKX-007 */}
              <div
                className="absolute inset-0 rounded-2xl overflow-hidden border border-[#55585E] bg-gradient-to-b from-[#151619] to-[#090A0D] p-5 flex flex-col justify-between text-left shadow-[0_30px_60px_-14px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(229,228,226,0.2)]"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <div className="flex items-center justify-between border-b border-[#55585E]/50 pb-3">
                  <span className="font-mono text-xs font-bold tracking-[0.16em] text-[#E5E4E2]">
                    GMKX-007
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#92949A]">
                    GMKXCODE
                  </span>
                </div>

                <div className="flex flex-col gap-3 text-xs text-[#C0C0C0]">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#92949A]">
                      Core Focus
                    </p>
                    <p className="text-[#E5E4E2]">Python, Networking, Cybersecurity, AI</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#92949A]">
                      GitHub
                    </p>
                    <p className="font-mono text-[#E5E4E2]">github.com/khanxstack</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#92949A]">
                      Email
                    </p>
                    <p className="font-mono break-all text-[#E5E4E2]">gmkasim.official@gmail.com</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#55585E]/50 flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#92949A]">Click to flip front</span>
                  <span className="font-mono text-[10px] text-[#E5E4E2]">2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Centered Transparent About Container */}
      <div className="relative max-w-4xl w-full mx-auto">
        <div className="relative rounded-3xl border border-[#55585E]/35 bg-transparent p-8 sm:p-12 flex flex-col gap-7">
          <div className="w-11 h-11 rounded-xl bg-[#E5E4E2] text-[#090A0D] flex items-center justify-center shadow-lg -mt-13 sm:-mt-16">
            <Quote className="w-5 h-5" />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-[0.14em] text-[#92949A]">
            <span>About</span>
          </div>

          <p
            ref={bioRef}
            className="font-headline text-2xl sm:text-[30px] leading-[1.38] font-medium text-[#E5E4E2] text-pretty"
          >
            <VariableProximity
              label="I'm Ghulam Mohammed Khan Asim, an Information Technology graduate. My interests include Python development, networking, cybersecurity, artificial intelligence and creating useful digital experiences."
              fromFontVariationSettings="'wght' 420, 'opsz' 9"
              toFontVariationSettings="'wght' 760, 'opsz' 28"
              containerRef={bioRef}
              radius={120}
              falloff="exponential"
              scale={1.01}
              lift={0.01}
            />
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-[#C0C0C0]">
            {['Python', 'Networking', 'Cybersecurity', 'AI & ML', 'Full-Stack'].map((skill, idx, arr) => (
              <React.Fragment key={skill}>
                <span>{skill}</span>
                {idx < arr.length - 1 && (
                  <span aria-hidden="true" className="text-[#55585E]">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="w-full flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#55585E]/35 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-[#E5E4E2]">Ghulam Mohammed Khan Asim</span>
              <span aria-hidden="true" className="text-[#55585E]">
                ·
              </span>
              <span className="font-mono text-[#92949A]">GMKXCODE</span>
            </div>
            <span className="font-mono uppercase tracking-[0.14em] text-[#92949A]">
              Python · Network · Security
            </span>
          </div>
        </div>
      </div>

      {/* Liquid Glass Social Dock */}
      <nav
        aria-label="Social media navigation"
        className="grid grid-cols-3 sm:flex sm:flex-wrap items-center justify-center justify-items-center gap-x-6 gap-y-10 sm:gap-8 pt-2"
        style={{ perspective: '1000px' }}
      >
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.brand}
            href={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
            aria-label={item.aria}
            className="glass-icon-tile relative w-16 h-16 sm:w-[74px] sm:h-[74px] inline-flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <span
              aria-hidden="true"
              className="glass-icon-back absolute inset-0 rounded-[20px] opacity-80 transition-all duration-300"
              style={{
                background: item.backBg,
                transformOrigin: '100% 100%',
                transform: 'translate3d(0, 0, -14px) rotate(14deg) scale(0.95)',
              }}
            />
            <span className="glass-icon-front relative w-full h-full rounded-[20px] flex items-center justify-center border border-white/22 bg-gradient-to-br from-white/16 via-white/6 to-[#0E131B]/65 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.34)] transition-all duration-300">
              <SocialLogo brand={item.brand} />
            </span>
            <span className="glass-icon-label absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#D8D8D8] opacity-80 sm:opacity-0 transition-all duration-200 whitespace-nowrap">
              {item.label}
            </span>
          </a>
        ))}
      </nav>
    </section>
  );
}
