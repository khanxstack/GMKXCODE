import { useMemo, useState } from 'react';
import { SKILLS, SkillCategory, SkillDepth } from '../data/portfolioData';

const DEPTH_OPTIONS: { value: SkillDepth; label: string; dotClass?: string; borderClass?: string }[] = [
  { value: 'All', label: 'All Levels' },
  {
    value: 'Project-Applied',
    label: 'Project-Applied',
    dotClass: 'bg-current',
    borderClass: 'electric-lime-border bg-surface-container-low electric-lime-text',
  },
  {
    value: 'Learning & Coursework',
    label: 'Learning & Coursework',
    dotClass: 'bg-primary',
    borderClass: 'border-primary/40 bg-surface-container-low text-primary',
  },
];

const CATEGORY_OPTIONS: SkillCategory[] = [
  'All',
  'Programming & Development',
  'AI & Machine Learning',
  'Cloud & Networking',
  'Cybersecurity',
  'Tools & Technologies',
];

export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');
  const [activeDepth, setActiveDepth] = useState<SkillDepth>('All');

  const filteredSkills = useMemo(() => {
    return SKILLS.filter((skill) => {
      const catMatch = activeCategory === 'All' || skill.category === activeCategory;
      const depthMatch = activeDepth === 'All' || skill.depth === activeDepth;
      return catMatch && depthMatch;
    });
  }, [activeCategory, activeDepth]);

  return (
    <section id="skills" className="py-16 md:py-section flex flex-col gap-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 gs-reveal">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md electric-lime-text">CAPABILITIES &amp; FOUNDATION</span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
            Professional Skills &amp; Expertise
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
            Technical capabilities organized by domain, clearly distinguishing skills applied in completed projects from
            learning-level coursework and certifications.
          </p>
        </div>

        {/* Knowledge Depth Filter */}
        <div
          id="skill-depth-filters"
          role="tablist"
          aria-label="Skill experience level"
          className="flex flex-wrap items-center gap-2 shrink-0"
        >
          {DEPTH_OPTIONS.map((opt) => {
            const selected = activeDepth === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveDepth(opt.value)}
                className={`skill-depth-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors ${
                  opt.borderClass || 'border-outline bg-surface-container-high text-on-surface'
                } ${selected ? 'ring-1 ring-primary' : ''}`}
              >
                {opt.dotClass && <span className={`w-1.5 h-1.5 rounded-full ${opt.dotClass}`} />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Skill Category Filters */}
      <div
        id="skill-category-filters"
        role="tablist"
        aria-label="Skill categories"
        className="flex flex-wrap items-center gap-2 gs-reveal"
      >
        {CATEGORY_OPTIONS.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(cat)}
              className={`skill-cat-btn px-4 py-2 rounded-full border font-label text-label-md transition-colors ${
                active
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Interactive Skills Grid */}
      <div id="skills-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
        {filteredSkills.map((skill) => {
          const isApplied = skill.depth === 'Project-Applied';
          const badgeClass = isApplied
            ? 'electric-lime-border electric-lime-text bg-surface-container-high'
            : 'border-primary/40 text-primary bg-surface-container-high';
          const iconWrapClass = isApplied
            ? 'border electric-lime-border electric-lime-text'
            : 'border border-primary/40 text-primary';

          return (
            <article
              key={skill.id}
              data-skill-id={skill.id}
              className="group bg-surface-container-low border border-outline-variant hover:border-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-4 h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(76,215,246,0.1)]"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg bg-surface-container-high ${iconWrapClass} flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {skill.icon}
                    </span>
                  </div>
                  <span className={`font-label text-label-sm px-2.5 py-1 rounded-full border ${badgeClass}`}>
                    {skill.depth}
                  </span>
                </div>
                <span className="font-label text-label-sm text-outline">{skill.category.toUpperCase()}</span>
                <h3 className="font-headline text-title-lg text-on-surface">{skill.name}</h3>
              </div>
              <p className="font-body text-body-md text-on-surface-variant text-pretty pt-3 border-t border-outline-variant/60">
                {skill.context}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
