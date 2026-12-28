import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  FileText,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  type CredentialCategory,
  type CredentialItem,
} from '../data/portfolioData';
import { SafeImage } from './SafeImage';
import { ShinyText } from './ShinyText';
import { GooeyNav } from './GooeyNav';
import { CredentialCarousel } from './CredentialCarousel';

gsap.registerPlugin(ScrollTrigger);

type FilterKey = 'all' | CredentialCategory;

interface FilterDef {
  key: FilterKey;
  label: string;
}

const FILTER_DEFS: FilterDef[] = [
  { key: 'all', label: 'ALL' },
  { key: 'professional', label: 'PROFESSIONAL' },
  { key: 'specializations', label: 'SPECIALIZATIONS' },
  { key: 'courses', label: 'COURSES' },
  { key: 'workshops', label: 'WORKSHOPS' },
  { key: 'achievements', label: 'ACHIEVEMENTS' },
];

const CATEGORY_ICON: Record<CredentialCategory, typeof Award> = {
  professional: ShieldCheck,
  specializations: Layers,
  courses: BookOpen,
  workshops: Wrench,
  achievements: Trophy,
};

function getIssuerMonogram(issuer: string): string {
  const firstSegment = issuer.split('/')[0]?.trim() || issuer;
  const words = firstSegment.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return words[0].slice(0, 3).toUpperCase();
  }
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

interface CredentialPlateProps {
  item: CredentialItem;
  size?: 'card' | 'modal';
}

