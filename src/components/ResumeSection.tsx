import { RESUME_CONFIG } from '../data/portfolioData';
import { generateResumePdfBytes } from '../utils/pdfEngine';

interface ResumeSectionProps {
  onOpenResume: () => void;
}

export function ResumeSection({ onOpenResume }: ResumeSectionProps) {
  const handleDownloadResume = () => {
    const bytes = generateResumePdfBytes();
    const blob = new Blob([bytes.slice().buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = RESUME_CONFIG.downloadFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  return (
    <section id="resume" className="py-16 md:py-section flex flex-col gap-10">
      <div className="bg-surface-container-low border border-outline-variant rounded-xl p-gutter-lg md:p-10 flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-label text-label-md electric-lime-text">CURRICULUM VITAE // VERIFIED SUMMARY</span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">Resume &amp; CV</h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Information Technology undergraduate at Lords Institute of Engineering and Technology (Osmania University,
              Hyderabad) focused on Python Full Stack Development, Artificial Intelligence &amp; Machine Learning, Cloud
              &amp; Networking, and Cybersecurity.
            </p>
          </div>

          <div className="flex flex-col gap-3 shrink-0 lg:items-end">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                id="view-resume-btn"
                onClick={onOpenResume}
                data-magnetic="true"
                data-cursor-label="PREVIEW"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-body text-label-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  visibility
                </span>
                <span>View Resume</span>
              </button>

              <button
                type="button"
                id="download-resume-btn"
                onClick={handleDownloadResume}
                data-magnetic="true"
                data-cursor-label="SAVE PDF"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface-container-high text-on-surface border border-primary font-body text-label-lg transition-all duration-200 hover:scale-105 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-title-lg text-primary" aria-hidden="true">
                  download
                </span>
                <span id="download-resume-label">Download Resume</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              <span className="material-symbols-outlined text-body-md electric-lime-text" aria-hidden="true">
                check_circle
              </span>
              <span id="resume-file-status" className="font-label text-label-sm text-on-surface-variant">
                {RESUME_CONFIG.downloadFilename} • Verified PDF Ready
              </span>
            </div>
          </div>
        </div>

        {/* Verified Resume Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-6 border-t border-outline-variant/60">
          <div className="group p-5 rounded-lg bg-surface-container-lowest border border-outline-variant hover:border-primary/60 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(76,215,246,0.08)] transition-all duration-300 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span
                className="material-symbols-outlined text-title-lg transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              >
                school
              </span>
              <span className="font-label text-label-sm">EDUCATION</span>
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">B.E. in Information Technology</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Lords Institute of Engineering and Technology (Osmania University, Hyderabad). Third Prize at IGNITED
              SPECTRUM-25 Project Expo.
            </p>
          </div>

          <div className="group p-5 rounded-lg bg-surface-container-lowest border border-outline-variant hover:border-primary/60 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(76,215,246,0.08)] transition-all duration-300 flex flex-col gap-2">
            <div className="flex items-center gap-2 electric-lime-text">
              <span
                className="material-symbols-outlined text-title-lg transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              >
                work_outline
              </span>
              <span className="font-label text-label-sm">INTERNSHIPS</span>
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">4 Verified Tracks</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Saiket Systems (Front-End, In Progress), Internmo (Full Stack, In Progress), Acmegrade Pvt. Ltd. (Web Dev,
              Offer Received), and Sysslan IT Solutions (Virtual Intern).
            </p>
          </div>

          <div className="group p-5 rounded-lg bg-surface-container-lowest border border-outline-variant hover:border-primary/60 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(76,215,246,0.08)] transition-all duration-300 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-secondary">
              <span
                className="material-symbols-outlined text-title-lg transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              >
                rocket_launch
              </span>
              <span className="font-label text-label-sm">VERIFIED PROJECTS</span>
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">4 Built Systems</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Quiz Application, Snake Game, Pennywise – Smart Expense Tracker, and Thyroid Disease Prediction Using
              Machine Learning.
            </p>
          </div>

          <div className="group p-5 rounded-lg bg-surface-container-lowest border border-outline-variant hover:border-primary/60 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(76,215,246,0.08)] transition-all duration-300 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span
                className="material-symbols-outlined text-title-lg transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              >
                verified
              </span>
              <span className="font-label text-label-sm">CERTIFICATIONS</span>
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">20 Verified Records</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Microsoft Certified: Azure Fundamentals, Coursera Real-World AI with Claude, IBM SkillsBuild AI
              Fundamentals, AWS courses, and Cybersecurity workshops.
            </p>
          </div>

          <div className="group p-5 rounded-lg bg-surface-container-lowest border border-outline-variant hover:border-primary/60 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(76,215,246,0.08)] transition-all duration-300 flex flex-col gap-2 md:col-span-2">
            <div className="flex items-center gap-2 electric-lime-text">
              <span
                className="material-symbols-outlined text-title-lg transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              >
                terminal
              </span>
              <span className="font-label text-label-sm">TECHNICAL SKILLS</span>
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">Core Stack &amp; Foundations</h3>
            <p className="font-body text-body-md text-on-surface-variant text-balance">
              Python, JavaScript, C, HTML5, CSS3, React, TypeScript, SQL, REST API fundamentals, AI &amp; Machine
              Learning, Microsoft Azure, AWS, Computer Networking, Cybersecurity fundamentals, Git &amp; GitHub, and VS
              Code.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
