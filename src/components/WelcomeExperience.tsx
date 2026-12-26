import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { ASSETS, PROJECTS, WELCOME_ROLES } from '../data/portfolioData';
import {
  WelcomeOriginalBackground,
  type WelcomeOriginalBackgroundHandle,
} from './WelcomeOriginalBackground';
import { PillNav, type PillNavItem } from './PillNav';
import { TextType } from './TextType';
import { AccordionGallery, type AccordionGalleryItem } from './AccordionGallery';
import { DepthCarousel, type DepthCarouselItem } from './DepthCarousel';
import { VariableProximity } from './VariableProximity';
import { DecryptedText } from './DecryptedText';

interface WelcomeExperienceProps {
  onEnterPortfolio: () => void;
}

const NAV_ITEMS: PillNavItem[] = [
  { label: 'Intro', href: '#hero-stage' },
  { label: 'Disciplines', href: '#skills-stage' },
  { label: 'Previews', href: '#projects-stage' },
];

const DISCIPLINE_ITEMS: AccordionGalleryItem[] = [
  {
    id: 'python',
    num: '01',
    label: 'PYTHON DEVELOPMENT',
    subtitle: 'Automation pipelines, clean application logic, and resilient systems scripting.',
    image: ASSETS.capPythonDev,
    alt: 'Python development architecture and modular engineering workflow',
  },
  {
    id: 'frontend',
    num: '02',
    label: 'FRONT-END ENGINEERING',
    subtitle: 'Responsive editorial interfaces, tactile motion choreography, and UI precision.',
    image: ASSETS.capWebDev,
    alt: 'Front-end interface engineering and responsive layout geometry',
  },
  {
    id: 'backend',
    num: '03',
    label: 'BACK-END DEVELOPMENT',
    subtitle: 'Structured APIs, service architecture, and dependable data persistence layers.',
    image: ASSETS.capBackend,
    alt: 'Back-end engineering and server-side system topology',
  },
  {
    id: 'networking',
    num: '04',
    label: 'NETWORK ENGINEERING',
    subtitle: 'Routing topology, protocol analysis, and connected infrastructure fundamentals.',
    image: ASSETS.capNetworking,
    alt: 'Computer networking topology and connected infrastructure visual',
  },
  {
    id: 'cybersecurity',
    num: '05',
    label: 'CYBERSECURITY',
    subtitle: 'Defensive thinking, access controls, and hardened system design principles.',
    image: ASSETS.capSecurity,
    alt: 'Cybersecurity architecture and defensive system protection visual',
  },
];

interface WelcomeProjectSpec {
  id: string;
  num: string;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  demo: string;
  github?: string;
}

// Strict link policy: do NOT invent or attach GitHub URLs for TaskFlow or NOVA Pulse
const WELCOME_PROJECTS: WelcomeProjectSpec[] = [
  {
    id: 'taskflow',
    num: '01',
    title: 'TaskFlow — Productivity Dashboard',
    shortTitle: 'TaskFlow',
    description:
      'Clean productivity dashboard organizing daily workflows, priorities, and focused task execution.',
    image: PROJECTS.find((p) => p.id === 'taskflow')?.coverImage ?? ASSETS.taskflow,
    demo: 'https://khanxstack.github.io/taskflow-productivity-dashboard/',
  },
  {
    id: 'novapulse',
    num: '02',
    title: 'NOVA Pulse — Premium Headphones',
    shortTitle: 'NOVA Pulse',
    description:
      'Editorial product showcase highlighting wireless spatial audio hardware and refined scroll motion.',
    image: PROJECTS.find((p) => p.id === 'novapulse')?.coverImage ?? ASSETS.novaPulse,
    demo: 'https://khanxstack.github.io/nova-pulse-headphones/',
  },
  {
    id: 'quiz',
    num: '03',
    title: 'Quiz Application',
    shortTitle: 'Quiz Application',
    description:
      'Timed interactive knowledge challenge with instant answer validation and real-time score tracking.',
    image: PROJECTS.find((p) => p.id === 'quiz')?.coverImage ?? ASSETS.quizPreview,
    demo: 'https://khanxstack.github.io/quiz-application',
    github: 'https://github.com/khanxstack/quiz-application',
  },
  {
    id: 'pennywise',
    num: '04',
    title: 'Pennywise — Smart Expense Tracker',
    shortTitle: 'Pennywise',
    description:
      'Smart expense tracker for logging daily transactions, categories, and persistent local budgets.',
    image: PROJECTS.find((p) => p.id === 'pennywise')?.coverImage ?? ASSETS.pennywisePreview,
    demo: 'https://khanxstack.github.io/Pennywise-smart-expense-tracker/',
    github: 'https://github.com/khanxstack/Pennywise-smart-expense-tracker',
  },
];

