import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CERTIFICATES,
  CertCategory,
  CertificateItem,
  CertType,
} from '../data/portfolioData';

export interface LocalCertificateUpload {
  title: string;
  issuer: string;
  date: string;
  type: string;
  category: string;
  fileUrl: string;
  fileType: 'pdf' | 'image';
  fileBytes?: Uint8Array;
  summary: string;
}

interface CertificationsSectionProps {
  onOpenCertificate: (cert: CertificateItem) => void;
  onOpenLocalUpload: (upload: LocalCertificateUpload) => void;
}

const CATEGORIES: ('All' | CertCategory)[] = [
  'All',
  'AI & Machine Learning',
  'Python & Development',
  'Cloud & Networking',
  'Cybersecurity',
  'Workshops & Achievements',
];

const TYPES: {
  value: 'All' | CertType;
  label: string;
  dotClass?: string;
  styleClass?: string;
}[] = [
  { value: 'All', label: 'All Types' },
  {
    value: 'Professional Certification',
    label: 'Professional Certification',
    dotClass: 'bg-current',
    styleClass: 'electric-lime-border bg-surface-container-low electric-lime-text',
  },
  {
    value: 'Specialization Completion',
    label: 'Specialization Completion',
    dotClass: 'bg-tertiary',
    styleClass: 'border-tertiary/50 bg-surface-container-low text-tertiary',
  },
  {
    value: 'Course Completion',
    label: 'Course Completion',
    dotClass: 'bg-primary',
    styleClass: 'border-primary/40 bg-surface-container-low text-primary',
  },
  {
    value: 'Workshop Participation',
    label: 'Workshop Participation',
    dotClass: 'bg-secondary',
    styleClass: 'border-secondary/40 bg-surface-container-low text-secondary',
  },
  {
    value: 'Achievement',
    label: 'Achievement',
    dotClass: 'bg-on-surface-variant',
    styleClass: 'border-outline-variant bg-surface-container-low text-on-surface-variant',
  },
];

function getCertTypeStyles(type: CertType) {
  switch (type) {
    case 'Professional Certification':
      return {
        badgeClass: 'electric-lime-border electric-lime-text bg-surface-container-high',
        icon: 'workspace_premium',
      };
    case 'Specialization Completion':
      return {
        badgeClass: 'border-tertiary/50 text-tertiary bg-surface-container-high',
        icon: 'auto_awesome',
      };
    case 'Course Completion':
      return {
        badgeClass: 'border-primary/40 text-primary bg-surface-container-high',
        icon: 'school',
      };
    case 'Workshop Participation':
      return {
        badgeClass: 'border-secondary/40 text-secondary bg-surface-container-high',
        icon: 'co_present',
      };
    default:
      return {
        badgeClass: 'border-secondary/40 text-secondary bg-secondary-container/40',
        icon: 'emoji_events',
      };
  }
}

function getTimelineMarker(type: CertType) {
  switch (type) {
    case 'Professional Certification':
      return {
        dotClass: 'electric-lime-btn',
        borderClass: 'electric-lime-border',
        badgeClass: 'electric-lime-border electric-lime-text bg-surface-container-high',
        icon: 'workspace_premium',
      };
    case 'Specialization Completion':
      return {
        dotClass: 'bg-tertiary text-on-tertiary',
        borderClass: 'border-tertiary/50',
        badgeClass: 'border-tertiary/50 text-tertiary bg-surface-container-high',
        icon: 'auto_awesome',
      };
    case 'Course Completion':
      return {
        dotClass: 'bg-primary text-on-primary',
        borderClass: 'border-primary/40',
        badgeClass: 'border-primary/40 text-primary bg-surface-container-high',
        icon: 'school',
      };
    case 'Workshop Participation':
      return {
        dotClass: 'bg-secondary text-on-secondary',
        borderClass: 'border-secondary/40',
        badgeClass: 'border-secondary/40 text-secondary bg-surface-container-high',
        icon: 'co_present',
      };
    default:
      return {
        dotClass: 'bg-secondary text-on-secondary',
        borderClass: 'border-secondary/50',
        badgeClass: 'border-secondary/40 text-secondary bg-secondary-container/40',
        icon: 'emoji_events',
      };
  }
}

function parseCertTimestamp(dateStr: string): number | null {
  if (!dateStr || !dateStr.trim()) return null;
  const isoMatch = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  const cleaned = dateStr.replace(/\b(\d+)(st|nd|rd|th)\b/gi, '$1').replace(/^\d+\s+to\s+/i, '');
  const parsed = Date.parse(cleaned);
  return Number.isNaN(parsed) ? null : parsed;
}

