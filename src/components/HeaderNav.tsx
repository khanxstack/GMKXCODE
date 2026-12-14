import { useEffect, useRef, useState } from 'react';

interface HeaderNavProps {
  onOpenContact: () => void;
  onReplayIntro: () => void;
}

const DESKTOP_LINKS = [
  { href: '#projects', label: 'Projects', cursor: 'WORK' },
  { href: '#stack', label: 'Tech Stack', cursor: 'STACK' },
  { href: '#skills', label: 'Skills', cursor: 'SKILLS' },
  { href: '#journey', label: 'Journey', cursor: 'AWARDS' },
  { href: '#certifications', label: 'Certifications', cursor: 'CERTS' },
  { href: '#resume', label: 'Resume', cursor: 'RESUME' },
  { href: '#contact', label: 'Contact', cursor: 'TALK' },
];

const MOBILE_LINKS = [
  { href: '#hero', label: 'Home', icon: 'home', stagger: 1 },
  { href: '#stack', label: 'About', icon: 'person', stagger: 2 },
  { href: '#skills', label: 'Skills & Technologies', icon: 'terminal', stagger: 3 },
  { href: '#projects', label: 'Projects', icon: 'rocket_launch', stagger: 4 },
  { href: '#certifications', label: 'Certifications & Achievements', icon: 'workspace_premium', stagger: 5 },
  { href: '#journey', label: 'Professional Experience', icon: 'timeline', stagger: 6 },
  { href: '#resume', label: 'Resume & CV', icon: 'description', stagger: 7 },
  { href: '#contact', label: 'Contact', icon: 'mail', stagger: 8 },
];

