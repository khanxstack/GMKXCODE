import React, { useMemo, useState } from 'react';
import {
  CAREER_ACADEMIC,
  CAREER_INTERNSHIPS,
  CERTIFICATES_DATA,
  PROJECTS,
  ProjectRecord,
  RECRUITER_SUMMARY_TEXT,
  SKILLS_DATA,
} from '../data/portfolioData';
import { audioSynth } from '../utils/audioSynth';
import { PreviewPayload, downloadResumeTextFile } from './PortfolioModals';
import { ProjectImage } from './ProjectImage';

interface RecruiterModeProps {
  onBackToPortfolio: () => void;
  onOpenLab: () => void;
  onSelectProject: (project: ProjectRecord) => void;
  onOpenPreview: (payload: PreviewPayload) => void;
  onOpenContact: (topic?: string) => void;
}

const PRESENTATION_STEPS = [
  {
    id: 'snapshot',
    title: 'Candidate Snapshot',
    eyebrow: 'STEP 01 // EXECUTIVE PROFILE',
    headline: 'Ghulam Mohammed Khan Asim — Entry-Level Software & AI Engineer',
    summary:
      'B.E. Information Technology undergraduate at Lords Institute of Engineering and Technology (Osmania University, Hyderabad), focused on Python full-stack systems, machine learning, and security-aware web architecture.',
    highlights: [
      'Target Roles: Software Developer, Python Developer, Full-Stack & Network/IT Support',
      'Location: Hyderabad, India • Availability: Immediate / Remote & Hybrid Ready',
      'Contact: gmkasim.official@gmail.com • GitHub: @khanxstack',
    ],
  },
  {
    id: 'skills',
    title: 'Verified Skill Matrix',
    eyebrow: 'STEP 02 // CORE COMPETENCIES',
    headline: 'Distinguished Project-Applied vs. Coursework Depth',
    summary:
      'Transparent technical taxonomy separating hands-on production/project engineering from structured coursework and vendor certifications.',
    highlights: [
      'Project-Applied: Python, JavaScript, HTML5, CSS3, SQL, Machine Learning, Git/GitHub, VS Code',
      'Coursework & Stack: React, TypeScript, REST APIs, Deep Learning, NLP, Computer Vision',
      'Cloud & Security: Microsoft Azure, AWS Networking, CCNA Fundamentals, Ethical Hacking',
    ],
  },
  {
    id: 'award-project',
    title: 'Award-Winning ML Project',
    eyebrow: 'STEP 03 // FLAGSHIP ACADEMIC RESEARCH',
    headline: 'Thyroid Disease Prediction Using Machine Learning (3rd Prize)',
    summary:
      'Final-year B.E. IT engineering project awarded Third Prize at IGNITED SPECTRUM-25 Project Expo (January 2025) for clinical biomarker screening.',
    highlights: [
      'Built supervised ML classification workflow in Python with SQL clinical data handling',
      'Designed around structured biomarker preprocessing (TSH, T3, TT4, T4U, FTI)',
      'Recognized for practical healthcare screening potential by academic evaluation panel',
    ],
  },
  {
    id: 'web-projects',
    title: 'Live Web Applications',
    eyebrow: 'STEP 04 // DEPLOYED FRONTEND WORK',
    headline: 'Interactive Web Apps & Browser Engines on GitHub Pages',
    summary:
      'Demonstrated client-side state architecture, canvas rendering loops, and personal finance UX deployed publicly via GitHub.',
    highlights: [
      'Quiz Application — React, TypeScript, Vite & JavaScript state progression',
      'Pennywise – Smart Expense Tracker — Live spending logs, categories & balance aggregation',
      'Snake Game — 130ms HTML5 Canvas arcade engine with keyboard & touch controls',
    ],
  },
  {
    id: 'internships',
    title: '4 Internship Tracks',
    eyebrow: 'STEP 05 // INDUSTRY EXPOSURE',
    headline: 'Active & Upcoming Remote Software Development Internships',
    summary:
      'Gaining hands-on frontend, full-stack, and virtual engineering experience across four verified organizations.',
    highlights: [
      'Saiket Systems — Front-End Development Intern (Remote, Dec 2026 – Jan 2027, In Progress)',
      'Internmo — Full Stack Development Intern (Mentorship & Project-based, Dec 2026 – Mar 2027)',
      'Acmegrade Pvt. Ltd. (2-month Web Dev offer) & Sysslan IT Solutions (30-day Virtual Intern)',
    ],
  },
  {
    id: 'credentials',
    title: '20 Verified Credentials',
    eyebrow: 'STEP 06 // CLOUD, AI & CYBERSECURITY',
    headline: 'Industry-Backed Certifications from Microsoft, AWS, IBM & Coursera',
    summary:
      'Broad cross-domain foundation verified across cloud architecture, generative & applied AI, and practical cybersecurity workshops.',
    highlights: [
      'Microsoft Certified: Azure Fundamentals (Certiport ID: uaqW-XMSn)',
      'Real-World AI with Claude Specialization (Coursera / AWIT ID: Q76G6BMVDOFJ)',
      'IBM SkillsBuild AI Fundamentals (Credly) + AWS Cloud Practitioner & Networking Basics',
    ],
  },
  {
    id: 'education',
    title: 'Academic Foundation',
    eyebrow: 'STEP 07 // UNIVERSITY DEGREE',
    headline: 'B.E. in Information Technology — Osmania University Affiliation',
    summary:
      'Structured engineering curriculum grounded in algorithms, database systems, operating systems, computer networks, and software engineering.',
    highlights: [
      'Lords Institute of Engineering and Technology, Hyderabad',
      'Active technical expo & hackathon participant (Smart MECS Hackathon, IGNITED SPECTRUM-25)',
      'Hands-on 18-hour Ethical Hacking & Cyber Security Workshops (Supraja Technologies)',
    ],
  },
  {
    id: 'contact',
    title: 'Next Steps & Hiring',
    eyebrow: 'STEP 08 // READY TO INTERVIEW',
    headline: 'Immediate Next Steps for Hiring Teams',
    summary:
      'Download the structured ATS summary, inspect live interactive prototypes in the Project Lab, or schedule an interview directly.',
    highlights: [
      'Email: gmkasim.official@gmail.com',
      'LinkedIn: linkedin.com/in/gmkasim • GitHub: github.com/khanxstack',
      'Use "Generate Recruiter Summary" for instant clipboard copy or PDF print',
    ],
  },
];

