import taskflowPreviewImg from '../assets/images/taskflow_preview_clean_1798294342109.webp';
import novaPulsePreviewImg from '../assets/images/novapulse_preview_1798294321903.webp';
import quizPreviewImg from '../assets/images/project_quiz_preview_1798277047426.webp';
import pennywisePreviewImg from '../assets/images/project_pennywise_preview_1798277048750.webp';
import capPythonDevImg from '../assets/images/cap_python_color_1798450954841.webp';
import capWebDevImg from '../assets/images/cap_web_color_1798450954864.webp';
import capNetworkingImg from '../assets/images/cap_networking_color_1798455927002.webp';
import capSecurityImg from '../assets/images/cap_security_color_1798455926367.webp';
import capAIImg from '../assets/images/cap_ai_color_1798450956542.webp';
import capBackendImg from '../assets/images/cap_backend_color_1798450955421.webp';
import capDatabaseImg from '../assets/images/cap_database_color_1798450956152.webp';
import capCloudImg from '../assets/images/cap_cloud_color_1798450954989.webp';

const LOCAL_PORTRAIT = '/assets/aistudio/ilr_change_background_color_to_black_f8e8289d_2K_c4ba9d7e.jpg';

export const ASSETS = {
  portrait: LOCAL_PORTRAIT,
  contactLifestyle: LOCAL_PORTRAIT,
  taskflow: taskflowPreviewImg,
  novaPulse: novaPulsePreviewImg,
  quizPreview: quizPreviewImg,
  pennywisePreview: pennywisePreviewImg,
  capPythonDev: capPythonDevImg,
  capWebDev: capWebDevImg,
  capNetworking: capNetworkingImg,
  capSecurity: capSecurityImg,
  capAI: capAIImg,
  capBackend: capBackendImg,
  capDatabase: capDatabaseImg,
  capCloud: capCloudImg,
};

export interface ProjectItem {
  id: string;
  num: string;
  label: string;
  tag: string;
  title: string;
  subtitle: string;
  purpose: string;
  overview: string;
  features: string[];
  tech: string[];
  coverImage: string;
  repo: string;
  demo: string;
  accent: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'taskflow',
    num: '01',
    label: 'TaskFlow',
    tag: 'Productivity',
    title: 'TaskFlow — Productivity Dashboard',
    subtitle: 'Workflow & priority management dashboard',
    purpose:
      'Built to streamline daily task organization, priority tracking, and focused execution inside a distraction-free workspace.',
    overview:
      'TaskFlow is a clean productivity dashboard that structures daily workflows into clear, actionable lists with priority states and progress tracking.',
    features: [
      'Task creation, completion toggling, and priority organization',
      'Clean dashboard layout designed for focused daily planning',
      'Responsive interface across desktop and mobile viewports',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript'],
    coverImage: ASSETS.taskflow,
    repo: 'https://github.com/khanxstack/taskflow-productivity-dashboard',
    demo: 'https://khanxstack.github.io/taskflow-productivity-dashboard/',
    accent: '#D8D8D8',
  },
  {
    id: 'novapulse',
    num: '02',
    label: 'NOVA Pulse',
    tag: 'Product Launch',
    title: 'NOVA Pulse — Wireless Headphones Landing Page',
    subtitle: 'Editorial spatial audio product showcase',
    purpose:
      'Designed to present wireless spatial audio hardware through bold editorial typography, product storytelling, and smooth motion.',
    overview:
      'NOVA Pulse is a product launch landing page highlighting wireless headphone design, acoustic features, and interactive section transitions.',
    features: [
      'Editorial product hero and structured feature breakdown',
      'Smooth scroll-based visual hierarchy and motion polish',
      'Responsive product showcase adapted for desktop and mobile',
    ],
    tech: ['HTML5', 'CSS3', 'UI Motion'],
    coverImage: ASSETS.novaPulse,
    repo: 'https://github.com/khanxstack/nova-pulse-headphones',
    demo: 'https://khanxstack.github.io/nova-pulse-headphones/',
    accent: '#C7CDD8',
  },
  {
    id: 'quiz',
    num: '03',
    label: 'Quiz Application',
    tag: 'Interactive App',
    title: 'Quiz Application',
    subtitle: 'Timed interactive knowledge challenge',
    purpose:
      'Created to deliver an engaging, timed quiz experience with immediate answer feedback and accurate real-time score calculation.',
    overview:
      'Quiz Application guides users through timed multiple-choice questions, validates selections instantly, and summarizes final performance.',
    features: [
      'Timed question progression with instant answer validation',
      'Real-time score calculation and final results summary',
      'Component-driven UI built with React and TypeScript',
    ],
    tech: ['React', 'TypeScript', 'Tailwind CSS'],
    coverImage: ASSETS.quizPreview,
    repo: 'https://github.com/khanxstack/quiz-application',
    demo: 'https://khanxstack.github.io/quiz-application',
    accent: '#A9B9D6',
  },
  {
    id: 'pennywise',
    num: '04',
    label: 'Pennywise',
    tag: 'Finance Tracker',
    title: 'Pennywise — Smart Expense Tracker',
    subtitle: 'Personal spending & category ledger',
    purpose:
      'Engineered to help users monitor daily spending, organize expenses by category, and review financial activity with persistent local storage.',
    overview:
      'Pennywise is a smart expense-tracking application that records transactions, categorizes spending, and persists entries locally in the browser.',
    features: [
      'Expense entry logging with category organization',
      'Real-time balance and spending activity overview',
      'Client-side persistence using browser LocalStorage',
    ],
    tech: ['HTML5', 'CSS3', 'LocalStorage'],
    coverImage: ASSETS.pennywisePreview,
    repo: 'https://github.com/khanxstack/Pennywise-smart-expense-tracker',
    demo: 'https://khanxstack.github.io/Pennywise-smart-expense-tracker/',
    accent: '#75D6C4',
  },
];

