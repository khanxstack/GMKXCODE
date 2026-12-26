import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { ASSETS } from '../data/portfolioData';
import { ParticleText } from './ParticleText';
import { TechText } from './TechText';
import { VariableProximity } from './VariableProximity';
import { CircularGallery, type CircularGalleryItem } from './CircularGallery';

interface ShowcaseProject {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  demo: string;
  repo: string;
}

const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'taskflow',
    num: '01',
    title: 'TaskFlow',
    subtitle: 'Productivity Dashboard',
    description:
      'A productivity-focused dashboard designed to organize tasks and streamline everyday workflows.',
    image: ASSETS.taskflow,
    demo: 'https://khanxstack.github.io/taskflow-productivity-dashboard/',
    repo: 'https://github.com/khanxstack/taskflow-productivity-dashboard',
  },
  {
    id: 'novapulse',
    num: '02',
    title: 'NOVA Pulse',
    subtitle: 'Premium Headphones',
    description:
      'A premium headphone product experience featuring a modern visual presentation and interactive product-focused design.',
    image: ASSETS.novaPulse,
    demo: 'https://khanxstack.github.io/nova-pulse-headphones/',
    repo: 'https://github.com/khanxstack/nova-pulse-headphones',
  },
  {
    id: 'quiz',
    num: '03',
    title: 'Quiz Application',
    subtitle: 'Interactive Quiz Platform',
    description:
      'An interactive quiz application built to deliver an engaging question-and-answer experience.',
    image: ASSETS.quizPreview,
    demo: 'https://khanxstack.github.io/quiz-application',
    repo: 'https://github.com/khanxstack/quiz-application',
  },
  {
    id: 'pennywise',
    num: '04',
    title: 'Pennywise',
    subtitle: 'Smart Expense Tracker',
    description:
      'A smart expense-tracking application designed to help users monitor spending and manage personal finances.',
    image: ASSETS.pennywisePreview,
    demo: 'https://khanxstack.github.io/Pennywise-smart-expense-tracker/',
    repo: 'https://github.com/khanxstack/Pennywise-smart-expense-tracker',
  },
];

export function SelectedWorkSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const introRef = useRef<HTMLParagraphElement>(null);

  const galleryItems = useMemo<CircularGalleryItem[]>(
    () =>
      SHOWCASE_PROJECTS.map((project) => ({
        image: project.image,
        text: project.title,
        description: `${project.subtitle} — ${project.description}`,
        alt: `${project.title} — ${project.subtitle} preview`,
      })),
    []
  );

  const activeProject = SHOWCASE_PROJECTS[activeIndex % SHOWCASE_PROJECTS.length] ?? SHOWCASE_PROJECTS[0];

  return (
    <section
      id="work"
      aria-label="Built and Shipped Projects Showcase"
      className="relative w-full py-20 md:py-28 scroll-mt-24 overflow-x-clip"
    >
      {/* Header */}
      <div className="max-w-6xl mx-auto px-6 md:px-10 flex flex-col items-center text-center gap-4 mb-10 md:mb-12">
        <div className="font-headline text-sm sm:text-base font-semibold tracking-[0.26em] uppercase text-[#C0C0C0]">
          <ParticleText
            text="BUILT & SHIPPED"
            particleSize={1.45}
            density={4}
            color="#C0C0C0"
            highlightColor="#E5E4E2"
            scatter={36}
            gatherDuration={850}
            stagger={90}
            pointerRepel={8}
            repelRadius={60}
          />
        </div>

        <h2 className="sr-only">PROJECTS THAT SPEAK FOR THEMSELVES.</h2>
        <div className="w-full max-w-5xl">
          <TechText
            text="Projects That Speak For Themselves."
            fontSize={82}
            fontWeight={600}
            align="center"
            color="#E5E4E2"
            accentColor="#C0C0C0"
            reach={145}
            selection
          />
        </div>

        <p
          ref={introRef}
          className="text-sm sm:text-base text-[#92949A] max-w-2xl leading-relaxed text-pretty pt-1"
        >
          <VariableProximity
            label="A collection of ideas transformed into functional digital experiences through code, experimentation, and engineering."
            fromFontVariationSettings="'wght' 380, 'opsz' 9"
            toFontVariationSettings="'wght' 720, 'opsz' 24"
            containerRef={introRef}
            radius={115}
            falloff="exponential"
            scale={1.01}
            lift={0.01}
          />
        </p>
      </div>

      {/* Full-Width Interactive WebGL2 CircularGallery */}
      <div className="relative w-full h-[460px] sm:h-[540px] md:h-[580px]">
        <CircularGallery
          items={galleryItems}
          bend={3}
          textColor="#E5E4E2"
          borderRadius={0.05}
          scrollEase={0.05}
          itemSize={0.95}
          itemAspect={1.25}
          gap={0.28}
          wave={1}
          fadeEdges={0.14}
          shadow={0.35}
          showTitles={true}
          snap={true}
          openOnClick={true}
          intro={true}
          font="bold 28px Figtree"
          onActiveChange={setActiveIndex}
          onItemClick={(_item, index) => setActiveIndex(index)}
        />
      </div>

      {/* Active Project Metadata & Functional Action Links */}
      <div className="max-w-3xl mx-auto px-6 md:px-10 pt-4 flex flex-col items-center text-center gap-4">
        <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.18em] text-[#92949A]">
          <span aria-live="polite" className="tabular-nums text-[#E5E4E2]">
            {activeProject.num} / {String(SHOWCASE_PROJECTS.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="text-[#55585E]">
            ·
          </span>
          <span className="text-[#C0C0C0]">{activeProject.subtitle}</span>
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-[#AFAFAF] max-w-xl text-pretty">
          {activeProject.description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <a
            href={activeProject.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E4E2] text-[#050507] px-5 py-2.5 text-xs font-semibold tracking-[0.06em] uppercase hover:bg-white transition-colors whitespace-nowrap"
          >
            <span>Live Demo</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <a
            href={activeProject.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#55585E] text-[#E5E4E2] px-5 py-2.5 text-xs font-semibold tracking-[0.06em] uppercase hover:border-[#E5E4E2] hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </section>
  );
}
