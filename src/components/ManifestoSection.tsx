import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ASSETS } from '../data/portfolioData';
import { FlexCarousel, type FlexCarouselItem } from './FlexCarousel';
import { TextType } from './TextType';

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_CAROUSEL_ITEMS: FlexCarouselItem[] = [
  {
    src: ASSETS.capPythonDev,
    alt: 'Curiosity — exploring core mechanics and software architecture',
    title: 'Curiosity',
    subtitle: 'The Beginning',
  },
  {
    src: ASSETS.capBackend,
    alt: 'Consistency — disciplined iteration across backend systems',
    title: 'Consistency',
    subtitle: 'The Process',
  },
  {
    src: ASSETS.capDatabase,
    alt: 'Experimentation — testing data models and resilient structures',
    title: 'Experimentation',
    subtitle: 'The Exploration',
  },
  {
    src: ASSETS.capWebDev,
    alt: 'Evolution — refining interface craft and interaction systems',
    title: 'Evolution',
    subtitle: 'The Journey',
  },
  {
    src: ASSETS.capCloud,
    alt: 'Creation — shipping secure, thoughtful digital experiences',
    title: 'Creation',
    subtitle: 'The Outcome',
  },
];

const MANIFESTO_STATEMENT =
  'Curiosity drives what I build. Consistency shapes how I grow. Every project is another opportunity to learn, experiment and improve.';

export function ManifestoSection() {
  const quoteWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = quoteWrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about-manifesto"
      className="relative w-full max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28 flex flex-col items-center text-center gap-12"
    >
      <div className="flex flex-col items-center gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#92949A]">
          Philosophy
        </span>
        <h2 className="font-headline text-3xl sm:text-4xl md:text-[48px] font-bold tracking-[-0.025em] text-[#E5E4E2]">
          The Manifesto
        </h2>
      </div>

      {/* Seamless Infinite Left-to-Right Gallery */}
      <div className="manifesto-carousel w-full">
        <FlexCarousel
          items={MANIFESTO_CAROUSEL_ITEMS}
          preset="liquid"
          intro="rise"
          cardHeight={0.5}
          gap={12}
          radius={2}
          squeeze={0.2}
          focusOnClick
          captions
          autoplay={false}
          captureWheel
        />
      </div>

      {/* Editorial Quote with ScrollTrigger + TextType */}
      <div ref={quoteWrapRef} className="max-w-3xl mx-auto pt-2 flex flex-col items-center gap-6">
        <blockquote className="font-headline text-2xl sm:text-3xl md:text-[34px] font-semibold leading-[1.32] tracking-[-0.02em] text-[#E5E4E2] text-balance">
          <TextType
            as="p"
            text={MANIFESTO_STATEMENT}
            typingSpeed={38}
            initialDelay={150}
            pauseDuration={1200}
            deletingSpeed={0}
            loop={false}
            deleteMode="backspace"
            typeEffect="fade"
            mistakes={0}
            cursorStyle="bar"
            cursorGlide
            showCursor
            startOnVisible
          />
        </blockquote>

        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#C0C0C0]">
          Ghulam Mohammed Khan Asim
        </span>
      </div>

      <div
        aria-hidden="true"
        className="w-full max-w-2xl h-px bg-gradient-to-r from-transparent via-[#55585E]/55 to-transparent"
      />
    </section>
  );
}