export const SPIRAL_ITEMS = [
  {
    src: ASSETS.capCloud,
    alt: 'Cloud infrastructure, security, and container pipeline architecture',
    label: 'Cloud, Security & DevOps',
  },
  {
    src: ASSETS.capWebDev,
    alt: 'Responsive web and mobile interface systems',
    label: 'Frontend UI Systems',
  },
  {
    src: ASSETS.capDatabase,
    alt: 'Relational schema, database cylinders, and structured storage',
    label: 'Database & ORM',
  },
  {
    src: ASSETS.capBackend,
    alt: 'Microservices architecture and server-side topology',
    label: 'Backend Engineering',
  },
  {
    src: ASSETS.capPythonDev,
    alt: 'Python-centered development workflow and application components',
    label: 'Python Development',
  },
];

export const MANIFESTO_SLIDES = [
  {
    index: '01',
    category: 'Architecture',
    title: 'Full-Stack Systems',
    subtitle: 'End-to-end engineering from clean APIs to responsive interfaces.',
    src: ASSETS.capPythonDev,
    alt: 'Sapphire and amber glass full-stack engineering visualization',
  },
  {
    index: '02',
    category: 'Core Logic',
    title: 'Backend Engineering',
    subtitle: 'Structured Python services, concurrency, and resilient data pipelines.',
    src: ASSETS.capBackend,
    alt: 'Copper-amber and steel-blue backend systems topology artwork',
  },
  {
    index: '03',
    category: 'Persistence',
    title: 'Database & ORM Design',
    subtitle: 'Normalized schemas, query optimization, and reliable state models.',
    src: ASSETS.capDatabase,
    alt: 'Emerald-teal and bronze optical database architecture visual',
  },
  {
    index: '04',
    category: 'Interface Craft',
    title: 'Frontend UI Systems',
    subtitle: 'Tactile motion choreography, accessibility, and editorial precision.',
    src: ASSETS.capWebDev,
    alt: 'Cobalt, teal, and coral frosted glass frontend interface visual',
  },
  {
    index: '05',
    category: 'Infrastructure',
    title: 'Cloud & Network Security',
    subtitle: 'Hardened deployments, packet-level awareness, and defensive tooling.',
    src: ASSETS.capCloud,
    alt: 'Indigo and gold suspended monoliths cloud and security artwork',
  },
];

export const CAPABILITIES = [
  {
    title: 'Python Development',
    subtitle: 'Backend & Logic',
    accent: '#4AA8FF',
    src: ASSETS.capPythonDev,
  },
  {
    title: 'Web Development',
    subtitle: 'Modern Interfaces',
    accent: '#9B8CFF',
    src: ASSETS.capWebDev,
  },
  {
    title: 'Networking & Infrastructure',
    subtitle: 'Connected Systems',
    accent: '#39D5C8',
    src: ASSETS.capNetworking,
  },
  {
    title: 'Security & Cybersecurity',
    subtitle: 'Digital Protection',
    accent: '#55DDAA',
    src: ASSETS.capSecurity,
  },
  {
    title: 'Artificial Intelligence & ML',
    subtitle: 'Intelligent Systems',
    accent: '#C49BFF',
    src: ASSETS.capAI,
  },
  {
    title: 'Backend Engineering',
    subtitle: 'Server-side Architecture',
    accent: '#F0A56B',
    src: ASSETS.capBackend,
  },
  {
    title: 'Database Systems',
    subtitle: 'Structured Data',
    accent: '#5DB7E8',
    src: ASSETS.capDatabase,
  },
  {
    title: 'Cloud & Deployment',
    subtitle: 'Modern Delivery',
    accent: '#75D6C4',
    src: ASSETS.capCloud,
  },
];

export interface FaqEntry {
  q: string;
  a: string;
  linkText?: string;
  linkHref?: string;
  external?: boolean;
}

