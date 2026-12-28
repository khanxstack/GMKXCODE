/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { WelcomeExperience } from './components/WelcomeExperience';

const Ballpit = lazy(() =>
  import('./components/Ballpit').then((m) => ({ default: m.Ballpit }))
);
const FloatingIdentityDock = lazy(() =>
  import('./components/FloatingIdentityDock').then((m) => ({ default: m.FloatingIdentityDock }))
);
const HeroSection = lazy(() =>
  import('./components/HeroSection').then((m) => ({ default: m.HeroSection }))
);
const SelectedWorkSection = lazy(() =>
  import('./components/SelectedWorkSection').then((m) => ({ default: m.SelectedWorkSection }))
);
const ManifestoSection = lazy(() =>
  import('./components/ManifestoSection').then((m) => ({ default: m.ManifestoSection }))
);
const AboutIdentitySection = lazy(() =>
  import('./components/AboutIdentitySection').then((m) => ({ default: m.AboutIdentitySection }))
);
const EducationSection = lazy(() =>
  import('./components/EducationSection').then((m) => ({ default: m.EducationSection }))
);
const CapabilitiesSection = lazy(() =>
  import('./components/CapabilitiesSection').then((m) => ({ default: m.CapabilitiesSection }))
);
const CertificationsSection = lazy(() =>
  import('./components/CertificationsSection').then((m) => ({ default: m.CertificationsSection }))
);
const FaqSection = lazy(() =>
  import('./components/FaqSection').then((m) => ({ default: m.FaqSection }))
);
const ContactSection = lazy(() =>
  import('./components/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const FooterSection = lazy(() =>
  import('./components/FooterSection').then((m) => ({ default: m.FooterSection }))
);

function SectionPlaceholder() {
  return <div className="min-h-[40vh] w-full bg-[#050507]" aria-hidden="true" />;
}

export default function App() {
  // Welcome intro ALWAYS displays on fresh load/refresh (no persistent bypass).
  const [view, setView] = useState<'welcome' | 'portfolio'>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'portfolio' || params.get('enter') === '1') {
        return 'portfolio';
      }
      return 'welcome';
    } catch {
      return 'welcome';
    }
  });

  const [isMobileOrTouch, setIsMobileOrTouch] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.innerWidth < 768 ||
      window.matchMedia('(hover: none) and (pointer: coarse)').matches
    );
  });

  useEffect(() => {
    const check = () => {
      setIsMobileOrTouch(
        window.innerWidth < 768 ||
          window.matchMedia('(hover: none) and (pointer: coarse)').matches
      );
    };
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const enterPortfolio = () => {
    setView('portfolio');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const replayWelcome = () => {
    setView('welcome');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (view === 'welcome') {
    return <WelcomeExperience onEnterPortfolio={enterPortfolio} />;
  }

  return (
    <div className="relative min-h-screen w-full bg-[#050507] text-[#F5F2EB] overflow-x-clip">
      <div
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#050507]"
        aria-hidden="true"
      >
        <Suspense fallback={null}>
          <Ballpit
            count={isMobileOrTouch ? 40 : 90}
            colors={['#E5E4E2', '#C0C0C0', '#858585', '#45464A', '#1F2024']}
            material="metal"
            minSize={0.55}
            maxSize={1.2}
            gravity={0}
            friction={0.996}
            wallBounce={0.9}
            bounce={0.85}
            depth={2.8}
            drift={0.28}
            followCursor={!isMobileOrTouch}
            cursorSize={0.9}
            grab={!isMobileOrTouch}
            clickEffect="burst"
            lightColor="#E5E4E2"
            lightIntensity={0.85}
            exposure={0.62}
            shadows={isMobileOrTouch ? 0.45 : 0.75}
            dpr={isMobileOrTouch ? 1 : undefined}
            intro={true}
            style={{ width: '100%', height: '100%', opacity: 0.72 }}
          />
        </Suspense>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(5,5,7,0.68)_100%)]" />
      </div>
      <div className="relative z-[1] w-full pt-4">
        <Suspense fallback={<SectionPlaceholder />}>
          <FloatingIdentityDock onReplayIntro={replayWelcome} />
          <main className="w-full">
            <HeroSection />
            <SelectedWorkSection />
            <ManifestoSection />
            <AboutIdentitySection />
            <EducationSection />
            <CapabilitiesSection />
            <CertificationsSection />
            <FaqSection />
            <ContactSection />
          </main>
          <FooterSection />
        </Suspense>
      </div>
    </div>
  );
}
