import React, { useEffect, useMemo, useState } from 'react';
import {
  CODE_SNIPPETS,
  CodeSnippetEntry,
  INTERVIEW_BANK,
  LAB_PROJECTS,
  LEARNING_ROADMAPS,
  getVerifiedAiReply,
} from '../data/portfolioData';
import { audioSynth } from '../utils/audioSynth';

interface AiIntelligenceCenterProps {
  open: boolean;
  initialTab?: string;
  onClose: () => void;
  onNotifyAchievement: (title: string, detail: string) => void;
}

type AiModuleTab = 'chat' | 'repos' | 'explainer' | 'interview' | 'voice' | 'roadmaps';

interface ChatMsg {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

interface RepoFileNode {
  path: string;
  type: string;
}

const AI_QUICK_PROMPTS = [
  'Summarize Asim’s top projects',
  'Tell me about his internships & B.E. degree',
  'List his 20 verified certifications',
  'What is his tech stack depth?',
  'How can I contact or hire him?',
];

export const AiIntelligenceCenter: React.FC<AiIntelligenceCenterProps> = ({
  open,
  initialTab,
  onClose,
  onNotifyAchievement,
}) => {
  const [activeTab, setActiveTab] = useState<AiModuleTab>('chat');

  useEffect(() => {
    if (initialTab && ['chat', 'repos', 'explainer', 'interview', 'voice', 'roadmaps'].includes(initialTab)) {
      setActiveTab(initialTab as AiModuleTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  /* ---------------- 1. PORTFOLIO CHAT ---------------- */
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome-msg',
      role: 'ai',
      text: 'Welcome to GMKX AI Intelligence Center. Ask me anything about Ghulam Mohammed Khan Asim’s verified projects, internships, certifications, skills, or contact details.',
    },
  ]);

  const sendChat = (promptText: string) => {
    const clean = promptText.trim();
    if (!clean) return;
    audioSynth.play('click');
    const reply = getVerifiedAiReply(clean);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: clean },
      { id: `a-${Date.now() + 1}`, role: 'ai', text: reply },
    ]);
    setChatInput('');
  };

  /* ---------------- 2. PROJECT INTELLIGENCE (GITHUB TREE) ---------------- */
  const repoChoices = useMemo(() => LAB_PROJECTS.filter((p) => p.repoSlug), []);
  const [selectedRepoId, setSelectedRepoId] = useState<string>(repoChoices[0]?.id || 'gmkxcode');
  const [repoTree, setRepoTree] = useState<RepoFileNode[]>([]);
  const [selectedFileContent, setSelectedFileContent] = useState<string>('');
  const [selectedFilePath, setSelectedFilePath] = useState<string>('');
  const [treeLoading, setTreeLoading] = useState(false);

  const selectedLabRepo = useMemo(
    () => repoChoices.find((r) => r.id === selectedRepoId) || repoChoices[0],
    [repoChoices, selectedRepoId]
  );

  useEffect(() => {
    if (!open || activeTab !== 'repos' || !selectedLabRepo?.repoSlug) return;
    let cancelled = false;
    const loadTree = async () => {
      setTreeLoading(true);
      setSelectedFileContent('');
      setSelectedFilePath('');
      try {
        const res = await fetch(
          `https://api.github.com/repos/${selectedLabRepo.repoSlug}/git/trees/main?recursive=1`
        );
        if (!res.ok) throw new Error('Tree unavailable');
        const data = await res.json();
        if (!cancelled && Array.isArray(data.tree)) {
          setRepoTree(data.tree.filter((n: RepoFileNode) => n.type === 'blob').slice(0, 18));
        }
      } catch {
        if (!cancelled) {
          setRepoTree(selectedLabRepo.entryPoints.map((ep) => ({ path: ep, type: 'blob' })));
        }
      } finally {
        if (!cancelled) setTreeLoading(false);
      }
    };
    loadTree();
    return () => {
      cancelled = true;
    };
  }, [open, activeTab, selectedLabRepo]);

  const loadRepoFile = async (filePath: string) => {
    if (!selectedLabRepo?.repoSlug) return;
    setSelectedFilePath(filePath);
    setSelectedFileContent('Loading file contents...');
    try {
      const res = await fetch(
        `https://raw.githubusercontent.com/${selectedLabRepo.repoSlug}/main/${filePath}`
      );
      if (!res.ok) throw new Error('Fetch failed');
      const txt = await res.text();
      setSelectedFileContent(txt.slice(0, 3500));
    } catch {
      const fallback = CODE_SNIPPETS[selectedLabRepo.codeKey]?.snippet;
      setSelectedFileContent(
        fallback || `// ${filePath} preview offline — inspect full source on GitHub: ${selectedLabRepo.githubUrl}`
      );
    }
  };

  /* ---------------- 3. CODE EXPLAINER ---------------- */
  const [explainerKey, setExplainerKey] = useState<CodeSnippetEntry['key']>('ts');
  const [explainerLevel, setExplainerLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const activeExplainer = CODE_SNIPPETS[explainerKey];

  /* ---------------- 4. INTERVIEW SIMULATOR ---------------- */
  const domains = useMemo(() => Object.keys(INTERVIEW_BANK), []);
  const [intDomain, setIntDomain] = useState<string>(domains[0]);
  const [intIdx, setIntIdx] = useState(0);
  const [intChoice, setIntChoice] = useState<number | null>(null);
  const [intChecked, setIntChecked] = useState(false);
  const [intCodeAnswer, setIntCodeAnswer] = useState('');
  const [intScore, setIntScore] = useState(0);
  const [intHistory, setIntHistory] = useState<{ domain: string; score: number; total: number; date: string }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('gmkx_interview_history') || '[]');
    } catch {
      return [];
    }
  });

  const domainQuestions = INTERVIEW_BANK[intDomain] || [];
  const currentIntQ = domainQuestions[intIdx];

  useEffect(() => {
    setIntIdx(0);
    setIntChoice(null);
    setIntChecked(false);
    setIntScore(0);
    setIntCodeAnswer(domainQuestions[0]?.starterCode || '');
  }, [intDomain]);

  useEffect(() => {
    if (currentIntQ?.isCoding) {
      setIntCodeAnswer(currentIntQ.starterCode || '');
    }
  }, [intIdx, currentIntQ]);

  const checkInterviewQuestion = () => {
    if (!currentIntQ || intChecked) return;
    setIntChecked(true);
    let earned = false;
    if (currentIntQ.isCoding && currentIntQ.keywords) {
      earned = currentIntQ.keywords.every((kw) => intCodeAnswer.includes(kw));
    } else if (intChoice === currentIntQ.ans) {
      earned = true;
    }
    if (earned) {
      audioSynth.play('achievement');
      setIntScore((s) => s + 1);
    }
  };

  const nextInterviewQuestion = () => {
    if (intIdx + 1 < domainQuestions.length) {
      setIntIdx((i) => i + 1);
      setIntChoice(null);
      setIntChecked(false);
    } else {
      const entry = {
        domain: intDomain,
        score: intScore,
        total: domainQuestions.length,
        date: new Date().toLocaleDateString(),
      };
      const updated = [entry, ...intHistory.slice(0, 4)];
      setIntHistory(updated);
      try {
        localStorage.setItem('gmkx_interview_history', JSON.stringify(updated));
      } catch {
        // Ignore
      }
      onNotifyAchievement('Interview Round Complete', `${intDomain}: ${intScore}/${domainQuestions.length}`);
      setIntIdx(0);
      setIntChoice(null);
      setIntChecked(false);
      setIntScore(0);
    }
  };

  /* ---------------- 5. VOICE & SPEECH STUDIO ---------------- */
  const [speechText, setSpeechText] = useState(
    'Ghulam Mohammed Khan Asim is a B.E. Information Technology candidate skilled in Python full-stack development, machine learning, cloud fundamentals, and cybersecurity.'
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speakBriefing = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(speechText);
    utter.rate = 1;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  /* ---------------- 6. LEARNING ROADMAPS & SKILL TRACKER ---------------- */
  const [roadmapKey, setRoadmapKey] = useState<string>('python');
  const [completedTopics, setCompletedTopics] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('gmkx_roadmap_done') || '["py-fund","net-osi","sec-cia"]');
    } catch {
      return ['py-fund'];
    }
  });

  const activeRoadmap = LEARNING_ROADMAPS[roadmapKey] || LEARNING_ROADMAPS.python;

  const toggleTopicDone = (topicId: string) => {
    audioSynth.play('click');
    setCompletedTopics((prev) => {
      const next = prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId];
      try {
        localStorage.setItem('gmkx_roadmap_done', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const totalTopicsCount = Object.values(LEARNING_ROADMAPS).reduce(
    (sum, r) => sum + r.stages.reduce((s2, st) => s2 + st.topics.length, 0),
    0
  );
  const masteryPct = Math.round((completedTopics.length / Math.max(1, totalTopicsCount)) * 100);

  if (!open) return null;

  return (
    <div
      id="gmkx-ai-center"
      role="dialog"
      aria-modal="true"
      aria-label="GMKX AI Intelligence Center"
      className="fixed inset-0 z-[105] bg-surface-dim/92 backdrop-blur-xl flex items-center justify-center p-2 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-6xl h-[92dvh] rounded-2xl bg-surface-container border border-primary/45 shadow-[0_28px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <header className="px-5 py-4 border-b border-outline-variant bg-surface-container-low flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#A3E635] ai-neural-dot" />
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">
                GMKX AI // INTELLIGENCE CENTER
              </h2>
              <span className="font-label text-label-sm text-primary">
                PORTFOLIO KNOWLEDGE ENGINE • INTERVIEW DRILLS • ROADMAPS
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Intelligence Center"
            className="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </header>

        {/* Body Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left Navigation Rail */}
          <aside className="md:col-span-3 border-b md:border-b-0 md:border-r border-outline-variant bg-surface-container-lowest p-3 flex md:flex-col gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'chat', label: 'Portfolio Chat', icon: 'forum' },
                { id: 'repos', label: 'Project Intelligence', icon: 'account_tree' },
                { id: 'explainer', label: 'Code Explainer', icon: 'code' },
                { id: 'interview', label: 'Interview Simulator', icon: 'psychology' },
                { id: 'voice', label: 'Voice & Speech', icon: 'record_voice_over' },
                { id: 'roadmaps', label: 'Learning Roadmaps', icon: 'route' },
              ] as const
            ).map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  audioSynth.play('click');
                  setActiveTab(mod.id);
                }}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border font-label text-label-md whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === mod.id
                    ? 'bg-primary/15 border-primary text-primary'
                    : 'bg-surface-container-low border-transparent text-on-surface-variant hover:border-outline-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">{mod.icon}</span>
                <span>{mod.label}</span>
              </button>
            ))}
          </aside>

          {/* Right Workspace Pane */}
          <div className="md:col-span-9 p-4 sm:p-6 overflow-y-auto flex flex-col gap-5">
            {/* 1. PORTFOLIO CHAT */}
            {activeTab === 'chat' && (
              <div className="flex flex-col h-full gap-4">
                <div className="flex flex-wrap gap-2">
                  {AI_QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      onClick={() => sendChat(qp)}
                      className="px-3 py-1.5 rounded-full bg-surface-container-low border border-outline-variant hover:border-primary font-label text-label-sm text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      {qp}
                    </button>
                  ))}
                </div>

                <div className="flex-1 rounded-xl bg-surface-container-lowest border border-outline-variant p-4 overflow-y-auto flex flex-col gap-3 min-h-[260px]">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[85%] rounded-xl px-4 py-3 font-body text-body-md ${
                        m.role === 'user'
                          ? 'self-end bg-primary text-on-primary'
                          : 'self-start bg-surface-container-low border border-outline-variant text-on-surface'
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChat(chatInput);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask about Asim's projects, internships, certifications, or stack..."
                    className="flex-1 px-4 py-3 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
                  >
                    Ask AI
                  </button>
                </form>
              </div>
            )}

            {/* 2. PROJECT INTELLIGENCE */}
            {activeTab === 'repos' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {repoChoices.map((rc) => (
                    <button
                      key={rc.id}
                      type="button"
                      onClick={() => setSelectedRepoId(rc.id)}
                      className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm cursor-pointer ${
                        selectedRepoId === rc.id
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low border-outline-variant text-on-surface-variant'
                      }`}
                    >
                      {rc.repoSlug}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 rounded-xl bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-2">
                    <span className="font-label text-label-sm text-primary">
                      REPOSITORY FILES {treeLoading ? '(LOADING...)' : ''}
                    </span>
                    {repoTree.map((node) => (
                      <button
                        key={node.path}
                        type="button"
                        onClick={() => loadRepoFile(node.path)}
                        className={`text-left px-3 py-1.5 rounded-lg font-mono text-label-sm transition-colors cursor-pointer ${
                          selectedFilePath === node.path
                            ? 'bg-primary/15 text-primary border border-primary/40'
                            : 'text-on-surface-variant hover:bg-surface-container-low'
                        }`}
                      >
                        {node.path}
                      </button>
                    ))}
                  </div>

                  <div className="lg:col-span-7 rounded-xl bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-label-sm text-primary">
                        {selectedFilePath || selectedLabRepo?.title}
                      </span>
                      {selectedLabRepo?.githubUrl && (
                        <a
                          href={selectedLabRepo.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-label text-label-sm electric-lime-text hover:underline"
                        >
                          Open GitHub →
                        </a>
                      )}
                    </div>
                    <pre className="font-mono text-label-sm text-on-surface-variant whitespace-pre-wrap overflow-auto max-h-80">
                      {selectedFileContent ||
                        `${selectedLabRepo?.description}\n\nArchitecture: ${selectedLabRepo?.arch}\n\nClick any file on the left to inspect its contents.`}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* 3. CODE EXPLAINER */}
            {activeTab === 'explainer' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {Object.values(CODE_SNIPPETS).map((s) => (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => setExplainerKey(s.key)}
                        className={`px-3 py-1.5 rounded-full border font-label text-label-sm cursor-pointer ${
                          explainerKey === s.key
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-container-low border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        {s.title.split('—')[0].trim()}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-1.5">
                    {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setExplainerLevel(lvl)}
                        className={`px-3 py-1 rounded-full border font-label text-label-sm capitalize cursor-pointer ${
                          explainerLevel === lvl
                            ? 'electric-lime-border bg-[#A3E635]/15 electric-lime-text'
                            : 'bg-surface-container-lowest border-outline-variant text-outline'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {activeExplainer.snippet && (
                  <pre className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant font-mono text-label-md text-on-surface overflow-auto max-h-56">
                    {activeExplainer.snippet}
                  </pre>
                )}

                <div className="p-5 rounded-xl bg-surface-container-low border border-primary/40 flex flex-col gap-2">
                  <span className="font-label text-label-sm text-primary uppercase">
                    {explainerLevel} ANALYSIS
                  </span>
                  <p className="font-body text-body-md text-on-surface">{activeExplainer.levels[explainerLevel]}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {activeExplainer.deps.map((d) => (
                      <span
                        key={d}
                        className="px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-mono text-label-sm text-on-surface-variant"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. INTERVIEW SIMULATOR */}
            {activeTab === 'interview' && currentIntQ && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {domains.map((dom) => (
                      <button
                        key={dom}
                        type="button"
                        onClick={() => setIntDomain(dom)}
                        className={`px-3 py-1.5 rounded-full border font-label text-label-sm cursor-pointer ${
                          intDomain === dom
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-container-low border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        {dom}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-label-sm electric-lime-text">
                    SCORE: {intScore} / {domainQuestions.length}
                  </span>
                </div>

                <div className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-primary">
                      {currentIntQ.topic} • {currentIntQ.diff}
                    </span>
                    <span className="font-mono text-label-sm text-outline">
                      Q{intIdx + 1} / {domainQuestions.length}
                    </span>
                  </div>

                  {currentIntQ.isCoding ? (
                    <>
                      <h3 className="font-headline text-title-lg text-on-surface">{currentIntQ.title}</h3>
                      <p className="font-body text-body-md text-on-surface-variant">{currentIntQ.problem}</p>
                      <textarea
                        rows={5}
                        value={intCodeAnswer}
                        onChange={(e) => setIntCodeAnswer(e.target.value)}
                        className="w-full p-3.5 rounded-lg bg-surface-container-low border border-outline-variant font-mono text-label-md text-on-surface focus:border-primary focus:outline-none"
                      />
                    </>
                  ) : (
                    <>
                      <h3 className="font-headline text-title-lg text-on-surface">{currentIntQ.q}</h3>
                      <div className="flex flex-col gap-2">
                        {currentIntQ.opts?.map((opt, idx) => {
                          const isAns = idx === currentIntQ.ans;
                          let cls = 'bg-surface-container-low border-outline-variant text-on-surface';
                          if (intChecked) {
                            if (isAns) cls = 'bg-success/15 border-success text-success';
                            else if (intChoice === idx) cls = 'bg-error/15 border-error text-error';
                          } else if (intChoice === idx) {
                            cls = 'bg-primary/15 border-primary text-primary';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={intChecked}
                              onClick={() => setIntChoice(idx)}
                              className={`p-3 rounded-lg border text-left font-body text-body-md cursor-pointer ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {intChecked && (
                    <div className="p-3.5 rounded-lg bg-surface-container-low border border-primary/40 font-body text-body-md text-on-surface-variant">
                      {currentIntQ.exp}
                    </div>
                  )}

                  <div className="flex justify-end gap-3">
                    {!intChecked ? (
                      <button
                        type="button"
                        disabled={!currentIntQ.isCoding && intChoice === null}
                        onClick={checkInterviewQuestion}
                        className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md disabled:opacity-40 cursor-pointer"
                      >
                        Verify Answer
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={nextInterviewQuestion}
                        className="px-5 py-2 rounded-full electric-lime-btn font-label text-label-md cursor-pointer"
                      >
                        {intIdx + 1 < domainQuestions.length ? 'Next Question' : 'Complete Round'}
                      </button>
                    )}
                  </div>
                </div>

                {intHistory.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {intHistory.map((h, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-mono text-label-sm text-outline"
                      >
                        {h.domain}: {h.score}/{h.total}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. VOICE & SPEECH STUDIO */}
            {activeTab === 'voice' && (
              <div className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-4">
                <span className="font-label text-label-sm text-primary">SPEECH SYNTHESIS BRIEFING</span>
                <h3 className="font-headline text-title-lg text-on-surface">Audio Candidate Briefing</h3>
                <textarea
                  rows={4}
                  value={speechText}
                  onChange={(e) => setSpeechText(e.target.value)}
                  className="w-full p-4 rounded-lg bg-surface-container-low border border-outline-variant font-body text-body-md text-on-surface"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={speakBriefing}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">play_arrow</span>
                    <span>{isSpeaking ? 'Speaking...' : 'Read Aloud'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      window.speechSynthesis?.cancel();
                      setIsSpeaking(false);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-md cursor-pointer"
                  >
                    <span>Stop</span>
                  </button>
                </div>
              </div>
            )}

            {/* 6. LEARNING ROADMAPS & SKILL TRACKER */}
            {activeTab === 'roadmaps' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(LEARNING_ROADMAPS).map(([key, rm]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setRoadmapKey(key)}
                        className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm cursor-pointer ${
                          roadmapKey === key
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-container-low border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        {rm.careerPath}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-label-sm electric-lime-text">
                    TRACKER PROGRESS: {masteryPct}% ({completedTopics.length}/{totalTopicsCount})
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant">
                  <h3 className="font-headline text-title-lg text-on-surface">{activeRoadmap.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{activeRoadmap.description}</p>
                </div>

                {activeRoadmap.stages.map((stage) => (
                  <div key={stage.stage} className="flex flex-col gap-3">
                    <span className="font-label text-label-sm text-primary">{stage.stage}</span>
                    {stage.topics.map((topic) => {
                      const done = completedTopics.includes(topic.id);
                      return (
                        <div
                          key={topic.id}
                          className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            done
                              ? 'bg-[#A3E635]/10 electric-lime-border'
                              : 'bg-surface-container-low border-outline-variant'
                          }`}
                        >
                          <div>
                            <h4 className="font-headline text-body-lg text-on-surface">{topic.title}</h4>
                            <p className="font-body text-body-md text-on-surface-variant">{topic.objectives}</p>
                            <span className="font-mono text-label-sm text-outline block mt-1">
                              Exercise: {topic.exercise} • Mini-Project: {topic.miniProject}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleTopicDone(topic.id)}
                            className={`px-4 py-1.5 rounded-full border font-label text-label-sm shrink-0 cursor-pointer ${
                              done
                                ? 'electric-lime-btn border-transparent'
                                : 'bg-surface-container-high border-outline-variant text-on-surface'
                            }`}
                          >
                            {done ? 'Completed ✓' : 'Mark Done'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
