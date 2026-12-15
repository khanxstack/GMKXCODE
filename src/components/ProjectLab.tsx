import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CODE_SNIPPETS,
  CodeSnippetEntry,
  FALLBACK_GITHUB_REPOS,
  LAB_PROJECTS,
  LabProjectDetail,
  PROJECTS,
  ProjectRecord,
} from '../data/portfolioData';
import { audioSynth } from '../utils/audioSynth';
import { ProjectImage } from './ProjectImage';

interface ProjectLabProps {
  initialProjectId?: string;
  onBackToDeveloper: () => void;
  onOpenRecruiter: () => void;
  onSelectProject: (project: ProjectRecord) => void;
  onNotifyAchievement: (title: string, detail: string) => void;
}

interface GithubRepoItem {
  id: number | string;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  html_url: string;
  updated_at: string;
}

const LAB_QUIZ_QUESTIONS = [
  {
    q: 'Which Python collection guarantees unique elements with O(1) average membership lookup?',
    opts: ['list', 'tuple', 'set', 'deque'],
    ans: 2,
    exp: 'Python sets use a hash table under the hood and automatically eliminate duplicates.',
  },
  {
    q: 'At which OSI layer do IP routers forward packets between networks?',
    opts: ['Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 3 (Network)', 'Layer 7 (Application)'],
    ans: 2,
    exp: 'Routers inspect Layer 3 IP headers to determine next-hop forwarding paths.',
  },
  {
    q: 'Why should StandardScaler.fit() run only on training splits in scikit-learn?',
    opts: [
      'To prevent data leakage from test distribution',
      'To convert strings to integers',
      'To speed up GPU shaders',
      'To sort SQL rows',
    ],
    ans: 0,
    exp: 'Fitting on the test split leaks evaluation distribution statistics into the model pipeline.',
  },
  {
    q: 'Which React pattern keeps list reconciliation accurate across reordering?',
    opts: ['Random Math.random() keys', 'Stable unique key props', 'Inline styles', 'Global window vars'],
    ans: 1,
    exp: 'Stable keys let React match DOM nodes cleanly across state updates.',
  },
];

const TOUR_STEPS = [
  {
    id: 'lab-showcase',
    title: 'Filterable Project Showcase',
    desc: 'Filter and search all 6 engineering projects across Web Apps, Games, ML/AI, and Portfolio architecture.',
  },
  {
    id: 'lab-playground',
    title: 'Interactive Project Playground',
    desc: 'Play the HTML5 Canvas Snake Game, test the Quiz Engine, log expenses in Pennywise, or test the Thyroid Biomarker simulator.',
  },
  {
    id: 'lab-architecture',
    title: 'Architecture & Topology Explorer',
    desc: 'Inspect system modules, clickable SVG data-flow nodes, zoom controls, and entry-point files.',
  },
  {
    id: 'lab-github',
    title: 'Live GitHub Activity Center',
    desc: 'Live @khanxstack repository telemetry with language distribution bar and offline-safe fallback cache.',
  },
  {
    id: 'lab-code',
    title: 'Code Showcase & Snippets',
    desc: 'Read annotated source snippets with line numbers, copy support, and direct GitHub source links.',
  },
  {
    id: 'lab-exit',
    title: 'Seamless Mode Switching',
    desc: 'Switch cleanly between Project Lab, Recruiter Access, and Developer Mode anytime.',
  },
];