export const RecruiterMode: React.FC<RecruiterModeProps> = ({
  onBackToPortfolio,
  onOpenLab,
  onSelectProject,
  onOpenPreview,
  onOpenContact,
}) => {
  const [skillFilter, setSkillFilter] = useState<'All' | 'Project-Applied' | 'Learning & Coursework'>('All');
  const [certCategory, setCertCategory] = useState<string>('All');
  const [showAllCerts, setShowAllCerts] = useState(false);

  // Summary Modal
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Presentation Mode
  const [presOpen, setPresOpen] = useState(false);
  const [presStep, setPresStep] = useState(0);

  const filteredSkills = useMemo(
    () => SKILLS_DATA.filter((s) => skillFilter === 'All' || s.depth === skillFilter),
    [skillFilter]
  );

  const filteredCerts = useMemo(() => {
    const list = CERTIFICATES_DATA.filter((c) => certCategory === 'All' || c.category === certCategory);
    return showAllCerts ? list : list.slice(0, 6);
  }, [certCategory, showAllCerts]);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(RECRUITER_SUMMARY_TEXT);
    } catch {
      // Fallback ignored
    }
    audioSynth.play('click');
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2000);
  };

  const currentSlide = PRESENTATION_STEPS[presStep];

  return (
    <div id="recruiter-mode-shell" role="region" aria-label="Recruiter Mode Dashboard" className="min-h-screen bg-background text-on-background">
      {/* Sticky Recruiter Top Bar */}
      <header className="sticky top-0 z-40 bg-surface-dim/92 backdrop-blur-xl border-b border-outline-variant px-4 sm:px-6 md:px-page-margin py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_rgba(76,215,246,0.85)]" />
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-tight">
                RECRUITER ACCESS // GMKXCODE
              </span>
              <span className="font-label text-label-sm text-primary">
                FAST HIRING EVALUATION &amp; VERIFIED DOSSIER
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                audioSynth.play('modal');
                setPresStep(0);
                setPresOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-[#A3E635]/50 electric-lime-text hover:bg-[#A3E635]/15 font-label text-label-sm transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">slideshow</span>
              <span>Start Presentation</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.play('modal');
                setSummaryOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:scale-105 transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">summarize</span>
              <span>GENERATE RECRUITER SUMMARY</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.play('nav');
                onOpenLab();
              }}
              className="project-lab-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-on-surface font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md text-secondary" aria-hidden="true">science</span>
              <span>Project Lab</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.play('nav');
                onBackToPortfolio();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_back</span>
              <span>Back to Main Portfolio</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-page-margin py-10 pb-28 flex flex-col gap-12">
        {/* Candidate Snapshot */}
        <section className="recruiter-card-3d rounded-xl bg-surface-container-low border border-primary/40 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-success/10 border border-success/40 text-success font-label text-label-sm">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span>AVAILABLE FOR ENTRY-LEVEL SOFTWARE, PYTHON &amp; IT ROLES</span>
            </div>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
              Ghulam Mohammed Khan Asim
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              B.E. Information Technology candidate (LIET • Osmania University) combining Python machine learning pipelines, JavaScript/React frontend engineering, and verified Azure/AWS/Cybersecurity coursework.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 font-mono text-label-sm text-primary">
              <span>gmkasim.official@gmail.com</span>
              <span className="text-outline">•</span>
              <span>Hyderabad, India</span>
              <span className="text-outline">•</span>
              <span>github.com/khanxstack</span>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            {[
              { label: 'PROJECTS', val: '6 Featured', accent: 'text-primary' },
              { label: 'INTERNSHIPS', val: '4 Tracks', accent: 'electric-lime-text' },
              { label: 'CREDENTIALS', val: '20 Verified', accent: 'text-secondary' },
              { label: 'EXPO HONOR', val: '3rd Prize', accent: 'text-tertiary' },
            ].map((k) => (
              <div
                key={k.label}
                className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-1"
              >
                <span className="font-label text-label-sm text-outline">{k.label}</span>
                <span className={`font-headline text-title-lg ${k.accent}`}>{k.val}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Skills Evaluation Matrix */}
        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-label text-label-sm text-primary">TECHNICAL SCREENING</span>
              <h2 className="font-headline text-headline-md text-on-surface">Verified Skills Matrix</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['All', 'Project-Applied', 'Learning & Coursework'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSkillFilter(f)}
                  className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                    skillFilter === f
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary/60'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSkills.map((sk) => (
              <div
                key={sk.id}
                className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline text-body-lg text-on-surface">{sk.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full border font-label text-label-sm shrink-0 ${
                      sk.depth === 'Project-Applied'
                        ? 'electric-lime-border electric-lime-text'
                        : 'border-primary/40 text-primary'
                    }`}
                  >
                    {sk.depth === 'Project-Applied' ? 'Applied' : 'Coursework'}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">{sk.context}</p>
              </div>
            ))}
          </div>
        </section>

        {/* All 6 Projects */}
        <section className="flex flex-col gap-5">
          <div>
            <span className="font-label text-label-sm text-primary">PORTFOLIO PROOF</span>
            <h2 className="font-headline text-headline-md text-on-surface">Featured &amp; Repository Projects (6)</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROJECTS.map((proj) => (
              <div
                key={proj.id}
                className="recruiter-card-3d rounded-xl bg-surface-container-low border border-outline-variant hover:border-primary/60 p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="rounded-md overflow-hidden aspect-video border border-outline-variant bg-surface-container-lowest">
                    <ProjectImage
                      src={proj.image}
                      alt={proj.imageAlt}
                      title={proj.title}
                      category={proj.cardCategory}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-primary">{proj.category}</span>
                    <span className="font-mono text-label-sm text-outline">{proj.status}</span>
                  </div>
                  <h3 className="font-headline text-title-lg text-on-surface">{proj.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{proj.desc}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline-variant/60">
                  <button
                    type="button"
                    onClick={() => onSelectProject(proj)}
                    className="px-3.5 py-1.5 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface hover:text-primary font-label text-label-sm cursor-pointer"
                  >
                    Inspect Details
                  </button>
                  <div className="flex items-center gap-2">
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        GitHub
                      </a>
                    )}
                    {proj.demoUrl && (
                      <a
                        href={proj.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm electric-lime-text hover:underline"
                      >
                        Demo
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Internships & Education */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div>
              <span className="font-label text-label-sm text-primary">EXPERIENCE TIMELINE</span>
              <h2 className="font-headline text-headline-md text-on-surface">Internships (4)</h2>
            </div>
            <div className="flex flex-col gap-3">
              {CAREER_INTERNSHIPS.map((intern) => (
                <div
                  key={intern.id}
                  className="p-4 rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-headline text-body-lg text-on-surface">
                      {intern.role} — <span className="text-primary">{intern.organization}</span>
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full border border-primary/40 text-primary font-label text-label-sm">
                      {intern.status}
                    </span>
                  </div>
                  <p className="font-mono text-label-sm text-outline">
                    {intern.duration} • {intern.period} • {intern.mode}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div>
              <span className="font-label text-label-sm text-secondary">ACADEMIC &amp; CV</span>
              <h2 className="font-headline text-headline-md text-on-surface">Education &amp; Resume Center</h2>
            </div>

            {CAREER_ACADEMIC.map((acad) => (
              <div
                key={acad.id}
                className="p-5 rounded-xl bg-surface-container-low border border-secondary/40 flex flex-col gap-2"
              >
                <h3 className="font-headline text-title-lg text-on-surface">{acad.degree}</h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {acad.institution} ({acad.affiliation})
                </p>
                <p className="font-label text-label-sm text-secondary">{acad.achievement}</p>
              </div>
            ))}

            <div className="p-5 rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-3">
              <span className="font-label text-label-sm text-primary">CURRICULUM VITAE ACTIONS</span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenPreview({ kind: 'resume' })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">visibility</span>
                  <span>Preview CV</span>
                </button>
                <button
                  type="button"
                  onClick={downloadResumeTextFile}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface font-label text-label-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">download</span>
                  <span>Download Summary</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenContact('Recruiter / Hiring Inquiry')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-[#A3E635]/50 electric-lime-text font-label text-label-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">mail</span>
                  <span>Schedule Interview</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Credentials Matrix */}
        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-label text-label-sm text-primary">VERIFIED CERTIFICATIONS</span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Credentials Matrix ({CERTIFICATES_DATA.length} Total)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Cloud & Networking', 'AI & Machine Learning', 'Cybersecurity', 'Workshops & Achievements'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCertCategory(cat)}
                    className={`px-3 py-1 rounded-full border font-label text-label-sm cursor-pointer ${
                      certCategory === cat
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low border-outline-variant text-on-surface-variant'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => setShowAllCerts((s) => !s)}
                className="px-3.5 py-1 rounded-full border border-[#A3E635]/50 electric-lime-text font-label text-label-sm cursor-pointer"
              >
                {showAllCerts ? 'Show Compact (6)' : 'Show All 20'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCerts.map((cert) => (
              <div
                key={cert.id}
                className="p-4 rounded-xl bg-surface-container-low border border-outline-variant flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="font-label text-label-sm text-primary">{cert.issuer}</span>
                  <h3 className="font-headline text-body-lg text-on-surface mt-0.5">{cert.title}</h3>
                  <span className="font-mono text-label-sm text-outline block mt-1">{cert.date}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/50">
                  <button
                    type="button"
                    onClick={() => onOpenPreview({ kind: 'certificate', cert })}
                    className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Preview Certificate
                  </button>
                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm electric-lime-text hover:underline"
                    >
                      Verify Online
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* One-Click Recruiter Summary Modal */}
      {summaryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Recruiter Executive Summary"
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-surface-dim/85 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSummaryOpen(false);
          }}
        >
          <div className="bg-surface-container border border-primary/50 rounded-xl p-6 sm:p-8 max-w-3xl w-full max-h-[90dvh] flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-3">
              <div>
                <span className="font-label text-label-sm text-primary">ATS-READY BRIEF</span>
                <h3 className="font-headline text-headline-md text-on-surface">
                  Recruiter Executive Summary
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSummaryOpen(false)}
                aria-label="Close summary"
                className="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>

            <pre className="flex-1 overflow-auto p-4 rounded-lg bg-surface-container-lowest border border-outline-variant font-mono text-label-md text-on-surface-variant whitespace-pre-wrap leading-relaxed">
              {RECRUITER_SUMMARY_TEXT}
            </pre>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary font-label text-label-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">print</span>
                <span>Print / Save PDF</span>
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">content_copy</span>
                <span>{copiedSummary ? 'Copied Summary!' : 'Copy Summary'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8-Step Recruiter Presentation Mode Overlay */}
      {presOpen && (
        <div
          id="recruiter-presentation-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Recruiter Presentation Mode"
          className="fixed inset-0 z-[100] bg-surface-dim/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8 overflow-y-auto"
        >
          <div className="max-w-5xl w-full mx-auto flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-label text-label-md text-primary">
                GUIDED BRIEFING // STEP {presStep + 1} OF {PRESENTATION_STEPS.length}
              </span>
              <button
                type="button"
                onClick={() => setPresOpen(false)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary font-label text-label-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">close</span>
                <span>Exit Presentation</span>
              </button>
            </div>

            <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
              <div
                id="rec-pres-progress"
                className="h-full bg-gradient-to-r from-primary to-[#A3E635] transition-all duration-300"
                style={{ width: `${((presStep + 1) / PRESENTATION_STEPS.length) * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESENTATION_STEPS.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPresStep(idx)}
                  className={`px-3 py-1 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                    idx === presStep
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary/50'
                  }`}
                >
                  {idx + 1}. {st.title}
                </button>
              ))}
            </div>
          </div>

          <div className="max-w-4xl w-full mx-auto my-auto py-8">
            <div className="rounded-2xl bg-surface-container-low border border-primary/45 p-6 sm:p-10 shadow-2xl flex flex-col gap-5">
              <span className="font-label text-label-md electric-lime-text">{currentSlide.eyebrow}</span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                {currentSlide.headline}
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant">{currentSlide.summary}</p>
              <div className="flex flex-col gap-2.5 pt-3 border-t border-outline-variant/60">
                {currentSlide.highlights.map((h) => (
                  <div key={h} className="flex items-start gap-2.5 font-body text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-primary mt-0.5" aria-hidden="true">
                      check_circle
                    </span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={presStep === 0}
              onClick={() => setPresStep((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary disabled:opacity-40 font-label text-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_back</span>
              <span>Previous</span>
            </button>

            {presStep < PRESENTATION_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setPresStep((p) => p + 1)}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
              >
                <span>Next Slide</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_forward</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPresOpen(false);
                  setSummaryOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full electric-lime-btn font-label text-label-md cursor-pointer"
              >
                <span>Generate Recruiter Summary</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">summarize</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