export function CertificationsSection({
  onOpenCertificate,
  onOpenLocalUpload,
}: CertificationsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | CertCategory>('All');
  const [activeType, setActiveType] = useState<'All' | CertType>('All');
  const [selectedStat, setSelectedStat] = useState<'All' | CertType>('All');
  const [timelineOrder, setTimelineOrder] = useState<'asc' | 'desc'>('asc');

  const statsRef = useRef<HTMLDivElement>(null);
  const hasAnimatedStats = useRef(false);

  const statsTargets = useMemo(
    () => ({
      total: CERTIFICATES.length,
      professional: CERTIFICATES.filter((c) => c.type === 'Professional Certification').length,
      specialization: CERTIFICATES.filter((c) => c.type === 'Specialization Completion').length,
      course: CERTIFICATES.filter((c) => c.type === 'Course Completion').length,
      workshop: CERTIFICATES.filter((c) => c.type === 'Workshop Participation').length,
      achievement: CERTIFICATES.filter((c) => c.type === 'Achievement').length,
    }),
    []
  );

  const [displayCounts, setDisplayCounts] = useState(statsTargets);

  useEffect(() => {
    const el = statsRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || hasAnimatedStats.current) return;
        hasAnimatedStats.current = true;
        obs.disconnect();

        const keys = Object.keys(statsTargets) as (keyof typeof statsTargets)[];
        keys.forEach((key, idx) => {
          const target = statsTargets[key];
          const duration = 700 + idx * 60;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayCounts((prev) => ({
              ...prev,
              [key]: Math.round(eased * target),
            }));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.2 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [statsTargets]);

  const filteredCertificates = useMemo(() => {
    return CERTIFICATES.filter((item) => {
      const catMatch = activeCategory === 'All' || item.category === activeCategory;
      const typeMatch = activeType === 'All' || item.type === activeType;
      return catMatch && typeMatch;
    });
  }, [activeCategory, activeType]);

  const sortedTimeline = useMemo(() => {
    return [...CERTIFICATES].sort((a, b) => {
      const ta = parseCertTimestamp(a.date);
      const tb = parseCertTimestamp(b.date);
      if (ta === null && tb === null) return 0;
      if (ta === null) return 1;
      if (tb === null) return -1;
      return timelineOrder === 'asc' ? ta - tb : tb - ta;
    });
  }, [timelineOrder]);

  const handleStatClick = (targetType: 'All' | CertType) => {
    setSelectedStat(targetType);
    if (targetType === 'All') {
      setActiveCategory('All');
    }
    setActiveType(targetType);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    let fileBytes: Uint8Array | undefined;
    if (isPdf) {
      const buf = await file.arrayBuffer();
      fileBytes = new Uint8Array(buf);
    }
    onOpenLocalUpload({
      title: file.name.replace(/\.[^/.]+$/, ''),
      issuer: 'Local Certificate Preview',
      date: 'Uploaded File',
      type: 'Certificate Preview',
      category: activeCategory === 'All' ? 'Uploaded Document' : activeCategory,
      fileUrl: objectUrl,
      fileType: isPdf ? 'pdf' : 'image',
      fileBytes,
      summary: 'Interactive preview of your selected certificate file. Use the zoom controls above to inspect details.',
    });
    e.target.value = '';
  };

  const statCards: {
    filter: 'All' | CertType;
    kicker: string;
    label: string;
    icon: string;
    colorClass: string;
    hoverBorder: string;
    count: number;
    defaultLimeBorder?: boolean;
  }[] = [
    {
      filter: 'All',
      kicker: 'TOTAL',
      label: 'Total Certificates',
      icon: 'folder_special',
      colorClass: 'electric-lime-text',
      hoverBorder: 'electric-lime-border',
      count: displayCounts.total,
      defaultLimeBorder: true,
    },
    {
      filter: 'Professional Certification',
      kicker: 'CERTIFIED',
      label: 'Professional Certifications',
      icon: 'workspace_premium',
      colorClass: 'electric-lime-text',
      hoverBorder: 'hover:border-primary',
      count: displayCounts.professional,
    },
    {
      filter: 'Specialization Completion',
      kicker: 'TRACKS',
      label: 'Specialization Completions',
      icon: 'auto_awesome',
      colorClass: 'text-tertiary',
      hoverBorder: 'hover:border-tertiary',
      count: displayCounts.specialization,
    },
    {
      filter: 'Course Completion',
      kicker: 'COURSES',
      label: 'Course Completions',
      icon: 'school',
      colorClass: 'text-primary',
      hoverBorder: 'hover:border-primary',
      count: displayCounts.course,
    },
    {
      filter: 'Workshop Participation',
      kicker: 'WORKSHOPS',
      label: 'Workshop Participations',
      icon: 'co_present',
      colorClass: 'text-secondary',
      hoverBorder: 'hover:border-secondary',
      count: displayCounts.workshop,
    },
    {
      filter: 'Achievement',
      kicker: 'HONORS',
      label: 'Achievements',
      icon: 'emoji_events',
      colorClass: 'text-secondary',
      hoverBorder: 'hover:border-secondary',
      count: displayCounts.achievement,
    },
  ];

  return (
    <section id="certifications" className="py-16 md:py-section flex flex-col gap-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 gs-reveal">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md electric-lime-text">VERIFIED CREDENTIALS &amp; RECOGNITION</span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
            Certifications &amp; Achievements
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
            Technical certifications, course completions, workshop participation certificates, and academic
            honors—organized by domain and ready for uploaded PDF or image previews.
          </p>
        </div>

        {/* Local Preview Upload Trigger */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-label text-label-md transition-colors">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              upload_file
            </span>
            <span>Preview Certificate File</span>
            <input
              id="local-cert-upload"
              type="file"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Interactive Certification Statistics Dashboard */}
      <div
        id="cert-stats-dashboard"
        ref={statsRef}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 gs-reveal"
        role="region"
        aria-label="Certification statistics"
      >
        {statCards.map((card) => {
          const isSelected = selectedStat === card.filter;
          return (
            <button
              key={card.filter}
              type="button"
              onClick={() => handleStatClick(card.filter)}
              className={`cert-stat-card text-left bg-surface-container-low border ${
                card.defaultLimeBorder ? 'electric-lime-border' : 'border-outline-variant'
              } ${card.hoverBorder} rounded-lg p-4 flex flex-col justify-between gap-3 transition-all duration-300 hover:-translate-y-1 hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected ? 'ring-1 ring-primary' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className={`font-label text-label-sm ${card.colorClass}`}>{card.kicker}</span>
                <span className={`material-symbols-outlined ${card.colorClass} text-title-lg`} aria-hidden="true">
                  {card.icon}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="cert-stat-value font-headline text-display-md-mobile md:text-headline-md text-on-surface tabular-nums">
                  {card.count}
                </span>
                <span className="font-body text-label-sm text-on-surface-variant">{card.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Category & Certificate Type Filters */}
      <div className="flex flex-col gap-4 gs-reveal">
        <div
          id="cert-category-filters"
          role="tablist"
          aria-label="Certificate categories"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`cert-cat-btn px-4 py-2 rounded-full border font-label text-label-md transition-colors ${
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

        <div
          id="cert-type-filters"
          role="tablist"
          aria-label="Certificate types"
          className="flex flex-wrap items-center gap-2.5"
        >
          <span className="font-label text-label-sm text-outline mr-1">TYPE:</span>
          {TYPES.map((t) => {
            const active = activeType === t.value;
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveType(t.value);
                  setSelectedStat(t.value);
                }}
                className={`cert-type-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-label text-label-sm transition-colors ${
                  t.styleClass || 'border-outline bg-surface-container-high text-on-surface'
                } ${active ? 'ring-1 ring-primary' : ''}`}
              >
                {t.dotClass && <span className={`w-1.5 h-1.5 rounded-full ${t.dotClass}`} />}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Certificates Grid */}
      <div id="certificates-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {filteredCertificates.length === 0 ? (
          <div className="col-span-full rounded-xl bg-surface-container-low border border-dashed border-outline-variant p-gutter-lg md:p-10 flex flex-col items-center text-center gap-3">
            <span className="material-symbols-outlined text-display-md text-outline" aria-hidden="true">
              folder_open
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              No Certificates Listed for {activeCategory === 'All' ? 'Selected Filter' : activeCategory} Yet
            </h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-lg">
              Use the filter tabs above to view all 20 verified credentials, or upload a local PDF/image certificate to
              preview it in full resolution.
            </p>
          </div>
        ) : (
          filteredCertificates.map((item) => {
            const styles = getCertTypeStyles(item.type);
            return (
              <article
                key={item.id}
                data-cert-id={item.id}
                className="group bg-surface-container-low border border-outline-variant hover:border-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-4 h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(76,215,246,0.1)]"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-label text-label-sm px-2.5 py-1 rounded-full border ${styles.badgeClass}`}>
                      {item.type}
                    </span>
                    <span
                      className="material-symbols-outlined text-primary text-headline-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                      aria-hidden="true"
                    >
                      {styles.icon}
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-primary">{item.category.toUpperCase()}</span>
                  <h3 className="font-headline text-title-lg text-on-surface">{item.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">{item.summary}</p>
                </div>

                <div className="flex flex-col gap-3 pt-3 border-t border-outline-variant/60">
                  <div className="flex items-center justify-between gap-2 text-on-surface-variant">
                    <span className="font-label text-label-sm truncate">{item.issuer}</span>
                    {item.date && <span className="font-label text-label-sm text-outline shrink-0">{item.date}</span>}
                  </div>
                  {item.credentialId && (
                    <div className="flex items-center justify-between gap-2 text-outline">
                      <span className="font-label text-label-sm">ID:</span>
                      <span className="font-label text-label-sm text-on-surface-variant truncate">
                        {item.credentialId}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCertificate(item)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-body text-label-lg transition-colors"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        visibility
                      </span>
                      <span>View Certificate</span>
                    </button>
                    {item.verificationUrl && (
                      <a
                        href={item.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container-high text-on-surface border electric-lime-border electric-lime-text font-label text-label-sm hover:opacity-90 transition-opacity"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          verified
                        </span>
                        <span>Verify</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Interactive Professional Development Timeline */}
      <div id="cert-timeline-wrapper" className="pt-10 mt-4 border-t border-outline-variant/60 flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 gs-reveal">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-primary">CHRONOLOGICAL PROGRESSION</span>
            <h3 className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface">
              Professional Development Timeline
            </h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-xl">
              Every verified certification, specialization, course, workshop, and honor arranged by its original issue
              date.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0" role="group" aria-label="Timeline sort order">
            <button
              type="button"
              id="timeline-sort-asc"
              onClick={() => setTimelineOrder('asc')}
              aria-pressed={timelineOrder === 'asc'}
              className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors ${
                timelineOrder === 'asc'
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
              }`}
            >
              Oldest First
            </button>
            <button
              type="button"
              id="timeline-sort-desc"
              onClick={() => setTimelineOrder('desc')}
              aria-pressed={timelineOrder === 'desc'}
              className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors ${
                timelineOrder === 'desc'
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
              }`}
            >
              Newest First
            </button>
          </div>
        </div>

        <div className="relative pl-7 md:pl-0">
          {/* Vertical Timeline Spine */}
          <div aria-hidden="true" className="absolute left-3 md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-px bg-outline-variant" />
          <div id="cert-timeline-list" className="flex flex-col gap-6">
            {sortedTimeline.map((item, idx) => {
              const marker = getTimelineMarker(item.type);
              const isRight = idx % 2 === 1;
              const dateLabel = item.date && item.date.trim() ? item.date : 'Date Not Listed';

              return (
                <div key={item.id} className="relative grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div
                    aria-hidden="true"
                    className={`absolute -left-7 md:left-1/2 md:-translate-x-1/2 top-6 md:top-1/2 md:-translate-y-1/2 w-7 h-7 rounded-full ${marker.dotClass} flex items-center justify-center shadow-sm z-10`}
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {marker.icon}
                    </span>
                  </div>

                  <div className={isRight ? 'md:col-start-2 md:pl-8' : 'md:col-start-1 md:pr-8'}>
                    <article
                      data-timeline-id={item.id}
                      onClick={() => onOpenCertificate(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenCertificate(item);
                        }
                      }}
                      className={`cursor-pointer bg-surface-container-low border ${marker.borderClass} hover:border-primary rounded-lg p-5 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full border ${marker.badgeClass}`}>
                          {item.type}
                        </span>
                        <span className="font-label text-label-sm text-outline">{dateLabel}</span>
                      </div>
                      <h4 className="font-headline text-title-lg text-on-surface">{item.title}</h4>
                      <p className="font-body text-body-md text-on-surface-variant">{item.issuer}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant/60">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenCertificate(item);
                          }}
                          className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            visibility
                          </span>
                          <span>View Certificate</span>
                        </button>
                        {item.verificationUrl && (
                          <a
                            href={item.verificationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container-high border electric-lime-border electric-lime-text font-label text-label-sm hover:opacity-90 transition-opacity"
                          >
                            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                              verified
                            </span>
                            <span>Verify</span>
                          </a>
                        )}
                      </div>
                    </article>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
