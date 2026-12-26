import { useRef } from 'react';
import { ASSETS } from '../data/portfolioData';
import { ParticleText } from './ParticleText';
import { WarpText } from './WarpText';
import { VariableProximity } from './VariableProximity';
import { FlyingPosters, type FlyingPosterItem } from './FlyingPosters';

const EXPERTISE_POSTERS: FlyingPosterItem[] = [
  {
    id: 'python-dev',
    title: 'Python Development',
    subtitle: 'Backend & Automation',
    description:
      'Building clean scripts, backend services, data pipelines, and automation workflows focused on clarity, maintainability, and speed of iteration.',
    src: ASSETS.capPythonDev,
  },
  {
    id: 'web-fullstack',
    title: 'Web & Full-Stack Development',
    subtitle: 'Modern Interfaces',
    description:
      'Crafting responsive, accessible frontend architectures and connected full-stack web experiences with React, TypeScript, and modern styling.',
    src: ASSETS.capWebDev,
  },
  {
    id: 'network-eng',
    title: 'Network Engineering',
    subtitle: 'Routing & Infrastructure',
    description:
      'Understanding packet flows, protocols, subnetting, and distributed infrastructure topologies that keep modern systems connected and reliable.',
    src: ASSETS.capNetworking,
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity',
    subtitle: 'Defensive Architecture',
    description:
      'Applying security-first fundamentals across threat modeling, access controls, defensive auditing, and resilient application hardening.',
    src: ASSETS.capSecurity,
  },
  {
    id: 'databases-sql',
    title: 'Databases & SQL',
    subtitle: 'Structured Storage',
    description:
      'Designing normalized schemas, querying relational data cleanly, and building reliable persistence layers for stateful applications.',
    src: ASSETS.capDatabase,
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    subtitle: 'Intelligent Systems',
    description:
      'Exploring classification models, structured feature analysis, and applied machine learning workflows powered by Python tooling.',
    src: ASSETS.capAI,
  },
];

export function CapabilitiesSection() {
  const leadRef = useRef<HTMLParagraphElement>(null);

  return (
    <section
      id="services"
      className="relative w-full py-20 md:py-28 flex flex-col gap-8 overflow-x-clip scroll-mt-24"
    >
      {/* Top Label */}
      <div className="max-w-6xl mx-auto px-6 md:px-10 text-center flex flex-col items-center gap-4">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#C0C0C0]">
          <ParticleText
            text="Core Expertise"
            particleSize={1.35}
            density={4}
            color="#C0C0C0"
            highlightColor="#E5E4E2"
            scatter={32}
            gatherDuration={800}
            stagger={80}
            pointerRepel={8}
            repelRadius={56}
          />
        </span>

        <h2 className="sr-only">What I Bring To The Table.</h2>
      </div>

      {/* OGL WarpText Headline */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-8">
        <WarpText
          text="What I Bring To The Table."
          warpStrength={0.075}
          warpScale={1.7}
          speed={0.4}
          lens="bulge"
          pointerInfluence={0.38}
          pointerStrength={0.32}
          refraction={0.012}
          chromatic={0}
          idleDrift={0.12}
          ripple
          clickRipple
          intro
          height="clamp(160px, 24vw, 280px)"
        />
      </div>

      {/* Supporting Lead */}
      <p
        ref={leadRef}
        className="max-w-2xl mx-auto px-6 text-center text-sm sm:text-base leading-relaxed text-[#92949A] text-pretty"
      >
        <VariableProximity
          label="Exploring technology through software development, infrastructure, security and intelligent systems."
          fromFontVariationSettings="'wght' 380, 'opsz' 9"
          toFontVariationSettings="'wght' 740, 'opsz' 26"
          containerRef={leadRef}
          radius={115}
          falloff="exponential"
          scale={1.01}
          lift={0.01}
        />
      </p>

      {/* WebGL2 FlyingPosters Expertise Gallery */}
      <div className="w-full max-w-6xl mx-auto px-6 md:px-10 pt-6 flex flex-col gap-5">
        <div className="flex flex-col gap-1 pt-5 border-t border-[#55585E]/35">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#92949A]">
            EXPERTISE GALLERY
          </span>
          <h3 className="font-headline text-xl sm:text-2xl font-semibold text-[#E5E4E2] tracking-tight">
            The disciplines behind what I build.
          </h3>
        </div>

        <FlyingPosters items={EXPERTISE_POSTERS} />
      </div>
    </section>
  );
}