function CredentialPlate({ item, size = 'card' }: CredentialPlateProps) {
  const Icon = CATEGORY_ICON[item.category];
  const monogram = getIssuerMonogram(item.issuer);
  const isModal = size === 'modal';

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#090A0E] flex flex-col justify-between select-none ${
        isModal ? 'p-6 sm:p-8' : 'p-5 sm:p-6'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            'radial-gradient(120% 90% at 15% 0%, rgba(229, 228, 226, 0.11) 0%, rgba(15, 16, 20, 0.35) 45%, rgba(5, 5, 7, 0.96) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute border border-white/10 ${
          isModal ? 'inset-3 rounded-lg' : 'inset-2.5 rounded-md'
        }`}
      />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/15 bg-white/[0.04] text-[#E5E4E2] shrink-0">
            <Icon className="w-4 h-4" />
          </span>
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C0C0C0] truncate">
            {item.categoryLabel}
          </span>
        </div>
        <span className="font-mono text-[11px] tracking-[0.18em] text-[#92949A] tabular-nums shrink-0">
          {item.num}
        </span>
      </div>
      <div className="relative z-10 flex flex-col gap-2 my-auto py-4">
        <span
          className={`font-headline font-bold tracking-[-0.04em] leading-none text-transparent bg-clip-text bg-gradient-to-br from-white via-[#D8D8D8] to-[#77797D] ${
            isModal ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'
          }`}
        >
          {monogram}
        </span>
        <p
          className={`font-title font-semibold text-[#F2F3F5] leading-snug text-balance ${
            isModal ? 'text-lg sm:text-2xl max-w-xl' : 'text-sm sm:text-base line-clamp-2'
          }`}
        >
          {item.title}
        </p>
        <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#92949A] truncate">
          {item.issuer}
        </p>
      </div>
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-3 border-t border-white/10 font-mono text-[10px] sm:text-[11px] text-[#B8BAC0]">
        <span>{item.date || 'Date not printed'}</span>
        {item.credentialId && (
          <span className="tracking-[0.08em] text-[#E5E4E2] truncate max-w-[190px]">
            ID: {item.credentialId}
          </span>
        )}
      </div>
    </div>
  );
}

interface CredentialModalProps {
  item: CredentialItem;
  onClose: () => void;
}

function CredentialModal({ item, onClose }: CredentialModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [viewMode, setViewMode] = useState<'image' | 'pdf'>('image');
  const [activeDoc, setActiveDoc] = useState<'primary' | 'companion'>('primary');

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const getFocusable = () => {
      if (!dialogRef.current) return [] as HTMLElement[];
      return Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
          if (!active || active === first || !dialogRef.current?.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current?.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const Icon = CATEGORY_ICON[item.category];
  const showingCompanion = activeDoc === 'companion' && !!item.companionDocument;
  const currentImage = showingCompanion
    ? item.companionDocument?.image
    : item.image;
  const currentDocumentUrl = showingCompanion
    ? item.companionDocument?.documentUrl
    : item.documentUrl;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-10 bg-black/86 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credential-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0A0B0F] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.96)] text-[#F2F3F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E5E4E2]/55 to-transparent"
        />

        {/* Modal Header */}
        <div className="sticky top-0 z-30 flex items-start justify-between gap-4 px-4 sm:px-7 pt-4 sm:pt-5 pb-3.5 border-b border-white/10 bg-[#0A0B0F]/95 backdrop-blur-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/15 bg-white/[0.04] text-[#E5E4E2] shrink-0">
              <Icon className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="block font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C0C0C0] truncate">
                {item.categoryLabel}
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#92949A]">
                {item.featured ? `Featured Record · #${item.num}` : `Archive Record · #${item.num}`}
              </span>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close credential details"
            className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/15 bg-white/[0.03] text-[#E5E4E2] hover:bg-[#E5E4E2] hover:text-[#050507] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Viewer Controls (companion copy switch + Image/PDF toggle) */}
        <div className="px-4 sm:px-7 pt-4 flex flex-wrap items-center justify-between gap-2.5">
          {item.companionDocument ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveDoc('primary')}
                className={`px-3 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                  activeDoc === 'primary'
                    ? 'bg-[#E5E4E2] text-[#050507] border-[#E5E4E2] font-semibold'
                    : 'text-[#B8BAC0] border-white/15 hover:border-white/35 hover:text-white'
                }`}
              >
                Primary Copy
              </button>
              <button
                type="button"
                onClick={() => setActiveDoc('companion')}
                className={`px-3 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                  activeDoc === 'companion'
                    ? 'bg-[#E5E4E2] text-[#050507] border-[#E5E4E2] font-semibold'
                    : 'text-[#B8BAC0] border-white/15 hover:border-white/35 hover:text-white'
                }`}
              >
                {item.companionDocument.label}
              </button>
            </div>
          ) : (
            <div />
          )}

          {currentDocumentUrl && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode('image')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                  viewMode === 'image'
                    ? 'bg-white/15 text-white border-white/35'
                    : 'text-[#9A9CA3] border-white/12 hover:text-white hover:border-white/30'
                }`}
              >
                <ImageIcon className="w-3 h-3" />
                <span>Image</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-white/15 text-white border-white/35'
                    : 'text-[#9A9CA3] border-white/12 hover:text-white hover:border-white/30'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>PDF</span>
              </button>
            </div>
          )}
        </div>

        {/* Large Certificate Preview */}
        <div className="p-4 sm:p-7 pb-0 pt-3">
          <div className="relative w-full aspect-[1.414/1] rounded-xl overflow-hidden border border-white/14 bg-[#07080B]">
            {viewMode === 'pdf' && currentDocumentUrl ? (
              <iframe
                src={currentDocumentUrl}
                title={`${item.title} original PDF certificate`}
                className="w-full h-full bg-white"
              />
            ) : currentImage ? (
              <SafeImage
                src={currentImage}
                alt={`${item.title} certificate from ${item.issuer}`}
                loading="eager"
                fallbackLabel={getIssuerMonogram(item.issuer)}
                className="w-full h-full object-contain bg-[#07080B]"
              />
            ) : (
              <CredentialPlate item={item} size="modal" />
            )}
          </div>

          {showingCompanion && item.companionDocument && (
            <p className="mt-2.5 font-mono text-[11px] text-[#9A9CA3] leading-relaxed">
              {item.companionDocument.note}
            </p>
          )}
        </div>

        {/* Complete Available Metadata */}
        <div className="p-4 sm:p-7 flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <h3
              id="credential-modal-title"
              className="font-headline text-xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F5F2EB] text-balance"
            >
              {item.title}
            </h3>
            <p className="text-sm sm:text-base text-[#C0C0C0]">{item.issuer}</p>
          </div>

          {item.description && (
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#AFAFAF]">
              {item.description}
            </p>
          )}

          {item.skills && item.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.skills.map((skill) => (
                <span
                  key={skill}
                  className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded border border-white/12 bg-white/[0.03] text-[#C8CAD0]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-white/10">
            <div className="flex flex-col gap-1">
              <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#92949A]">
                Issuing Organization
              </dt>
              <dd className="text-sm text-[#E5E4E2]">{item.issuer}</dd>
            </div>
            {item.recipient && (
              <div className="flex flex-col gap-1">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#92949A]">
                  Recipient
                </dt>
                <dd className="text-sm text-[#E5E4E2]">{item.recipient}</dd>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#92949A]">
                Category
              </dt>
              <dd className="text-sm text-[#E5E4E2]">{item.categoryLabel}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#92949A]">
                Issue Date
              </dt>
              <dd className="text-sm text-[#E5E4E2] tabular-nums">
                {item.date || 'Not printed on document'}
              </dd>
            </div>
            {item.duration && (
              <div className="flex flex-col gap-1">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#92949A]">
                  Duration
                </dt>
                <dd className="text-sm text-[#E5E4E2]">{item.duration}</dd>
              </div>
            )}
            {item.credentialId && (
              <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-1">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#92949A]">
                  Credential / Code ID
                </dt>
                <dd className="font-mono text-xs sm:text-sm text-[#E5E4E2] tracking-[0.04em] break-all">
                  {item.credentialId}
                </dd>
              </div>
            )}
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-2.5">
              {item.verificationUrl && (
                <a
                  href={item.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E5E4E2] px-4 py-2.5 text-xs font-mono uppercase tracking-[0.12em] text-[#050507] font-semibold hover:bg-white transition-colors"
                >
                  <span>{item.verificationLabel || 'Verify Credential'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {currentDocumentUrl && (
                <a
                  href={currentDocumentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/18 bg-white/[0.04] px-4 py-2.5 text-xs font-mono uppercase tracking-[0.12em] text-[#F2F3F5] hover:border-white/40 hover:text-white transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open Original PDF</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-transparent px-4 py-2.5 text-xs font-mono uppercase tracking-[0.12em] text-[#C0C0C0] hover:border-white/40 hover:text-white transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CertificationsSection() {
  const [activeFilterIndex, setActiveFilterIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [selectedCredential, setSelectedCredential] = useState<CredentialItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const counts = useMemo(() => {
    const byCategory: Record<CredentialCategory, number> = {
      professional: 0,
      specializations: 0,
      courses: 0,
      workshops: 0,
      achievements: 0,
    };
    for (const item of CERTIFICATIONS) {
      byCategory[item.category] += 1;
    }
    return {
      all: CERTIFICATIONS.length,
      ...byCategory,
    };
  }, []);

  const totalDocuments = useMemo(
    () =>
      CERTIFICATIONS.reduce(
        (sum, item) => sum + 1 + (item.companionDocument ? 1 : 0),
        0
      ),
    []
  );

  const activeFilterDef = FILTER_DEFS[activeFilterIndex] ?? FILTER_DEFS[0];

  const gooeyLabels = useMemo(
    () =>
      FILTER_DEFS.map(
        (def) => `${def.label} ${String(counts[def.key]).padStart(2, '0')}`
      ),
    [counts]
  );

  const filteredCredentials = useMemo(() => {
    if (activeFilterDef.key === 'all') return CERTIFICATIONS;
    return CERTIFICATIONS.filter((item) => item.category === activeFilterDef.key);
  }, [activeFilterDef.key]);

  const stats = useMemo(
    () => [
      { label: 'Unique Records', value: counts.all },
      { label: 'Professional', value: counts.professional },
      { label: 'Specializations', value: counts.specializations },
      { label: 'Courses', value: counts.courses },
      { label: 'Workshops', value: counts.workshops },
      { label: 'Achievements', value: counts.achievements },
    ],
    [counts]
  );

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        root.querySelectorAll('[data-cred-reveal]'),
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  const handleFilterChange = (nextIndex: number) => {
    setActiveFilterIndex(nextIndex);
    setCarouselIndex(0);
  };

  const openModal = (item: CredentialItem, triggerEl: HTMLButtonElement | null) => {
    lastTriggerRef.current = triggerEl;
    setSelectedCredential(item);
  };

  const closeModal = () => {
    setSelectedCredential(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  return (
    <section
      id="credentials"
      ref={sectionRef}
      aria-label="Credentials and Recognition"
      className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-20 md:py-28 scroll-mt-24 overflow-x-clip"
    >
      <div className="bg-transparent border-0 shadow-none flex flex-col gap-10 md:gap-12">
        {/* Section Introduction — Constant static brushed-silver text */}
        <div className="text-center flex flex-col items-center gap-4 max-w-3xl mx-auto">
          <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.22em]">
            <ShinyText
              text="PROFESSIONAL DEVELOPMENT / VERIFIED CREDENTIALS"
              color="#A8AAB0"
              shineColor="#F5F6F8"
              angle={120}
            />
          </span>

          <h2 className="font-headline text-3xl sm:text-5xl md:text-[56px] font-bold leading-[1.08] tracking-[-0.03em] text-balance">
            <ShinyText
              text="Credentials & Recognition."
              color="#B8BAC0"
              shineColor="#FFFFFF"
              angle={125}
              glow={0.18}
            />
          </h2>

          <p className="text-sm sm:text-base leading-relaxed text-pretty max-w-xl">
            <ShinyText
              text="Continuous learning. Verified knowledge. Recognized achievements."
              color="#A2A5AC"
              shineColor="#ECEEF1"
              angle={120}
            />
          </p>
        </div>

        {/* Compact Hairline Statistics Area (static silver numbers) */}
        <div
          aria-label="Credential statistics"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-y border-white/12 divide-y sm:divide-y-0 sm:divide-x divide-white/10"
        >
          {stats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-4 px-2 sm:px-4 flex flex-col items-center text-center gap-1 ${
                idx % 2 === 1 ? 'border-l border-white/10 sm:border-l-0' : ''
              } ${idx >= 3 ? 'sm:border-t sm:border-white/10 lg:border-t-0' : ''}`}
            >
              <span className="font-headline text-2xl sm:text-[28px] font-semibold tracking-[-0.03em] tabular-nums leading-none">
                <ShinyText
                  text={String(stat.value).padStart(2, '0')}
                  color="#C2C4CA"
                  shineColor="#FFFFFF"
                  angle={125}
                />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#92949A]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Six Credential Category Filters via GooeyNav */}
        <div data-cred-reveal className="w-full">
          <GooeyNav
            items={gooeyLabels}
            activeIndex={activeFilterIndex}
            onChange={handleFilterChange}
            theme="dark"
            size="md"
            frame
            scrollable
            color="#E6E7E9"
            colors={['#C7C8CA', '#E6E7E9', '#FFFFFF']}
            activeTextColor="#111113"
            animationTime={600}
            particleCount={12}
            spread={42}
            timeVariance={220}
            gooeyness={0.45}
            wobble={0.35}
            hoverEffect
            ariaLabel="Credential category filters"
          />
        </div>

        {/* Liquid-Glass Horizontal Credential Carousel */}
        <div
          data-cred-reveal
          role="tabpanel"
          aria-label={`${activeFilterDef.label} credentials carousel`}
          className="w-full"
        >
          <CredentialCarousel
            items={filteredCredentials}
            activeIndex={carouselIndex}
            onActiveIndexChange={setCarouselIndex}
            onInspect={openModal}
            preset="liquid"
            intro="rise"
            focusOnClick
            captions
            autoPlay
            autoPlayInterval={2000}
            paused={Boolean(selectedCredential)}
          />
        </div>

        {/* Static Silver Archive Clarification */}
        <p className="text-center font-mono text-[10px] sm:text-[11px] text-[#9A9CA3] leading-relaxed max-w-2xl mx-auto">
          {counts.all} unique records archived from {totalDocuments} original PDF certificates — companion and co-issued copies remain accessible inside their corresponding modals.
        </p>

        {/* Subtle editorial section divider */}
        <div
          aria-hidden="true"
          className="w-full max-w-2xl mx-auto h-px bg-gradient-to-r from-transparent via-[#55585E]/50 to-transparent"
        />
      </div>

      {selectedCredential && (
        <CredentialModal item={selectedCredential} onClose={closeModal} />
      )}
    </section>
  );
}