export const FAQ_CATEGORIES: Record<string, { label: string; items: FaqEntry[] }> = {
  general: {
    label: 'General',
    items: [
      {
        q: 'Who is Ghulam Mohammed Khan Asim?',
        a: 'I am an Information Technology graduate and software developer focused on Python development, computer networking, cybersecurity fundamentals, and building clean interactive web experiences.',
      },
      {
        q: 'What is GMKXCODE?',
        a: 'GMKXCODE is my personal engineering and creative development identity—bringing together software development, networking, security exploration, and thoughtful digital interfaces in one place.',
      },
      {
        q: 'What technologies does he work with?',
        a: 'I work primarily with Python, HTML, CSS, JavaScript, React, Git, and networking/security tooling, alongside exploring applied machine learning workflows.',
      },
      {
        q: 'What is his educational background?',
        a: 'I hold a degree in Information Technology, with academic and hands-on project focus spanning programming, database systems, networking, and security principles.',
      },
    ],
  },
  skills: {
    label: 'Skills',
    items: [
      {
        q: 'What are his primary technical skills?',
        a: 'My core technical areas include Python development, responsive web engineering, computer networking fundamentals, cybersecurity concepts, and practical AI tooling.',
      },
      {
        q: 'Why does he focus on Python?',
        a: 'Python offers clarity, versatility, and rapid iteration—making it ideal for scripting, backend logic, automation, data processing, and applied machine learning projects.',
      },
      {
        q: 'What networking and cybersecurity concepts is he exploring?',
        a: 'I focus on how packets, protocols, routing, and access controls operate in real systems, applying defensive thinking to write more reliable and resilient software.',
      },
      {
        q: 'How does he approach learning new technologies?',
        a: 'By building focused, real projects from fundamentals first—reading documentation, experimenting directly in code, and refining each iteration until the mechanics are clear.',
      },
    ],
  },
  projects: {
    label: 'Projects',
    items: [
      {
        q: 'What projects has he developed?',
        a: 'Showcased portfolio projects include TaskFlow, NOVA Pulse, Quiz Application, and Pennywise Smart Expense Tracker, alongside my academic Thyroid Disease Prediction machine learning project.',
      },
      {
        q: 'What is Pennywise Smart Expense Tracker?',
        a: 'Pennywise is a personal finance tracking project designed to help users log expenses cleanly, categorize spending, and maintain clear visibility into their budgets.',
      },
      {
        q: 'What is the Quiz Application?',
        a: 'An interactive quiz application featuring structured question flows, immediate feedback, and score tracking, available on GitHub under khanxstack.',
        linkText: 'View Quiz Application repository',
        linkHref: 'https://github.com/khanxstack/quiz-application',
        external: true,
      },
      {
        q: 'What is the Thyroid Disease Prediction project?',
        a: 'A machine learning classification project built in Python to explore structured clinical feature analysis and predictive modeling workflows.',
      },
      {
        q: 'What makes GMKXCODE different from a traditional portfolio?',
        a: 'Rather than a static list of links, GMKXCODE treats the portfolio itself as an interactive engineering showcase—combining 3D motion, tactile controls, and live project previews.',
      },
    ],
  },
  opportunities: {
    label: 'Opportunities',
    items: [
      {
        q: 'Is he available for internships?',
        a: 'Yes—I am open to internships and entry-level roles in software engineering, Python development, and junior network or security engineering.',
      },
      {
        q: 'Is he open to freelance opportunities?',
        a: 'Yes, I am open to select freelance web development, Python automation, and collaborative technical builds where quality and clarity matter.',
      },
      {
        q: 'How can recruiters contact him?',
        a: 'You can reach me directly via the Contact section below, by email at gmkasim.official@gmail.com, or on LinkedIn.',
        linkText: 'Go to Contact section',
        linkHref: '#contact',
        external: false,
      },
      {
        q: 'Where can visitors explore his GitHub projects?',
        a: 'All public repositories and live demos are hosted on GitHub at github.com/khanxstack.',
        linkText: 'Visit github.com/khanxstack',
        linkHref: 'https://github.com/khanxstack',
        external: true,
      },
    ],
  },
};

export const WELCOME_ROLES = [
  'Python Development',
  'Networking',
  'Cybersecurity',
  'Artificial Intelligence',
];

export const WELCOME_DISCIPLINES = [
  {
    num: '01',
    title: 'Python Development',
    description: 'Automation pipelines, backend APIs, and resilient systems engineering.',
    icon: 'code',
  },
  {
    num: '02',
    title: 'Networking',
    description: 'Routing topology, packet diagnostics, and low-latency infrastructure.',
    icon: 'network',
  },
  {
    num: '03',
    title: 'Cybersecurity',
    description: 'Threat hardening, defensive auditing, and zero-trust architecture.',
    icon: 'shield',
  },
  {
    num: '04',
    title: 'Artificial Intelligence',
    description: 'Applied machine learning, intelligent agents, and predictive tooling.',
    icon: 'cpu',
  },
] as const;

