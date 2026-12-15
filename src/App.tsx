
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

import { FloatingCommandCenter } from './components/FloatingCommandCenter';
import { ExperienceMode, HeaderNav } from './components/HeaderNav';
import {
  ContactModal,
  PreviewModal,
  PreviewPayload,
  ProjectModal,
  SuccessConfirmationModal,
} from './components/PortfolioModals';
import { BootSequenceOverlay, WelcomeGate } from './components/WelcomeGate';
import { ProjectRecord } from './data/portfolioData';

// Lazy-loaded components
const AiIntelligenceCenter = lazy(() =>
  import('./components/AiIntelligenceCenter').then((m) => ({
    default: m.AiIntelligenceCenter,
  }))
);

const MainPortfolio = lazy(() =>
  import('./components/MainPortfolio').then((m) => ({
    default: m.MainPortfolio,
  }))
);

const ProjectLab = lazy(() =>
  import('./components/ProjectLab').then((m) => ({
    default: m.ProjectLab,
  }))
);

const RecruiterMode = lazy(() =>
  import('./components/RecruiterMode').then((m) => ({
    default: m.RecruiterMode,
  }))
);

export default function App() {
  const [welcomeCompleted, setWelcomeCompleted] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('gmkxcode_welcome_completed') === '1';
    } catch {
      return false;
    }
  });

  const [showBoot, setShowBoot] = useState(false);
  const [pendingScrollTarget, setPendingScrollTarget] = useState<string | null>(null);

  const [mode, setMode] = useState<ExperienceMode>('developer');
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [labInitialProjectId, setLabInitialProjectId] = useState<string | undefined>(
    undefined
  );

  // Modals & Overlays
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [previewPayload, setPreviewPayload] = useState<PreviewPayload | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState<string | undefined>(undefined);
  const [successOpen, setSuccessOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiTab, setAiTab] = useState<string>('chat');

  // Keeps AI Intelligence Center mounted after its first opening
  const [aiEverOpened, setAiEverOpened] = useState(false);

  // Achievement Toast
  const [achievementToast, setAchievementToast] = useState<{
    title: string;
    detail: string;
  } | null>(null);

  const notifyAchievement = useCallback((title: string, detail: string) => {
    setAchievementToast({ title, detail });
  }, []);

  useEffect(() => {
    if (!achievementToast) return;

    const t = window.setTimeout(() => setAchievementToast(null), 4000);

    return () => window.clearTimeout(t);
  }, [achievementToast]);

  // Active Section Observer when in Developer Mode
  useEffect(() => {
    if (!welcomeCompleted || mode !== 'developer') return;

    const ids = [
      'hero',
      'projects',
      'stack',
      'skills',
      'journey',
      'certifications',
      'resume',
      'contact',
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [welcomeCompleted, mode]);

  const finishBootAndEnter = useCallback(() => {
    setShowBoot(false);
    setWelcomeCompleted(true);

    try {
      sessionStorage.setItem('gmkxcode_welcome_completed', '1');
    } catch {
      // Ignore storage errors
    }

    if (pendingScrollTarget) {
      window.setTimeout(() => {
        document
          .querySelector(pendingScrollTarget)
          ?.scrollIntoView({ behavior: 'smooth' });

        setPendingScrollTarget(null);
      }, 100);
    }
  }, [pendingScrollTarget]);

  const handleEnterPortfolio = useCallback(
    (targetSection = '#hero', options?: { skipBoot?: boolean }) => {
      setPendingScrollTarget(targetSection);

      if (options?.skipBoot) {
        setWelcomeCompleted(true);

        try {
          sessionStorage.setItem('gmkxcode_welcome_completed', '1');
        } catch {
          // Ignore storage errors
        }

        window.setTimeout(() => {
          document
            .querySelector(targetSection)
            ?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        setShowBoot(true);
      }
    },
    []
  );

  const handleReplayIntro = useCallback(() => {
    try {
      sessionStorage.removeItem('gmkxcode_welcome_completed');
    } catch {
      // Ignore storage errors
    }

    setWelcomeCompleted(false);
    setMode('developer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSwitchMode = useCallback((nextMode: ExperienceMode) => {
    setMode(nextMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-background text-on-background font-body antialiased selection:bg-primary selection:text-on-primary overflow-x-hidden bg-grid-matrix">
      {/* Welcome Gate */}
      {!welcomeCompleted && !showBoot && (
        <WelcomeGate
          onEnter={handleEnterPortfolio}
          onOpenResume={() => setPreviewPayload({ kind: 'resume' })}
        />
      )}

      {/* Boot Sequence Overlay */}
      {showBoot && <BootSequenceOverlay onComplete={finishBootAndEnter} />}

      {/* Main Experience Modes */}
      {welcomeCompleted && (
        <>
          {mode === 'developer' && (
            <>
              <HeaderNav
                activeSection={activeSection}
                currentMode={mode}
                onOpenContact={() => {
                  setContactTopic(undefined);
                  setContactOpen(true);
                }}
                onReplayIntro={handleReplayIntro}
                onSwitchMode={handleSwitchMode}
              />

              <Suspense
                fallback={<div className="min-h-screen bg-background" />}
              >
                <MainPortfolio
                  onSelectProject={(proj) => setSelectedProject(proj)}
                  onOpenPreview={(payload) => setPreviewPayload(payload)}
                  onOpenContact={(topic) => {
                    setContactTopic(topic);
                    setContactOpen(true);
                  }}
                  onTriggerSuccess={() => setSuccessOpen(true)}
                  onReplayIntro={handleReplayIntro}
                  onNotifyAchievement={notifyAchievement}
                />
              </Suspense>
            </>
          )}

          {mode === 'recruiter' && (
            <Suspense
              fallback={<div className="min-h-screen bg-background" />}
            >
              <RecruiterMode
                onBackToPortfolio={() => handleSwitchMode('developer')}
                onOpenLab={() => handleSwitchMode('lab')}
                onSelectProject={(proj) => setSelectedProject(proj)}
                onOpenPreview={(payload) => setPreviewPayload(payload)}
                onOpenContact={(topic) => {
                  setContactTopic(topic);
                  setContactOpen(true);
                }}
              />
            </Suspense>
          )}

          {mode === 'lab' && (
            <Suspense
              fallback={<div className="min-h-screen bg-background" />}
            >
              <ProjectLab
                initialProjectId={labInitialProjectId}
                onBackToDeveloper={() => handleSwitchMode('developer')}
                onOpenRecruiter={() => handleSwitchMode('recruiter')}
                onSelectProject={(proj) => setSelectedProject(proj)}
                onNotifyAchievement={notifyAchievement}
              />
            </Suspense>
          )}

          {/* Persistent Floating Mode Dock, Terminal & AI Center Trigger */}
          <FloatingCommandCenter
            currentMode={mode}
            onSwitchMode={handleSwitchMode}
            onOpenAiCenter={(tab) => {
              setAiTab(tab || 'chat');
              setAiEverOpened(true);
              setAiOpen(true);
            }}
            onOpenContact={() => {
              setContactTopic(undefined);
              setContactOpen(true);
            }}
            achievementToast={achievementToast}
            onDismissToast={() => setAchievementToast(null)}
          />
        </>
      )}

      {/* Global Modals */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onDiscussProject={(title) => {
          setContactTopic(title);
          setContactOpen(true);
        }}
        onOpenInLab={(projectId) => {
          setLabInitialProjectId(projectId);
          setWelcomeCompleted(true);
          handleSwitchMode('lab');
        }}
      />

      <PreviewModal
        payload={previewPayload}
        onClose={() => setPreviewPayload(null)}
      />

      <ContactModal
        open={contactOpen}
        initialTopic={contactTopic}
        onClose={() => setContactOpen(false)}
        onSuccess={() => setSuccessOpen(true)}
      />

      <SuccessConfirmationModal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
      />

      {/* AI Intelligence Center - loaded only when first opened */}
      {aiEverOpened && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[100] grid place-items-center bg-black/70 text-white">
              Loading AI Intelligence Center...
            </div>
          }
        >
          <AiIntelligenceCenter
            open={aiOpen}
            initialTab={aiTab}
            onClose={() => setAiOpen(false)}
            onNotifyAchievement={notifyAchievement}
          />
        </Suspense>
      )}
    </div>
  );
}
