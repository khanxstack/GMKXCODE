import React, { useMemo, useRef, useState } from 'react';
import {
  CAREER_ACADEMIC,
  CAREER_INTERNSHIPS,
  CAREER_LEARNING,
  CERTIFICATES_DATA,
  CertificateRecord,
  PROJECTS,
  ProjectRecord,
  RADAR_DOMAINS,
  SKILLS_DATA,
} from '../data/portfolioData';
import { audioSynth } from '../utils/audioSynth';
import { generateQRMatrix } from '../utils/qrCode';
import { Hero3DCanvas } from './Hero3DCanvas';
import { PreviewPayload, downloadResumeTextFile } from './PortfolioModals';
import { ProjectImage } from './ProjectImage';

interface MainPortfolioProps {
  onSelectProject: (project: ProjectRecord) => void;
  onOpenPreview: (payload: PreviewPayload) => void;
  onOpenContact: (topic?: string) => void;
  onTriggerSuccess: () => void;
  onReplayIntro: () => void;
  onNotifyAchievement: (title: string, detail: string) => void;
}

const SKILL_CATEGORIES = [
  'All',
  'Programming & Development',
  'AI & Machine Learning',
  'Cloud & Networking',
  'Cybersecurity',
  'Tools & Technologies',
] as const;

const CERT_CATEGORIES = [
  'All',
  'AI & Machine Learning',
  'Cloud & Networking',
  'Cybersecurity',
  'Workshops & Achievements',
] as const;

const CERT_TYPES = [
  'All',
  'Professional Certification',
  'Specialization Completion',
  'Course Completion',
  'Workshop Participation',
  'Achievement',
] as const;

