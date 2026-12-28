import { useRef } from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { InfiniteSpiralGallery } from './InfiniteSpiralGallery';
import { Magnet } from './Magnet';
import { TechText } from './TechText';
import { VariableProximity } from './VariableProximity';
import { ParticleText } from './ParticleText';

export function HeroSection() {
  const introRef = useRef<HTMLParagraphElement>(null);

  return (
    <section
      id="home"
      className="relative w-full max-w-6xl mx-auto px-6 md:px-10 pt-14 md:pt-20 pb-20 md:pb-28 grid grid-cols-12 items-center gap-10 lg:gap-12"
    >
      {/* Left Editorial Copy */}
      <div className="col-span-12 lg:col-span-6 flex flex-col items-start gap-6">
        <a
          href="#services"
          className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-[0.14em] uppercase text-[#F2F3F5] hover:text-white transition-colors duration-300 [text-shadow:0_1px_10px_rgba(0,0,0,0.92),0_0_2px_rgba(0,0,0,0.98)]"
        >
          <ParticleText
            text="CRAFTING SOFTWARE"
            particleSize={1.75}
            density={3}
            color="#F2F3F5"
            highlightColor="#FFFFFF"
            highlightMode="motion"
            shape="circle"
            intro="gather"
            scatter={42}
            gatherDuration={1000}
            stagger={120}
            clickBurst={false}
            pointerRepel={8}
            repelRadius={60}
            idleDrift={0.08}
            trigger="mount"
            fontSize="12px"
            fontWeight={700}
            fontFamily='"JetBrains Mono", monospace'
            glow={false}
            className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
          />
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#F2F3F5] drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]" />
        </a>

        {/* TechText Hero Heading with semantic screen-reader h1 */}
        <div className="w-full">
          <h1 className="sr-only">Designing Ideas Through Code.</h1>
          <TechText
            text="Designing Ideas Through Code."
            fontWeight={600}
            fontSize={72}
            letterSpacing={-0.04}
            align="left"
            color="#E7E7E5"
            accentColor="#D8D8D5"
            reveal="letter"
            reach={150}
            softness={0.7}
            dashLength={4}
            dashGap={2}
            strokeWidth={1.5}
            specks={8}
            selection
            labels={false}
            draggable={false}
            bounce={0}
            clickKick={false}
            intro="none"
            guides={false}
            sweep={false}
            className="tech-heading tech-heading-hero"
          />
        </div>

        {/* Personal Introduction with VariableProximity */}
        <p
          ref={introRef}
          className="text-base md:text-lg leading-relaxed text-[#A3A3A3] max-w-xl text-pretty"
        >
          <strong className="font-medium text-[#E7E7E5]">
            <VariableProximity
              label="I'm Ghulam Mohammed Khan Asim,"
              className="gmkxcode-variable-proximity"
              fromFontVariationSettings="'wght' 500, 'opsz' 9"
              toFontVariationSettings="'wght' 800, 'opsz' 28"
              containerRef={introRef}
              radius={115}
              falloff="exponential"
              smoothing={0.18}
              scale={1.015}
              lift={0.015}
              idleWave={false}
              fontSize="inherit"
            />
          </strong>{' '}
          <VariableProximity
            label="an Information Technology graduate passionate about software development, networking, cybersecurity and emerging technologies."
            className="gmkxcode-variable-proximity"
            fromFontVariationSettings="'wght' 400, 'opsz' 9"
            toFontVariationSettings="'wght' 750, 'opsz' 28"
            containerRef={introRef}
            radius={115}
            falloff="exponential"
            smoothing={0.18}
            scale={1.015}
            lift={0.015}
            idleWave={false}
            fontSize="inherit"
          />
        </p>

        {/* Two Magnet-Wrapped Hero CTA Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Magnet
            padding={90}
            magnetStrength={3}
            maxOffset={18}
            axis="both"
            tilt={3}
            scale={1.035}
            exclusive
            wrapperClassName="hero-magnet hero-magnet-work"
            innerClassName="hero-magnet-inner"
          >
            <a
              href="#work"
              className="inline-flex items-center gap-2 rounded-full bg-[#F5F2EB] text-[#080808] px-6 py-3 text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap"
            >
              <span>Explore My Work</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </Magnet>

          <Magnet
            padding={90}
            magnetStrength={3}
            maxOffset={18}
            axis="both"
            tilt={3}
            scale={1.035}
            exclusive
            wrapperClassName="hero-magnet hero-magnet-contact"
            innerClassName="hero-magnet-inner"
          >
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#14171D] border border-white/15 text-[#F5F2EB] px-6 py-3 text-sm font-semibold hover:border-white/40 hover:bg-[#1C2029] transition-colors whitespace-nowrap"
            >
              <span>Let&apos;s Connect</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </Magnet>
        </div>

        {/* Identity Strip with ParticleText */}
        <div className="pt-4 border-t border-white/10 w-full flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#A3A3A3]">
          <ParticleText
            text="GMKXCODE"
            particleSize={1.45}
            density={5}
            color="#E7E7E5"
            highlightColor="#D8D8D5"
            highlightMode="motion"
            shape="circle"
            intro="gather"
            scatter={38}
            gatherDuration={950}
            stagger={110}
            clickBurst={false}
            pointerRepel={7}
            repelRadius={55}
            idleDrift={0.06}
            trigger="mount"
            fontSize="13px"
            fontWeight={700}
            fontFamily='"Radio Canada Big", sans-serif'
            glow={false}
          />
          <span aria-hidden="true" className="text-[#404040]">·</span>
          <a
            href="https://github.com/khanxstack"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#D8D8D8] hover:text-white transition-colors"
          >
            <Github className="w-3.5 h-3.5 shrink-0" />
            <ParticleText
              text="khanxstack"
              particleSize={1.25}
              density={6}
              color="#D8D8D5"
              highlightColor="#FFFFFF"
              highlightMode="motion"
              shape="circle"
              intro="gather"
              scatter={28}
              gatherDuration={850}
              stagger={90}
              clickBurst={false}
              pointerRepel={6}
              repelRadius={46}
              idleDrift={0}
              trigger="mount"
              fontSize="12px"
              fontWeight={500}
              glow={false}
            />
          </a>
          <span aria-hidden="true" className="text-[#404040]">·</span>
          <a href="#contact" className="max-w-full hover:text-[#F5F2EB] transition-colors">
            <ParticleText
              text="Open to technical collaborations"
              particleSize={1.25}
              density={6}
              color="#C4C4C2"
              highlightColor="#F2F3F5"
              highlightMode="motion"
              shape="circle"
              intro="gather"
              scatter={28}
              gatherDuration={900}
              stagger={90}
              clickBurst={false}
              pointerRepel={6}
              repelRadius={50}
              idleDrift={0}
              trigger="mount"
              fontSize="12px"
              fontWeight={400}
              glow={false}
              className="max-w-full overflow-hidden"
            />
          </a>
        </div>
      </div>

      {/* Right 3D InfiniteSpiral Engineering Gallery */}
      <div className="col-span-12 lg:col-span-6 flex items-center justify-center">
        <InfiniteSpiralGallery />
      </div>
    </section>
  );
}
