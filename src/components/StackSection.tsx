import { useEffect, useRef, useState } from 'react';

export function StackSection() {
  const orbitalStageRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const stage = orbitalStageRef.current;
    if (!stage || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(entry.isIntersecting);
        });
      },
      { threshold: 0.1 }
    );
    obs.observe(stage);
    return () => obs.disconnect();
  }, []);

  const pauseClass = isVisible ? '' : 'paused-animation';

  return (
    <section id="stack" className="py-16 md:py-section grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
      <div className="lg:col-span-6 flex flex-col gap-6 gs-reveal">
        <span className="font-label text-label-md text-primary">TECHNICAL ARSENAL</span>
        <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface text-balance">
          Full-Stack Depth Meets AI &amp; Security
        </h2>
        <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
          Every layer of the stack is built for reliability—from Python data pipelines and SQL schemas to type-safe
          React frontends and secure network foundations.
        </p>

        {/* Grouped Skill Chips */}
        <div className="flex flex-col gap-5 pt-2">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-outline">LANGUAGES &amp; DATA</span>
            <div className="flex flex-wrap gap-2">
              {['Python', 'JavaScript', 'TypeScript', 'SQL', 'HTML5 & CSS3'].map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface"
                >
                  {tech}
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

      {/* Orbital Tech Icons Visualization */}
      <div className="lg:col-span-6 flex items-center justify-center gs-reveal">
        <div
          id="orbital-stage"
          ref={orbitalStageRef}
          className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full border border-outline-variant/60 bg-surface-container-lowest/60 flex items-center justify-center"
        >
          {/* Inner Ring */}
          <div className="absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full border border-dashed border-primary/30" />

          {/* Center Hub */}
          <div
            className={`z-10 w-24 h-24 rounded-full bg-surface-container border border-primary/60 flex flex-col items-center justify-center gap-0.5 animate-float-slow ${pauseClass}`}
          >
            <span className="font-headline text-title-lg text-primary">KHXN</span>
            <span className="font-label text-label-sm text-outline">STACK</span>
          </div>

          {/* Orbiting Tech Nodes */}
          <div className={`orbit-ring absolute inset-0 animate-orbit ${pauseClass}`}>
            <div
              className={`absolute -top-5 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-surface-container-high border border-primary/50 animate-orbit-counter flex items-center gap-1.5 ${pauseClass}`}
            >
              <span className="material-symbols-outlined text-primary text-body-md" aria-hidden="true">
                terminal
              </span>
              <span className="font-label text-label-sm text-on-surface">Python</span>
            </div>
            <div
              className={`absolute top-1/2 -right-6 -translate-y-1/2 px-3 py-1.5 rounded-full bg-surface-container-high border border-primary/50 animate-orbit-counter flex items-center gap-1.5 ${pauseClass}`}
            >
              <span className="material-symbols-outlined text-primary text-body-md" aria-hidden="true">
                code
              </span>
              <span className="font-label text-label-sm text-on-surface">React / TS</span>
            </div>
            <div
              className={`absolute -bottom-5 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-surface-container-high border border-secondary/50 animate-orbit-counter flex items-center gap-1.5 ${pauseClass}`}
            >
              <span className="material-symbols-outlined text-secondary text-body-md" aria-hidden="true">
                neurology
              </span>
              <span className="font-label text-label-sm text-on-surface">ML / AI</span>
            </div>
            <div
              className={`absolute top-1/2 -left-6 -translate-y-1/2 px-3 py-1.5 rounded-full bg-surface-container-high border border-outline-variant animate-orbit-counter flex items-center gap-1.5 ${pauseClass}`}
            >
              <span className="material-symbols-outlined text-primary text-body-md" aria-hidden="true">
                shield_lock
              </span>
              <span className="font-label text-label-sm text-on-surface">Security</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