export const MainPortfolio: React.FC<MainPortfolioProps> = ({
  onSelectProject,
  onOpenPreview,
  onOpenContact,
  onTriggerSuccess,
  onReplayIntro,
  onNotifyAchievement,
}) => {
  const featuredProjects = useMemo(() => PROJECTS.filter((p) => p.featuredOnMain), []);

  // Skills Radar & Filters
  const [selectedRadarKey, setSelectedRadarKey] = useState<string>('python');
  const [skillDepth, setSkillDepth] = useState<'All' | 'Project-Applied' | 'Learning & Coursework'>('All');
  const [skillCategory, setSkillCategory] = useState<string>('All');

  const activeRadar = useMemo(
    () => RADAR_DOMAINS.find((d) => d.key === selectedRadarKey) || RADAR_DOMAINS[0],
    [selectedRadarKey]
  );

  const filteredSkills = useMemo(() => {
    return SKILLS_DATA.filter((sk) => {
      const depthOk = skillDepth === 'All' || sk.depth === skillDepth;
      const catOk = skillCategory === 'All' || sk.category === skillCategory;
      return depthOk && catOk;
    });
  }, [skillDepth, skillCategory]);

  // Journey filters & expansion
  const [journeyFilter, setJourneyFilter] = useState<'all' | 'internships' | 'academic' | 'learning'>('all');
  const [expandedInternId, setExpandedInternId] = useState<string | null>('intern-saiket');

  // Certifications filters
  const [certCategory, setCertCategory] = useState<string>('All');
  const [certType, setCertType] = useState<string>('All');
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const filteredCerts = useMemo(() => {
    return CERTIFICATES_DATA.filter((c) => {
      const catOk = certCategory === 'All' || c.category === certCategory;
      const typeOk = certType === 'All' || c.type === certType;
      return catOk && typeOk;
    });
  }, [certCategory, certType]);

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactErrors, setContactErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [contactSubmitting, setContactSubmitting] = useState(false);

  // Digital ID Card
  const [idCardFlipped, setIdCardFlipped] = useState(false);
  const [copiedProfileLink, setCopiedProfileLink] = useState(false);
  const qrMatrix = useMemo(() => generateQRMatrix('https://www.linkedin.com/in/gmkasim'), []);

  const handleCardMove = (e: React.MouseEvent<HTMLElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const rx = -((py / rect.height) - 0.5) * 6;
    const ry = ((px / rect.width) - 0.5) * 7;
    card.style.setProperty('--mx', `${px}px`);
    card.style.setProperty('--my', `${py}px`);
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
  };

  const handleCardLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onOpenPreview({
      kind: 'localFile',
      fileName: file.name,
      fileUrl: url,
      mimeType: file.type || 'application/pdf',
    });
    e.target.value = '';
  };

  const handleMainContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof contactErrors = {};
    if (!contactName.trim()) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (contactMessage.trim().length < 10) {
      errs.message = 'Please share a brief message (at least 10 characters).';
    }
    setContactErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setContactSubmitting(true);
    try {
      await fetch('https://formspree.io/f/xoewdpba', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: contactName.trim(),
          email: contactEmail.trim(),
          message: contactMessage.trim(),
        }),
      });
    } catch {
      // Fallback confirmation
    } finally {
      setContactSubmitting(false);
      setContactName('');
      setContactEmail('');
      setContactMessage('');
      audioSynth.play('achievement');
      onTriggerSuccess();
    }
  };

  const handleCopyProfileLink = async () => {
    const url = 'https://www.linkedin.com/in/gmkasim';
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback ignored
    }
    audioSynth.play('click');
    setCopiedProfileLink(true);
    window.setTimeout(() => setCopiedProfileLink(false), 2000);
  };

  const statusTone = (status: string) => {
    if (status === 'In Progress') return 'text-success border-success/45 bg-success/10';
    if (status === 'Offer Received') return 'text-primary border-primary/45 bg-primary/10';
    if (status === 'Upcoming') return 'text-tertiary border-tertiary/45 bg-tertiary/10';
    return 'text-on-surface-variant border-outline-variant bg-surface-container-high';
  };

  return (
    <>
      <main id="main-content" className="max-w-7xl mx-auto px-6 md:px-page-margin pt-20 md:pt-24">
        {/* HERO SECTION */}
        <Hero3DCanvas onOpenContact={() => onOpenContact()} />

        {/* FEATURED PROJECTS SECTION */}
        <section id="projects" className="py-16 md:py-24 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-primary">SELECTED WORK</span>
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
                Featured Engineering Projects
              </h2>
            </div>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Interactive web applications, browser arcade mechanics, and award-winning machine learning pipelines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  audioSynth.play('modal');
                  onSelectProject(project);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    audioSynth.play('modal');
                    onSelectProject(project);
                  }
                }}
                onMouseMove={handleCardMove}
                onMouseLeave={handleCardLeave}
                className="project-card-3d cursor-pointer bg-surface-container-low border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-5 h-full hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="project-card-spotlight" />
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="rounded-md overflow-hidden bg-surface-container-lowest border border-outline-variant aspect-video">
                    <ProjectImage
                      src={project.image}
                      alt={project.imageAlt}
                      title={project.title}
                      category={project.cardCategory}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-label text-label-sm px-2.5 py-1 rounded-full border ${
                        project.cardTagAccent
                          ? 'bg-secondary/15 text-secondary border-secondary/40'
                          : 'bg-surface-container-high text-on-surface-variant border-outline-variant'
                      }`}
                    >
                      {project.cardTag}
                    </span>
                    <span className="font-label text-label-sm text-primary">{project.cardCategory}</span>
                  </div>
                  <header className="flex flex-col gap-1.5">
                    <h3 className="font-headline text-title-lg text-on-surface">{project.title}</h3>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">{project.desc}</p>
                  </header>
                </div>

                <footer className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline-variant/60">
                  <div className="flex flex-wrap items-center gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-sm hover:border-primary hover:text-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">code</span>
                        <span>GitHub</span>
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/15 text-primary border border-primary/40 font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">open_in_new</span>
                        <span>Live Demo</span>
                      </a>
                    )}
                    {!project.githubUrl && !project.demoUrl && project.footerLabel && (
                      <span className="font-label text-label-sm text-outline">{project.footerLabel}</span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-primary">
                    <span>Inspect</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_forward</span>
                  </span>
                </footer>
              </article>
            ))}
          </div>
        </section>

        {/* TECH STACK & ORBITAL ENGINE SECTION */}
        <section id="stack" className="py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="font-label text-label-md text-primary">TECHNICAL ARSENAL</span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface text-balance">
              Full-Stack Depth Meets AI &amp; Security
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
              Every layer of the stack is built for reliability—from Python data pipelines and SQL schemas to type-safe React frontends and secure network foundations.
            </p>

            <div className="flex flex-col gap-5 pt-2">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-outline">LANGUAGES &amp; DATA</span>
                <div className="flex flex-wrap gap-2">
                  {['Python', 'JavaScript', 'TypeScript', 'SQL', 'HTML5 & CSS3'].map((chip) => (
                    <span
                      key={chip}
                      className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-outline">FRAMEWORKS, AI &amp; SYSTEMS</span>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-primary/40 font-label text-label-md text-primary">
                    React
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-primary/40 font-label text-label-md text-primary">
                    Machine Learning
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface">
                    Git &amp; GitHub
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-secondary/40 font-label text-label-md text-secondary">
                    Networking
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-secondary/40 font-label text-label-md text-secondary">
                    Cybersecurity
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center">
            <div
              id="orbital-stage"
              className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full border border-outline-variant/60 bg-surface-container-lowest/60 flex items-center justify-center"
            >
              <div className="absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full border border-dashed border-primary/30" />

              <div className="z-10 w-24 h-24 rounded-full bg-surface-container border border-primary/60 flex flex-col items-center justify-center gap-0.5 animate-float-slow">
                <span className="font-headline text-title-lg text-primary">KHXN</span>
                <span className="font-label text-label-sm text-outline">STACK</span>
              </div>

              <div className="orbit-ring absolute inset-0 animate-orbit">
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-surface-container-high border border-primary/50 animate-orbit-counter flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-body-md" aria-hidden="true">terminal</span>
                  <span className="font-label text-label-sm text-on-surface">Python</span>
                </div>
                <div className="absolute top-1/2 -right-6 -translate-y-1/2 px-3 py-1.5 rounded-full bg-surface-container-high border border-primary/50 animate-orbit-counter flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-body-md" aria-hidden="true">code</span>
                  <span className="font-label text-label-sm text-on-surface">React / TS</span>
                </div>
                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-surface-container-high border border-secondary/50 animate-orbit-counter flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-secondary text-body-md" aria-hidden="true">neurology</span>
                  <span className="font-label text-label-sm text-on-surface">ML / AI</span>
                </div>
                <div className="absolute top-1/2 -left-6 -translate-y-1/2 px-3 py-1.5 rounded-full bg-surface-container-high border border-outline-variant animate-orbit-counter flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-body-md" aria-hidden="true">shield_lock</span>
                  <span className="font-label text-label-sm text-on-surface">Security</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PROFESSIONAL SKILLS & EXPERTISE SECTION */}
        <section id="skills" className="py-16 md:py-24 flex flex-col gap-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md electric-lime-text">CAPABILITIES &amp; FOUNDATION</span>
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
                Professional Skills &amp; Expertise
              </h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
                Technical capabilities organized by domain, clearly distinguishing skills applied in completed projects from learning-level coursework and certifications.
              </p>
            </div>

            {/* Knowledge Depth Filter */}
            <div role="tablist" aria-label="Skill experience level" className="flex flex-wrap items-center gap-2 shrink-0">
              {(['All', 'Project-Applied', 'Learning & Coursework'] as const).map((depth) => {
                const active = skillDepth === depth;
                return (
                  <button
                    key={depth}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      audioSynth.play('click');
                      setSkillDepth(depth);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                      active
                        ? depth === 'Project-Applied'
                          ? 'electric-lime-border bg-[#A3E635]/15 electric-lime-text'
                          : 'border-primary bg-primary/15 text-primary'
                        : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary/60'
                    }`}
                  >
                    {depth !== 'All' && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          depth === 'Project-Applied' ? 'bg-[#A3E635]' : 'bg-primary'
                        }`}
                      />
                    )}
                    <span>{depth === 'All' ? 'All Levels' : depth}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Technical Skills Radar Visualization */}
          <div
            id="skills-radar-panel"
            className="bg-surface-container-low border border-outline-variant rounded-xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-6 flex flex-col items-center justify-center">
              <div className="relative w-full max-w-[340px] aspect-square flex items-center justify-center">
                <svg
                  id="skills-radar-svg"
                  viewBox="0 0 340 340"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label="Interactive technical capabilities radar chart"
                >
                  <defs>
                    <linearGradient id="radarFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4CD7F6" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#A3E635" stopOpacity="0.22" />
                    </linearGradient>
                    <linearGradient id="radarStrokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4CD7F6" />
                      <stop offset="100%" stopColor="#A3E635" />
                    </linearGradient>
                  </defs>
                  <polygon
                    points="170,136 199.4,153 199.4,187 170,204 140.6,187 140.6,153"
                    fill="none"
                    stroke="rgba(137,146,154,0.22)"
                    strokeWidth="1"
                  />
                  <polygon
                    points="170,102 228.9,136 228.9,204 170,238 111.1,204 111.1,136"
                    fill="none"
                    stroke="rgba(137,146,154,0.26)"
                    strokeWidth="1"
                  />
                  <polygon
                    points="170,68 258.3,119 258.3,221 170,272 81.7,221 81.7,119"
                    fill="none"
                    stroke="rgba(76,215,246,0.3)"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <line x1="170" y1="170" x2="170" y2="68" stroke="rgba(137,146,154,0.25)" strokeWidth="1" />
                  <line x1="170" y1="170" x2="258.3" y2="119" stroke="rgba(137,146,154,0.25)" strokeWidth="1" />
                  <line x1="170" y1="170" x2="258.3" y2="221" stroke="rgba(137,146,154,0.25)" strokeWidth="1" />
                  <line x1="170" y1="170" x2="170" y2="272" stroke="rgba(137,146,154,0.25)" strokeWidth="1" />
                  <line x1="170" y1="170" x2="81.7" y2="221" stroke="rgba(137,146,154,0.25)" strokeWidth="1" />
                  <line x1="170" y1="170" x2="81.7" y2="119" stroke="rgba(137,146,154,0.25)" strokeWidth="1" />

                  <polygon
                    points="170,78 249.5,124 228.9,204 170,238 111.1,204 90.5,124"
                    fill="url(#radarFillGrad)"
                    stroke="url(#radarStrokeGrad)"
                    strokeWidth="2.2"
                  />

                  {RADAR_DOMAINS.map((domain) => {
                    const isSelected = domain.key === selectedRadarKey;
                    const fill =
                      domain.tier === 'Project-Applied' ? '#A3E635' : '#4CD7F6';
                    return (
                      <circle
                        key={domain.key}
                        cx={domain.cx}
                        cy={domain.cy}
                        r={isSelected ? 7.5 : 5.5}
                        fill={fill}
                        stroke="#0B0E13"
                        strokeWidth="2"
                        tabIndex={0}
                        role="button"
                        aria-label={`Inspect ${domain.title}`}
                        onClick={() => {
                          audioSynth.play('click');
                          setSelectedRadarKey(domain.key);
                          onNotifyAchievement('Skills Radar Explored', `Inspected ${domain.title}`);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedRadarKey(domain.key);
                          }
                        }}
                        style={{
                          cursor: 'pointer',
                          filter: isSelected ? 'drop-shadow(0 0 8px rgba(163, 230, 53, 0.85))' : undefined,
                        }}
                      />
                    );
                  })}

                  <text x="170" y="50" textAnchor="middle" fill="#E1E2E9" fontSize="11" fontFamily="Geist Mono, monospace">
                    PYTHON
                  </text>
                  <text x="264" y="114" textAnchor="start" fill="#E1E2E9" fontSize="11" fontFamily="Geist Mono, monospace">
                    FULL STACK
                  </text>
                  <text x="264" y="232" textAnchor="start" fill="#E1E2E9" fontSize="11" fontFamily="Geist Mono, monospace">
                    NETWORKING
                  </text>
                  <text x="170" y="295" textAnchor="middle" fill="#E1E2E9" fontSize="11" fontFamily="Geist Mono, monospace">
                    CYBERSECURITY
                  </text>
                  <text x="76" y="232" textAnchor="end" fill="#E1E2E9" fontSize="11" fontFamily="Geist Mono, monospace">
                    CLOUD
                  </text>
                  <text x="76" y="114" textAnchor="end" fill="#E1E2E9" fontSize="11" fontFamily="Geist Mono, monospace">
                    AI / ML
                  </text>
                </svg>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-primary">INTERACTIVE CAPABILITY RADAR</span>
                <h3 className="font-headline text-headline-md text-on-surface">Domain Footprint Inspector</h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Select any node on the radar or pill below to inspect verified project application vs. coursework evidence.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {RADAR_DOMAINS.map((domain) => (
                  <button
                    key={domain.key}
                    type="button"
                    onClick={() => {
                      audioSynth.play('click');
                      setSelectedRadarKey(domain.key);
                    }}
                    className={`px-3 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                      selectedRadarKey === domain.key
                        ? 'bg-primary/15 border-primary text-primary'
                        : 'bg-surface-container-high border-outline-variant text-on-surface-variant hover:border-primary/50'
                    }`}
                  >
                    {domain.label}
                  </button>
                ))}
              </div>

              <div className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-headline text-title-lg text-on-surface">{activeRadar.title}</h4>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border font-label text-label-sm ${
                      activeRadar.tier === 'Project-Applied'
                        ? 'electric-lime-border electric-lime-text bg-[#A3E635]/10'
                        : 'border-primary/40 text-primary bg-primary/10'
                    }`}
                  >
                    {activeRadar.tier}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">{activeRadar.summary}</p>
                <p className="font-label text-label-sm text-primary pt-1 border-t border-outline-variant/50">
                  {activeRadar.evidence}
                </p>
              </div>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  audioSynth.play('click');
                  setSkillCategory(cat);
                }}
                className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                  skillCategory === cat
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Skills Grid */}
          <div id="skills-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {filteredSkills.map((skill) => (
              <div
                key={skill.id}
                className="bg-surface-container-low border border-outline-variant hover:border-primary/60 rounded-lg p-5 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-body-lg text-primary" aria-hidden="true">
                        {skill.icon}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <h3 className="font-headline text-body-lg text-on-surface">{skill.name}</h3>
                      <span className="font-label text-label-sm text-outline">{skill.category}</span>
                    </div>
                  </div>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">{skill.context}</p>
                <div className="pt-2 border-t border-outline-variant/50 flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full border font-label text-label-sm ${
                      skill.depth === 'Project-Applied'
                        ? 'electric-lime-border electric-lime-text bg-[#A3E635]/10'
                        : 'border-primary/40 text-primary bg-primary/10'
                    }`}
                  >
                    {skill.depth}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* JOURNEY & PROFESSIONAL EXPERIENCE SECTION */}
        <section id="journey" className="py-16 md:py-24 flex flex-col gap-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-primary">CAREER &amp; ACADEMIC TIMELINE</span>
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
                Journey &amp; Experience
              </h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
                Transparent record of ongoing and upcoming internships, academic foundation at Osmania University, and structured continuous learning.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All Tracks' },
                  { id: 'internships', label: 'Internships (4)' },
                  { id: 'academic', label: 'Academic Experience' },
                  { id: 'learning', label: 'Continuous Learning' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    audioSynth.play('click');
                    setJourneyFilter(tab.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                    journeyFilter === tab.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Internships Grid */}
          {(journeyFilter === 'all' || journeyFilter === 'internships') && (
            <div className="flex flex-col gap-4">
              <span className="font-label text-label-sm text-primary">PROFESSIONAL INTERNSHIPS (4)</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {CAREER_INTERNSHIPS.map((intern) => {
                  const isOpen = expandedInternId === intern.id;
                  return (
                    <div
                      key={intern.id}
                      className="bg-surface-container-low border border-outline-variant hover:border-primary/50 rounded-xl p-6 flex flex-col gap-4 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-primary" aria-hidden="true">
                              {intern.icon}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-headline text-title-lg text-on-surface">{intern.role}</h3>
                            <p className="font-body text-body-md text-primary">{intern.organization}</p>
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full border font-label text-label-sm shrink-0 ${statusTone(intern.status)}`}>
                          {intern.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-3 font-mono text-label-sm text-outline">
                        <span>{intern.duration}</span>
                        <span>•</span>
                        <span>{intern.period}</span>
                        <span>•</span>
                        <span>{intern.mode}</span>
                      </div>

                      {isOpen && (
                        <ul className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant/60">
                          {intern.details.map((d) => (
                            <li key={d} className="font-body text-body-md text-on-surface-variant flex items-start gap-2">
                              <span className="text-primary mt-1">•</span>
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <button
                        type="button"
                        onClick={() => setExpandedInternId(isOpen ? null : intern.id)}
                        className="self-start inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline cursor-pointer"
                      >
                        <span>{isOpen ? 'Hide Details' : 'Inspect Details'}</span>
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          {isOpen ? 'expand_less' : 'expand_more'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Academic Experience */}
          {(journeyFilter === 'all' || journeyFilter === 'academic') && (
            <div className="flex flex-col gap-4">
              <span className="font-label text-label-sm text-secondary">ACADEMIC FOUNDATION</span>
              {CAREER_ACADEMIC.map((acad) => (
                <div
                  key={acad.id}
                  className="bg-surface-container-low border border-secondary/35 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary" aria-hidden="true">school</span>
                      <h3 className="font-headline text-title-lg text-on-surface">{acad.degree}</h3>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {acad.institution} • {acad.affiliation}
                    </p>
                    <p className="font-body text-body-md text-primary">
                      Final-Year Project: {acad.project}
                    </p>
                  </div>
                  <div className="flex flex-col sm:items-end gap-2 shrink-0">
                    <span className="px-3 py-1 rounded-full bg-secondary/15 border border-secondary/45 text-secondary font-label text-label-sm">
                      {acad.achievement}
                    </span>
                    <span className="font-mono text-label-sm text-outline">{acad.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Continuous Learning */}
          {(journeyFilter === 'all' || journeyFilter === 'learning') && (
            <div className="flex flex-col gap-4">
              <span className="font-label text-label-sm electric-lime-text">CONTINUOUS LEARNING TRACKS</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {CAREER_LEARNING.map((item) => (
                  <div
                    key={item.id}
                    className="bg-surface-container-low border border-outline-variant rounded-lg p-5 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-primary" aria-hidden="true">{item.icon}</span>
                      <h3 className="font-headline text-body-lg text-on-surface">{item.title}</h3>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* CERTIFICATIONS & ACHIEVEMENTS SECTION */}
        <section id="certifications" className="py-16 md:py-24 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-primary">VERIFIED CREDENTIALS</span>
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
                Certifications &amp; Achievements
              </h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
                20 verified certifications, specializations, coursework completions, technical workshops, and academic expo honors.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                ref={uploadInputRef}
                type="file"
                accept="application/pdf,image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface hover:text-primary font-label text-label-sm transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">upload_file</span>
                <span>Preview Certificate File</span>
              </button>
            </div>
          </div>

          {/* 6-Card Stats Dashboard */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Verified', val: 20, typeFilter: 'All', color: 'text-primary' },
              { label: 'Professional Certs', val: 1, typeFilter: 'Professional Certification', color: 'electric-lime-text' },
              { label: 'Specializations', val: 2, typeFilter: 'Specialization Completion', color: 'text-primary' },
              { label: 'Courses', val: 12, typeFilter: 'Course Completion', color: 'text-on-surface' },
              { label: 'Workshops', val: 4, typeFilter: 'Workshop Participation', color: 'text-secondary' },
              { label: 'Achievements', val: 1, typeFilter: 'Achievement', color: 'text-tertiary' },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => {
                  audioSynth.play('click');
                  setCertType(stat.typeFilter);
                }}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  certType === stat.typeFilter
                    ? 'bg-surface-container-high border-primary'
                    : 'bg-surface-container-low border-outline-variant hover:border-primary/50'
                }`}
              >
                <span className={`font-headline text-headline-md tabular-nums block ${stat.color}`}>
                  {stat.val}
                </span>
                <span className="font-label text-label-sm text-outline">{stat.label}</span>
              </button>
            ))}
          </div>

          {/* Category & Type Filter Tabs */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {CERT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    audioSynth.play('click');
                    setCertCategory(cat);
                  }}
                  className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                    certCategory === cat
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary/60'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {CERT_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    audioSynth.play('click');
                    setCertType(type);
                  }}
                  className={`px-3 py-1 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                    certType === type
                      ? 'electric-lime-border bg-[#A3E635]/15 electric-lime-text'
                      : 'bg-surface-container-lowest border-outline-variant/70 text-outline hover:text-on-surface'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Certificates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCerts.map((cert: CertificateRecord) => (
              <article
                key={cert.id}
                className="bg-surface-container-low border border-outline-variant hover:border-primary/60 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-sm text-primary">
                      {cert.category}
                    </span>
                    <span className="font-mono text-label-sm text-outline">{cert.date}</span>
                  </div>
                  <h3 className="font-headline text-body-lg text-on-surface">{cert.title}</h3>
                  <p className="font-label text-label-sm text-secondary">{cert.issuer}</p>
                  <p className="font-body text-body-md text-on-surface-variant">{cert.summary}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline-variant/60">
                  <button
                    type="button"
                    onClick={() => {
                      audioSynth.play('modal');
                      onOpenPreview({ kind: 'certificate', cert });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface hover:text-primary font-label text-label-sm transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">visibility</span>
                    <span>Preview Certificate</span>
                  </button>

                  {cert.verificationUrl ? (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-sm electric-lime-text hover:underline"
                    >
                      <span>Verify</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">open_in_new</span>
                    </a>
                  ) : (
                    <span className="font-mono text-label-sm text-outline">
                      {cert.credentialId ? `ID: ${cert.credentialId.slice(0, 12)}` : cert.type}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* RESUME & CV SECTION */}
        <section id="resume" className="py-16 md:py-24 flex flex-col gap-10">
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 sm:p-10 flex flex-col gap-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-primary">CURRICULUM VITAE</span>
                <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
                  Resume &amp; Verification Dossier
                </h2>
                <span id="resume-file-status" className="font-label text-label-sm text-on-surface-variant">
                  Ghulam_Mohammed_Khan_Asim_Resume_CV.pdf • Verified CV Ready
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    audioSynth.play('modal');
                    onOpenPreview({ kind: 'resume' });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-body text-label-lg hover:scale-105 transition-transform cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">visibility</span>
                  <span>Preview Interactive Resume</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioSynth.play('click');
                    downloadResumeTextFile();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface hover:text-primary font-body text-label-lg transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">download</span>
                  <span>Download Summary</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'DEGREE', val: 'B.E. Information Technology', sub: 'LIET • Osmania Univ.' },
                { label: 'EXPERIENCE', val: '4 Internship Tracks', sub: 'Saiket • Internmo • Acmegrade • Sysslan' },
                { label: 'CREDENTIALS', val: '20 Verified Records', sub: 'Azure • AWS • IBM • Coursera' },
                { label: 'RECOGNITION', val: '3rd Prize Expo', sub: 'IGNITED SPECTRUM-25' },
                { label: 'FOCUS', val: 'Python + AI + Web', sub: 'Cloud & Security Aware' },
              ].map((h) => (
                <div
                  key={h.label}
                  className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-1"
                >
                  <span className="font-label text-label-sm text-outline">{h.label}</span>
                  <span className="font-headline text-body-lg text-primary">{h.val}</span>
                  <span className="font-body text-label-sm text-on-surface-variant">{h.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT & DIGITAL DEVELOPER ID SECTION */}
        <section id="contact" className="py-16 md:py-24 flex flex-col gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-primary">DIRECT CHANNELS</span>
                <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
                  Let&apos;s Build Reliable Systems
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant">
                  Open to software engineering roles, Python full-stack projects, and AI/network support opportunities.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <a
                  href="mailto:gmkasim.official@gmail.com"
                  className="self-start inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/60 transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-body-lg" aria-hidden="true">mail</span>
                  <span className="font-mono text-label-md">gmkasim.official@gmail.com</span>
                </a>

                <a
                  href="https://github.com/khanxstack"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/60 transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-body-lg" aria-hidden="true">code</span>
                  <span className="font-mono text-label-md">github.com/khanxstack</span>
                </a>

                <a
                  href="https://www.linkedin.com/in/gmkasim"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="linkedin-social-link self-start inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant transition-colors"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">badge</span>
                  <span className="font-mono text-label-md">linkedin.com/in/gmkasim</span>
                </a>
              </div>
            </div>

            <form
              id="contact-form"
              onSubmit={handleMainContactSubmit}
              noValidate
              className="lg:col-span-7 bg-surface-container-low border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-5"
            >
              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-name" className="font-label text-label-sm text-on-surface-variant">
                  YOUR NAME
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md focus:border-primary focus:outline-none"
                />
                {contactErrors.name && (
                  <span role="alert" className="font-label text-label-sm text-error">
                    {contactErrors.name}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-email" className="font-label text-label-sm text-on-surface-variant">
                  EMAIL ADDRESS
                </label>
                <div className="relative">
                  <span
                    className="material-symbols-outlined text-outline absolute left-3.5 top-1/2 -translate-y-1/2 text-body-lg"
                    aria-hidden="true"
                  >
                    alternate_email
                  </span>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full pl-11 pr-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md focus:border-primary focus:outline-none"
                  />
                </div>
                {contactErrors.email && (
                  <span role="alert" className="font-label text-label-sm text-error">
                    {contactErrors.email}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-message" className="font-label text-label-sm text-on-surface-variant">
                  MESSAGE
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Tell me about the system, timeline, or role..."
                  className="w-full px-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md focus:border-primary focus:outline-none resize-none"
                />
                {contactErrors.message && (
                  <span role="alert" className="font-label text-label-sm text-error">
                    {contactErrors.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={contactSubmitting}
                className="self-start inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:scale-105 transition-transform disabled:opacity-50 cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">send</span>
                <span>{contactSubmitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>

          {/* Animated Digital Developer Identity Card */}
          <div
            id="digital-id-section"
            className="bg-surface-container-low border border-outline-variant rounded-xl p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5 flex flex-col gap-3">
              <span className="font-label text-label-md electric-lime-text">DIGITAL DEVELOPER ID // VERIFIED</span>
              <h3 className="font-headline text-headline-md text-on-surface">GMKXCODE Identity Pass</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Flip the digital pass to inspect verified engineering credentials or scan the live QR matrix to open the profile on mobile.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    audioSynth.play('click');
                    setIdCardFlipped((f) => !f);
                    onNotifyAchievement('Identity Pass Flipped', 'Inspected live scannable QR Matrix.');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high border border-primary/50 text-primary hover:bg-primary hover:text-on-primary font-label text-label-md transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">flip</span>
                  <span>Flip ID Card</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyProfileLink}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-label text-label-md transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">content_copy</span>
                  <span>{copiedProfileLink ? 'Copied!' : 'Copy Profile Link'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex justify-center">
              <div className="id-card-perspective w-full max-w-md">
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Flip Digital Developer Identity Card"
                  onClick={() => {
                    audioSynth.play('click');
                    setIdCardFlipped((f) => !f);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setIdCardFlipped((f) => !f);
                    }
                  }}
                  className={`id-card-inner w-full min-h-[250px] cursor-pointer ${
                    idCardFlipped ? 'is-flipped' : ''
                  }`}
                >
                  {/* Front Face */}
                  <div className="id-card-face id-card-holo rounded-xl border border-primary/50 bg-surface-container-lowest p-6 shadow-[0_18px_40px_rgba(76,215,246,0.14)] flex flex-col justify-between gap-5 min-h-[250px]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-label text-label-sm text-primary tracking-widest">
                          GMKXCODE // KHXN
                        </span>
                        <h4 className="font-headline text-title-lg text-on-surface">
                          Ghulam Mohammed Khan Asim
                        </h4>
                        <span className="font-label text-label-sm text-on-surface-variant">
                          B.E. IT • Python Full Stack &amp; AI
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full border electric-lime-border electric-lime-text bg-surface-container-high font-label text-label-sm shrink-0">
                        VERIFIED
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-left border-y border-outline-variant/60 py-3">
                      <div>
                        <span className="font-label text-label-sm text-outline block">INSTITUTION</span>
                        <span className="font-body text-body-md text-on-surface">LIET • Osmania Univ.</span>
                      </div>
                      <div>
                        <span className="font-label text-label-sm text-outline block">CREDENTIALS</span>
                        <span className="font-body text-body-md text-on-surface">20 Verified • 4+ Projects</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-on-surface-variant">
                      <div className="flex items-center gap-3 font-label text-label-sm">
                        <a
                          href="https://github.com/khanxstack"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-primary transition-colors"
                        >
                          GitHub
                        </a>
                        <span className="text-outline">•</span>
                        <a
                          href="https://www.linkedin.com/in/gmkasim"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-primary transition-colors"
                        >
                          LinkedIn
                        </a>
                      </div>
                      <span className="font-label text-label-sm text-primary inline-flex items-center gap-1">
                        <span>Tap to flip QR</span>
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">qr_code_2</span>
                      </span>
                    </div>
                  </div>

                  {/* Back Face */}
                  <div className="id-card-face id-card-back absolute inset-0 rounded-xl border electric-lime-border bg-surface-container-lowest p-6 shadow-[0_18px_40px_rgba(163,230,53,0.14)] flex items-center justify-between gap-5 min-h-[250px]">
                    <div className="flex flex-col gap-2 min-w-0">
                      <span className="font-label text-label-sm electric-lime-text">SCAN FOR PROFILE</span>
                      <h4 className="font-headline text-title-lg text-on-surface">Direct Connect</h4>
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        Scan QR to open LinkedIn / Portfolio links on any mobile device.
                      </p>
                      <div className="flex flex-col gap-1 pt-1 font-label text-label-sm text-primary truncate">
                        <span>github.com/khanxstack</span>
                        <span>linkedin.com/in/gmkasim</span>
                      </div>
                    </div>

                    <div
                      className="shrink-0 w-32 h-32 p-2 rounded-lg bg-white border border-primary/40 flex items-center justify-center"
                      aria-label="Scannable QR code for GMKXCODE profile"
                    >
                      <svg
                        viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                        className="w-full h-full"
                        shapeRendering="crispEdges"
                      >
                        {qrMatrix.map((row, r) =>
                          row.map((cell, c) =>
                            cell === 1 ? (
                              <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0B0E13" />
                            ) : null
                          )
                        )}
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/60 pt-8 pb-24 px-6 md:px-page-margin">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-headline text-title-lg text-on-surface">GMKXCODE</span>
            <span className="font-label text-label-sm text-outline">// KHXN</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <p className="font-label text-label-sm text-outline">
              Python Full Stack • AI &amp; Automation • Built for 60fps Fluidity
            </p>
            <button
              type="button"
              id="replay-intro-btn"
              onClick={() => {
                audioSynth.play('nav');
                onReplayIntro();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">replay</span>
              <span>Replay Intro</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
};
