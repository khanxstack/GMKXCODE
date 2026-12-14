import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onDiscussProject: (projectTitle: string) => void;
}

type ModalTab = 'overview' | 'architecture' | 'wireframe';

export function ProjectModal({ project, onClose, onDiscussProject }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [isZoomed, setIsZoomed] = useState(false);
  const [imgError, setImgError] = useState(false);

  const targetRotRef = useRef({ x: 0.25, y: 0.4 });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      setActiveTab('overview');
      setIsZoomed(false);
      setImgError(false);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  // 3D Wireframe Renderer when Wireframe Tab is Active
  useEffect(() => {
    if (!project || activeTab !== 'wireframe') return;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || reduced) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      const w = stage?.clientWidth || 560;
      const h = stage?.clientHeight || 315;
      renderer.setSize(w, h, false);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
      camera.position.z = 4.2;

      let geo: THREE.BufferGeometry;
      if (project.shape === 'box') {
        geo = new THREE.BoxGeometry(1.75, 1.75, 1.75, 2, 2, 2);
      } else if (project.shape === 'torus') {
        geo = new THREE.TorusKnotGeometry(1.0, 0.32, 64, 10);
      } else {
        geo = new THREE.IcosahedronGeometry(1.45, 1);
      }
      const mat = new THREE.MeshBasicMaterial({
        color: 0x4cd7f6,
        wireframe: true,
        transparent: true,
        opacity: 0.78,
      });
      const mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);

      const innerGeo = new THREE.OctahedronGeometry(0.65, 0);
      const innerMat = new THREE.MeshBasicMaterial({
        color: 0xa3e635,
        wireframe: true,
        transparent: true,
        opacity: 0.85,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      scene.add(innerMesh);

      const tick = () => {
        if (!renderer) return;
        mesh.rotation.y += (targetRotRef.current.y - mesh.rotation.y) * 0.06 + 0.004;
        mesh.rotation.x += (targetRotRef.current.x - mesh.rotation.x) * 0.06 + 0.002;
        innerMesh.rotation.y -= 0.01;
        innerMesh.rotation.x += 0.006;
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(rafId);
        geo.dispose();
        mat.dispose();
        innerGeo.dispose();
        innerMat.dispose();
        renderer?.dispose();
      };
    } catch {
      // WebGL fallback
    }
  }, [project, activeTab]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (spotlightRef.current) {
      spotlightRef.current.style.setProperty('--mx', `${x}px`);
      spotlightRef.current.style.setProperty('--my', `${y}px`);
      spotlightRef.current.style.opacity = '1';
    }
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;
    targetRotRef.current = { x: ny * 1.8, y: nx * 2.4 };
    stage.style.transform = `perspective(1000px) rotateX(${ny * -8}deg) rotateY(${nx * 8}deg)`;
  };

  const handleStageMouseLeave = () => {
    if (spotlightRef.current) spotlightRef.current.style.opacity = '0';
    if (stageRef.current) {
      stageRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    }
  };

  return (
    <dialog
      id="project-modal"
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="modal-project-title"
      aria-describedby="modal-project-subtitle modal-project-body"
      className="bg-surface-container border electric-lime-border electric-lime-glow rounded-xl p-gutter-lg md:p-gutter-xl text-on-surface max-w-3xl w-[calc(100%-1.5rem)] sm:w-full"
    >
      {project && (
        <>
          <header className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
            <div className="flex flex-col gap-1">
              <span id="modal-project-badge" className="font-label text-label-sm electric-lime-text">
                {project.badge}
              </span>
              <h2 id="modal-project-title" className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface">
                {project.title}
              </h2>
              <p id="modal-project-subtitle" className="font-label text-label-md text-primary">
                {project.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          <div id="modal-project-body" className="py-5 flex flex-col gap-5">
            {/* Interactive 3D Preview Stage */}
            <div
              id="modal-3d-stage"
              ref={stageRef}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              className="relative rounded-lg overflow-hidden border border-outline-variant aspect-video bg-surface-container-lowest transition-transform duration-200 ease-out flex items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div id="modal-3d-spotlight" ref={spotlightRef} className="project-card-spotlight" />
              {!imgError ? (
                <img
                  id="modal-project-img"
                  src={project.image}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                    isZoomed ? 'scale-125' : ''
                  } ${activeTab === 'wireframe' ? 'opacity-20' : ''}`}
                />
              ) : (
                <div
                  className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-container-low to-surface-container-lowest ${
                    activeTab === 'wireframe' ? 'opacity-20' : ''
                  }`}
                >
                  <span className="material-symbols-outlined text-display-md text-primary" aria-hidden="true">
                    deployed_code
                  </span>
                  <span className="font-headline text-title-lg text-on-surface">{project.title}</span>
                </div>
              )}

              <canvas
                id="modal-3d-canvas"
                ref={canvasRef}
                className={`absolute inset-0 w-full h-full ${activeTab === 'wireframe' ? '' : 'hidden'}`}
              />

              <div className="absolute top-3 right-3 z-10">
                <button
                  id="modal-zoom-btn"
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  aria-pressed={isZoomed}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-dim/85 border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {isZoomed ? 'zoom_out' : 'zoom_in'}
                  </span>
                  <span id="modal-zoom-label">{isZoomed ? 'Reset Zoom' : 'Zoom Preview'}</span>
                </button>
              </div>

              <div
                className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
                style={{ transform: 'translateZ(24px)' }}
              >
                <span
                  id="modal-3d-metric"
                  className="px-3 py-1 rounded-full bg-surface-dim/85 border electric-lime-border font-label text-label-sm electric-lime-text"
                >
                  {project.metric}
                </span>
                <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-surface-dim/85 border border-outline-variant font-label text-label-sm text-on-surface-variant">
                  MOVE POINTER TO TILT
                </span>
              </div>
            </div>

            {/* Animated Technology Badges */}
            <div id="modal-tech-badges" className="flex flex-wrap items-center gap-2">
              {project.technologies.map((tech, idx) => (
                <span
                  key={tech}
                  className="tech-badge-anim px-3 py-1 rounded-full bg-surface-container-low border electric-lime-border font-label text-label-sm electric-lime-text"
                  style={{ animationDelay: `${idx * 45}ms` }}
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Interactive View Switcher */}
            <div role="tablist" aria-label="Project details view" className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'overview', label: 'Overview & Features' },
                  { id: 'architecture', label: 'Implementation' },
                  { id: 'wireframe', label: '3D Wireframe' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`modal-tab-btn px-4 py-1.5 rounded-full border font-label text-label-md transition-colors ${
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

            {/* Tab Panel: Overview & Features */}
            {activeTab === 'overview' && (
              <div id="modal-panel-overview" className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-primary">OVERVIEW</span>
                    <p id="modal-project-desc" className="font-body text-body-md text-on-surface-variant">
                      {project.desc}
                    </p>
                  </div>
                  <div className="p-4 rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-1.5">
                    <span className="font-label text-label-sm electric-lime-text">OBJECTIVES</span>
                    <p id="modal-project-objectives" className="font-body text-body-md text-on-surface-variant">
                      {project.objectives}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-outline">KEY FEATURES</span>
                  <ul id="modal-project-highlights" className="flex flex-col gap-2 font-body text-body-md text-on-surface">
                    {project.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="material-symbols-outlined electric-lime-text text-body-md mt-0.5" aria-hidden="true">
                          check_small
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Tab Panel: Implementation */}
            {activeTab === 'architecture' && (
              <div id="modal-panel-architecture" className="flex flex-col gap-4">
                <p id="modal-arch-summary" className="font-body text-body-md text-on-surface-variant">
                  {project.archSummary}
                </p>
                <div id="modal-arch-grid" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {project.archNodes.map((n) => (
                    <div
                      key={n.label}
                      className="p-3.5 rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-1"
                    >
                      <span className="font-label text-label-sm text-primary">{n.label}</span>
                      <span className="font-headline text-label-lg text-on-surface">{n.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab Panel: 3D Wireframe */}
            {activeTab === 'wireframe' && (
              <div id="modal-panel-wireframe" className="flex flex-col gap-2">
                <p id="modal-wireframe-caption" className="font-body text-body-md text-on-surface-variant">
                  Interactive Three.js geometry rendered above. Move your pointer across the 3D stage to inspect the
                  wireframe mesh in real time.
                </p>
              </div>
            )}
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant">
            <div className="flex flex-wrap items-center gap-2.5">
              {project.githubUrl && (
                <a
                  id="modal-github-link"
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-body text-label-lg hover:border-primary hover:text-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    code
                  </span>
                  <span>GitHub</span>
                </a>
              )}
              {project.demoUrl && (
                <a
                  id="modal-demo-link"
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-high text-on-surface border electric-lime-border font-body text-label-lg electric-lime-text transition-colors"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    open_in_new
                  </span>
                  <span>Live Demo</span>
                </a>
              )}
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-body text-label-lg hover:border-primary transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onDiscussProject(project.title)}
                className="electric-lime-btn px-6 py-2.5 rounded-full font-body text-label-lg hover:scale-105 transition-transform"
              >
                Discuss Project
              </button>
            </div>
          </footer>
        </>
      )}
    </dialog>
  );
}