export const ProjectLab: React.FC<ProjectLabProps> = ({
  initialProjectId,
  onBackToDeveloper,
  onOpenRecruiter,
  onSelectProject,
  onNotifyAchievement,
}) => {
  // Showcase filter
  const [catFilter, setCatFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Active Playground Engine
  const [playgroundTab, setPlaygroundTab] = useState<'snake' | 'quiz' | 'pennywise' | 'thyroid'>('snake');

  // Architecture Explorer
  const [archProjectId, setArchProjectId] = useState<string>(initialProjectId || 'gmkxcode');
  const [archNodeId, setArchNodeId] = useState<string>('');
  const [archZoom, setArchZoom] = useState<number>(100);

  // Code Showcase
  const [codeKey, setCodeKey] = useState<CodeSnippetEntry['key']>('ts');
  const [copiedCode, setCopiedCode] = useState(false);
  const [codeExpanded, setCodeExpanded] = useState(false);

  // Guided Tour
  const [tourOpen, setTourOpen] = useState(false);
  const [tourIdx, setTourIdx] = useState(0);

  useEffect(() => {
    if (initialProjectId) {
      setArchProjectId(initialProjectId);
      const foundLab = LAB_PROJECTS.find((l) => l.id === initialProjectId);
      if (foundLab) {
        setCodeKey(foundLab.codeKey);
        setArchNodeId(foundLab.components[0]?.id || '');
      }
      if (initialProjectId === 'snake' || initialProjectId === 'quiz' || initialProjectId === 'pennywise' || initialProjectId === 'thyroid') {
        setPlaygroundTab(initialProjectId);
      }
    }
  }, [initialProjectId]);

  const activeLabProj: LabProjectDetail = useMemo(
    () => LAB_PROJECTS.find((p) => p.id === archProjectId) || LAB_PROJECTS[0],
    [archProjectId]
  );

  const activeArchNode = useMemo(
    () => activeLabProj.components.find((c) => c.id === archNodeId) || activeLabProj.components[0],
    [activeLabProj, archNodeId]
  );

  const filteredShowcase = useMemo(() => {
    return PROJECTS.filter((p) => {
      const catOk = catFilter === 'All' || p.category === catFilter;
      const q = searchTerm.trim().toLowerCase();
      const textOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q));
      return catOk && textOk;
    });
  }, [catFilter, searchTerm]);

  /* ---------------- 1. SNAKE ENGINE STATE ---------------- */
  const snakeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [snakeRunning, setSnakeRunning] = useState(false);
  const [snakeScore, setSnakeScore] = useState(0);
  const [snakeBest, setSnakeBest] = useState(0);
  const [snakeOver, setSnakeOver] = useState(false);
  const snakeDirRef = useRef<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('RIGHT');
  const snakeBodyRef = useRef<{ x: number; y: number }[]>([
    { x: 7, y: 7 },
    { x: 6, y: 7 },
    { x: 5, y: 7 },
  ]);
  const foodRef = useRef<{ x: number; y: number }>({ x: 12, y: 9 });

  const resetSnake = useCallback((startImmediately = true) => {
    snakeBodyRef.current = [
      { x: 7, y: 7 },
      { x: 6, y: 7 },
      { x: 5, y: 7 },
    ];
    snakeDirRef.current = 'RIGHT';
    foodRef.current = { x: 12, y: 9 };
    setSnakeScore(0);
    setSnakeOver(false);
    setSnakeRunning(startImmediately);
  }, []);

  const changeSnakeDir = useCallback((next: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    const cur = snakeDirRef.current;
    if (
      (cur === 'UP' && next === 'DOWN') ||
      (cur === 'DOWN' && next === 'UP') ||
      (cur === 'LEFT' && next === 'RIGHT') ||
      (cur === 'RIGHT' && next === 'LEFT')
    ) {
      return;
    }
    snakeDirRef.current = next;
  }, []);

  useEffect(() => {
    if (playgroundTab !== 'snake') return;
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (document.activeElement?.tagName !== 'INPUT') {
          e.preventDefault();
        }
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') changeSnakeDir('UP');
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') changeSnakeDir('DOWN');
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') changeSnakeDir('LEFT');
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') changeSnakeDir('RIGHT');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playgroundTab, changeSnakeDir]);

  useEffect(() => {
    const canvas = snakeCanvasRef.current;
    if (!canvas || playgroundTab !== 'snake') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const GRID = 16;
    const CELL = canvas.width / GRID;

    const draw = () => {
      ctx.fillStyle = '#0B0E13';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(76, 215, 246, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(canvas.width, i * CELL);
        ctx.stroke();
      }

      // Food
      ctx.fillStyle = '#A3E635';
      ctx.beginPath();
      ctx.arc(
        foodRef.current.x * CELL + CELL / 2,
        foodRef.current.y * CELL + CELL / 2,
        CELL * 0.36,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Snake
      snakeBodyRef.current.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#4CD7F6' : 'rgba(76, 215, 246, 0.65)';
        ctx.fillRect(seg.x * CELL + 1.5, seg.y * CELL + 1.5, CELL - 3, CELL - 3);
      });
    };

    draw();
    if (!snakeRunning || snakeOver) return;

    const timer = window.setInterval(() => {
      const body = snakeBodyRef.current;
      const head = body[0];
      const dir = snakeDirRef.current;
      const nextHead = {
        x: dir === 'LEFT' ? head.x - 1 : dir === 'RIGHT' ? head.x + 1 : head.x,
        y: dir === 'UP' ? head.y - 1 : dir === 'DOWN' ? head.y + 1 : head.y,
      };

      const hitWall = nextHead.x < 0 || nextHead.y < 0 || nextHead.x >= GRID || nextHead.y >= GRID;
      const hitSelf = body.some((s) => s.x === nextHead.x && s.y === nextHead.y);
      if (hitWall || hitSelf) {
        setSnakeOver(true);
        setSnakeRunning(false);
        return;
      }

      const ateFood = nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y;
      const nextBody = [nextHead, ...body];
      if (!ateFood) {
        nextBody.pop();
      } else {
        audioSynth.play('click');
        setSnakeScore((sc) => {
          const ns = sc + 10;
          setSnakeBest((b) => Math.max(b, ns));
          return ns;
        });
        foodRef.current = {
          x: Math.floor(Math.random() * GRID),
          y: Math.floor(Math.random() * GRID),
        };
      }
      snakeBodyRef.current = nextBody;
      draw();
    }, 135);

    return () => window.clearInterval(timer);
  }, [playgroundTab, snakeRunning, snakeOver]);

  /* ---------------- 2. QUIZ ENGINE STATE ---------------- */
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  /* ---------------- 3. PENNYWISE ENGINE STATE ---------------- */
  const [txList, setTxList] = useState([
    { id: 't1', label: 'Internship Stipend Credit', amount: 8500, type: 'income' as const, category: 'Income' },
    { id: 't2', label: 'Cloud Sandbox Hosting', amount: 1200, type: 'expense' as const, category: 'Tech' },
    { id: 't3', label: 'Course Certification Fee', amount: 2400, type: 'expense' as const, category: 'Learning' },
  ]);
  const [txLabel, setTxLabel] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [txCategory, setTxCategory] = useState('Tech');
  const [txFilter, setTxFilter] = useState('All');

  const pennyMetrics = useMemo(() => {
    const income = txList.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const expense = txList.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    return { income, expense, balance: income - expense };
  }, [txList]);

  /* ---------------- 4. THYROID ML SIMULATOR STATE ---------------- */
  const [biomarkers, setBiomarkers] = useState({ tsh: 2.1, t3: 1.9, tt4: 102, fti: 106 });
  const thyroidAssessment = useMemo(() => {
    let score = 0;
    if (biomarkers.tsh > 4.5 || biomarkers.tsh < 0.4) score += 45;
    else if (biomarkers.tsh > 3.5) score += 20;
    if (biomarkers.tt4 < 60 || biomarkers.tt4 > 150) score += 30;
    if (biomarkers.fti < 70 || biomarkers.fti > 140) score += 25;
    const band = score >= 50 ? 'Elevated Screening Flag' : score >= 25 ? 'Borderline Monitoring' : 'Within Reference Range';
    return { score: Math.min(98, Math.max(6, score)), band };
  }, [biomarkers]);

  /* ---------------- 5. GITHUB ACTIVITY CENTER ---------------- */
  const [repos, setRepos] = useState<GithubRepoItem[]>(FALLBACK_GITHUB_REPOS);
  const [repoSearch, setRepoSearch] = useState('');
  const [repoSource, setRepoSource] = useState<'live' | 'cached' | 'fallback'>('fallback');
  const [repoLoading, setRepoLoading] = useState(false);

  const loadGithubRepos = useCallback(async (forceRefresh = false) => {
    setRepoLoading(true);
    try {
      if (!forceRefresh) {
        const cachedRaw = sessionStorage.getItem('gmkx_github_repos_v1');
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw);
          if (Date.now() - parsed.ts < 5 * 60 * 1000 && Array.isArray(parsed.data)) {
            setRepos(parsed.data);
            setRepoSource('cached');
            setRepoLoading(false);
            return;
          }
        }
      }
      const res = await fetch('https://api.github.com/users/khanxstack/repos?sort=updated&per_page=30');
      if (!res.ok) throw new Error('API limit');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setRepos(data);
        setRepoSource('live');
        sessionStorage.setItem('gmkx_github_repos_v1', JSON.stringify({ ts: Date.now(), data }));
      }
    } catch {
      setRepos(FALLBACK_GITHUB_REPOS);
      setRepoSource('fallback');
    } finally {
      setRepoLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGithubRepos(false);
  }, [loadGithubRepos]);

  const langDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    repos.forEach((r) => {
      const lang = r.language || 'Other';
      counts[lang] = (counts[lang] || 0) + 1;
    });
    const total = repos.length || 1;
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([lang, count]) => ({ lang, count, pct: Math.round((count / total) * 100) }));
  }, [repos]);

  const visibleRepos = useMemo(() => {
    const q = repoSearch.trim().toLowerCase();
    return repos.filter(
      (r) =>
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q) ||
        (r.language || '').toLowerCase().includes(q)
    );
  }, [repos, repoSearch]);

  const currentSnippet = CODE_SNIPPETS[codeKey];

  const handleCopySnippet = async () => {
    if (!currentSnippet.snippet) return;
    try {
      await navigator.clipboard.writeText(currentSnippet.snippet);
    } catch {
      // Ignore
    }
    audioSynth.play('click');
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const activeTourStep = TOUR_STEPS[tourIdx];

  return (
    <div id="project-lab-shell" role="region" aria-label="Project Lab" className="min-h-screen bg-background text-on-background lab-grid-bg">
      {/* Sticky Lab Header */}
      <header className="sticky top-0 z-40 bg-surface-dim/92 backdrop-blur-xl border-b border-outline-variant px-4 sm:px-6 md:px-page-margin py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary" aria-hidden="true">science</span>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-tight">
                PROJECT LAB // EXPERIMENTAL SANDBOX
              </span>
              <span className="font-label text-label-sm text-primary">
                LIVE PLAYGROUNDS • TOPOLOGY EXPLORER • GITHUB TELEMETRY
              </span>
            </div>
          </div>

          <div id="lab-exit" className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                audioSynth.play('modal');
                setTourIdx(0);
                setTourOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-[#A3E635]/50 electric-lime-text font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">explore</span>
              <span>START PROJECT TOUR</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.play('nav');
                onOpenRecruiter();
              }}
              className="recruiter-access-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-on-surface font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">verified_user</span>
              <span>Recruiter Access</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.play('nav');
                onBackToDeveloper();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_back</span>
              <span>Back to Developer Mode</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-page-margin py-10 pb-28 flex flex-col gap-12">
        {/* 1. FILTERABLE PROJECT SHOWCASE */}
        <section
          id="lab-showcase"
          className={`flex flex-col gap-5 rounded-xl p-1 ${
            tourOpen && activeTourStep.id === 'lab-showcase' ? 'lab-tour-highlight p-4' : ''
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-label text-label-sm text-primary">01 // REPOSITORY MATRIX</span>
              <h2 className="font-headline text-headline-md text-on-surface">All Engineering Projects (6)</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search project or tech..."
                className="px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-label-md focus:border-primary focus:outline-none"
              />
              {['All', 'Web Apps', 'Games', 'ML / AI', 'Portfolio & Tools'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-3 py-1.5 rounded-full border font-label text-label-sm cursor-pointer ${
                    catFilter === cat
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredShowcase.map((proj) => (
              <div
                key={proj.id}
                className="lab-card-3d rounded-xl bg-surface-container-low border border-outline-variant hover:border-primary/60 p-5 flex flex-col justify-between gap-4"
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
                    onClick={() => {
                      setArchProjectId(proj.id);
                      const labMatch = LAB_PROJECTS.find((l) => l.id === proj.id);
                      if (labMatch) setCodeKey(labMatch.codeKey);
                      document.getElementById('lab-architecture')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-1.5 rounded-full bg-primary/15 border border-primary/50 text-primary font-label text-label-sm cursor-pointer"
                  >
                    Trace Architecture
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectProject(proj)}
                    className="font-label text-label-sm text-on-surface-variant hover:text-primary cursor-pointer"
                  >
                    Full Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. INTERACTIVE PROJECT PLAYGROUND */}
        <section
          id="lab-playground"
          className={`rounded-xl bg-surface-container-low border border-outline-variant p-6 sm:p-8 flex flex-col gap-6 ${
            tourOpen && activeTourStep.id === 'lab-playground' ? 'lab-tour-highlight' : ''
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <span className="font-label text-label-sm electric-lime-text">02 // LIVE PLAYABLE ENGINES</span>
              <h2 className="font-headline text-headline-md text-on-surface">Interactive Project Playground</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'snake', label: 'Snake Canvas', icon: 'sports_esports' },
                  { id: 'quiz', label: 'Quiz Engine', icon: 'quiz' },
                  { id: 'pennywise', label: 'Pennywise Tracker', icon: 'account_balance_wallet' },
                  { id: 'thyroid', label: 'Thyroid ML Sim', icon: 'biotech' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    audioSynth.play('click');
                    setPlaygroundTab(tab.id);
                    onNotifyAchievement('Lab Playground Active', `Launched ${tab.label} sandbox`);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border font-label text-label-sm cursor-pointer ${
                    playgroundTab === tab.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-high border-outline-variant text-on-surface-variant hover:border-primary/60'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Engine 1: Snake Canvas */}
          {playgroundTab === 'snake' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 flex flex-col items-center gap-4">
                <canvas
                  ref={snakeCanvasRef}
                  width={320}
                  height={320}
                  className="rounded-xl border-2 border-primary/50 bg-surface-dim shadow-[0_0_28px_rgba(76,215,246,0.16)] max-w-full"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => (snakeOver ? resetSnake(true) : setSnakeRunning((r) => !r))}
                    className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                  >
                    {snakeOver ? 'Restart Game' : snakeRunning ? 'Pause' : 'Start Snake'}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetSnake(false)}
                    className="px-4 py-2 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-sm cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col gap-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant">
                    <span className="font-label text-label-sm text-outline block">LIVE SCORE</span>
                    <span className="font-headline text-headline-md text-primary tabular-nums">{snakeScore}</span>
                  </div>
                  <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant">
                    <span className="font-label text-label-sm text-outline block">BEST RUN</span>
                    <span className="font-headline text-headline-md electric-lime-text tabular-nums">{snakeBest}</span>
                  </div>
                </div>

                {snakeOver && (
                  <div className="p-3 rounded-lg bg-error/15 border border-error/50 text-error font-label text-label-md">
                    Collision detected! Click &quot;Restart Game&quot; to play again.
                  </div>
                )}

                <p className="font-body text-body-md text-on-surface-variant">
                  Use Arrow Keys / WASD on desktop or the tactile D-Pad below to steer the snake and collect lime food nodes.
                </p>

                {/* Mobile D-Pad */}
                <div className="grid grid-cols-3 gap-2 w-44">
                  <div />
                  <button
                    type="button"
                    onClick={() => changeSnakeDir('UP')}
                    aria-label="Move Up"
                    className="h-11 rounded-lg bg-surface-container-high border border-outline-variant hover:border-primary flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">keyboard_arrow_up</span>
                  </button>
                  <div />
                  <button
                    type="button"
                    onClick={() => changeSnakeDir('LEFT')}
                    aria-label="Move Left"
                    className="h-11 rounded-lg bg-surface-container-high border border-outline-variant hover:border-primary flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">keyboard_arrow_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => changeSnakeDir('DOWN')}
                    aria-label="Move Down"
                    className="h-11 rounded-lg bg-surface-container-high border border-outline-variant hover:border-primary flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">keyboard_arrow_down</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => changeSnakeDir('RIGHT')}
                    aria-label="Move Right"
                    className="h-11 rounded-lg bg-surface-container-high border border-outline-variant hover:border-primary flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">keyboard_arrow_right</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Engine 2: Quiz Engine */}
          {playgroundTab === 'quiz' && (
            <div className="max-w-2xl mx-auto w-full p-6 rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-5">
              {!quizDone ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-primary">
                      QUESTION {quizIdx + 1} / {LAB_QUIZ_QUESTIONS.length}
                    </span>
                    <span className="font-mono text-label-sm electric-lime-text">SCORE: {quizScore}</span>
                  </div>
                  <h3 className="font-headline text-title-lg text-on-surface">
                    {LAB_QUIZ_QUESTIONS[quizIdx].q}
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    {LAB_QUIZ_QUESTIONS[quizIdx].opts.map((opt, idx) => {
                      const isCorrect = idx === LAB_QUIZ_QUESTIONS[quizIdx].ans;
                      let cls = 'bg-surface-container-low border-outline-variant text-on-surface hover:border-primary';
                      if (quizChecked) {
                        if (isCorrect) cls = 'bg-success/15 border-success text-success';
                        else if (quizSelected === idx) cls = 'bg-error/15 border-error text-error';
                      } else if (quizSelected === idx) {
                        cls = 'bg-primary/15 border-primary text-primary';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizChecked}
                          onClick={() => setQuizSelected(idx)}
                          className={`p-3.5 rounded-lg border text-left font-body text-body-md transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {quizChecked && (
                    <div className="p-3.5 rounded-lg bg-surface-container-low border border-primary/40 font-body text-body-md text-on-surface-variant">
                      {LAB_QUIZ_QUESTIONS[quizIdx].exp}
                    </div>
                  )}

                  <div className="flex justify-end gap-3">
                    {!quizChecked ? (
                      <button
                        type="button"
                        disabled={quizSelected === null}
                        onClick={() => {
                          setQuizChecked(true);
                          if (quizSelected === LAB_QUIZ_QUESTIONS[quizIdx].ans) {
                            setQuizScore((s) => s + 1);
                            audioSynth.play('achievement');
                          }
                        }}
                        className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md disabled:opacity-40 cursor-pointer"
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (quizIdx + 1 < LAB_QUIZ_QUESTIONS.length) {
                            setQuizIdx((i) => i + 1);
                            setQuizSelected(null);
                            setQuizChecked(false);
                          } else {
                            setQuizDone(true);
                          }
                        }}
                        className="px-5 py-2 rounded-full electric-lime-btn font-label text-label-md cursor-pointer"
                      >
                        {quizIdx + 1 < LAB_QUIZ_QUESTIONS.length ? 'Next Question' : 'View Results'}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center flex flex-col items-center gap-4 py-4">
                  <span className="font-label text-label-sm electric-lime-text">QUIZ COMPLETED</span>
                  <h3 className="font-display text-headline-lg text-on-surface">
                    Final Score: {quizScore} / {LAB_QUIZ_QUESTIONS.length}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizIdx(0);
                      setQuizSelected(null);
                      setQuizChecked(false);
                      setQuizScore(0);
                      setQuizDone(false);
                    }}
                    className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
                  >
                    Restart Quiz
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Engine 3: Pennywise Tracker */}
          {playgroundTab === 'pennywise' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 flex flex-col gap-4 p-5 rounded-xl bg-surface-container-lowest border border-outline-variant">
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                    <span className="font-label text-label-sm text-outline block">BALANCE</span>
                    <span className="font-headline text-body-lg text-primary tabular-nums">
                      ₹{pennyMetrics.balance}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                    <span className="font-label text-label-sm text-outline block">INCOME</span>
                    <span className="font-headline text-body-lg text-success tabular-nums">
                      ₹{pennyMetrics.income}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                    <span className="font-label text-label-sm text-outline block">SPENT</span>
                    <span className="font-headline text-body-lg text-secondary tabular-nums">
                      ₹{pennyMetrics.expense}
                    </span>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = Number(txAmount);
                    if (!txLabel.trim() || !amt || amt <= 0) return;
                    setTxList((prev) => [
                      {
                        id: `tx-${Date.now()}`,
                        label: txLabel.trim(),
                        amount: amt,
                        type: txType,
                        category: txCategory,
                      },
                      ...prev,
                    ]);
                    setTxLabel('');
                    setTxAmount('');
                    audioSynth.play('click');
                  }}
                  className="flex flex-col gap-3"
                >
                  <input
                    type="text"
                    value={txLabel}
                    onChange={(e) => setTxLabel(e.target.value)}
                    placeholder="Description (e.g. Domain Renewal)"
                    className="px-3.5 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface text-body-md"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      placeholder="Amount (₹)"
                      className="px-3.5 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface text-body-md"
                    />
                    <select
                      value={txType}
                      onChange={(e) => setTxType(e.target.value as 'expense' | 'income')}
                      className="px-3 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface text-body-md"
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="px-3 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface text-body-md"
                  >
                    <option value="Tech">Tech</option>
                    <option value="Learning">Learning</option>
                    <option value="Food">Food</option>
                    <option value="Income">Income</option>
                  </select>
                  <button
                    type="submit"
                    className="py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
                  >
                    Log Transaction
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-primary">TRANSACTION LEDGER</span>
                  <div className="flex gap-1.5">
                    {['All', 'Tech', 'Learning', 'Income'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setTxFilter(c)}
                        className={`px-2.5 py-1 rounded-full border font-label text-label-sm cursor-pointer ${
                          txFilter === c
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                  {txList
                    .filter((t) => txFilter === 'All' || t.category === txFilter)
                    .map((t) => (
                      <div
                        key={t.id}
                        className="p-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant flex items-center justify-between gap-3"
                      >
                        <div>
                          <span className="font-headline text-body-md text-on-surface block">{t.label}</span>
                          <span className="font-label text-label-sm text-outline">{t.category}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono text-body-md tabular-nums ${
                              t.type === 'income' ? 'text-success' : 'text-secondary'
                            }`}
                          >
                            {t.type === 'income' ? '+' : '-'}₹{t.amount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setTxList((prev) => prev.filter((x) => x.id !== t.id))}
                            aria-label="Remove entry"
                            className="text-outline hover:text-error cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-body-md" aria-hidden="true">delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Engine 4: Thyroid ML Biomarker Risk Simulator */}
          {playgroundTab === 'thyroid' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    { key: 'tsh', label: 'TSH (mIU/L)', min: 0.1, max: 10, step: 0.1 },
                    { key: 't3', label: 'T3 (nmol/L)', min: 0.5, max: 5, step: 0.1 },
                    { key: 'tt4', label: 'TT4 (nmol/L)', min: 30, max: 200, step: 1 },
                    { key: 'fti', label: 'FTI Index', min: 40, max: 180, step: 1 },
                  ] as const
                ).map((slider) => (
                  <div
                    key={slider.key}
                    className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm text-on-surface">{slider.label}</span>
                      <span className="font-mono text-label-md text-primary tabular-nums">
                        {biomarkers[slider.key]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={slider.min}
                      max={slider.max}
                      step={slider.step}
                      value={biomarkers[slider.key]}
                      onChange={(e) =>
                        setBiomarkers((prev) => ({ ...prev, [slider.key]: Number(e.target.value) }))
                      }
                      className="accent-[#4CD7F6] cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5 p-6 rounded-xl bg-surface-container-lowest border border-secondary/45 flex flex-col gap-3">
                <span className="font-label text-label-sm text-secondary">CONCEPTUAL ML BIOMARKER DEMO</span>
                <h3 className="font-headline text-headline-md text-on-surface">{thyroidAssessment.band}</h3>
                <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-success via-primary to-secondary transition-all duration-300"
                    style={{ width: `${thyroidAssessment.score}%` }}
                  />
                </div>
                <span className="font-mono text-label-md text-primary tabular-nums">
                  Simulated Risk Index: {thyroidAssessment.score}%
                </span>
                <p className="font-body text-label-md text-outline">
                  Educational pipeline demonstration illustrating biomarker feature scaling and threshold scoring from the IGNITED SPECTRUM-25 project. Not for medical diagnosis.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* 3. PROJECT ARCHITECTURE EXPLORER */}
        <section
          id="lab-architecture"
          className={`rounded-xl bg-surface-container-low border border-outline-variant p-6 sm:p-8 flex flex-col gap-6 ${
            tourOpen && activeTourStep.id === 'lab-architecture' ? 'lab-tour-highlight' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-label text-label-sm text-primary">03 // SYSTEM TOPOLOGY</span>
              <h2 className="font-headline text-headline-md text-on-surface">Project Architecture Explorer</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {LAB_PROJECTS.map((lp) => (
                <button
                  key={lp.id}
                  type="button"
                  onClick={() => {
                    audioSynth.play('click');
                    setArchProjectId(lp.id);
                    setArchNodeId(lp.components[0]?.id || '');
                    setCodeKey(lp.codeKey);
                  }}
                  className={`px-3 py-1.5 rounded-full border font-label text-label-sm cursor-pointer ${
                    archProjectId === lp.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-high border-outline-variant text-on-surface-variant'
                  }`}
                >
                  {lp.title.split('—')[0].split('–')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-xl bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-label-sm text-primary">{activeLabProj.arch}</span>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setArchZoom((z) => Math.max(80, z - 10))}
                    className="w-7 h-7 rounded-full bg-surface-container-high border border-outline-variant text-on-surface cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-mono text-label-sm px-1.5">{archZoom}%</span>
                  <button
                    type="button"
                    onClick={() => setArchZoom((z) => Math.min(125, z + 10))}
                    className="w-7 h-7 rounded-full bg-surface-container-high border border-outline-variant text-on-surface cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="overflow-auto py-4">
                <svg
                  viewBox="0 0 460 150"
                  className="w-full h-40 transition-transform duration-200"
                  style={{ transform: `scale(${archZoom / 100})` }}
                >
                  <line x1="95" y1="75" x2="185" y2="75" stroke="#4CD7F6" strokeWidth="2" strokeDasharray="5 4" />
                  <line x1="250" y1="75" x2="340" y2="75" stroke="#A3E635" strokeWidth="2" strokeDasharray="5 4" />

                  {activeLabProj.components.map((node) => {
                    const selected = activeArchNode?.id === node.id;
                    return (
                      <g
                        key={node.id}
                        className="lab-arch-node"
                        onClick={() => {
                          audioSynth.play('click');
                          setArchNodeId(node.id);
                        }}
                      >
                        <rect
                          x={node.x}
                          y={node.y - 26}
                          width="112"
                          height="52"
                          rx="10"
                          fill={selected ? 'rgba(76, 215, 246, 0.2)' : '#191C21'}
                          stroke={selected ? '#A3E635' : '#4CD7F6'}
                          strokeWidth={selected ? 2.2 : 1.3}
                        />
                        <text
                          x={node.x + 56}
                          y={node.y + 4}
                          textAnchor="middle"
                          fill="#E1E2E9"
                          fontSize="12"
                          fontFamily="Geist Mono, monospace"
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <p className="font-mono text-label-sm text-on-surface-variant border-t border-outline-variant/60 pt-3">
                DATA FLOW: {activeLabProj.dataFlow}
              </p>
            </div>

            {activeArchNode && (
              <div className="lg:col-span-5 p-5 rounded-xl bg-surface-container-lowest border border-primary/40 flex flex-col gap-3">
                <span className="font-label text-label-sm electric-lime-text">NODE INSPECTOR</span>
                <h3 className="font-headline text-title-lg text-on-surface">{activeArchNode.label}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{activeArchNode.role}</p>
                <div className="pt-2 border-t border-outline-variant/50">
                  <span className="font-label text-label-sm text-outline block">DESIGN RATIONALE</span>
                  <p className="font-body text-body-md text-on-surface">{activeArchNode.why}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeArchNode.files.map((f) => (
                    <span
                      key={f}
                      className="px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-mono text-label-sm text-primary"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4. GITHUB ACTIVITY CENTER */}
        <section
          id="lab-github"
          className={`rounded-xl bg-surface-container-low border border-outline-variant p-6 sm:p-8 flex flex-col gap-6 ${
            tourOpen && activeTourStep.id === 'lab-github' ? 'lab-tour-highlight' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-label text-label-sm text-primary">
                04 // GITHUB TELEMETRY ({repoSource.toUpperCase()})
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                GitHub Activity Center (@khanxstack)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="search"
                value={repoSearch}
                onChange={(e) => setRepoSearch(e.target.value)}
                placeholder="Filter repositories..."
                className="px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-label-md"
              />
              <button
                type="button"
                onClick={() => loadGithubRepos(true)}
                disabled={repoLoading}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary font-label text-label-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">refresh</span>
                <span>{repoLoading ? 'Syncing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          {/* Language Distribution */}
          <div className="flex flex-wrap gap-2">
            {langDistribution.map((item) => (
              <span
                key={item.lang}
                className="px-3 py-1 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-label-sm text-on-surface"
              >
                {item.lang}: {item.pct}% ({item.count})
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleRepos.slice(0, 9).map((repo) => (
              <a
                key={String(repo.id)}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant hover:border-primary/60 flex flex-col justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-headline text-body-lg text-primary truncate">{repo.name}</span>
                    <span className="font-mono text-label-sm text-outline shrink-0">
                      {repo.language || 'Docs'}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant mt-1 line-clamp-2">
                    {repo.description || 'Repository source code and project deliverables.'}
                  </p>
                </div>
                <div className="flex items-center justify-between font-mono text-label-sm text-outline pt-2 border-t border-outline-variant/50">
                  <span>★ {repo.stargazers_count} • ⑂ {repo.forks_count}</span>
                  <span>{new Date(repo.updated_at).toLocaleDateString()}</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 5. LIVE CODE SHOWCASE */}
        <section
          id="lab-code"
          className={`rounded-xl bg-surface-container-low border border-outline-variant p-6 sm:p-8 flex flex-col gap-5 ${
            tourOpen && activeTourStep.id === 'lab-code' ? 'lab-tour-highlight' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-label text-label-sm text-primary">05 // SOURCE SNIPPETS</span>
              <h2 className="font-headline text-headline-md text-on-surface">Live Code Showcase</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.values(CODE_SNIPPETS).map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => setCodeKey(entry.key)}
                  className={`px-3 py-1.5 rounded-full border font-label text-label-sm cursor-pointer ${
                    codeKey === entry.key
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-high border-outline-variant text-on-surface-variant'
                  }`}
                >
                  {entry.langBadge.split('/')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-lowest border border-outline-variant overflow-hidden">
            <div className="px-4 py-3 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3 bg-surface-container-low/60">
              <div className="flex items-center gap-2.5">
                <span className="font-headline text-body-lg text-on-surface">{currentSnippet.title}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-primary font-mono text-label-sm">
                  {currentSnippet.langBadge}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {currentSnippet.snippet && (
                  <>
                    <button
                      type="button"
                      onClick={() => setCodeExpanded((e) => !e)}
                      className="px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-sm cursor-pointer"
                    >
                      {codeExpanded ? 'Compact' : 'Expand'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopySnippet}
                      className="px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                    >
                      {copiedCode ? 'Copied!' : 'Copy Code'}
                    </button>
                  </>
                )}
                {currentSnippet.repoUrl && (
                  <a
                    href={currentSnippet.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded-full border border-outline-variant hover:border-primary font-label text-label-sm text-primary"
                  >
                    View on GitHub
                  </a>
                )}
              </div>
            </div>

            {currentSnippet.snippet ? (
              <div className={`p-4 font-mono text-label-md overflow-auto ${codeExpanded ? 'max-h-[480px]' : 'max-h-64'}`}>
                {currentSnippet.snippet.split('\n').map((line, i) => (
                  <div key={i} className="flex gap-4">
                    <span className="text-outline select-none w-6 text-right shrink-0">{i + 1}</span>
                    <span className="text-on-surface whitespace-pre">{line}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-on-surface-variant font-body text-body-md">
                {currentSnippet.levels.intermediate}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 6-Step Guided Project Tour Floating Overlay */}
      {tourOpen && (
        <div
          role="dialog"
          aria-label="Guided Project Tour"
          className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-[85] rounded-xl bg-surface-container border border-primary p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm electric-lime-text">
              LAB TOUR // {tourIdx + 1} OF {TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={() => setTourOpen(false)}
              className="text-outline hover:text-on-surface cursor-pointer"
              aria-label="Close tour"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">close</span>
            </button>
          </div>
          <h3 className="font-headline text-title-lg text-on-surface">{activeTourStep.title}</h3>
          <p className="font-body text-body-md text-on-surface-variant">{activeTourStep.desc}</p>
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={tourIdx === 0}
              onClick={() => {
                const next = Math.max(0, tourIdx - 1);
                setTourIdx(next);
                document.getElementById(TOUR_STEPS[next].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="px-3.5 py-1.5 rounded-full bg-surface-container-high border border-outline-variant disabled:opacity-40 font-label text-label-sm cursor-pointer"
            >
              Prev
            </button>
            {tourIdx < TOUR_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  const next = tourIdx + 1;
                  setTourIdx(next);
                  document.getElementById(TOUR_STEPS[next].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className="px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Next Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTourOpen(false)}
                className="px-4 py-1.5 rounded-full electric-lime-btn font-label text-label-sm cursor-pointer"
              >
                Finish Tour
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
