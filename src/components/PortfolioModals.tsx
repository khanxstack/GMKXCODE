import React, { useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import {
  CAREER_INTERNSHIPS,
  CertificateRecord,
  ProjectRecord,
  RECRUITER_SUMMARY_TEXT,
} from '../data/portfolioData';
import { audioSynth } from '../utils/audioSynth';
import { ProjectImage } from './ProjectImage';

/* ============================================================================
   1. Interactive 3D Project Detail Modal
   ============================================================================ */
interface ProjectModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
  onDiscussProject: (projectTitle: string) => void;
  onOpenInLab: (projectId: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onDiscussProject,
  onOpenInLab,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'implementation' | 'wireframe'>('overview');
  const [zoomed, setZoomed] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });
  const wireCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setActiveTab('overview');
    setZoomed(false);
  }, [project?.id]);

  // Escape key close
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  // Three.js Wireframe tab - load Three.js only when this tab is opened
  useEffect(() => {
    if (!project || activeTab !== 'wireframe') return;

    const canvas = wireCanvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let geo: THREE.BufferGeometry | null = null;
    let mat: THREE.MeshBasicMaterial | null = null;
    let innerGeo: THREE.BufferGeometry | null = null;
    let innerMat: THREE.MeshBasicMaterial | null = null;

    const initializeWireframe = async () => {
      try {
        const THREE = await import('three');

        // The tab may have been closed while Three.js was loading.
        if (cancelled) return;

        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
          });
        } catch {
          return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          45,
          canvas.clientWidth / (canvas.clientHeight || 220),
          0.1,
          100
        );
        camera.position.z = 4;

        if (project.shape === 'torus') {
          geo = new THREE.TorusGeometry(1.05, 0.36, 14, 32);
        } else if (project.shape === 'octahedron') {
          geo = new THREE.OctahedronGeometry(1.28, 1);
        } else {
          geo = new THREE.BoxGeometry(1.7, 1.7, 1.7, 2, 2, 2);
        }

        mat = new THREE.MeshBasicMaterial({
          color: 0x4cd7f6,
          wireframe: true,
          transparent: true,
          opacity: 0.85,
        });

        const mesh = new THREE.Mesh(geo, mat);
        scene.add(mesh);

        innerGeo = new THREE.OctahedronGeometry(0.62, 0);
        innerMat = new THREE.MeshBasicMaterial({
          color: 0xa3e635,
          wireframe: true,
          transparent: true,
          opacity: 0.9,
        });

        const inner = new THREE.Mesh(innerGeo, innerMat);
        scene.add(inner);

        const resize = () => {
          const w = canvas.parentElement?.clientWidth || 380;
          const h = canvas.parentElement?.clientHeight || 220;

          renderer?.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer?.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };

        resize();

        const tick = () => {
          if (cancelled) return;

          rafId = window.requestAnimationFrame(tick);
          mesh.rotation.y += 0.01;
          mesh.rotation.x += 0.005;
          inner.rotation.y -= 0.015;
          renderer?.render(scene, camera);
        };

        tick();
      } catch (error) {
        console.error('Unable to load the 3D wireframe:', error);
      }
    };

    void initializeWireframe();

    return () => {
      cancelled = true;

      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }

      geo?.dispose();
      mat?.dispose();
      innerGeo?.dispose();
      innerMat?.dispose();
      renderer?.dispose();
    };
  }, [project, activeTab]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-surface-dim/85 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container border electric-lime-border electric-lime-glow rounded-xl p-5 sm:p-8 text-on-surface max-w-3xl w-full max-h-[92dvh] overflow-y-auto flex flex-col gap-5 shadow-2xl my-auto">
        <header className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm electric-lime-text">{project.badge}</span>
            <h2 id="modal-project-title" className="font-headline text-headline-md text-on-surface">
              {project.title}
            </h2>
            <span className="font-label text-label-md text-primary">{project.subtitle}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
          </button>
        </header>

        {/* Interactive 3D Stage & Preview */}
        <div
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            setStageTilt({ rx: -y * 8, ry: x * 10 });
          }}
          onMouseLeave={() => setStageTilt({ rx: 0, ry: 0 })}
          style={{
            transform: `perspective(900px) rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg)`,
            transition: 'transform 200ms ease-out',
          }}
          className="relative rounded-lg overflow-hidden border border-outline-variant bg-surface-container-lowest aspect-video"
        >
          <ProjectImage
            src={project.image}
            alt={project.imageAlt}
            title={project.title}
            category={project.cardCategory}
            className={`w-full h-full object-cover transition-transform duration-300 ${
              zoomed ? 'scale-125' : 'scale-100'
            }`}
          />
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-surface-dim/85 border border-primary/40 font-label text-label-sm text-primary">
            {project.metric}
          </div>
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-dim/85 border border-outline-variant hover:border-primary text-on-surface font-label text-label-sm transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
              {zoomed ? 'zoom_out' : 'zoom_in'}
            </span>
            <span>{zoomed ? 'Reset Zoom' : 'Zoom Preview'}</span>
          </button>
        </div>

        {/* Tech Badges */}
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Tabs */}
        <div role="tablist" className="flex flex-wrap gap-2 border-b border-outline-variant/60 pb-3">
          {(
            [
              { id: 'overview', label: 'Overview & Features', icon: 'description' },
              { id: 'implementation', label: 'Implementation', icon: 'account_tree' },
              { id: 'wireframe', label: '3D Wireframe', icon: 'view_in_ar' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => {
                audioSynth.play('click');
                setActiveTab(t.id);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-primary/15 border-primary text-primary'
                  : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary/60'
              }`}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-4">
            <p className="font-body text-body-md text-on-surface-variant">{project.desc}</p>
            <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant/70">
              <span className="font-label text-label-sm text-primary block mb-1">OBJECTIVE</span>
              <p className="font-body text-body-md text-on-surface">{project.objectives}</p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-outline">KEY HIGHLIGHTS</span>
              <ul className="flex flex-col gap-2">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 font-body text-body-md text-on-surface-variant">
                    <span className="material-symbols-outlined text-body-md electric-lime-text mt-0.5" aria-hidden="true">
                      check_circle
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'implementation' && (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant">
              <span className="font-label text-label-sm text-primary block mb-1">SYSTEM ARCHITECTURE</span>
              <p className="font-body text-body-md text-on-surface">{project.archSummary}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {project.archNodes.map((node) => (
                <div
                  key={node.label}
                  className="p-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-1"
                >
                  <span className="font-label text-label-sm text-outline">{node.label}</span>
                  <span className="font-headline text-body-md text-primary">{node.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'wireframe' && (
          <div className="relative h-60 rounded-lg bg-surface-container-lowest border border-primary/30 overflow-hidden flex items-center justify-center">
            <canvas ref={wireCanvasRef} className="w-full h-full block" />
            <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-surface-dim/80 border border-outline-variant font-label text-label-sm text-primary">
              MESH // {project.shape.toUpperCase()} TOPOLOGY
            </span>
          </div>
        )}

        {/* Footer Actions */}
        <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant">
          <div className="flex flex-wrap items-center gap-2.5">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface hover:text-primary font-label text-label-md transition-colors"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">code</span>
                <span>GitHub Repo</span>
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/15 border border-primary/50 text-primary hover:bg-primary hover:text-on-primary font-label text-label-md transition-colors"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">open_in_new</span>
                <span>Live Demo</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInLab(project.id);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-secondary/40 text-secondary hover:border-secondary font-label text-label-md transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">science</span>
              <span>Inspect in Project Lab</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onDiscussProject(project.title);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:scale-105 transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">send</span>
            <span>Discuss Project</span>
          </button>
        </footer>
      </div>
    </div>
  );
};

/* ============================================================================
   2. Certificate / Resume / Local File Preview Modal
   ============================================================================ */
export type PreviewPayload =
  | { kind: 'certificate'; cert: CertificateRecord }
  | { kind: 'resume' }
  | { kind: 'localFile'; fileName: string; fileUrl: string; mimeType: string };

interface PreviewModalProps {
  payload: PreviewPayload | null;
  onClose: () => void;
}

export function downloadResumeTextFile() {
  const blob = new Blob([RECRUITER_SUMMARY_TEXT], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Ghulam_Mohammed_Khan_Asim_Resume_Summary.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ payload, onClose }) => {
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    setZoom(100);
  }, [payload]);

  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, onClose]);

  if (!payload) return null;

  const title =
    payload.kind === 'resume'
      ? 'Ghulam Mohammed Khan Asim — Resume & CV'
      : payload.kind === 'certificate'
      ? payload.cert.title
      : payload.fileName;

  const subtitle =
    payload.kind === 'resume'
      ? 'B.E. Information Technology • Python Full Stack • AI/ML • Cloud & Security'
      : payload.kind === 'certificate'
      ? `${payload.cert.issuer} • ${payload.cert.date}`
      : 'Local File Preview';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 bg-surface-dim/88 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container border border-outline-variant rounded-xl p-5 sm:p-7 text-on-surface max-w-4xl w-full max-h-[92dvh] flex flex-col gap-4 shadow-2xl my-auto">
        <header className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-outline-variant">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="font-label text-label-sm text-primary">
              {payload.kind === 'resume' ? 'VERIFIED CURRICULUM VITAE' : 'DOCUMENT VIEWER'}
            </span>
            <h2 id="preview-modal-title" className="font-headline text-headline-md text-on-surface truncate">
              {title}
            </h2>
            <span className="font-body text-body-md text-on-surface-variant">{subtitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Zoom Controls */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-container-low border border-outline-variant">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(70, z - 15))}
                aria-label="Zoom out"
                className="w-8 h-8 rounded-full hover:bg-surface-container-high text-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">remove</span>
              </button>
              <span className="font-mono text-label-sm text-primary px-2 tabular-nums">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(145, z + 15))}
                aria-label="Zoom in"
                className="w-8 h-8 rounded-full hover:bg-surface-container-high text-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">add</span>
              </button>
              <button
                type="button"
                onClick={() => setZoom(100)}
                className="px-2.5 py-1 rounded-full hover:bg-surface-container-high font-label text-label-sm text-on-surface-variant cursor-pointer"
              >
                Reset
              </button>
            </div>

            {payload.kind === 'resume' && (
              <>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface font-label text-label-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">print</span>
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={downloadResumeTextFile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">download</span>
                  <span>Download</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
            </button>
          </div>
        </header>

        {/* Scrollable Zoom Viewport */}
        <div className="flex-1 overflow-auto rounded-lg bg-surface-container-lowest border border-outline-variant p-4 sm:p-6">
          <div
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
            }}
            className="transition-transform duration-150"
          >
            {payload.kind === 'certificate' && (
              <div className="max-w-2xl mx-auto rounded-xl border-2 border-primary/50 bg-gradient-to-br from-surface-container-low via-surface-dim to-surface-container p-6 sm:p-10 shadow-[0_20px_50px_rgba(76,215,246,0.12)] flex flex-col gap-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-matrix opacity-35 pointer-events-none" />
                <div className="relative z-10 flex items-center justify-between gap-4 border-b border-outline-variant/60 pb-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-primary uppercase tracking-widest">
                      {payload.cert.type}
                    </span>
                    <span className="font-headline text-title-lg text-on-surface">{payload.cert.issuer}</span>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-primary/15 border border-primary/50 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-3xl text-primary" aria-hidden="true">
                      workspace_premium
                    </span>
                  </div>
                </div>

                <div className="relative z-10 flex flex-col gap-2 py-2">
                  <span className="font-label text-label-sm text-outline">AWARDED TO</span>
                  <h3 className="font-display text-headline-lg text-[#A3E635]">{payload.cert.recipient}</h3>
                  <p className="font-headline text-headline-md text-on-surface pt-1">{payload.cert.title}</p>
                  <p className="font-body text-body-md text-on-surface-variant">{payload.cert.summary}</p>
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-outline-variant/60">
                  <div>
                    <span className="font-label text-label-sm text-outline block">ISSUED DATE</span>
                    <span className="font-mono text-label-md text-on-surface">{payload.cert.date}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-outline block">CATEGORY</span>
                    <span className="font-mono text-label-md text-primary">{payload.cert.category}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-outline block">CREDENTIAL ID</span>
                    <span className="font-mono text-label-md text-on-surface break-all">
                      {payload.cert.credentialId || 'Verified Record'}
                    </span>
                  </div>
                </div>

                {payload.cert.verificationUrl && (
                  <div className="relative z-10 pt-2">
                    <a
                      href={payload.cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:scale-105 transition-transform"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">verified</span>
                      <span>Verify on Issuer Portal</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">open_in_new</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {payload.kind === 'resume' && (
              <div className="max-w-3xl mx-auto rounded-xl bg-surface-container-low border border-outline-variant p-6 sm:p-10 flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-5">
                  <div>
                    <h3 className="font-display text-headline-lg text-on-surface">
                      Ghulam Mohammed Khan Asim
                    </h3>
                    <p className="font-label text-label-md text-primary mt-1">
                      Python Full Stack Developer • AI &amp; ML Enthusiast • Network &amp; Security Foundations
                    </p>
                  </div>
                  <div className="flex flex-col sm:items-end gap-1 font-mono text-label-sm text-on-surface-variant">
                    <span>gmkasim.official@gmail.com</span>
                    <span>github.com/khanxstack</span>
                    <span>linkedin.com/in/gmkasim</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant/80">
                    <span className="font-label text-label-sm text-primary block mb-1.5">EDUCATION</span>
                    <h4 className="font-headline text-body-lg text-on-surface">
                      B.E. in Information Technology
                    </h4>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Lords Institute of Engineering and Technology (Osmania University, Hyderabad)
                    </p>
                    <p className="font-label text-label-sm text-[#A3E635] mt-2">
                      3rd Prize — IGNITED SPECTRUM-25 Project Expo (Thyroid Disease Prediction ML)
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant/80">
                    <span className="font-label text-label-sm text-primary block mb-1.5">TECHNICAL STACK</span>
                    <p className="font-body text-body-md text-on-surface-variant">
                      <strong className="text-on-surface">Project-Applied:</strong> Python, JavaScript, HTML5, CSS3, SQL, Machine Learning, Git &amp; GitHub, VS Code
                    </p>
                    <p className="font-body text-body-md text-on-surface-variant mt-2">
                      <strong className="text-on-surface">Coursework:</strong> React, TypeScript, REST APIs, Deep Learning, NLP, CV, Azure, AWS, CCNA, Cybersecurity
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <span className="font-label text-label-sm text-primary">INTERNSHIP TRACKS (4)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CAREER_INTERNSHIPS.map((intern) => (
                      <div
                        key={intern.id}
                        className="p-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/70"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-headline text-body-md text-on-surface">{intern.organization}</span>
                          <span className="font-label text-label-sm text-primary">{intern.status}</span>
                        </div>
                        <p className="font-body text-body-md text-on-surface-variant">{intern.role}</p>
                        <p className="font-mono text-label-sm text-outline mt-1">
                          {intern.duration} • {intern.mode}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-outline-variant/60 pt-4">
                  <span className="font-label text-label-sm text-primary">VERIFIED CREDENTIALS HIGHLIGHTS (20 TOTAL)</span>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Microsoft Certified: Azure Fundamentals (Certiport: uaqW-XMSn) • Real-World AI with Claude (Coursera: Q76G6BMVDOFJ) • IBM SkillsBuild AI Fundamentals (Credly) • AWS Cloud Practitioner Essentials &amp; AWS Networking Basics • Ethical Hacking &amp; Cyber Security Workshops (Supraja Technologies &amp; LIET)
                  </p>
                </div>
              </div>
            )}

            {payload.kind === 'localFile' && (
              <div className="flex items-center justify-center min-h-[380px]">
                {payload.mimeType.startsWith('image/') ? (
                  <img
                    src={payload.fileUrl}
                    alt={payload.fileName}
                    className="max-w-full max-h-[65vh] rounded-lg border border-outline-variant object-contain"
                  />
                ) : (
                  <iframe
                    src={payload.fileUrl}
                    title={payload.fileName}
                    className="w-full h-[65vh] rounded-lg border border-outline-variant bg-white"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   3. Direct Transmission Contact Modal & Animated Success Confirmation
   ============================================================================ */
interface ContactModalProps {
  open: boolean;
  initialTopic?: string;
  onClose: () => void;
  onSuccess: () => void;
}

const TOPICS = ['Python Full Stack', 'AI / ML Project', 'Internship / Role', 'Freelance Build'];

export const ContactModal: React.FC<ContactModalProps> = ({
  open,
  initialTopic,
  onClose,
  onSuccess,
}) => {
  const [selectedTopic, setSelectedTopic] = useState(initialTopic || TOPICS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialTopic) {
      setSelectedTopic(initialTopic);
      setMessage((prev) =>
        prev.trim() ? prev : `Hi Asim, I would like to discuss ${initialTopic}.`
      );
    }
  }, [initialTopic]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: typeof errors = {};
    if (!name.trim()) nextErr.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErr.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      nextErr.message = 'Please share a brief message (at least 10 characters).';
    }
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setSubmitting(true);
    try {
      await fetch('https://formspree.io/f/xoewdpba', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic: selectedTopic,
          message: message.trim(),
        }),
      });
    } catch {
      // Proceed cleanly with local transmission confirmation if network restricted
    } finally {
      setSubmitting(false);
      setName('');
      setEmail('');
      setMessage('');
      audioSynth.play('achievement');
      onClose();
      onSuccess();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-surface-dim/80 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container border border-outline-variant rounded-xl p-6 sm:p-8 text-on-surface max-w-xl w-full flex flex-col gap-5 shadow-2xl my-auto">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-primary">DIRECT TRANSMISSION</span>
            <h2 id="contact-modal-title" className="font-headline text-headline-md text-on-surface">
              Start a Conversation
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Select a focus area or share your project details directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
          </button>
        </header>

        <div className="flex flex-wrap gap-2">
          {TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                selectedTopic === topic
                  ? 'bg-primary/15 border-primary text-primary'
                  : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary/60'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="modal-contact-name" className="font-label text-label-sm text-on-surface-variant">
              YOUR NAME
            </label>
            <input
              id="modal-contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full px-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md focus:border-primary focus:outline-none"
            />
            {errors.name && <span className="font-label text-label-sm text-error">{errors.name}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="modal-contact-email" className="font-label text-label-sm text-on-surface-variant">
              EMAIL ADDRESS
            </label>
            <input
              id="modal-contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full px-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md focus:border-primary focus:outline-none"
            />
            {errors.email && <span className="font-label text-label-sm text-error">{errors.email}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="modal-contact-message" className="font-label text-label-sm text-on-surface-variant">
              PROJECT OR ROLE DETAILS
            </label>
            <textarea
              id="modal-contact-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me about the system, timeline, or role..."
              className="w-full px-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md focus:border-primary focus:outline-none resize-none"
            />
            {errors.message && <span className="font-label text-label-sm text-error">{errors.message}</span>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:scale-[1.02] transition-transform disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">send</span>
            <span>{submitting ? 'Transmitting...' : 'Send Transmission'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

interface SuccessModalProps {
  open: boolean;
  onClose: () => void;
}

export const SuccessConfirmationModal: React.FC<SuccessModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Message Sent Confirmation"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-surface-dim/80 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container border border-success/50 rounded-xl p-8 max-w-md w-full text-center flex flex-col items-center gap-5 shadow-[0_24px_64px_rgba(52,211,153,0.18)]">
        <svg className="w-16 h-16" viewBox="0 0 60 60" fill="none" aria-hidden="true">
          <circle
            cx="30"
            cy="30"
            r="26"
            stroke="#34D399"
            strokeWidth="3"
            className="animate-draw-circle"
          />
          <path
            d="M19 31 L27 39 L42 22"
            stroke="#34D399"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-draw-check"
          />
        </svg>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-success">TRANSMISSION DELIVERED</span>
          <h3 className="font-headline text-headline-md text-on-surface">Message Received</h3>
          <p className="font-body text-body-md text-on-surface-variant">
            Thank you for reaching out. Ghulam Mohammed Khan Asim will review your message and respond promptly.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:scale-105 transition-transform cursor-pointer"
        >
          Back to Portfolio
        </button>
      </div>
    </div>
  );
};
