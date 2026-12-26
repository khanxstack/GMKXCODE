import { useEffect, useState } from 'react';
import {
  FolderGit2,
  HelpCircle,
  Home,
  Layers,
  Plus,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { ASSETS } from '../data/portfolioData';
import { SafeImage } from './SafeImage';
import { ParticleText } from './ParticleText';

interface FloatingIdentityDockProps {
  onReplayIntro: () => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#home', icon: Home },
  { id: 'work', label: 'Work', href: '#work', icon: FolderGit2 },
  { id: 'about', label: 'About', href: '#about', icon: User },
  { id: 'services', label: 'Services', href: '#services', icon: Layers },
  { id: 'faq', label: 'FAQ', href: '#faq', icon: HelpCircle },
  { id: 'contact', label: 'Contact', href: '#contact', icon: Send },
];

export function FloatingIdentityDock({ onReplayIntro }: FloatingIdentityDockProps) {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      const ids = ['home', 'work', 'about', 'services', 'faq', 'contact'];
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 240) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-4 z-50 flex flex-col items-center px-4 md:px-6 pointer-events-none">
      <div className="pointer-events-auto relative w-full max-w-[540px] flex flex-col items-center">
        {/* Transparent Floating Identity Box (no background, blur, border, outline, or shadow) */}
        <div
          className="w-full p-2 flex items-center justify-between gap-3 bg-transparent border-0 outline-none shadow-none"
          style={{
            background: 'transparent',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none',
            border: 'none',
            outline: 'none',
            boxShadow: 'none',
          }}
        >
          <a
            href="#home"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 min-w-0 group pr-2"
          >
            <div className="relative w-11 h-11 shrink-0 rounded-xl overflow-hidden border border-white/15 bg-[#181A20]">
              <SafeImage
                src={ASSETS.portrait}
                alt="Ghulam Mohammed Khan Asim"
                fallbackLabel="GK"
                className="w-full h-full object-cover object-[50%_18%] transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <div className="min-w-0 flex flex-col">
              <span
                className="font-title text-xs sm:text-sm font-semibold text-[#F5F2EB] tracking-wide truncate"
                style={{ textShadow: '0 1px 10px rgba(0, 0, 0, 0.85)' }}
              >
                Ghulam Mohammed Khan Asim
              </span>
              <span
                className="text-[11px] sm:text-xs text-[#C0C0C0] truncate"
                style={{ textShadow: '0 1px 10px rgba(0, 0, 0, 0.85)' }}
              >
                Python Developer · Network &amp; Security Engineer
              </span>
            </div>
          </a>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            aria-controls="floating-nav-menu"
            className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1C1F26] border border-white/15 text-[#F5F2EB] hover:bg-[#F5F2EB] hover:text-[#080808] transition-all duration-200 cursor-pointer"
          >
            <Plus
              className={`w-4 h-4 transition-transform duration-300 ${open ? 'rotate-45' : 'rotate-0'}`}
            />
          </button>
        </div>

        {/* Expandable Spatial Command Menu */}
        {open && (
          <nav
            id="floating-nav-menu"
            aria-label="Primary Navigation"
            className="mt-3 w-full rounded-2xl border border-white/12 bg-[#111318]/96 p-3 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.95)] grid grid-cols-2 sm:grid-cols-3 gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#F5F2EB] text-[#080808]'
                      : 'text-[#D8D8D8] bg-[#181A20]/70 hover:bg-[#22252E] hover:text-white border border-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <ParticleText
                    text={item.label}
                    particleSize={1.15}
                    density={6}
                    color={active ? '#090A0D' : '#E7E7E5'}
                    highlightColor={active ? '#282828' : '#D8D8D5'}
                    highlightMode="motion"
                    shape="circle"
                    intro="gather"
                    scatter={22}
                    gatherDuration={750}
                    stagger={70}
                    clickBurst={false}
                    pointerRepel={6}
                    repelRadius={42}
                    idleDrift={0}
                    trigger="mount"
                    fontSize="12px"
                    fontWeight={500}
                    glow={false}
                  />
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onReplayIntro();
              }}
              className="col-span-2 sm:col-span-3 mt-1 flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#A3A3A3] border border-[#2A2A2A] hover:border-[#F5F2EB]/50 hover:text-[#F5F2EB] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Replay 3D Welcome Intro</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
