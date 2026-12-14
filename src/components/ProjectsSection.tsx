import { useState } from 'react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';

interface ProjectsSectionProps {
  onInspectProject: (projectId: string) => void;
}

function ProjectCard({
  project,
  onInspect,
}: {
  project: ProjectItem;
  onInspect: (id: string) => void;
}) {
  const [imgError, setImgError] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    const rotateY = (x / rect.width - 0.5) * 10;
    const rotateX = (y / rect.height - 0.5) * -10;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onInspect(project.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onInspect(project.id);
        }
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-project-id={project.id}
      data-cursor-label="INSPECT"
      className="project-card-3d gs-reveal cursor-pointer bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-5 h-full transition-colors duration-200 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="project-card-spotlight" />
      <div className="relative z-10 flex flex-col gap-4">
        <div className="rounded-md overflow-hidden bg-surface-container-lowest border border-outline-variant aspect-video flex items-center justify-center">
          {!imgError ? (
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-container-low via-surface-container-lowest to-primary/10 p-4 text-center">
              <span className="material-symbols-outlined text-display-md text-primary" aria-hidden="true">
                deployed_code
              </span>
              <span className="font-headline text-title-lg text-on-surface">{project.title}</span>
              <span className="font-label text-label-sm text-outline">{project.subtitle}</span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`font-label text-label-sm px-2.5 py-1 rounded-full ${
              project.tagVariant === 'secondary'
                ? 'bg-secondary-container text-on-secondary-container'
                : 'bg-surface-container-high text-on-surface-variant border border-outline-variant'
            }`}
          >
            {project.tag}
          </span>
          <span className="font-label text-label-sm text-primary">{project.categoryLabel}</span>
        </div>
        <header className="flex flex-col gap-1.5">
          <h3 className="font-headline text-title-lg text-on-surface">{project.title}</h3>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">{project.cardDesc}</p>
        </header>
      </div>

      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline-variant/60">
        {project.githubUrl || project.demoUrl ? (
          <div className="flex flex-wrap items-center gap-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-sm hover:border-primary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  code
                </span>
                <span>GitHub</span>
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-high border electric-lime-border font-label text-label-sm electric-lime-text transition-colors"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  open_in_new
                </span>
                <span>Live Demo</span>
              </a>
            )}
          </div>
        ) : (
          <span className="font-label text-label-sm text-outline">
            {project.footerNote || 'Engineering Showcase'}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInspect(project.id);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:scale-105 transition-transform"
        >
          <span>Inspect</span>
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            arrow_outward
          </span>
        </button>
      </footer>
    </article>
  );
}

export function ProjectsSection({ onInspectProject }: ProjectsSectionProps) {
  return (
    <section id="projects" className="py-16 md:py-section flex flex-col gap-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-primary">SELECTED WORK</span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
            Featured Engineering Projects
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} onInspect={onInspectProject} />
        ))}
      </div>
    </section>
  );
}
