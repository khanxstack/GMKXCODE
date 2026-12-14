import { useState } from 'react';
import {
  CAREER_ACADEMIC,
  CAREER_INTERNSHIPS,
  CAREER_LEARNING,
  CareerStatus,
} from '../data/portfolioData';

type CareerTrack = 'All' | 'Internships' | 'Academic Experience' | 'Continuous Learning';

function getCareerStatusStyle(status: CareerStatus): string {
  switch (status) {
    case 'In Progress':
      return 'electric-lime-border electric-lime-text bg-surface-container-high';
    case 'Upcoming':
      return 'border-primary/40 text-primary bg-surface-container-high';
    case 'Offer Received':
      return 'border-tertiary/50 text-tertiary bg-surface-container-high';
    case 'Completed':
      return 'border-secondary/40 text-secondary bg-surface-container-high';
    default:
      return 'border-outline-variant text-on-surface-variant bg-surface-container-high';
  }
}

export function JourneySection() {
  const [activeTrack, setActiveTrack] = useState<CareerTrack>('All');
  const [expandedInternships, setExpandedInternships] = useState<Record<string, boolean>>({});

  const toggleDetails = (id: string) => {
    setExpandedInternships((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const trackTabs: { value: CareerTrack; label: string }[] = [
    { value: 'All', label: 'All Tracks' },
    { value: 'Internships', label: 'Internships (4)' },
    { value: 'Academic Experience', label: 'Academic Experience' },
    { value: 'Continuous Learning', label: 'Continuous Learning' },
  ];

  const timelineItems = [
    {
      id: 'tl-acad',
      title: 'Bachelor of Engineering in Information Technology',
      org: 'Lords Institute of Engineering and Technology (Osmania University, Hyderabad)',
      meta: 'Third Prize at IGNITED SPECTRUM-25 Project Expo • Final-Year Project: Thyroid Disease Prediction Using Machine Learning',
      status: 'In Progress' as CareerStatus,
      icon: 'school',
    },
    ...CAREER_INTERNSHIPS.map((i) => ({
      id: `tl-${i.id}`,
      title: `${i.role} — ${i.organization}`,
      org: `${i.duration} • ${i.mode}`,
      meta: i.period,
      status: i.status,
      icon: i.icon,
    })),
  ];

  return (
    <section id="journey" className="py-16 md:py-section flex flex-col gap-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 gs-reveal">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-secondary">EXPERIENCE &amp; PROGRESSION</span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
            Professional Experience &amp; Career Journey
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
            Internships, academic engineering foundation, and continuous technical learning—presented with accurate
            dates, modes, and current status.
          </p>
        </div>

        {/* Status Legend */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border electric-lime-border bg-surface-container-low electric-lime-text font-label text-label-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            In Progress
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-primary/40 bg-surface-container-low text-primary font-label text-label-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Upcoming
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-tertiary/50 bg-surface-container-low text-tertiary font-label text-label-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
            Offer Received
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-secondary/40 bg-surface-container-low text-secondary font-label text-label-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            Completed
          </span>
        </div>
      </div>

      {/* Track Filter Tabs */}
      <div
        id="career-track-filters"
        role="tablist"
        aria-label="Career journey tracks"
        className="flex flex-wrap items-center gap-2 gs-reveal"
      >
        {trackTabs.map((tab) => {
          const active = activeTrack === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTrack(tab.value)}
              className={`career-track-btn px-4 py-2 rounded-full border font-label text-label-md transition-colors ${
                active
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Track 1: Internships */}
      {(activeTrack === 'All' || activeTrack === 'Internships') && (
        <div id="career-block-internships" className="career-track-block flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4 border-b border-outline-variant/60 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined electric-lime-text text-title-lg" aria-hidden="true">
                work_outline
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">Internships</h3>
            </div>
            <span className="font-label text-label-sm text-outline">4 OPPORTUNITIES</span>
          </div>

          <div id="career-internships-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {CAREER_INTERNSHIPS.map((item) => {
              const isExpanded = Boolean(expandedInternships[item.id]);
              return (
                <article
                  key={item.id}
                  data-career-id={item.id}
                  className="bg-surface-container-low border border-outline-variant hover:border-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-4 h-full transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-10 h-10 rounded-lg bg-surface-container-high border border-outline-variant text-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                          {item.icon}
                        </span>
                      </div>
                      <span
                        className={`font-label text-label-sm px-2.5 py-1 rounded-full border ${getCareerStatusStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary">{item.organization.toUpperCase()}</span>
                      <h4 className="font-headline text-title-lg text-on-surface">{item.role}</h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-on-surface-variant">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-body-md text-outline" aria-hidden="true">
                          calendar_today
                        </span>
                        <span className="font-label text-label-sm">{item.period}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-body-md text-outline" aria-hidden="true">
                          schedule
                        </span>
                        <span className="font-label text-label-sm">
                          {item.duration} • {item.mode}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-3 border-t border-outline-variant/60">
                    {isExpanded && (
                      <div className="flex flex-col gap-1.5 text-on-surface-variant bg-surface-container-lowest border border-outline-variant/70 rounded-md p-3.5">
                        {item.details.map((d, idx) => (
                          <p key={idx} className="font-body text-body-md flex items-start gap-2">
                            <span
                              className="material-symbols-outlined electric-lime-text text-body-md mt-0.5"
                              aria-hidden="true"
                            >
                              chevron_right
                            </span>
                            <span>{d}</span>
                          </p>
                        ))}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleDetails(item.id)}
                      aria-expanded={isExpanded}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-label text-label-md transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        {isExpanded ? 'expand_less' : 'expand_more'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Track 2: Academic Experience */}
      {(activeTrack === 'All' || activeTrack === 'Academic Experience') && (
        <div id="career-block-academic" className="career-track-block flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4 border-b border-outline-variant/60 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                school
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">Academic Experience</h3>
            </div>
            <span className="font-label text-label-sm text-outline">ENGINEERING DEGREE</span>
          </div>
          <div id="career-academic-grid" className="grid grid-cols-1 gap-6">
            {CAREER_ACADEMIC.map((acad) => (
              <article
                key={acad.id}
                data-career-id={acad.id}
                className="bg-surface-container-low border border-primary/30 rounded-lg p-gutter-lg flex flex-col gap-4 transition-colors hover:border-primary"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg bg-surface-container-high border border-primary/40 text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                        school
                      </span>
                    </div>
                    <div>
                      <span className="font-label text-label-sm text-primary">{acad.affiliation.toUpperCase()}</span>
                      <h4 className="font-headline text-title-lg text-on-surface">{acad.degree}</h4>
                    </div>
                  </div>
                  <span className="font-label text-label-sm px-3 py-1 rounded-full border electric-lime-border electric-lime-text bg-surface-container-high">
                    {acad.institution}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-outline-variant/60">
                  <div className="p-3.5 rounded-md bg-surface-container-lowest border border-outline-variant flex flex-col gap-1">
                    <span className="font-label text-label-sm text-outline">FINAL-YEAR PROJECT</span>
                    <span className="font-body text-body-md text-on-surface">{acad.project}</span>
                  </div>
                  <div className="p-3.5 rounded-md bg-surface-container-lowest border border-secondary/40 flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary">RECOGNITION</span>
                    <span className="font-body text-body-md text-on-surface">{acad.achievement}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Track 3: Continuous Learning */}
      {(activeTrack === 'All' || activeTrack === 'Continuous Learning') && (
        <div id="career-block-learning" className="career-track-block flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4 border-b border-outline-variant/60 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-secondary text-title-lg" aria-hidden="true">
                auto_stories
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">Continuous Learning</h3>
            </div>
            <span className="font-label text-label-sm text-outline">ONGOING FOCUS</span>
          </div>
          <div id="career-learning-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {CAREER_LEARNING.map((item) => (
              <article
                key={item.id}
                data-career-id={item.id}
                className="bg-surface-container-low border border-outline-variant hover:border-secondary rounded-lg p-5 flex flex-col gap-3 h-full transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="material-symbols-outlined text-secondary text-title-lg" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-sm text-outline">CONTINUOUS LEARNING</span>
                </div>
                <h4 className="font-headline text-title-lg text-on-surface">{item.title}</h4>
                <p className="font-body text-body-md text-on-surface-variant">{item.note}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Career Timeline */}
      <div id="career-timeline-block" className="pt-8 border-t border-outline-variant/60 flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-primary">CHRONOLOGICAL VIEW</span>
          <h3 className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface">
            Interactive Career Timeline
          </h3>
        </div>
        <div className="relative pl-7 md:pl-8">
          <div aria-hidden="true" className="absolute left-3 top-0 bottom-0 w-px bg-outline-variant" />
          <div id="career-timeline-list" className="flex flex-col gap-5">
            {timelineItems.map((t) => (
              <div
                key={t.id}
                className="relative bg-surface-container-low border border-outline-variant hover:border-primary rounded-lg p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
              >
                <div
                  aria-hidden="true"
                  className="absolute -left-7 md:-left-8 top-6 w-6 h-6 rounded-full bg-surface-container-high border border-primary text-primary flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {t.icon}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-headline text-title-lg text-on-surface">{t.title}</h4>
                  <p className="font-body text-body-md text-on-surface-variant">{t.org}</p>
                  <span className="font-label text-label-sm text-outline">{t.meta}</span>
                </div>
                <span
                  className={`self-start sm:self-center shrink-0 font-label text-label-sm px-3 py-1 rounded-full border ${getCareerStatusStyle(
                    t.status
                  )}`}
                >
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
