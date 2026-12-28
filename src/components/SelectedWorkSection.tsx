import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Code2, FileText, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';
import { SafeImage } from './SafeImage';
import { ParticleText } from './ParticleText';
import { TechText } from './TechText';
import { VariableProximity } from './VariableProximity';
import { CircularGallery, type CircularGalleryItem } from './CircularGallery';

interface ProjectCaseStudyModalProps {
  project: ProjectItem;
  onClose: () => void;
}

function ProjectCaseStudyModal({ project, onClose }: ProjectCaseStudyModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const getFocusable = () => {
      if (!dialogRef.current) return [] as HTMLElement[];
      return Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) return;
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

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/82 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`case-study-title-${project.id}`}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#55585E]/55 bg-[#0A0B0F] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.95)]"
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-[#0A0B0F]/95 border-b border-white/10 backdrop-blur-md">
          <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.18em] text-[#92949A] min-w-0">
            <span className="text-[#E5E4E2] tabular-nums">{project.num}</span>
            <span aria-hidden="true" className="text-[#55585E]">
              ·
            </span>
            <span className="truncate">{project.tag}</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/15 bg-white/[0.04] text-[#E5E4E2] hover:bg-[#E5E4E2] hover:text-[#050507] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cover Image */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#050507] border-b border-white/10">
          <SafeImage
            src={project.coverImage}
            alt={`${project.title} preview`}
            loading="eager"
            fallbackLabel={project.label}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0B0F] via-transparent to-transparent opacity-65"
          />
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 flex flex-col gap-7">
          <div className="flex flex-col gap-2">
            <h3
              id={`case-study-title-${project.id}`}
              className="font-headline text-2xl sm:text-3xl font-semibold text-[#E5E4E2] leading-tight text-balance"
            >
              {project.title}
            </h3>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#C0C0C0]">
              {project.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-white/10">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#92949A]">
                Purpose
              </span>
              <p className="text-sm leading-relaxed text-[#C9CBD0] text-pretty">
                {project.purpose}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#92949A]">
                Overview
              </span>
              <p className="text-sm leading-relaxed text-[#C9CBD0] text-pretty">
                {project.overview}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-5 border-t border-white/10">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#92949A]">
              Key Highlights
            </span>
            <ul className="flex flex-col gap-2.5">
              {project.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm text-[#D8D8D8] leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#C0C0C0] shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 pt-5 border-t border-white/10">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#92949A]">
              Stack &amp; Technologies
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono uppercase tracking-[0.12em] text-[#E5E4E2]">
              {project.tech.map((tech, idx) => (
                <span key={tech} className="inline-flex items-center gap-4">
                  <span>{tech}</span>
                  {idx < project.tech.length - 1 && (
                    <span aria-hidden="true" className="text-[#55585E]">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-white/10">
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E4E2] text-[#050507] px-5 py-2.5 text-xs font-semibold tracking-[0.06em] uppercase hover:bg-white transition-colors whitespace-nowrap"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#55585E] text-[#E5E4E2] px-5 py-2.5 text-xs font-semibold tracking-[0.06em] uppercase hover:border-[#E5E4E2] hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>GitHub Source</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SelectedWorkSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [caseStudyProject, setCaseStudyProject] = useState<ProjectItem | null>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const galleryItems = useMemo<CircularGalleryItem[]>(
    () =>
      PROJECTS.map((project) => ({
        image: project.coverImage,
        text: project.label,
        description: `${project.subtitle} — ${project.overview}`,
        alt: `${project.label} — ${project.subtitle} preview`,
      })),
    []
  );

  const activeProject = PROJECTS[activeIndex % PROJECTS.length] ?? PROJECTS[0];

  const closeCaseStudy = () => {
    setCaseStudyProject(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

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
      <div className="relative w-full h-[400px] sm:h-[520px] md:h-[580px]">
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
          font="bold 28px 'Radio Canada Big', sans-serif"
          onActiveChange={setActiveIndex}
          onItemClick={(_item, index) => setActiveIndex(index)}
        />
      </div>

      {/* Active Project Metadata & Functional Action Links */}
      <div className="max-w-3xl mx-auto px-6 md:px-10 pt-4 flex flex-col items-center text-center gap-4">
        <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.18em] text-[#92949A]">
          <span aria-live="polite" className="tabular-nums text-[#E5E4E2]">
            {activeProject.num} / {String(PROJECTS.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="text-[#55585E]">
            ·
          </span>
          <span className="text-[#C0C0C0]">{activeProject.subtitle}</span>
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-[#AFAFAF] max-w-xl text-pretty">
          {activeProject.overview}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setCaseStudyProject(activeProject)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E4E2] text-[#050507] px-5 py-2.5 text-xs font-semibold tracking-[0.06em] uppercase hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View Case Study</span>
          </button>

          <a
            href={activeProject.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#55585E] text-[#E5E4E2] px-5 py-2.5 text-xs font-semibold tracking-[0.06em] uppercase hover:border-[#E5E4E2] hover:bg-white/5 transition-colors whitespace-nowrap"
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

      {caseStudyProject && (
        <ProjectCaseStudyModal project={caseStudyProject} onClose={closeCaseStudy} />
      )}
    </section>
  );
}
