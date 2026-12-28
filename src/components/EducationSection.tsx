import { useRef } from 'react';
import { Award, GraduationCap, Shield, Trophy, Workflow } from 'lucide-react';
import { ParticleText } from './ParticleText';
import { TechText } from './TechText';
import { VariableProximity } from './VariableProximity';

interface AcademicMilestone {
  date: string;
  title: string;
  organization: string;
  detail: string;
  type: 'award' | 'project' | 'training' | 'workshop';
}

const CORE_COURSEWORK = [
  'Programming & Python',
  'Database Systems & SQL',
  'Computer Networking',
  'Cybersecurity Fundamentals',
  'Applied AI & Machine Learning',
];

const ACADEMIC_MILESTONES: AcademicMilestone[] = [
  {
    date: 'Jan 2, 2025',
    title: 'Third Prize — IGNITED SPECTRUM-25',
    organization: 'Project Expo · Dept. of Information Technology, LIET',
    detail:
      'Recognized at the department project expo for applied engineering and technical execution.',
    type: 'award',
  },
  {
    date: 'Nov 5–22, 2024',
    title: 'Microsoft Azure Fundamentals — Azure Pipelines',
    organization: '32-Hour Training · LIET Dept. of IT × SNIT Solutions Pvt. Ltd.',
    detail:
      'Completed intensive hands-on training covering Azure cloud fundamentals and CI/CD pipeline workflows.',
    type: 'training',
  },
  {
    date: 'Oct 24–26, 2024',
    title: 'Ethical Hacking & Cyber Security Workshop (Level-1)',
    organization: '3-Day / 18-Hour Workshop · LIET Dept. of IT × Supraja Technologies',
    detail:
      'Practiced foundational security assessment, network defense concepts, and ethical hacking methodology.',
    type: 'workshop',
  },
  {
    date: 'Academic ML',
    title: 'Thyroid Disease Prediction',
    organization: 'Academic Machine Learning Project · Python',
    detail:
      'Explored structured clinical feature analysis and predictive modeling workflows using Python.',
    type: 'project',
  },
];

function MilestoneIcon({ type }: { type: AcademicMilestone['type'] }) {
  switch (type) {
    case 'award':
      return <Trophy className="w-4 h-4 text-[#E5E4E2]" />;
    case 'training':
      return <Workflow className="w-4 h-4 text-[#E5E4E2]" />;
    case 'workshop':
      return <Shield className="w-4 h-4 text-[#E5E4E2]" />;
    case 'project':
      return <Award className="w-4 h-4 text-[#E5E4E2]" />;
  }
}

export function EducationSection() {
  const introRef = useRef<HTMLParagraphElement>(null);

  return (
    <section
      id="education"
      aria-label="Education and Academic Background"
      className="relative w-full max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28 flex flex-col gap-14 scroll-mt-24"
    >
      {/* Section Header */}
      <div className="flex flex-col items-center text-center gap-3">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#92949A]">
          <ParticleText
            text="Education"
            particleSize={1.3}
            density={4}
            color="#92949A"
            highlightColor="#E5E4E2"
            scatter={28}
            gatherDuration={750}
            stagger={70}
            pointerRepel={6}
            repelRadius={52}
          />
        </span>

        <h2 className="sr-only">Academic Foundation &amp; Milestones</h2>
        <div className="w-full max-w-5xl">
          <TechText
            text="Academic Foundation"
            fontSize={78}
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
          className="text-sm sm:text-base text-[#92949A] max-w-2xl leading-relaxed text-pretty pt-1"
        >
          <VariableProximity
            label="Grounded in Information Technology with hands-on academic projects, cloud pipeline training, and cybersecurity workshops."
            fromFontVariationSettings="'wght' 380, 'opsz' 9"
            toFontVariationSettings="'wght' 720, 'opsz' 24"
            containerRef={introRef}
            radius={115}
            falloff="exponential"
            scale={1.01}
            lift={0.01}
          />
        </p>
      </div>

      {/* Two-column editorial layout: Degree anchor left, Timeline right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Institution & Core Focus */}
        <div className="lg:col-span-5 flex flex-col gap-6 pt-2 lg:sticky lg:top-28">
          <div className="flex items-start gap-4 pb-6 border-b border-[#55585E]/35">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#55585E]/60 bg-[#151619]/70 text-[#E5E4E2] shrink-0">
              <GraduationCap className="w-5 h-5" />
            </span>
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#92949A]">
                Department of Information Technology
              </span>
              <h3 className="font-headline text-xl sm:text-2xl font-semibold text-[#E5E4E2] leading-snug">
                Lords Institute of Engineering and Technology
              </h3>
              <p className="text-xs font-mono text-[#C0C0C0] tracking-[0.06em]">
                UGC Autonomous · Hyderabad
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 text-sm text-[#AFAFAF] leading-relaxed">
            <p className="text-[#E5E4E2] font-medium">Information Technology Graduate</p>
            <p>
              Affiliated to Osmania University, approved by AICTE, and accredited by NBA and
              &lsquo;A&rsquo; grade by NAAC.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-[#55585E]/35">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#92949A]">
              Core Focus Areas
            </span>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-sm text-[#D8D8D8]">
              {CORE_COURSEWORK.map((subject) => (
                <li
                  key={subject}
                  className="flex items-center gap-3 py-1 border-b border-white/[0.06] last:border-b-0"
                >
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#C0C0C0]/80 shrink-0"
                  />
                  <span>{subject}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Verified Academic & Campus Milestones */}
        <div className="lg:col-span-7 flex flex-col divide-y divide-[#55585E]/30 border-y border-[#55585E]/30">
          {ACADEMIC_MILESTONES.map((item) => (
            <article
              key={item.title}
              className="py-7 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 group"
            >
              <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:w-36 shrink-0">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/12 bg-white/[0.03] group-hover:border-[#E5E4E2]/40 transition-colors">
                  <MilestoneIcon type={item.type} />
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#92949A] tabular-nums">
                  {item.date}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 min-w-0">
                <h3 className="font-title text-lg font-semibold text-[#E5E4E2] leading-snug">
                  {item.title}
                </h3>
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#C0C0C0]">
                  {item.organization}
                </p>
                <p className="text-sm text-[#9EA0A6] leading-relaxed text-pretty pt-1">
                  {item.detail}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