const CAROUSEL_ITEMS: DepthCarouselItem[] = WELCOME_PROJECTS.map((p) => ({
  id: p.id,
  num: p.num,
  title: p.title,
  image: p.image,
  alt: `${p.title} preview screenshot`,
}));

export function WelcomeExperience({ onEnterPortfolio }: WelcomeExperienceProps) {
  const rootRef = useRef<HTMLElement>(null);
  const bgRef = useRef<WelcomeOriginalBackgroundHandle>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const identityRef = useRef<HTMLDivElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const enterBtnRef = useRef<HTMLButtonElement>(null);
  const engHeadingRef = useRef<HTMLHeadingElement>(null);
  const projHeadingRef = useRef<HTMLHeadingElement>(null);

  const [roleIdx, setRoleIdx] = useState(0);
  const [roleVisible, setRoleVisible] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [activeScene, setActiveScene] = useState('01 / 03');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [engDecrypted, setEngDecrypted] = useState(false);
  const [projDecrypted, setProjDecrypted] = useState(false);

  const activeProject = WELCOME_PROJECTS[activeProjectIdx] ?? WELCOME_PROJECTS[0];

  const audioRef = useRef<{ ctx: AudioContext | null; gain: GainNode | null }>({
    ctx: null,
    gain: null,
  });

  // Rotating focus role timer
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    let swapTimer = 0;
    const interval = window.setInterval(() => {
      setRoleVisible(false);
      swapTimer = window.setTimeout(() => {
        setRoleIdx((prev) => (prev + 1) % WELCOME_ROLES.length);
        setRoleVisible(true);
      }, 240);
    }, 2500);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(swapTimer);
    };
  }, []);

  // Scroll progress bar & active scene indicator
  useEffect(() => {
    const handleScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollRatio(Math.min(1, Math.max(0, top / max)));

      const sections = document.querySelectorAll<HTMLElement>('section[data-welcome-scene]');
      let current = '01 / 03';
      sections.forEach((sec) => {
        if (sec.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          current = sec.dataset.welcomeScene || '01 / 03';
        }
      });
      setActiveScene(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // GSAP entrance for supporting hero elements (full name is revealed by TextType)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (sparkRef.current) {
      tl.fromTo(
        sparkRef.current,
        { scale: 0, opacity: 0 },
        { scale: 1.35, opacity: 1, duration: 0.28, ease: 'power2.out' }
      ).to(sparkRef.current, { scale: 0, opacity: 0, duration: 0.28, ease: 'power2.in' });
    }

    const revealNodes = [eyebrowRef.current, identityRef.current, ctaWrapRef.current].filter(
      Boolean
    );
    tl.fromTo(
      revealNodes,
      { y: 14, opacity: 0.01 },
      { y: 0, opacity: 1, duration: 0.65, stagger: 0.09 },
      0.26
    );

    return () => {
      tl.kill();
    };
  }, []);

  // Web Audio ambient studio pad toggle
  const handleToggleSound = () => {
    if (!soundOn) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioRef.current.ctx && AudioCtx) {
          const ctx = new AudioCtx();
          const gain = ctx.createGain();
          gain.gain.value = 0.0001;
          gain.connect(ctx.destination);

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 240;
          filter.connect(gain);

          const osc1 = ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.value = 65.41;
          osc1.connect(filter);
          osc1.start();

          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.value = 98.0;
          osc2.connect(filter);
          osc2.start();

          audioRef.current = { ctx, gain };
        }
        const { ctx, gain } = audioRef.current;
        if (ctx && ctx.state === 'suspended') ctx.resume();
        if (ctx && gain) {
          gain.gain.cancelScheduledValues(ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.45);
        }
        setSoundOn(true);
      } catch {
        setSoundOn(false);
      }
    } else {
      const { ctx, gain } = audioRef.current;
      if (ctx && gain) {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      }
      setSoundOn(false);
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current.ctx) {
        audioRef.current.ctx.close().catch(() => {});
      }
    };
  }, []);

  const handleEnterWithTransition = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onEnterPortfolio();
      return;
    }

    bgRef.current?.triggerExit();

    const fallbackTimer = window.setTimeout(onEnterPortfolio, 760);
    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(fallbackTimer);
        onEnterPortfolio();
      },
    });

    if (rootRef.current) {
      tl.to(
        rootRef.current,
        { opacity: 0, y: -18, scale: 0.96, duration: 0.45, ease: 'power2.in' },
        0
      );
    }
  };

  const handleMagneticMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch') return;
    const btn = enterBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.26;
    btn.style.transform = `translate3d(${dx}px, ${dy - 2}px, 0) scale(1.02)`;
  };

  const handleMagneticLeave = () => {
    if (enterBtnRef.current) {
      enterBtnRef.current.style.transform = 'translate3d(0, 0, 0) scale(1)';
    }
  };

  const handleProjectChange = useCallback((idx: number) => {
    setActiveProjectIdx(idx);
  }, []);

  return (
    <div className="relative min-h-screen w-full studio-atmosphere text-[#F5F2EB] overflow-x-clip">
      {/* Top Scroll Progress Line */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left pointer-events-none"
        style={{
          transform: `scaleX(${scrollRatio})`,
          background: 'linear-gradient(90deg, rgba(245, 242, 235, 0.35), #F5F2EB)',
        }}
      />

      {/* Restored Original Welcome Background (WebGL2 Galaxy Starfield + Three.js Floating Glass) */}
      <WelcomeOriginalBackground ref={bgRef} />

      {/* Opening Awakening Spark */}
      <div
        ref={sparkRef}
        aria-hidden="true"
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#F5F2EB] z-10 pointer-events-none opacity-0"
        style={{
          boxShadow: '0 0 26px 8px rgba(245,242,235,0.48), 0 0 64px 18px rgba(216,216,216,0.16)',
        }}
      />

      {/* Top Navigation Shell with Floating Centered PillNav */}
      <header className="fixed top-4 left-0 right-0 z-40 px-3 sm:px-6 md:px-8 pointer-events-none">
        <div className="mx-auto w-full max-w-6xl grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          <div className="flex items-center justify-start min-w-0">
            <a
              href="#hero-stage"
              className="pointer-events-auto inline-flex items-center rounded-full border border-[#E5E4E2]/14 bg-[#090A0D]/85 px-3.5 py-2 font-headline text-xs sm:text-sm md:text-base font-bold text-[#F5F5F5] tracking-[0.09em] whitespace-nowrap shrink-0 hover:border-[#E5E4E2]/36 transition-colors"
            >
              GMKXCODE
            </a>
          </div>

          <div className="flex items-center justify-center pointer-events-auto">
            <PillNav
              items={NAV_ITEMS}
              defaultActiveIndex={0}
              theme="dark"
              layout="joined"
              itemStyle="pill"
              hoverEffect="fill"
              indicator="dot"
              surface="glass"
              size="md"
              highlightColor="#D8D8D5"
              highlightTextColor="#090909"
              textColor="#E7E7E5"
              bounce={0.3}
              stretch={0.5}
              collapse="auto"
              intro={true}
              ariaLabel="GMKXCODE Main Navigation"
            />
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundOn}
              aria-label={soundOn ? 'Turn sound off' : 'Turn ambient sound on'}
              className="pointer-events-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-[#090A0D]/85 border border-[#E5E4E2]/16 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#C0C0C0] hover:text-[#F5F5F5] hover:border-[#E5E4E2]/42 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#F5F5F5]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden lg:inline">{soundOn ? 'Sound On' : 'Sound Off'}</span>
            </button>

            <button
              type="button"
              onClick={onEnterPortfolio}
              className="pointer-events-auto rounded-full bg-[#E5E4E2] text-[#050507] px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold hover:bg-[#F5F5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">Skip Intro</span>
              <span className="sm:hidden">Skip</span>
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Quiet Scene Progress */}
      <aside
        aria-label="Scene progress"
        className="fixed bottom-4 left-0 right-0 z-30 px-4 md:px-8 pointer-events-none hidden sm:block"
      >
        <div className="mx-auto w-full max-w-6xl flex items-center justify-between text-xs font-mono text-[#858585]">
          <span className="px-3 py-1 rounded-full bg-[#090A0D]/85 border border-[#E5E4E2]/12 text-[#C0C0C0]">
            Interactive 3D Welcome
          </span>
          <span className="px-3 py-1 rounded-full bg-[#090A0D]/85 border border-[#E5E4E2]/12 tabular-nums text-[#C0C0C0]">
            Scene <strong className="text-[#F5F5F5] ml-1">{activeScene}</strong>
          </span>
        </div>
      </aside>

      <main ref={rootRef} className="relative z-20 w-full">
        {/* Stage 01: Full-Screen Hero Greeting */}
        <section
          id="hero-stage"
          data-welcome-scene="01 / 03"
          className="relative min-h-screen w-full scroll-mt-24 flex flex-col items-center justify-center px-5 sm:px-8 md:px-10 pt-24 pb-16 text-center"
        >
          <div className="relative w-full max-w-6xl flex flex-col items-center gap-6 hero-readability-scrim">
            <div
              ref={eyebrowRef}
              className="text-[11px] sm:text-xs font-mono tracking-[0.22em] text-[#C0C0C0] uppercase"
            >
              <DecryptedText
                text="DIGITAL ARCHITECTURE & SECURITY"
                animateOn="inViewHover"
                effect="scramble"
                sequential
                revealDirection="start"
                speed={42}
                maxIterations={8}
                scrambleColor="#AFAFAF"
                loop={false}
                className="decrypted-revealed"
                encryptedClassName="decrypted-encrypted"
                parentClassName="gmkxcode-decrypted-heading"
              />
            </div>

            <TextType
              as="h1"
              text="GHULAM MOHAMMED KHAN ASIM"
              typingSpeed={85}
              initialDelay={500}
              pauseDuration={2000}
              deletingSpeed={0}
              loop={false}
              typeEffect="fade"
              mistakes={0}
              cursorStyle="bar"
              cursorGlide
              showCursor={false}
              startOnVisible
              className="welcome-full-name"
            />

            <div ref={identityRef} className="flex flex-col items-center gap-2.5 max-w-2xl">
              <p className="text-sm sm:text-base md:text-lg text-[#D8D8D5] font-normal tracking-wide">
                Python Developer · Network &amp; Security Engineer
              </p>
              <p className="text-[11px] sm:text-xs font-mono tracking-[0.16em] uppercase text-[#858585]">
                Focus:{' '}
                <span
                  className={`inline-block text-[#F5F5F5] transition-opacity duration-200 ${
                    roleVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {WELCOME_ROLES[roleIdx]}
                </span>
              </p>
            </div>

            <div ref={ctaWrapRef} className="pt-4">
              <button
                ref={enterBtnRef}
                type="button"
                disabled={isTransitioning}
                onClick={handleEnterWithTransition}
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
                className="enter-btn-3d inline-flex items-center justify-center gap-2.5 rounded-full bg-[#E5E4E2] text-[#050507] px-8 py-4 text-sm font-semibold tracking-wide hover:bg-[#F5F5F5] cursor-pointer disabled:opacity-60"
              >
                <span>Explore My World</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Stage 02: Core Disciplines — Interactive 5-Panel AccordionGallery */}
        <section
          id="skills-stage"
          data-welcome-scene="02 / 03"
          className="relative w-full max-w-6xl mx-auto scroll-mt-24 px-5 sm:px-8 md:px-10 py-16 md:py-24"
        >
          <div className="mb-8 md:mb-10">
            <p className="text-xs font-mono text-[#858585] tracking-[0.18em] uppercase mb-2">
              <DecryptedText
                text="01. CORE DISCIPLINES"
                animateOn="inViewHover"
                effect="scramble"
                sequential
                revealDirection="start"
                speed={45}
                maxIterations={8}
                scrambleColor="#AFAFAF"
                loop={false}
                className="decrypted-revealed"
                encryptedClassName="decrypted-encrypted"
                parentClassName="gmkxcode-decrypted-heading"
              />
            </p>
            <h2
              ref={engHeadingRef}
              className="text-3xl md:text-[42px] leading-tight tracking-tight text-[#F5F5F5]"
            >
              {!engDecrypted ? (
                <DecryptedText
                  text="Engineering Capabilities"
                  animateOn="inViewHover"
                  effect="scramble"
                  sequential
                  revealDirection="start"
                  speed={40}
                  maxIterations={8}
                  scrambleColor="#AFAFAF"
                  loop={false}
                  className="decrypted-revealed gmkxcode-variable-heading"
                  encryptedClassName="decrypted-encrypted gmkxcode-variable-heading"
                  parentClassName="gmkxcode-decrypted-heading"
                  onSettled={() => setEngDecrypted(true)}
                />
              ) : (
                <VariableProximity
                  label="Engineering Capabilities"
                  className="gmkxcode-variable-heading"
                  fromFontVariationSettings="'wght' 400, 'opsz' 9"
                  toFontVariationSettings="'wght' 850, 'opsz' 40"
                  containerRef={engHeadingRef}
                  radius={130}
                  falloff="exponential"
                  smoothing={0.18}
                  scale={1.025}
                  lift={0.025}
                  idleWave={false}
                  fontSize="inherit"
                />
              )}
            </h2>
          </div>

          <AccordionGallery
            items={DISCIPLINE_ITEMS}
            defaultIndex={0}
            accentColor="#D8D8D5"
            overlayColor="#090A0D"
            textColor="#E7E7E5"
            grayscale
            showLabels
            duration={0.7}
            ease="power3.out"
            parallax={0.35}
            tilt={5}
            stagger={0.08}
            trigger="hover"
            height={440}
            gap={8}
            radius={12}
            expandRatio={0.48}
            orientation="horizontal"
          />
        </section>

        {/* Stage 03: Featured Systems — DepthCarousel 3D Project Exhibition */}
        <section
          id="projects-stage"
          data-welcome-scene="03 / 03"
          className="relative w-full max-w-6xl mx-auto scroll-mt-24 px-5 sm:px-8 md:px-10 pt-8 pb-28 md:pb-32"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
            <div>
              <p className="text-xs font-mono text-[#858585] tracking-[0.18em] uppercase mb-2">
                <DecryptedText
                  text="02. FEATURED SYSTEMS"
                  animateOn="inViewHover"
                  effect="scramble"
                  sequential
                  revealDirection="start"
                  speed={45}
                  maxIterations={8}
                  scrambleColor="#AFAFAF"
                  loop={false}
                  className="decrypted-revealed"
                  encryptedClassName="decrypted-encrypted"
                  parentClassName="gmkxcode-decrypted-heading"
                />
              </p>
              <h2
                ref={projHeadingRef}
                className="text-3xl md:text-[42px] leading-tight tracking-tight text-[#F5F5F5] uppercase"
              >
                {!projDecrypted ? (
                  <DecryptedText
                    text="LIVE PROJECT PREVIEWS"
                    animateOn="inViewHover"
                    effect="scramble"
                    sequential
                    revealDirection="start"
                    speed={40}
                    maxIterations={8}
                    scrambleColor="#AFAFAF"
                    loop={false}
                    className="decrypted-revealed gmkxcode-variable-heading"
                    encryptedClassName="decrypted-encrypted gmkxcode-variable-heading"
                    parentClassName="gmkxcode-decrypted-heading"
                    onSettled={() => setProjDecrypted(true)}
                  />
                ) : (
                  <VariableProximity
                    label="LIVE PROJECT PREVIEWS"
                    className="gmkxcode-variable-heading"
                    fromFontVariationSettings="'wght' 400, 'opsz' 9"
                    toFontVariationSettings="'wght' 850, 'opsz' 40"
                    containerRef={projHeadingRef}
                    radius={130}
                    falloff="exponential"
                    smoothing={0.18}
                    scale={1.025}
                    lift={0.025}
                    idleWave={false}
                    fontSize="inherit"
                  />
                )}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleEnterWithTransition}
              className="text-xs font-mono text-[#E5E4E2] hover:text-[#F5F5F5] underline underline-offset-4 cursor-pointer text-left sm:text-right shrink-0"
            >
              Open Full Portfolio →
            </button>
          </div>

          {/* Single 3D DepthCarousel replacing the 4 previous Decay Cards */}
          <div className="flex flex-col items-center gap-10">
            <DepthCarousel
              items={CAROUSEL_ITEMS}
              cardWidth={340}
              cardHeight={420}
              radius={12}
              tint="#050507"
              depth={190}
              spread={75}
              tilt={20}
              tiltDirection="right"
              perspective={1500}
              visibleCards={4}
              falloff={0.19}
              blur={4}
              duration={750}
              ease="power3.out"
              autoplay={false}
              loop
              showControls
              showIndicators
              onChange={handleProjectChange}
            />

            {/* Dynamic Active Project Information Area (frameless editorial layout) */}
            <div
              key={activeProject.id}
              aria-live="polite"
              className="w-full max-w-2xl flex flex-col items-center text-center gap-3 pt-4 border-t border-[#E5E4E2]/14"
            >
              <span className="font-mono text-xs tracking-[0.2em] text-[#C0C0C0] tabular-nums">
                {activeProject.num} / {String(WELCOME_PROJECTS.length).padStart(2, '0')}
              </span>
              <h3 className="font-headline text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5]">
                {activeProject.title}
              </h3>
              <p className="text-sm sm:text-base text-[#D8D8D5]/80 max-w-xl leading-relaxed">
                {activeProject.description}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                <a
                  href={activeProject.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E4E2] text-[#050507] px-5 py-2.5 text-xs font-mono font-semibold tracking-[0.1em] uppercase hover:bg-[#F5F5F5] transition-colors"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                {activeProject.github && (
                  <a
                    href={activeProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E4E2]/28 bg-transparent text-[#E5E4E2] px-5 py-2.5 text-xs font-mono font-medium tracking-[0.1em] uppercase hover:border-[#F5F5F5] hover:text-[#F5F5F5] transition-colors"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