export const SOCIAL_LINKS = [
  {
    brand: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/gmkasim',
    aria: 'LinkedIn (@gmkasim)',
    external: true,
    backBg: 'linear-gradient(135deg, #0A66C2 0%, #004182 100%)',
  },
  {
    brand: 'gmail',
    label: 'Gmail',
    href: 'mailto:gmkasim.official@gmail.com',
    aria: 'Gmail (gmkasim.official@gmail.com)',
    external: false,
    backBg: 'linear-gradient(135deg, #EA4335 0%, #FBBC05 48%, #4285F4 100%)',
  },
  {
    brand: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/welcometokhxncity',
    aria: 'Instagram (@welcometokhxncity)',
    external: true,
    backBg: 'linear-gradient(135deg, #FCAF45 0%, #E1306C 52%, #833AB4 100%)',
  },
  {
    brand: 'x',
    label: 'X',
    href: 'https://x.com/gmkasim_',
    aria: 'X (@gmkasim_)',
    external: true,
    backBg: 'linear-gradient(135deg, #2A303A 0%, #0E1116 100%)',
  },
  {
    brand: 'facebook',
    label: 'Facebook',
    href: 'https://www.facebook.com/khxn.protocol',
    aria: 'Facebook (@khxn.protocol)',
    external: true,
    backBg: 'linear-gradient(135deg, #1877F2 0%, #0C4FA8 100%)',
  },
  {
    brand: 'github',
    label: 'GitHub',
    href: 'https://github.com/khanxstack',
    aria: 'GitHub — View repositories',
    external: true,
    backBg: 'linear-gradient(135deg, #323842 0%, #12161C 100%)',
  },
] as const;

export type CredentialCategory =
  | 'professional'
  | 'specializations'
  | 'courses'
  | 'workshops'
  | 'achievements';

export interface CredentialCompanionDoc {
  label: string;
  image: string;
  documentUrl: string;
  note: string;
}

export interface CredentialItem {
  id: string;
  num: string;
  title: string;
  issuer: string;
  recipient?: string;
  category: CredentialCategory;
  categoryLabel: string;
  date?: string;
  duration?: string;
  credentialId?: string;
  description?: string;
  skills?: string[];
  image?: string;
  documentUrl?: string;
  verificationUrl?: string;
  verificationLabel?: string;
  sourceFile?: string;
  featured?: boolean;
  note?: string;
  companionDocument?: CredentialCompanionDoc;
}

/**
 * Verified credential inventory extracted directly from the 28 uploaded
 * original PDF documents stored in public/certificates/.
 * 26 unique records are displayed on the showcase grid; the 2 companion /
 * co-issued documents (IBM SkillsBuild plan certificate PLAN-7913EE1DB030
 * and LIET co-issued Ethical Hacking workshop copy) remain attached inside
 * their parent records so zero uploaded files are discarded or duplicated.
 */
