import React, { useEffect, useRef, useState } from 'react';
import { audioSynth } from '../utils/audioSynth';

export type ExperienceMode = 'developer' | 'recruiter' | 'lab';

interface HeaderNavProps {
  activeSection: string;
  onOpenContact: () => void;
  onReplayIntro: () => void;
  onSwitchMode: (mode: ExperienceMode) => void;
  currentMode: ExperienceMode;
}

const NAV_LINKS = [
  { href: '#projects', id: 'projects', label: 'Projects' },
  { href: '#stack', id: 'stack', label: 'Tech Stack' },
  { href: '#skills', id: 'skills', label: 'Skills' },
  { href: '#journey', id: 'journey', label: 'Journey' },
  { href: '#certifications', id: 'certifications', label: 'Certifications' },
  { href: '#resume', id: 'resume', label: 'Resume' },
  { href: '#contact', id: 'contact', label: 'Contact' },
];

const MOBILE_LINKS = [
  { href: '#hero', label: 'Home', icon: 'home' },
  { href: '#stack', label: 'About', icon: 'person' },
  { href: '#skills', label: 'Skills & Technologies', icon: 'terminal' },
  { href: '#projects', label: 'Projects', icon: 'rocket_launch' },
  { href: '#certifications', label: 'Certifications & Achievements', icon: 'workspace_premium' },
  { href: '#journey', label: 'Professional Experience', icon: 'timeline' },
  { href: '#resume', label: 'Resume & CV', icon: 'description' },
  { href: '#contact', label: 'Contact', icon: 'mail' },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeSection,
  onOpenContact,
  onReplayIntro,
  onSwitchMode,
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sound state
  const [soundPanelOpen, setSoundPanelOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => audioSynth.isEnabled());
  const [volume, setVolume] = useState<number>(() => Math.round(audioSynth.getVolume() * 100));
  const soundBtnRef = useRef<HTMLButtonElement | null>(null);
  const soundPanelRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [panelPos, setPanelPos] = useState<{ top: number; left: number }>({ top: 76, left: 20 });

  // Scroll progress tracking
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      setScrollProgress(pct);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Position sound panel under button & handle outside clicks
  useEffect(() => {
    if (!soundPanelOpen) return;
    const updatePos = () => {
      const btn = soundBtnRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      setPanelPos({
        top: rect.bottom + 12,
        left: Math.max(12, Math.min(window.innerWidth - 90, rect.left + rect.width / 2 - 39)),
      });
    };
    updatePos();
    window.addEventListener('resize', updatePos);

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        soundPanelRef.current &&
        !soundPanelRef.current.contains(target) &&
        soundBtnRef.current &&
        !soundBtnRef.current.contains(target)
      ) {
        setSoundPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('resize', updatePos);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [soundPanelOpen]);

  const applyVolumeFromClientY = (clientY: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = 1 - Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const pct = Math.round(ratio * 100);
    setVolume(pct);
    audioSynth.setVolume(ratio);
    if (pct > 0 && !soundEnabled) {
      setSoundEnabled(true);
      audioSynth.setEnabled(true);
    } else if (pct === 0 && soundEnabled) {
      setSoundEnabled(false);
      audioSynth.setEnabled(false);
    }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      applyVolumeFromClientY(e.clientY);
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  });

  const toggleMute = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next && volume === 0) {
      setVolume(35);
      audioSynth.setVolume(0.35);
    }
    audioSynth.setEnabled(next);
  };

  const scrollToHash = (hash: string) => {
    audioSynth.play('nav');
    setMobileOpen(false);
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const soundIcon = !soundEnabled || volume === 0 ? 'volume_off' : volume < 50 ? 'volume_down' : 'volume_up';

  return (
    <>
      {/* Top Scroll Progress Indicator */}
      <div aria-hidden="true" className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-surface-container-lowest">
        <div
          id="scroll-progress-bar"
          className="h-full bg-primary origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Floating Navigation */}
      <header id="main-site-header" className="fixed top-4 left-0 right-0 z-40 px-4 md:px-page-margin">
        <nav
          aria-label="Primary Navigation"
          className="max-w-7xl mx-auto px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-surface-container-low/90 backdrop-blur-md border border-outline-variant flex items-center justify-between gap-2 sm:gap-4 shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash('#hero');
            }}
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full px-1.5 sm:px-2 py-1 shrink-0"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
            <span className="font-headline text-title-lg text-on-surface tracking-tight">GMKXCODE</span>
            <span className="hidden sm:inline-block font-label text-label-sm text-outline border border-outline-variant rounded-full px-2 py-0.5">
              KHXN
            </span>
          </a>

          <div className="hidden lg:flex items-center gap-4 xl:gap-7">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHash(item.href);
                }}
                className={`nav-link-kinetic whitespace-nowrap font-body text-label-lg text-on-surface-variant hover:text-primary transition-colors ${
                  activeSection === item.id ? 'is-active' : ''
                }`}
              >
                <span>{item.label}</span>
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              ref={soundBtnRef}
              type="button"
              id="sound-toggle-btn"
              aria-label="Open audio volume control"
              aria-expanded={soundPanelOpen}
              aria-controls="sound-volume-panel"
              title="Sound Control"
              onClick={() => setSoundPanelOpen((prev) => !prev)}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-surface-container-high border ${
                soundEnabled ? 'border-primary text-primary' : 'border-outline-variant text-on-surface-variant'
              } hover:border-primary hover:text-primary hover:scale-105 active:scale-95 inline-flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0 cursor-pointer`}
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {soundIcon}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.play('modal');
                onOpenContact();
              }}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 lg:px-5 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg whitespace-nowrap shrink-0 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span>Start a Project</span>
            </button>

            <button
              type="button"
              id="mobile-menu-toggle"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {mobileOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Floating Vertical Volume Control Panel */}
      {soundPanelOpen && (
        <div
          ref={soundPanelRef}
          id="sound-volume-panel"
          role="dialog"
          aria-label="Audio synth volume control"
          style={{
            position: 'fixed',
            top: `${panelPos.top}px`,
            left: `${panelPos.left}px`,
            width: '78px',
            zIndex: 95,
          }}
          className={`rounded-2xl p-3 bg-surface-dim/95 backdrop-blur-xl border border-primary/45 shadow-[0_20px_50px_rgba(0,0,0,0.75)] flex flex-col items-center gap-3 ${
            soundEnabled && volume > 0 ? 'sound-active' : ''
          }`}
        >
          <div className="flex items-end justify-center gap-1 h-4" aria-hidden="true">
            <span className="sound-wave-bar" />
            <span className="sound-wave-bar" />
            <span className="sound-wave-bar" />
            <span className="sound-wave-bar" />
            <span className="sound-wave-bar" />
          </div>

          <span className="font-mono text-label-sm text-primary tabular-nums">{soundEnabled ? volume : 0}%</span>

          <div
            ref={trackRef}
            onPointerDown={(e) => {
              draggingRef.current = true;
              applyVolumeFromClientY(e.clientY);
            }}
            role="slider"
            aria-label="Audio volume"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={soundEnabled ? volume : 0}
            tabIndex={0}
            className="relative w-2.5 h-32 rounded-full bg-surface-container-high border border-outline-variant/60 cursor-pointer touch-none"
          >
            <div
              className="absolute left-0 right-0 bottom-0 rounded-full bg-gradient-to-t from-[#A3E635] via-primary to-[#8B5CF6] pointer-events-none"
              style={{ height: `${soundEnabled ? volume : 0}%` }}
            />
            <div
              className="absolute left-1/2 w-5 h-5 rounded-full bg-on-surface border-2 border-primary shadow-[0_0_12px_rgba(76,215,246,0.85)] -translate-x-1/2 translate-y-1/2 pointer-events-none"
              style={{ bottom: `${soundEnabled ? volume : 0}%` }}
            />
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-primary/15 border-primary text-primary'
                : 'bg-surface-container-high border-outline-variant text-on-surface-variant hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              {soundIcon}
            </span>
          </button>
        </div>
      )}

      {/* Mobile & Tablet Slide-In Drawer Backdrop */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-surface-dim/80 backdrop-blur-md lg:hidden"
        />
      )}

      {/* Mobile & Tablet Slide-In Navigation Drawer */}
      <aside
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation Menu"
        className={`fixed top-0 right-0 bottom-0 z-50 h-[100dvh] w-[86vw] max-w-sm bg-surface-container-low/95 backdrop-blur-xl border-l border-primary/30 shadow-[0_0_40px_rgba(76,215,246,0.16)] transition-transform duration-300 ease-out flex flex-col justify-between p-6 overflow-y-auto overscroll-contain lg:hidden ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-outline-variant/60">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block shadow-[0_0_10px_rgba(76,215,246,0.8)]" />
              <span className="font-headline text-title-lg text-on-surface tracking-tight">GMKXCODE</span>
              <span className="font-label text-label-sm text-primary border border-primary/30 rounded-full px-2 py-0.5">
                NAV
              </span>
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary hover:text-primary inline-flex items-center justify-center transition-all duration-300 hover:rotate-90 shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
            </button>
          </div>

          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            {MOBILE_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHash(item.href);
                }}
                className="group flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-surface-container-high/50 border border-outline-variant/60 text-on-surface font-body text-label-lg hover:border-primary transition-colors"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-2.5 pt-5 mt-6 border-t border-outline-variant/60">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onReplayIntro();
              }}
              className="group flex items-center justify-center gap-2 px-3 py-3 rounded-lg bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary transition-all duration-300 cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md electric-lime-text" aria-hidden="true">replay</span>
              <span className="font-body text-label-md whitespace-nowrap">Replay Intro</span>
            </button>

            <a
              href="https://www.linkedin.com/in/gmkasim"
              target="_blank"
              rel="noopener noreferrer"
              className="linkedin-social-link group flex items-center justify-center gap-2 px-3 py-3 rounded-lg bg-surface-container-high border border-outline-variant text-on-surface transition-all duration-300"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">open_in_new</span>
              <span className="font-body text-label-md whitespace-nowrap">LinkedIn</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onSwitchMode('developer');
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-surface-container-high border border-primary/60 text-on-surface font-label text-label-md hover:border-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">terminal</span>
            <span>DEVELOPER MODE</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onSwitchMode('lab');
            }}
            className="project-lab-btn w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-on-surface font-label text-label-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-secondary" aria-hidden="true">science</span>
            <span>PROJECT LAB</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onSwitchMode('recruiter');
            }}
            className="recruiter-access-btn w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-on-surface font-label text-label-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">verified_user</span>
            <span>RECRUITER ACCESS</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenContact();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary font-body text-label-lg cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">send</span>
            <span>Start a Project</span>
          </button>
        </div>
      </aside>
    </>
  );
};
