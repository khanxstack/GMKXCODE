import { SiFacebook, SiGithub, SiGmail, SiInstagram, SiX } from 'react-icons/si';
import { FaLinkedin } from 'react-icons/fa6';
import { GradientText } from './GradientText';
import { ParticleText } from './ParticleText';
import { LogoLoop, type LogoLoopItem } from './LogoLoop';

const FOOTER_NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

const FOOTER_SOCIAL_LOGOS: LogoLoopItem[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/welcometokhxncity',
    hoverColor: '#E1306C',
    icon: <SiInstagram />,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    href: 'https://www.facebook.com/khxn.protocol',
    hoverColor: '#1877F2',
    icon: <SiFacebook />,
  },
  {
    id: 'x',
    label: 'X',
    href: 'https://x.com/gmkasim_',
    hoverColor: '#FFFFFF',
    icon: <SiX />,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/gmkasim',
    hoverColor: '#0A66C2',
    icon: <FaLinkedin />,
  },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/khanxstack',
    hoverColor: '#FFFFFF',
    icon: <SiGithub />,
  },
  {
    id: 'gmail',
    label: 'Gmail',
    href: 'mailto:gmkasim.official@gmail.com',
    hoverColor: '#EA4335',
    icon: <SiGmail />,
  },
];

export function FooterSection() {
  return (
    <footer className="relative w-full max-w-6xl mx-auto px-6 md:px-10 pt-10 pb-14 bg-transparent border-0 shadow-none">
      {/* Three-part transparent footer structure */}
      <div className="bg-transparent border-0 shadow-none flex flex-col gap-10">
        {/* Part 1: Main Horizontal Row — GMKXCODE (left) + Navigation (right) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-[#55585E]/30">
          <div className="font-headline font-bold text-[clamp(2.8rem,7vw,5.4rem)] leading-none tracking-[-0.04em] select-none">
            <GradientText
              colors={['#77797D', '#E5E4E2', '#FFFFFF', '#A6A8AD', '#77797D']}
              animationSpeed={10}
              variant="flow"
              scale={3}
              yoyo
              glow={0.12}
              showBorder={false}
              pauseOnHover
              followPointer={false}
            >
              GMKXCODE
            </GradientText>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-mono uppercase tracking-[0.14em] text-[#92949A]"
          >
            {FOOTER_NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hover:text-[#E5E4E2] transition-colors whitespace-nowrap"
              >
                <ParticleText
                  text={link.label}
                  particleSize={1.25}
                  density={4}
                  color="#92949A"
                  highlightColor="#E5E4E2"
                  scatter={20}
                  gatherDuration={700}
                  stagger={50}
                  pointerRepel={5}
                  repelRadius={40}
                />
              </a>
            ))}
          </nav>
        </div>

        {/* Part 2: Subtle Copyright Line */}
        <div className="flex justify-center md:justify-start text-xs font-mono text-[#92949A]">
          <ParticleText
            text="© 2026 Ghulam Mohammed Khan Asim · GMKXCODE"
            particleSize={1.2}
            density={4}
            color="#92949A"
            highlightColor="#E5E4E2"
            scatter={20}
            gatherDuration={780}
            stagger={65}
          />
        </div>

        {/* Part 3: Separate Centered Bottom Row — Exactly 6 Unique Floating Social Icons */}
        <div className="relative z-10 w-full max-w-3xl mx-auto pt-2 flex justify-center">
          <LogoLoop
            logos={FOOTER_SOCIAL_LOGOS}
            logoHeight={25}
            gap={42}
            scaleOnHover
            magnify={0.18}
            labels="hover"
            ariaLabel="Official social profiles"
          />
        </div>
      </div>
    </footer>
  );
}