export function HeaderNav({ onOpenContact, onReplayIntro }: HeaderNavProps) {
  const [activeSection, setActiveSection] = useState('hero');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  // Active Section IntersectionObserver
  useEffect(() => {
    const sectionIds = ['hero', 'stack', 'skills', 'projects', 'certifications', 'journey', 'resume', 'contact'];
    if (!('IntersectionObserver' in window)) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sectionIds.forEach((id) => {
      const sec = document.getElementById(id);
      if (sec) obs.observe(sec);
    });

    return () => obs.disconnect();
  }, []);

  const closeDrawer = (restoreFocus = false) => {
    setDrawerOpen(false);
    document.body.style.overflow = '';
    if (restoreFocus && toggleBtnRef.current) {
      toggleBtnRef.current.focus({ preventScroll: true });
    }
  };

  const openDrawer = () => {
    setDrawerOpen(true);
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 120);
  };

  // Escape & Focus Trap + Resize Auto-Close
  useEffect(() => {
    if (!drawerOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        closeDrawer(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [drawerOpen]);

  const handleMobileNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const targetEl = document.querySelector(href);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeDrawer(false);
    if (targetEl) {
      try {
        history.pushState({ view: 'portfolio', target: href }, '', href);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        if (href === '#hero') {
          window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        } else {
          targetEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      }, 120);
    }
  };

  return (
    <>
      {/* Floating Navigation */}
        <header className="fixed top-0 left-0 right-0 w-full z-[60] pt-4 px-gutter-md md:px-page-margin pointer-events-none transform-gpu">
        <nav     
          aria-label="Primary Navigation"
          className="pointer-events-auto max-w-7xl mx-auto px-5 py-3 rounded-full bg-surface-container-low/90 backdrop-blur-md border border-outline-variant flex items-center justify-between gap-4"
        >
          <a
            href="#hero"
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full px-2 py-1"
            data-cursor-label="HOME"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
            <span className="font-headline text-title-lg text-on-surface tracking-tight">GMKXCODE</span>
            <span className="hidden sm:inline-block font-label text-label-sm text-outline border border-outline-variant rounded-full px-2 py-0.5">
              KHXN
            </span>
          </a>

          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            {DESKTOP_LINKS.map((link) => {
              const isActive = `#${activeSection}` === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  data-cursor-label={link.cursor}
                  className={`nav-link-kinetic whitespace-nowrap font-body text-label-lg text-on-surface-variant hover:text-primary transition-colors ${
                    isActive ? 'is-active' : ''
                  }`}
                >
                  <span>{link.label}</span>
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenContact}
              data-magnetic="true"
              data-cursor-label="HIRE"
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 lg:px-5 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg whitespace-nowrap shrink-0 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>Start a Project</span>
            </button>

            <button
              type="button"
              id="mobile-menu-toggle"
              ref={toggleBtnRef}
              onClick={() => (drawerOpen ? closeDrawer(true) : openDrawer())}
              aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              className={`lg:hidden inline-flex flex-col items-center justify-center gap-[4px] w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0 ${
                drawerOpen ? 'is-open' : ''
              }`}
            >
              <span className="hamburger-line hamburger-line-1" aria-hidden="true" />
              <span className="hamburger-line hamburger-line-2" aria-hidden="true" />
              <span className="hamburger-line hamburger-line-3" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile & Tablet Navigation Drawer Backdrop */}
      <div
        id="mobile-nav-backdrop"
        aria-hidden="true"
        onClick={() => closeDrawer(true)}
        className={`fixed inset-0 z-50 bg-surface-dim/80 backdrop-blur-md opacity-0 pointer-events-none transition-opacity duration-300 lg:hidden ${
          drawerOpen ? 'is-open' : ''
        }`}
      />

      {/* Mobile & Tablet Slide-In Navigation Drawer */}
      <aside
        id="mobile-nav-drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation Menu"
        aria-hidden={!drawerOpen}
        className={`fixed top-0 right-0 bottom-0 z-50 w-[86vw] max-w-sm bg-surface-container-low/95 backdrop-blur-xl border-l border-primary/30 shadow-[0_0_40px_rgba(76,215,246,0.16)] translate-x-full transition-transform duration-300 ease-out flex flex-col justify-between p-6 overflow-y-auto lg:hidden ${
          drawerOpen ? 'is-open' : ''
        }`}
      >
        <div className="flex flex-col gap-6">
          {/* Drawer Header */}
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
              id="mobile-drawer-close"
              ref={closeBtnRef}
              onClick={() => closeDrawer(true)}
              aria-label="Close navigation menu"
              className="w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary hover:text-primary inline-flex items-center justify-center transition-all duration-300 hover:rotate-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Drawer Section Links */}
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            {MOBILE_LINKS.map((item) => {
              const isActive = `#${activeSection}` === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleMobileNavClick(e, item.href)}
                  style={{ '--stagger': item.stagger } as React.CSSProperties}
                  className={`mobile-nav-item mobile-nav-link group flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-surface-container-high/50 border border-outline-variant/60 text-on-surface font-body text-label-lg ${
                    isActive ? 'is-active' : ''
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className="material-symbols-outlined text-primary text-title-lg transition-transform duration-200 group-hover:scale-110"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="mobile-nav-dot w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                </a>
              );
            })}
          </nav>
        </div>

        {/* Drawer Footer */}
        <div
          className="flex flex-col gap-2.5 pt-5 mt-6 border-t border-outline-variant/60 mobile-nav-item"
          style={{ '--stagger': 9 } as React.CSSProperties}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              id="mobile-drawer-replay-intro"
              onClick={() => {
                closeDrawer(false);
                window.setTimeout(onReplayIntro, 160);
              }}
              aria-label="Replay welcome intro animation"
              className="group flex items-center justify-center gap-2 px-3 py-3 rounded-lg bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary hover:shadow-[0_0_16px_rgba(76,215,246,0.18)] active:scale-95 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span
                className="material-symbols-outlined text-body-md electric-lime-text transition-transform duration-500 group-hover:-rotate-180 shrink-0"
                aria-hidden="true"
              >
                replay
              </span>
              <span className="font-body text-label-md whitespace-nowrap">Replay Intro</span>
            </button>

            <a
              href="https://www.linkedin.com/in/gmkasim"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile (opens in a new tab)"
              className="linkedin-social-link group flex items-center justify-center gap-2 px-3 py-3 rounded-lg bg-surface-container-high border border-outline-variant text-on-surface active:scale-95 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              <span className="font-body text-label-md whitespace-nowrap">LinkedIn</span>
            </a>
          </div>

          <button
            type="button"
            id="mobile-drawer-cta"
            onClick={() => {
              closeDrawer(false);
              window.setTimeout(onOpenContact, 160);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary font-body text-label-lg transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              send
            </span>
            <span>Start a Project</span>
          </button>
        </div>
      </aside>
    </>
  );
}
