import { useRef, useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { ASSETS, FAQ_CATEGORIES } from '../data/portfolioData';
import { SafeImage } from './SafeImage';
import { TechText } from './TechText';
import { VariableProximity } from './VariableProximity';
import { GooeyNav } from './GooeyNav';
import { SpecularButton } from './SpecularButton';

const TAB_KEYS = Object.keys(FAQ_CATEGORIES);
const TAB_LABELS = ['GENERAL', 'SKILLS', 'PROJECTS', 'OPPORTUNITIES'];

export function FaqSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const introRef = useRef<HTMLParagraphElement>(null);

  const activeKey = TAB_KEYS[activeIndex] ?? 'general';
  const currentCategory = FAQ_CATEGORIES[activeKey];

  const handleCategoryChange = (idx: number) => {
    setActiveIndex(idx);
    setOpenIndex(0);
  };

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="relative w-full max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28 scroll-mt-24"
    >
      {/* Completely transparent outer & inner containers so Ballpit shines through */}
      <div className="bg-transparent border-0 shadow-none p-2 sm:p-6 md:p-10 flex flex-col gap-10">
        {/* Header */}
        <div className="text-center flex flex-col items-center gap-3">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#92949A]">
            FAQs
          </span>

          <h2 className="sr-only">Frequently Asked Questions</h2>
          <div className="w-full max-w-5xl">
            <TechText
              text="Frequently Asked Questions"
              fontSize={82}
              fontWeight={600}
              align="center"
              color="#E5E4E2"
              accentColor="#C0C0C0"
              reach={140}
              selection
            />
          </div>

          <p
            ref={introRef}
            className="text-sm sm:text-base text-[#92949A] max-w-xl leading-relaxed text-pretty pt-1"
          >
            <VariableProximity
              label="Everything you might want to know about my background, technical focus, and projects."
              fromFontVariationSettings="'wght' 380, 'opsz' 9"
              toFontVariationSettings="'wght' 740, 'opsz' 26"
              containerRef={introRef}
              radius={115}
              falloff="exponential"
              scale={1.01}
              lift={0.01}
            />
          </p>
        </div>

        {/* Monochrome WebGL2 GooeyNav Category Tabs */}
        <div className="flex justify-center">
          <GooeyNav
            items={TAB_LABELS}
            activeIndex={activeIndex}
            onChange={handleCategoryChange}
            theme="dark"
            color="#C0C0C0"
            activeTextColor="#090A0D"
            size="md"
            frame={false}
            particleCount={12}
            spread={34}
            animationTime={500}
            timeVariance={180}
            gooeyness={0.42}
            wobble={0.32}
            hoverEffect
            ariaLabel="FAQ categories"
          />
        </div>

        {/* Transparent Accordion Rows (row dividers only) */}
        <div className="flex flex-col divide-y divide-white/12 border-y border-white/12 max-w-3xl w-full mx-auto bg-transparent">
          {currentCategory.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-1 bg-transparent">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left group cursor-pointer bg-transparent"
                >
                  <span className="font-title text-base sm:text-lg font-semibold text-[#E5E4E2] group-hover:text-white transition-colors">
                    {item.q}
                  </span>
                  <span
                    className={`shrink-0 w-8 h-8 rounded-full border border-[#55585E] inline-flex items-center justify-center text-[#E5E4E2] transition-all duration-300 ${
                      isOpen ? 'rotate-45 bg-[#E5E4E2] text-[#090A0D] border-[#E5E4E2]' : 'rotate-0 bg-transparent'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </span>
                </button>
                {isOpen && (
                  <div className="pb-5 pr-8 text-sm sm:text-base leading-relaxed text-[#AFAFAF]">
                    <p>{item.a}</p>
                    {item.linkHref && item.linkText && (
                      <a
                        href={item.linkHref}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-[#E5E4E2] underline underline-offset-4 hover:text-white"
                      >
                        <span>{item.linkText}</span>
                        {item.external && <ArrowUpRight className="w-3 h-3" />}
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Signature Contact Strip */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[#55585E] shrink-0 bg-transparent">
              <SafeImage
                src={ASSETS.portrait}
                alt="Ghulam Mohammed Khan Asim"
                loading="lazy"
                fallbackLabel="GK"
                className="w-full h-full object-cover object-[50%_18%]"
              />
            </div>
            <div className="flex flex-col text-center sm:text-left">
              <span className="text-sm font-medium text-[#E5E4E2]">
                Have another question? Reach out anytime.
              </span>
              <span className="text-xs font-mono text-[#C0C0C0]">
                Ghulam Mohammed Khan Asim · GMKXCODE
              </span>
            </div>
          </div>

          <SpecularButton
            href="#contact"
            tint="#FFFFFF"
            tintOpacity={0.025}
            textColor="#E5E4E2"
            edgeLightColor="#FFFFFF"
            baseEdgeColor="#77797D"
            radius={18}
            size="lg"
            intensity={0.85}
            idleIntensity={0.22}
            shineSize={10}
            shineFade={34}
            thickness={1.2}
            glow={0.45}
            followMouse
            proximity={180}
            autoAnimate={false}
            blur={0}
          >
            <span>LET&rsquo;S CONNECT</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </SpecularButton>
        </div>
      </div>
    </section>
  );
}
