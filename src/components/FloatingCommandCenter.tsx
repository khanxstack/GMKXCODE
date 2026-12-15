import React, { useEffect, useRef, useState } from 'react';
import { CERTIFICATES_DATA, PROJECTS, SKILLS_DATA } from '../data/portfolioData';
import { audioSynth } from '../utils/audioSynth';
import { ExperienceMode } from './HeaderNav';

interface FloatingCommandCenterProps {
  currentMode: ExperienceMode;
  onSwitchMode: (mode: ExperienceMode) => void;
  onOpenAiCenter: (tab?: string) => void;
  onOpenContact: () => void;
  achievementToast: { title: string; detail: string } | null;
  onDismissToast: () => void;
}

interface TerminalEntry {
  id: string;
  cmd?: string;
  lines: string[];
  tone?: 'normal' | 'accent' | 'error';
  jumpTarget?: { label: string; action: () => void };
}

export const FloatingCommandCenter: React.FC<FloatingCommandCenterProps> = ({
  currentMode,
  onSwitchMode,
  onOpenAiCenter,
  onOpenContact,
  achievementToast,
  onDismissToast,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histCursor, setHistCursor] = useState<number>(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 'init',
      lines: [
        'GMKXCODE Interactive Terminal v4.0 // Type "help" for available commands.',
        'Quick navigation: about, skills, projects, lab, recruiter, ai, certificates, contact, whoami, clear',
      ],
      tone: 'accent',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (terminalOpen) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [entries, terminalOpen]);

  const jumpToSection = (id: string) => {
    onSwitchMode('developer');
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const runCommand = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    const cmd = clean.toLowerCase();
    audioSynth.play('click');
    setCmdHistory((prev) => [clean, ...prev.slice(0, 24)]);
    setHistCursor(-1);
    setCmdInput('');

    if (cmd === 'clear') {
      setEntries([]);
      return;
    }

    let next: TerminalEntry;
    if (cmd === 'help') {
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        lines: [
          'Available commands:',
          '  about        — Candidate profile & B.E. IT details',
          '  skills       — Core project-applied & coursework stack',
          '  projects     — List featured & repository projects',
          '  lab          — Launch Project Lab interactive sandbox',
          '  recruiter    — Open Recruiter Access dashboard',
          '  ai           — Open GMKX AI Intelligence Center',
          '  certificates — View 20 verified credentials summary',
          '  contact      — Open direct transmission form',
          '  whoami       — Current session identity',
          '  clear        — Clear terminal buffer',
        ],
      };
    } else if (cmd === 'about' || cmd === 'whoami') {
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        tone: 'accent',
        lines: [
          'Ghulam Mohammed Khan Asim (GMKXCODE // KHXN)',
          'B.E. Information Technology • Lords Institute of Engineering & Technology (Osmania Univ.)',
          'Role Focus: Python Full Stack Developer | AI/ML Enthusiast | Network & Security',
        ],
      };
    } else if (cmd === 'skills') {
      const applied = SKILLS_DATA.filter((s) => s.depth === 'Project-Applied')
        .map((s) => s.name)
        .join(' • ');
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        lines: [
          `Project-Applied (${SKILLS_DATA.filter((s) => s.depth === 'Project-Applied').length}): ${applied}`,
          `Total Tracked Skills: ${SKILLS_DATA.length} across 5 engineering domains.`,
        ],
        jumpTarget: { label: 'Jump to Skills Radar', action: () => jumpToSection('skills') },
      };
    } else if (cmd === 'projects') {
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        lines: PROJECTS.map((p, idx) => `  [${idx + 1}] ${p.title} (${p.category}) — ${p.metric}`),
        jumpTarget: { label: 'View Projects Section', action: () => jumpToSection('projects') },
      };
    } else if (cmd === 'lab') {
      onSwitchMode('lab');
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        tone: 'accent',
        lines: ['Switching runtime shell -> PROJECT LAB...'],
      };
    } else if (cmd === 'recruiter') {
      onSwitchMode('recruiter');
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        tone: 'accent',
        lines: ['Switching runtime shell -> RECRUITER ACCESS DASHBOARD...'],
      };
    } else if (cmd === 'ai') {
      onOpenAiCenter('chat');
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        tone: 'accent',
        lines: ['Opening GMKX AI Intelligence Center...'],
      };
    } else if (cmd === 'certificates') {
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        lines: [
          `${CERTIFICATES_DATA.length} Verified Credentials Mounted:`,
          '  • Microsoft Certified: Azure Fundamentals (Certiport)',
          '  • Real-World AI with Claude Specialization (Coursera)',
          '  • IBM SkillsBuild AI Fundamentals (Credly) & AWS Cloud/Networking',
          '  • 3rd Prize — IGNITED SPECTRUM-25 Project Expo',
        ],
        jumpTarget: { label: 'Open Certifications Grid', action: () => jumpToSection('certifications') },
      };
    } else if (cmd === 'contact') {
      onOpenContact();
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        lines: [
          'Email: gmkasim.official@gmail.com',
          'GitHub: github.com/khanxstack • LinkedIn: linkedin.com/in/gmkasim',
          'Opened direct transmission dialog.',
        ],
      };
    } else {
      next = {
        id: `e-${Date.now()}`,
        cmd: clean,
        tone: 'error',
        lines: [`Command not found: "${clean}". Type "help" to list valid commands.`],
      };
    }

    setEntries((prev) => [...prev, next]);
  };

  return (
    <>
      {/* Achievement Toast */}
      {achievementToast && (
        <div
          id="gmkx-achievement-toast"
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 sm:right-6 z-[85] max-w-xs rounded-xl bg-surface-container border electric-lime-border p-4 shadow-[0_18px_40px_rgba(0,0,0,0.7)] flex items-start gap-3"
        >
          <span className="material-symbols-outlined electric-lime-text shrink-0 mt-0.5" aria-hidden="true">
            emoji_events
          </span>
          <div className="flex-1 min-w-0">
            <span className="font-label text-label-sm electric-lime-text block">EXPLORATION UNLOCKED</span>
            <p className="font-headline text-body-md text-on-surface">{achievementToast.title}</p>
            <p className="font-body text-label-sm text-on-surface-variant">{achievementToast.detail}</p>
          </div>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Dismiss notification"
            className="text-outline hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">close</span>
          </button>
        </div>
      )}

      {/* Independent Floating Feature Dock (Bottom-Left on Tablet & Desktop) */}
      <div
        id="gmkx-feature-dock"
        className="hidden md:flex fixed bottom-5 left-5 z-[70] items-center gap-1.5 p-1.5 rounded-full bg-surface-dim/90 backdrop-blur-xl border border-outline-variant shadow-[0_14px_38px_rgba(0,0,0,0.6)]"
      >
        {!dockCollapsed && (
          <>
            <button
              type="button"
              onClick={() => {
                audioSynth.play('nav');
                onSwitchMode('developer');
              }}
              className={`feature-dock-item inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-transparent font-label text-label-sm cursor-pointer ${
                currentMode === 'developer' ? 'is-mode-active' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">terminal</span>
              <span>Developer Mode</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.play('nav');
                onSwitchMode('recruiter');
              }}
              className={`feature-dock-item inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-transparent font-label text-label-sm cursor-pointer ${
                currentMode === 'recruiter' ? 'is-mode-active' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                verified_user
              </span>
              <span>Recruiter Access</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.play('nav');
                onSwitchMode('lab');
              }}
              className={`feature-dock-item inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-transparent font-label text-label-sm cursor-pointer ${
                currentMode === 'lab' ? 'is-mode-active' : 'text-on-surface-variant hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-secondary" aria-hidden="true">
                science
              </span>
              <span>Project Lab</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          aria-label={dockCollapsed ? 'Expand mode dock' : 'Collapse mode dock'}
          className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary flex items-center justify-center cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            {dockCollapsed ? 'chevron_right' : 'chevron_left'}
          </span>
        </button>
      </div>

      {/* Floating Command Center Dock (Bottom-Right: Terminal & GMKX AI) */}
      <div id="gmkx-floating-dock" className="fixed bottom-5 right-4 sm:right-6 z-[70] flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            audioSynth.play('modal');
            setTerminalOpen((o) => !o);
          }}
          className={`inline-flex items-center gap-2 px-4 py-3 rounded-full border backdrop-blur-xl font-label text-label-md shadow-[0_14px_36px_rgba(0,0,0,0.65)] transition-transform hover:scale-105 cursor-pointer ${
            terminalOpen
              ? 'bg-primary text-on-primary border-primary'
              : 'bg-surface-dim/92 text-on-surface border-outline-variant hover:border-primary'
          }`}
        >
          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">terminal</span>
          <span className="hidden sm:inline">Terminal</span>
        </button>

        <button
          type="button"
          onClick={() => {
            audioSynth.play('modal');
            onOpenAiCenter('chat');
          }}
          className="ai-core-ring inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-full bg-gradient-to-r from-primary to-[#8B5CF6] text-on-primary font-headline text-label-lg shadow-[0_14px_36px_rgba(76,215,246,0.35)] hover:scale-105 transition-transform cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-[#A3E635] ai-neural-dot" />
          <span>GMKX AI</span>
        </button>
      </div>

      {/* Interactive Developer Terminal Panel */}
      {terminalOpen && (
        <div
          id="gmkx-terminal-panel"
          role="dialog"
          aria-label="GMKXCODE Interactive Developer Terminal"
          className="fixed bottom-20 right-4 sm:right-6 left-4 sm:left-auto sm:w-[540px] max-h-[70dvh] z-[75] rounded-xl bg-surface-dim/96 backdrop-blur-xl border border-primary/50 shadow-[0_24px_64px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-error" />
              <span className="w-2.5 h-2.5 rounded-full bg-tertiary" />
              <span className="w-2.5 h-2.5 rounded-full bg-success" />
              <span className="font-mono text-label-sm text-primary ml-2">gmkxcode@shell:~</span>
            </div>
            <button
              type="button"
              onClick={() => setTerminalOpen(false)}
              aria-label="Close terminal"
              className="text-outline hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">close</span>
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto font-mono text-label-md flex flex-col gap-3 max-h-80">
            {entries.map((entry) => (
              <div key={entry.id} className="flex flex-col gap-1">
                {entry.cmd && (
                  <div className="text-primary">
                    <span className="electric-lime-text">gmkx$</span> {entry.cmd}
                  </div>
                )}
                {entry.lines.map((line, i) => (
                  <div
                    key={i}
                    className={
                      entry.tone === 'error'
                        ? 'text-error'
                        : entry.tone === 'accent'
                        ? 'text-[#A3E635]'
                        : 'text-on-surface-variant'
                    }
                  >
                    {line}
                  </div>
                ))}
                {entry.jumpTarget && (
                  <button
                    type="button"
                    onClick={() => {
                      setTerminalOpen(false);
                      entry.jumpTarget?.action();
                    }}
                    className="self-start mt-1 px-3 py-1 rounded-full bg-primary/15 border border-primary/50 text-primary text-label-sm hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                  >
                    → {entry.jumpTarget.label}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Quick Command Chips */}
          <div className="px-4 py-2 border-t border-outline-variant/60 flex flex-wrap gap-1.5 bg-surface-container-lowest">
            {['help', 'about', 'projects', 'skills', 'lab', 'recruiter', 'ai', 'clear'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => runCommand(chip)}
                className="px-2.5 py-0.5 rounded-full bg-surface-container-low border border-outline-variant hover:border-primary font-mono text-label-sm text-on-surface-variant hover:text-primary cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(cmdInput);
            }}
            className="px-4 py-3 border-t border-outline-variant flex items-center gap-2 bg-surface-container-low"
          >
            <span className="font-mono text-label-md electric-lime-text">gmkx$</span>
            <input
              ref={inputRef}
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
                  e.preventDefault();
                  const nextIdx = Math.min(cmdHistory.length - 1, histCursor + 1);
                  setHistCursor(nextIdx);
                  setCmdInput(cmdHistory[nextIdx]);
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  if (histCursor <= 0) {
                    setHistCursor(-1);
                    setCmdInput('');
                  } else {
                    const nextIdx = histCursor - 1;
                    setHistCursor(nextIdx);
                    setCmdInput(cmdHistory[nextIdx]);
                  }
                }
              }}
              placeholder="Type a command (help, projects, lab)..."
              className="flex-1 bg-transparent text-on-surface font-mono text-label-md focus:outline-none placeholder-outline"
            />
            <span className="terminal-neon-cursor" aria-hidden="true" />
          </form>
        </div>
      )}
    </>
  );
};
