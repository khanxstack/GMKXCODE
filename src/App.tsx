/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, ProjectItem, CertificateItem } from './data/portfolioData';
import { KineticChrome } from './components/KineticChrome';
import { WelcomeGate } from './components/WelcomeGate';
import { HeaderNav } from './components/HeaderNav';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';
import { StackSection } from './components/StackSection';
import { SkillsSection } from './components/SkillsSection';
import { JourneySection } from './components/JourneySection';
import { CertificationsSection, LocalCertificateUpload } from './components/CertificationsSection';
import { ResumeSection } from './components/ResumeSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';
import { CertificateModal, PreviewTarget } from './components/CertificateModal';
import { ContactModal } from './components/ContactModal';
import { SuccessModal } from './components/SuccessModal';

gsap.registerPlugin(ScrollTrigger);

const WELCOME_SESSION_KEY = 'gmkxcode_welcome_completed';

export default function App() {
  const [welcomeCompleted, setWelcomeCompleted] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(WELCOME_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [warpActive, setWarpActive] = useState(false);

  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactProjectTitle, setContactProjectTitle] = useState<string | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);

  // Sync welcome-completed class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('welcome-completed', welcomeCompleted);
    try {
      if (welcomeCompleted) {
        sessionStorage.setItem(WELCOME_SESSION_KEY, '1');
      } else {
        sessionStorage.removeItem(WELCOME_SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [welcomeCompleted]);

  // GSAP ScrollTrigger Reveals
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.gs-reveal').forEach((el, index) => {
        gsap.from(el, {
          y: 24,
          duration: 0.6,
          ease: 'power3.out',
          delay: (index % 3) * 0.06,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, [welcomeCompleted]);

  const enterPortfolio = useCallback(
    (targetSelector = '#hero', options?: { fromPopState?: boolean; instant?: boolean }) => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const revealAndNavigate = () => {
        setWelcomeCompleted(true);
        requestAnimationFrame(() => ScrollTrigger.refresh());
        if (!options?.fromPopState) {
          try {
            history.pushState({ view: 'portfolio', target: targetSelector }, '', targetSelector);
          } catch {
            // ignore
          }
        }
        window.setTimeout(() => {
          if (targetSelector === '#hero') {
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
          } else {
            const dest = document.querySelector(targetSelector);
            dest?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          }
        }, 40);
      };

      if (!reduced && !options?.instant) {
        setWarpActive(false);
        requestAnimationFrame(() => setWarpActive(true));
        window.setTimeout(() => {
          revealAndNavigate();
          window.setTimeout(() => setWarpActive(false), 500);
        }, 180);
      } else {
        revealAndNavigate();
      }
    },
    []
  );

  const replayWelcomeIntro = useCallback((options?: { fromPopState?: boolean }) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setWelcomeCompleted(false);
    requestAnimationFrame(() => ScrollTrigger.refresh());
    if (!options?.fromPopState) {
      try {
        history.pushState({ view: 'welcome', target: '#welcome-gate' }, '', '#welcome-gate');
      } catch {
        // ignore
      }
    }
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }, []);

  // History API + Enter Key Shortcut
  useEffect(() => {
    try {
      if (!history.state || !history.state.view) {
        history.replaceState(
          {
            view: welcomeCompleted ? 'portfolio' : 'welcome',
            target: welcomeCompleted ? window.location.hash || '#hero' : '#welcome-gate',
          },
          '',
          window.location.href
        );
      }
    } catch {
      // ignore
    }

    const handlePopState = (e: PopStateEvent) => {
      const state = e.state as { view?: string; target?: string } | null;
      if (state?.view === 'welcome') {
        replayWelcomeIntro({ fromPopState: true });
      } else if (state?.view === 'portfolio') {
        enterPortfolio(state.target || '#hero', { fromPopState: true, instant: true });
      }
    };

    const handleEnterKey = (e: KeyboardEvent) => {
      if (
        e.key === 'Enter' &&
        !welcomeCompleted &&
        window.scrollY < 140 &&
        document.activeElement === document.body
      ) {
        e.preventDefault();
        enterPortfolio('#hero');
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('keydown', handleEnterKey);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('keydown', handleEnterKey);
    };
  }, [welcomeCompleted, enterPortfolio, replayWelcomeIntro]);

  const handleInspectProject = (projectId: string) => {
    const found = PROJECTS.find((p) => p.id === projectId) || null;
    setActiveProject(found);
  };

  const handleOpenContact = (projectTitle: string | null = null) => {
    setContactProjectTitle(projectTitle);
    setContactOpen(true);
  };

  const handleOpenResume = () => {
    setPreviewTarget({ kind: 'resume' });
  };

  const handleOpenCertificate = (cert: CertificateItem) => {
    setPreviewTarget({ kind: 'certificate', cert });
  };

  const handleOpenLocalUpload = (upload: LocalCertificateUpload) => {
    setPreviewTarget({ kind: 'local', upload });
  };

  return (
    <>
      <KineticChrome warpActive={warpActive} />

      <div className="min-h-screen relative bg-grid-matrix">
        <WelcomeGate
          visible={!welcomeCompleted}
          onEnterPortfolio={(target) => enterPortfolio(target)}
          onOpenResume={handleOpenResume}
        />

        <HeaderNav
          onOpenContact={() => handleOpenContact(null)}
          onReplayIntro={() => replayWelcomeIntro()}
        />

        <main className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <HeroSection onOpenContact={() => handleOpenContact(null)} />
          <ProjectsSection onInspectProject={handleInspectProject} />
          <StackSection />
          <SkillsSection />
          <JourneySection />
          <CertificationsSection
            onOpenCertificate={handleOpenCertificate}
            onOpenLocalUpload={handleOpenLocalUpload}
          />
          <ResumeSection onOpenResume={handleOpenResume} />
          <ContactSection onSuccess={() => setSuccessOpen(true)} />
        </main>

        {/* Footer */}
        <footer className="border-t border-outline-variant/60 py-8 px-gutter-lg md:px-page-margin">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-headline text-title-lg text-on-surface">GMKXCODE</span>
              <span className="font-label text-label-sm text-outline">// KHXN</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <p className="font-label text-label-sm text-outline">
                Python Full Stack • AI &amp; Automation • Built for 60fps Fluidity
              </p>
              <button
                type="button"
                id="replay-intro-btn"
                onClick={() => replayWelcomeIntro()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  replay
                </span>
                <span>Replay Intro</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onDiscussProject={(title) => {
          setActiveProject(null);
          handleOpenContact(title);
        }}
      />

      <CertificateModal target={previewTarget} onClose={() => setPreviewTarget(null)} />

      <ContactModal
        open={contactOpen}
        initialProjectTitle={contactProjectTitle}
        onClose={() => setContactOpen(false)}
        onSuccess={() => setSuccessOpen(true)}
      />

      <SuccessModal open={successOpen} onClose={() => setSuccessOpen(false)} />
    </>
  );
}
