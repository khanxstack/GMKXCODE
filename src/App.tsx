/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { WelcomeExperience } from './components/WelcomeExperience';
import { Ballpit } from './components/Ballpit';
import { FloatingIdentityDock } from './components/FloatingIdentityDock';
import { HeroSection } from './components/HeroSection';
import { SelectedWorkSection } from './components/SelectedWorkSection';
import { ManifestoSection } from './components/ManifestoSection';
import { AboutIdentitySection } from './components/AboutIdentitySection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { FooterSection } from './components/FooterSection';

export default function App() {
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
        <Ballpit
          count={90}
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
          followCursor={true}
          cursorSize={0.9}
          grab={true}
          clickEffect="burst"
          lightColor="#E5E4E2"
          lightIntensity={0.85}
          exposure={0.62}
          shadows={0.75}
          intro={true}
          style={{ width: '100%', height: '100%', opacity: 0.72 }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(5,5,7,0.68)_100%)]" />
      </div>
      <div className="relative z-[1] w-full pt-4">
        <FloatingIdentityDock onReplayIntro={replayWelcome} />
        <main className="w-full">
          <HeroSection />
          <SelectedWorkSection />
          <ManifestoSection />
          <AboutIdentitySection />
          <CapabilitiesSection />
          <FaqSection />
          <ContactSection />
        </main>
        <FooterSection />
      </div>
    </div>
  );
}