export const CERTIFICATIONS: CredentialItem[] = [
  // ── PROFESSIONAL (1) ───────────────────────────────────────────────────────
  {
    id: 'ms-azure-fundamentals',
    num: '01',
    title: 'Microsoft Certified: Azure Fundamentals',
    issuer: 'Microsoft / Certiport',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'professional',
    categoryLabel: 'Professional Certification',
    date: 'November 23, 2024',
    credentialId: 'uaqW-XMSn',
    description:
      'Industry-recognized Microsoft certification validating foundational knowledge of cloud concepts, core Azure services, security, privacy, compliance, and pricing.',
    skills: ['Microsoft Azure', 'Cloud Concepts', 'Cloud Security', 'Governance & Pricing'],
    image: '/certificates/professional/previews/microsoft-certified-azure-fundamentals.jpg',
    documentUrl: '/certificates/professional/microsoft-certified-azure-fundamentals.pdf',
    verificationUrl: 'https://verify.certiport.com',
    verificationLabel: 'verify.certiport.com',
    sourceFile: 'Microsoft_Azure_0b444836.pdf',
    featured: true,
  },

  // ── SPECIALIZATIONS (2) ────────────────────────────────────────────────────
  {
    id: 'awit-claude-specialization',
    num: '02',
    title: 'Real-World AI with Claude Specialization',
    issuer: 'AWIT / Coursera',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'specializations',
    categoryLabel: 'Specialization',
    date: 'October 31, 2026',
    credentialId: 'Q76G6BMVDOFJ',
    description:
      'Three-course specialization sponsored by Anthropic and 1Password covering AI Fundamentals with Claude, AI Collaboration with Claude, and AI Automation with Claude.',
    skills: ['Claude AI', 'Prompt Engineering', 'Document Analysis', 'AI Workflows'],
    image: '/certificates/specializations/previews/awit-real-world-ai-with-claude-specialization.jpg',
    documentUrl: '/certificates/specializations/awit-real-world-ai-with-claude-specialization.pdf',
    verificationUrl: 'https://coursera.org/verify/specialization/Q76G6BMVDOFJ',
    verificationLabel: 'Verify on Coursera',
    sourceFile: 'Coursera-Real_world_AI_with_Claude_048b3406.pdf',
    featured: true,
  },
  {
    id: 'ibm-ai-fundamentals',
    num: '03',
    title: 'Artificial Intelligence Fundamentals',
    issuer: 'IBM SkillsBuild',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'specializations',
    categoryLabel: 'Specialization',
    date: 'February 17, 2026',
    credentialId: 'd3a0d9ae-f99a-47b6-8531-9a0b4eb0afce',
    description:
      'Credly-verified IBM SkillsBuild credential earned by completing the full Artificial Intelligence Fundamentals learning plan (PLAN-7913EE1DB030) spanning AI basics, ethics, NLP, computer vision, and machine learning.',
    skills: ['Artificial Intelligence', 'Machine Learning', 'NLP', 'Computer Vision', 'AI Ethics'],
    image: '/certificates/specializations/previews/ibm-skillsbuild-ai-fundamentals-badge.jpg',
    documentUrl: '/certificates/specializations/ibm-skillsbuild-ai-fundamentals-badge.pdf',
    verificationUrl: 'https://www.credly.com/badges/d3a0d9ae-f99a-47b6-8531-9a0b4eb0afce',
    verificationLabel: 'Verify on Credly',
    sourceFile: 'IBMDesign20261031-20-qsot4l_31888c71.pdf',
    featured: true,
    companionDocument: {
      label: 'IBM Plan Completion Copy (PLAN-7913EE1DB030)',
      image: '/certificates/specializations/previews/ibm-skillsbuild-ai-fundamentals-plan-certificate.jpg',
      documentUrl: '/certificates/specializations/ibm-skillsbuild-ai-fundamentals-plan-certificate.pdf',
      note: 'Companion IBM SkillsBuild completion certificate for the same credential (issued under recipient name "Asim khan").',
    },
  },

  // ── ACHIEVEMENTS (1) ───────────────────────────────────────────────────────
  {
    id: 'ignited-spectrum-25',
    num: '04',
    title: 'Third Prize — IGNITED SPECTRUM-25',
    issuer: 'Lords Institute of Engineering and Technology',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'achievements',
    categoryLabel: 'Achievement',
    date: 'January 2, 2025',
    description:
      'Secured Third Prize in "IGNITED SPECTRUM-25", a Project Expo organized by the Department of Information Technology, Lords Institute of Engineering and Technology, Hyderabad (Roll No. 160922737076).',
    skills: ['Project Expo', 'Engineering Innovation', 'Technical Presentation'],
    image: '/certificates/achievements/previews/ignited-spectrum-25-third-prize.jpg',
    documentUrl: '/certificates/achievements/ignited-spectrum-25-third-prize.pdf',
    sourceFile: 'IGNITED_SPECTRUM_27745fc3.pdf',
    featured: true,
  },

  // ── COURSES — STANDALONE (13) ──────────────────────────────────────────────
  {
    id: 'aws-cloud-practitioner-essentials',
    num: '05',
    title: 'AWS Cloud Practitioner Essentials',
    issuer: 'AWS Training & Certification',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'December 11, 2026',
    description:
      'Completion certificate covering core AWS cloud concepts, services, security, architecture, pricing, and support fundamentals.',
    skills: ['AWS', 'Cloud Architecture', 'Cloud Fundamentals'],
    image: '/certificates/courses/previews/aws-cloud-practitioner-essentials.jpg',
    documentUrl: '/certificates/courses/aws-cloud-practitioner-essentials.pdf',
    sourceFile: 'AWS_cloud_practitioner_essentials_dba2f361.pdf',
  },
  {
    id: 'aws-networking-basics',
    num: '06',
    title: 'AWS Networking Basics',
    issuer: 'AWS Training & Certification',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'December 7, 2026',
    description:
      'Completion certificate focused on foundational cloud networking concepts and AWS network infrastructure.',
    skills: ['AWS', 'Computer Networking', 'VPC Fundamentals'],
    image: '/certificates/courses/previews/aws-networking-basics.jpg',
    documentUrl: '/certificates/courses/aws-networking-basics.pdf',
    sourceFile: 'AWS_Networking_Basics_ae853825.pdf',
  },
  {
    id: 'deloitte-cyber-job-simulation',
    num: '07',
    title: 'Cyber Job Simulation',
    issuer: 'Deloitte (via Forage)',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course / Job Simulation',
    date: 'December 19, 2026',
    credentialId: '6b266dcb8c7ea0bed1468771',
    description:
      'Completed practical tasks in cyber security over December 2026. Enrolment verification code listed above; Forage user verification code: 6b25a5c38c7ea0bed12e2d37.',
    skills: ['Cybersecurity', 'Threat Analysis', 'Security Operations'],
    image: '/certificates/courses/previews/deloitte-forage-cyber-job-simulation.jpg',
    documentUrl: '/certificates/courses/deloitte-forage-cyber-job-simulation.pdf',
    sourceFile: 'Deloitte_Cyber_6598b60b.pdf',
  },
  {
    id: 'deloitte-data-analytics-job-simulation',
    num: '08',
    title: 'Data Analytics Job Simulation',
    issuer: 'Deloitte (via Forage)',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course / Job Simulation',
    date: 'December 19, 2026',
    credentialId: '6b25a6818c7ea0bed12e3fd7',
    description:
      'Completed practical tasks in data analysis and forensic technology over December 2026. Enrolment verification code listed above; Forage user verification code: 6b25a5c38c7ea0bed12e2d37.',
    skills: ['Data Analysis', 'Forensic Technology', 'Analytical Reporting'],
    image: '/certificates/courses/previews/deloitte-forage-data-analytics-job-simulation.jpg',
    documentUrl: '/certificates/courses/deloitte-forage-data-analytics-job-simulation.pdf',
    sourceFile: 'Deloitte_Data_Analysis_Forensics_Technology_dfc0a53c.pdf',
  },
  {
    id: 'ey-microsoft-ai-skills-passport',
    num: '09',
    title: 'EY-Microsoft AI Skills Passport',
    issuer: 'EY and Microsoft',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    description:
      'Completed both the general and employability sections and at least one employability track covering Sustainability, Business & Entrepreneurship, or Technology. Issue date is not printed on the original document.',
    skills: ['Artificial Intelligence', 'Digital Employability', 'Applied AI'],
    image: '/certificates/courses/previews/ey-microsoft-ai-skills-passport.jpg',
    documentUrl: '/certificates/courses/ey-microsoft-ai-skills-passport.pdf',
    sourceFile: 'EY-Microsoft_AI_Skills_Passport_7ca9768a.pdf',
  },
  {
    id: 'ey-microsoft-green-skills-passport',
    num: '10',
    title: 'Green Skills Passport',
    issuer: 'EY and Microsoft',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'December 18, 2026',
    description:
      'Completed the Green Skills Passport course offered jointly by EY and Microsoft.',
    skills: ['Sustainability', 'Green Technology', 'Responsible Innovation'],
    image: '/certificates/courses/previews/ey-microsoft-green-skills-passport.jpg',
    documentUrl: '/certificates/courses/ey-microsoft-green-skills-passport.pdf',
    sourceFile: 'EY-Microsoft_Green_Skills_Passport_e8ca0f86.pdf',
  },
  {
    id: 'ey-microsoft-ai-environmental-sustainability',
    num: '11',
    title: 'Intersection of AI and Environmental Sustainability',
    issuer: 'EY and Microsoft',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'December 18, 2026',
    description:
      'Completed the course examining practical applications of artificial intelligence in environmental sustainability.',
    skills: ['AI & Sustainability', 'Environmental Analytics', 'Responsible AI'],
    image: '/certificates/courses/previews/ey-microsoft-ai-environmental-sustainability.jpg',
    documentUrl: '/certificates/courses/ey-microsoft-ai-environmental-sustainability.pdf',
    sourceFile: 'EY-Microsoft_Intersection_of_AI___Environmental_Sustainability_57fab161.pdf',
  },
  {
    id: 'beep-artificial-intelligence-mastery',
    num: '12',
    title: 'Artificial Intelligence Mastery',
    issuer: 'Beep Learning',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'October 26, 2026',
    credentialId: 'AI-2023-2026-857ec804-768013',
    description:
      'Certificate of Excellence awarded upon completing Artificial Intelligence Mastery and passing the skill test.',
    skills: ['Artificial Intelligence', 'Skill Assessment'],
    image: '/certificates/courses/previews/beep-artificial-intelligence-mastery.jpg',
    documentUrl: '/certificates/courses/beep-artificial-intelligence-mastery.pdf',
    sourceFile: 'Ghulam_Mohammed_Khan_Asim_-_Artificial_Intelligence_Mastery_a00dd4f8.pdf',
  },
  {
    id: 'beep-data-analytics',
    num: '13',
    title: 'Data Analytics',
    issuer: 'Beep Learning',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'October 26, 2026',
    credentialId: 'AI-2023-2026-857ec804-768013-2',
    description:
      'Certificate of Excellence awarded upon completing Data Analytics and passing the skill test.',
    skills: ['Data Analytics', 'Skill Assessment'],
    image: '/certificates/courses/previews/beep-data-analytics.jpg',
    documentUrl: '/certificates/courses/beep-data-analytics.pdf',
    sourceFile: 'Ghulam_Mohammed_Khan_Asim_-_Data_Analytics_46dc4931.pdf',
  },
  {
    id: 'beep-machine-learning',
    num: '14',
    title: 'Machine Learning',
    issuer: 'Beep Learning',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'October 26, 2026',
    credentialId: 'AI-2023-2026-857ec804-768013-3',
    description:
      'Certificate of Excellence awarded upon completing Machine Learning and passing the skill test.',
    skills: ['Machine Learning', 'Skill Assessment'],
    image: '/certificates/courses/previews/beep-machine-learning.jpg',
    documentUrl: '/certificates/courses/beep-machine-learning.pdf',
    sourceFile: 'Ghulam_Mohammed_Khan_Asim_-_Machine_Learning_1c4b9dcf.pdf',
  },
  {
    id: 'beep-sql-and-databases',
    num: '15',
    title: 'SQL & Databases',
    issuer: 'Beep Learning',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'October 26, 2026',
    credentialId: 'AI-2023-2026-857ec804-768013-4',
    description:
      'Certificate of Excellence awarded upon completing SQL & Databases and passing the skill test.',
    skills: ['SQL', 'Database Systems', 'Querying'],
    image: '/certificates/courses/previews/beep-sql-and-databases.jpg',
    documentUrl: '/certificates/courses/beep-sql-and-databases.pdf',
    sourceFile: 'Ghulam_Mohammed_Khan_Asim_-_SQL__Databases_8c7bc380.pdf',
  },
  {
    id: 'beep-generative-ai',
    num: '16',
    title: 'Generative AI',
    issuer: 'Beep Learning',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'October 26, 2026',
    credentialId: 'AI-2023-2026-857ec804-768013-5',
    description:
      'Certificate of Excellence awarded upon completing Generative AI and passing the skill test.',
    skills: ['Generative AI', 'Skill Assessment'],
    image: '/certificates/courses/previews/beep-generative-ai.jpg',
    documentUrl: '/certificates/courses/beep-generative-ai.pdf',
    sourceFile: 'Ghulam_Mohammed_Khan_Asim_-_Generative_AI_ba3b8ba7.pdf',
  },
  {
    id: 'snit-azure-pipelines',
    num: '17',
    title: 'Microsoft Azure Fundamentals - Azure Pipelines',
    issuer: 'Lords Institute of Engineering and Technology / SNIT Solutions Pvt. Ltd.',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'November 5–22, 2024',
    duration: '32 hours',
    description:
      '32-hour training course on Microsoft Azure Fundamentals and Azure Pipelines organized by the Department of Information Technology, LIET, in association with SNIT Solutions Pvt. Ltd., Hyderabad (Roll No. 160922737076).',
    skills: ['Azure Pipelines', 'CI/CD', 'Microsoft Azure'],
    image: '/certificates/courses/previews/snit-liet-azure-fundamentals-pipelines.jpg',
    documentUrl: '/certificates/courses/snit-liet-azure-fundamentals-pipelines.pdf',
    sourceFile: 'SNIT_solution_pvt_ltd_azure_pipelines_670bd4e9.pdf',
  },

  // ── COURSES — IBM SKILLSBUILD PLAN MODULES (5) ─────────────────────────────
  {
    id: 'ibm-intro-to-ai',
    num: '18',
    title: 'Introduction to Artificial Intelligence',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'February 16, 2026',
    duration: '1 hr 15 mins',
    credentialId: 'ALM-COURSE_4058918',
    description:
      'Component module of the IBM SkillsBuild Artificial Intelligence Fundamentals learning plan (PLAN-7913EE1DB030).',
    skills: ['Artificial Intelligence', 'AI Concepts'],
    image: '/certificates/courses/previews/ibm-skillsbuild-intro-to-ai.jpg',
    documentUrl: '/certificates/courses/ibm-skillsbuild-intro-to-ai.pdf',
    sourceFile: 'Completion_Certificate___SkillsBuild1_bc98b621.pdf',
  },
  {
    id: 'ibm-nlp-and-computer-vision',
    num: '19',
    title: 'Natural Language Processing and Computer Vision',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'February 16, 2026',
    duration: '1 hr 30 mins',
    credentialId: 'ALM-COURSE_4058921',
    description:
      'Component module of the IBM SkillsBuild Artificial Intelligence Fundamentals learning plan (PLAN-7913EE1DB030).',
    skills: ['Natural Language Processing', 'Computer Vision', 'AI'],
    image: '/certificates/courses/previews/ibm-skillsbuild-nlp-and-computer-vision.jpg',
    documentUrl: '/certificates/courses/ibm-skillsbuild-nlp-and-computer-vision.pdf',
    sourceFile: 'Completion_Certificate___SkillsBuild4_861cef55.pdf',
  },
  {
    id: 'ibm-ml-and-deep-learning',
    num: '20',
    title: 'Machine Learning and Deep Learning',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'February 17, 2026',
    duration: '2 hrs',
    credentialId: 'ALM-COURSE_4058919',
    description:
      'Component module of the IBM SkillsBuild Artificial Intelligence Fundamentals learning plan (PLAN-7913EE1DB030).',
    skills: ['Machine Learning', 'Deep Learning', 'Neural Networks'],
    image: '/certificates/courses/previews/ibm-skillsbuild-ml-and-deep-learning.jpg',
    documentUrl: '/certificates/courses/ibm-skillsbuild-ml-and-deep-learning.pdf',
    sourceFile: 'Completion_Certificate___SkillsBuild5_854542c2.pdf',
  },
  {
    id: 'ibm-ai-ethics',
    num: '21',
    title: 'AI Ethics',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'February 17, 2026',
    duration: '1 hr 45 mins',
    credentialId: 'ALM-COURSE_4058927',
    description:
      'Component module of the IBM SkillsBuild Artificial Intelligence Fundamentals learning plan (PLAN-7913EE1DB030).',
    skills: ['AI Ethics', 'Responsible AI', 'Fairness & Governance'],
    image: '/certificates/courses/previews/ibm-skillsbuild-ai-ethics.jpg',
    documentUrl: '/certificates/courses/ibm-skillsbuild-ai-ethics.pdf',
    sourceFile: 'Completion_Certificate___SkillsBuild3_2ba448b4.pdf',
  },
  {
    id: 'ibm-your-future-in-ai',
    num: '22',
    title: 'Your Future in AI: The Job Landscape',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    category: 'courses',
    categoryLabel: 'Course Completion',
    date: 'February 17, 2026',
    duration: '50 mins',
    credentialId: 'ALM-COURSE_4058920',
    description:
      'Component module of the IBM SkillsBuild Artificial Intelligence Fundamentals learning plan (PLAN-7913EE1DB030).',
    skills: ['AI Careers', 'Industry Readiness'],
    image: '/certificates/courses/previews/ibm-skillsbuild-your-future-in-ai.jpg',
    documentUrl: '/certificates/courses/ibm-skillsbuild-your-future-in-ai.pdf',
    sourceFile: 'Completion_Certificate___SkillsBuild2_51884317.pdf',
  },

  // ── WORKSHOPS & EVENTS (4) ─────────────────────────────────────────────────
  {
    id: 'be10x-ai-tools-claude-workshop',
    num: '23',
    title: 'AI Tools & Claude Workshop',
    issuer: 'be10X',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'workshops',
    categoryLabel: 'Workshop',
    date: 'September 6, 2026',
    description:
      'Hands-on workshop covering rapid AI-assisted presentations, AI data analysis workflows, and AI-assisted coding and debugging.',
    skills: ['AI Productivity', 'Claude AI', 'Data Analysis', 'AI Debugging'],
    image: '/certificates/workshops/previews/be10x-ai-tools-claude-workshop.jpg',
    documentUrl: '/certificates/workshops/be10x-ai-tools-claude-workshop.pdf',
    sourceFile: 'Certificateb10x_ad9de94a.pdf',
  },
  {
    id: 'supraja-liet-ethical-hacking-workshop',
    num: '24',
    title: '3-Day Ethical Hacking & Cyber Security Workshop (Level-1)',
    issuer: 'Supraja Technologies / Lords Institute of Engineering and Technology',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'workshops',
    categoryLabel: 'Workshop',
    date: 'October 24–26, 2024',
    duration: '3 Days (18 hours)',
    description:
      'Practical hands-on workshop on Ethical Hacking & Cyber Security conducted by the Department of Information Technology, LIET, in association with Supraja Technologies, Vijayawada (Roll No. / Ref No. 160922737076).',
    skills: ['Ethical Hacking', 'Cybersecurity', 'Hands-On Security'],
    image: '/certificates/workshops/previews/supraja-ethical-hacking-cyber-security-workshop.jpg',
    documentUrl: '/certificates/workshops/supraja-ethical-hacking-cyber-security-workshop.pdf',
    sourceFile: 'SUPRAJA_TECHNOLOGIES_6238f3ee.pdf',
    companionDocument: {
      label: 'LIET Co-Issued Copy (18 hrs)',
      image: '/certificates/workshops/previews/liet-supraja-ethical-hacking-cyber-security-workshop.jpg',
      documentUrl: '/certificates/workshops/liet-supraja-ethical-hacking-cyber-security-workshop.pdf',
      note: 'Co-issued certificate from Lords Institute of Engineering and Technology for the same 24–26 October 2024 workshop, confirming 18 hours duration.',
    },
  },
  {
    id: 'psf-professionals-summit-2026',
    num: '25',
    title: '5th Edition of PSF Professionals Summit 2026',
    issuer: 'Professionals Solidarity Forum (PSF) — Hyderabad',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'workshops',
    categoryLabel: 'Summit / Event',
    date: 'December 13, 2026',
    description:
      'Certificate of Participation in the 5th Edition of PSF Professionals Summit 2026 ("Thriving in the Changing World"), held at FTCCI, Hyderabad.',
    skills: ['Professional Development', 'Networking', 'Leadership'],
    image: '/certificates/workshops/previews/psf-professionals-summit-2026.jpg',
    documentUrl: '/certificates/workshops/psf-professionals-summit-2026.pdf',
    sourceFile: 'PSF_14abdb65.pdf',
  },
  {
    id: 'smart-mecs-hackathon-2024',
    num: '26',
    title: 'Smart MECS Hackathon',
    issuer: 'Matrusri Engineering College / Soft Computing Research Society',
    recipient: 'Ghulam Mohammed Khan Asim',
    category: 'workshops',
    categoryLabel: 'Hackathon / Event',
    date: 'August 3, 2024',
    description:
      'Certificate of Participation in the Smart MECS Hackathon organized by the Department of Information Technology, Matrusri Engineering College, Hyderabad, in association with the Soft Computing Research Society.',
    skills: ['Hackathon', 'Rapid Prototyping', 'Problem Solving'],
    image: '/certificates/workshops/previews/smart-mecs-hackathon-2024.jpg',
    documentUrl: '/certificates/workshops/smart-mecs-hackathon-2024.pdf',
    sourceFile: 'Smart_MECS_Hackathon_2b2fe8b2.pdf',
  },
];


