export type ProjectShape = 'box' | 'torus' | 'octahedron';

export interface ProjectArchNode {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  tag: string;
  tagVariant?: 'default' | 'secondary';
  categoryLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  metric: string;
  shape: ProjectShape;
  image: string;
  imageAlt: string;
  technologies: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  cardDesc: string;
  desc: string;
  objectives: string;
  highlights: string[];
  archSummary: string;
  archNodes: ProjectArchNode[];
  footerNote?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'quiz',
    tag: 'Interactive Web App',
    tagVariant: 'default',
    categoryLabel: 'JAVASCRIPT',
    badge: 'INTERACTIVE WEB APPLICATION',
    title: 'Quiz Application',
    subtitle: 'JavaScript • HTML • CSS',
    metric: 'INTERACTIVE JS ENGINE',
    shape: 'box',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDxjkFh4x2vFfI-2eu6uKI2mnBKRta2CgGDmoNsK2--fcFjpq61o37Nb0cgQFx0udTYDKbfgIM2dyuVD46b8_vgF1gXr0w0mMhkZfvaOQ1bS88aZBX3CqPHEnqhFDHnt5W4sNcm7JZRU3a0ZQ9xj0H-QXAwQW6KkR3_crXBtOOpxjDgNdGowqQavxoA_ZuAUIZ2gGK7bLD0i46WlkfO7StG9TeLBGs_cbvxyBKBf4eFC5OtRvr1Zl_Os1M',
    imageAlt: 'Interactive JavaScript Quiz Application interface',
    technologies: ['JavaScript', 'HTML', 'CSS', 'Git', 'GitHub'],
    githubUrl: 'https://github.com/khanxstack/quiz-application',
    demoUrl: 'https://khanxstack.github.io/quiz-application',
    cardDesc:
      'JavaScript-based interactive quiz application featuring dynamic question rendering, instant answer feedback, and score tracking.',
    desc: 'JavaScript-based interactive quiz application designed for responsive, real-time question flow and instant user feedback.',
    objectives:
      'Deliver a fast, distraction-free browser quiz experience with clear progress tracking and immediate answer validation.',
    highlights: [
      'Dynamic question rendering and state management in JavaScript.',
      'Instant answer feedback and live score calculation.',
      'Responsive HTML and CSS layout across desktop and mobile.',
    ],
    archSummary:
      'Client-side JavaScript application managing question state transitions, user selections, and score summaries.',
    archNodes: [
      { label: 'LOGIC', value: 'JavaScript' },
      { label: 'MARKUP', value: 'Semantic HTML' },
      { label: 'STYLING', value: 'Responsive CSS' },
    ],
  },
  {
    id: 'snake',
    tag: 'Browser Game',
    tagVariant: 'default',
    categoryLabel: 'JAVASCRIPT',
    badge: 'BROWSER-BASED GAME',
    title: 'Snake Game',
    subtitle: 'JavaScript • HTML • CSS',
    metric: 'BROWSER ARCADE LOOP',
    shape: 'torus',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrByNs7oahc0hZqQrXfT_ZI4vj2zqzGSdebsmZjItP25dKYGEa0iVpOyRJZQqq65f5R47mFpYKk0msWT1jcvrv2ZFJd3h5X3brXFf6pYOC_oSGc_W7x7PBShKJrC7GjDYgXJEqwAYnMNBAi6OqBxW0Py9h80sEl4QA5mUMv1QGw8kKapLyWn4Ya4uIeJ9OdJuEDBo4UnBGhgepibnAlst2snqLBkozEgYX4Q4Ybm5Os0xKiHU3iiA_26x8oPIg',
    imageAlt: 'Browser-based Snake Game on dark coordinate grid',
    technologies: ['JavaScript', 'HTML', 'CSS', 'Git', 'GitHub'],
    githubUrl: 'https://github.com/khanxstack/snake-game',
    demoUrl: 'https://khanxstack.github.io/snake-game/',
    cardDesc:
      'Browser-based Snake arcade game with responsive keyboard controls, real-time movement, and score tracking.',
    desc: 'Browser-based Snake game featuring responsive keyboard controls, real-time movement, and score tracking.',
    objectives:
      'Recreate the classic arcade Snake experience directly in the browser with smooth controls and clear collision feedback.',
    highlights: [
      'Real-time game loop with responsive directional keyboard input.',
      'Collision detection for boundaries and self-intersection.',
      'Live score tracking in a clean browser interface.',
    ],
    archSummary:
      'Browser game loop built with JavaScript, HTML, and CSS to handle movement ticks, food spawning, and collision checks.',
    archNodes: [
      { label: 'ENGINE', value: 'JavaScript Loop' },
      { label: 'INTERFACE', value: 'HTML & CSS' },
      { label: 'CONTROLS', value: 'Keyboard Input' },
    ],
  },
  {
    id: 'pennywise',
    tag: 'Smart Expense Tracker',
    tagVariant: 'default',
    categoryLabel: 'WEB APP',
    badge: 'SMART EXPENSE TRACKER',
    title: 'Pennywise – Smart Expense Tracker',
    subtitle: 'JavaScript • HTML • CSS',
    metric: 'PERSONAL FINANCE TRACKER',
    shape: 'octahedron',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBxejSh04DtNNgwxj_o59WRjtsPjmoYPMmfCA5yap_XSmHk4lvTennYlOSKpNCh0S2MEFU2UV2X5YqCXLfUspqznlLgQVuKtE2DbVuEjDRHUWtUObf320btfmOlahK5HfZxN_Kz90exrJaZ2HmblEjXXen8gvHf6WlFLsnqrsOh5aXQmvoBiKvK7SXTjCmU5M99gC2wtI9ZTXnhL8gU2kc-8Ya8cx4yLOSLSrEgstCwg8PC7NyVqp_YewnzVw',
    imageAlt: 'Pennywise Smart Expense Tracker interface mockup',
    technologies: ['JavaScript', 'HTML', 'CSS', 'Git', 'GitHub'],
    githubUrl: 'https://github.com/khanxstack/Pennywise-smart-expense-tracker',
    demoUrl: 'https://khanxstack.github.io/Pennywise-smart-expense-tracker/',
    cardDesc:
      'Web-based smart expense tracker designed to log daily spending, organize expenses, and track budgets cleanly in the browser.',
    desc: 'Web-based smart expense tracker designed to help users log transactions, monitor spending, and organize personal budgets clearly.',
    objectives:
      'Provide a clean, responsive browser interface for recording expenses and reviewing personal spending habits.',
    highlights: [
      'Expense logging and category organization in a responsive web interface.',
      'Clear spending summaries and balance tracking in JavaScript.',
      'Clean, distraction-free layout built with HTML and CSS.',
    ],
    archSummary:
      'Client-side expense tracking application managing transaction entries, category breakdowns, and summary totals.',
    archNodes: [
      { label: 'LOGIC', value: 'JavaScript' },
      { label: 'INTERFACE', value: 'HTML & CSS' },
      { label: 'FOCUS', value: 'Expense Tracking' },
    ],
  },
  {
    id: 'thyroid',
    tag: '3rd Prize • IGNITED SPECTRUM-25',
    tagVariant: 'secondary',
    categoryLabel: 'FINAL-YEAR ML',
    badge: 'ACADEMIC FINAL-YEAR PROJECT • 3RD PRIZE',
    title: 'Thyroid Disease Prediction Using Machine Learning',
    subtitle: 'Python • Machine Learning • SQL',
    metric: '3RD PRIZE • IGNITED SPECTRUM-25',
    shape: 'octahedron',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAQktHObyTjEmC0Cilzx0WgEvaQIDzYbP5Rli3Q1Kh6A6QNOcUg40_yFbWf6sLrijGBxCOiEjraSrmgVqi21Rjke9vAFYjQG_YBbn-lcZ6C5HhyhGIKnMMNLiRPb8UWj-AZdBFfQPDGppDZGpGXT9J590vFUGb8FpvY0pVh3X9LPHpUNqpGplL9BACH46igrAoy7fA9-TwACi_5zseyUkJG8U8UHlmei3uwgnFVMgoUyCxUxaZ2j3GdKcN4it8',
    imageAlt: 'Thyroid Disease Prediction Using Machine Learning diagnostic visualization',
    technologies: ['Python', 'Machine Learning', 'SQL'],
    githubUrl: null,
    demoUrl: null,
    cardDesc:
      'Academic final-year machine learning project predicting thyroid disease from clinical data; awarded Third Prize at the IGNITED SPECTRUM-25 Project Expo.',
    desc: 'Academic final-year machine learning project built to predict thyroid disease from clinical data, awarded Third Prize at the IGNITED SPECTRUM-25 Project Expo.',
    objectives:
      'Support early thyroid screening by turning structured clinical biomarker inputs into reliable, interpretable risk predictions.',
    highlights: [
      'Academic final-year project focused on clinical thyroid risk prediction.',
      'Structured data preprocessing and supervised ML modeling in Python.',
      'Received Third Prize at the IGNITED SPECTRUM-25 Project Expo.',
    ],
    archSummary:
      'Python-based machine learning workflow covering clinical dataset preparation, model training, and prediction evaluation.',
    archNodes: [
      { label: 'PROJECT', value: 'Final-Year Academic' },
      { label: 'MODELING', value: 'Python & ML' },
      { label: 'RECOGNITION', value: 'IGNITED SPECTRUM-25 (3rd Prize)' },
    ],
    footerNote: 'Academic Final-Year Project',
  },
];

export type SkillCategory =
  | 'All'
  | 'Programming & Development'
  | 'AI & Machine Learning'
  | 'Cloud & Networking'
  | 'Cybersecurity'
  | 'Tools & Technologies';

export type SkillDepth = 'All' | 'Project-Applied' | 'Learning & Coursework';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, 'All'>;
  depth: Exclude<SkillDepth, 'All'>;
  icon: string;
  context: string;
}

export const SKILLS: SkillItem[] = [
  {
    id: 'skill-python-js-c',
    name: 'Python, JavaScript, C',
    category: 'Programming & Development',
    depth: 'Project-Applied',
    icon: 'code',
    context:
      'Python applied in Thyroid Disease Prediction ML; JavaScript applied in Quiz Application, Snake Game & Pennywise; C fundamentals.',
  },
  {
    id: 'skill-web-stack',
    name: 'HTML5, CSS3, React, TypeScript',
    category: 'Programming & Development',
    depth: 'Project-Applied',
    icon: 'web',
    context:
      'HTML5 & CSS3 applied across web projects; React & TypeScript studied for component-driven frontend architecture.',
  },
  {
    id: 'skill-sql-rest',
    name: 'SQL, REST API fundamentals',
    category: 'Programming & Development',
    depth: 'Project-Applied',
    icon: 'database',
    context:
      'SQL applied in academic ML data workflows alongside REST API integration fundamentals.',
  },
  {
    id: 'skill-ai',
    name: 'Artificial Intelligence',
    category: 'AI & Machine Learning',
    depth: 'Learning & Coursework',
    icon: 'psychology',
    context:
      'Backed by IBM SkillsBuild Artificial Intelligence Fundamentals, AI Ethics, and Beep Learning coursework.',
  },
  {
    id: 'skill-ml-dl',
    name: 'Machine Learning and Deep Learning',
    category: 'AI & Machine Learning',
    depth: 'Project-Applied',
    icon: 'neurology',
    context:
      'Applied in Thyroid Disease Prediction Using Machine Learning (3rd Prize, IGNITED SPECTRUM-25) & IBM SkillsBuild.',
  },
  {
    id: 'skill-nlp',
    name: 'Natural Language Processing',
    category: 'AI & Machine Learning',
    depth: 'Learning & Coursework',
    icon: 'translate',
    context:
      'Studied through IBM SkillsBuild Natural Language Processing and Computer Vision coursework.',
  },
  {
    id: 'skill-cv',
    name: 'Computer Vision',
    category: 'AI & Machine Learning',
    depth: 'Learning & Coursework',
    icon: 'visibility',
    context:
      'Studied through IBM SkillsBuild Natural Language Processing and Computer Vision coursework.',
  },
  {
    id: 'skill-ai-tools',
    name: 'AI-powered tools and automation',
    category: 'AI & Machine Learning',
    depth: 'Learning & Coursework',
    icon: 'auto_awesome',
    context:
      'Backed by Coursera Real-World AI with Claude Specialization, Generative AI, and be10x AI Tools Workshop.',
  },
  {
    id: 'skill-azure-fund',
    name: 'Microsoft Azure Fundamentals',
    category: 'Cloud & Networking',
    depth: 'Learning & Coursework',
    icon: 'cloud_done',
    context:
      'Verified by Microsoft Certified: Azure Fundamentals (Certiport) and 32-hour Azure Pipelines course.',
  },
  {
    id: 'skill-aws-net',
    name: 'AWS Networking Basics',
    category: 'Cloud & Networking',
    depth: 'Learning & Coursework',
    icon: 'hub',
    context:
      'Backed by AWS Training & Certification completion in AWS Networking Basics & Cloud Practitioner Essentials.',
  },
  {
    id: 'skill-comp-net',
    name: 'Computer Networking',
    category: 'Cloud & Networking',
    depth: 'Learning & Coursework',
    icon: 'lan',
    context:
      'Foundational knowledge of network protocols, routing concepts, and cloud connectivity.',
  },
  {
    id: 'skill-ccna',
    name: 'CCNA fundamentals',
    category: 'Cloud & Networking',
    depth: 'Learning & Coursework',
    icon: 'router',
    context:
      'Learning-level foundation in switching, IP addressing, and enterprise networking basics.',
  },
  {
    id: 'skill-cyber-fund',
    name: 'Cybersecurity fundamentals',
    category: 'Cybersecurity',
    depth: 'Learning & Coursework',
    icon: 'security',
    context:
      'Core security awareness and defensive principles reinforced through hands-on workshops.',
  },
  {
    id: 'skill-ethical-hacking',
    name: 'Ethical Hacking fundamentals',
    category: 'Cybersecurity',
    depth: 'Learning & Coursework',
    icon: 'terminal',
    context:
      'Studied in 3-Day Practical Hands-on Ethical Hacking & Cyber Security Workshops (Supraja Technologies & LIET).',
  },
  {
    id: 'skill-net-sec',
    name: 'Network Security',
    category: 'Cybersecurity',
    depth: 'Learning & Coursework',
    icon: 'shield_lock',
    context:
      'Foundational study of network defense concepts and traffic security.',
  },
  {
    id: 'skill-git',
    name: 'Git and GitHub',
    category: 'Tools & Technologies',
    depth: 'Project-Applied',
    icon: 'merge',
    context:
      'Used for version control and hosting Quiz Application, Snake Game, and Pennywise on GitHub Pages.',
  },
  {
    id: 'skill-vscode',
    name: 'Visual Studio Code',
    category: 'Tools & Technologies',
    depth: 'Project-Applied',
    icon: 'integration_instructions',
    context:
      'Primary code editor used across web development and Python machine learning projects.',
  },
  {
    id: 'skill-azure-tool',
    name: 'Microsoft Azure',
    category: 'Tools & Technologies',
    depth: 'Learning & Coursework',
    icon: 'cloud_queue',
    context:
      'Cloud platform fundamentals and Azure Pipelines concepts covered in certification & coursework.',
  },
  {
    id: 'skill-aws-tool',
    name: 'AWS',
    category: 'Tools & Technologies',
    depth: 'Learning & Coursework',
    icon: 'dns',
    context:
      'Core AWS cloud concepts and networking basics backed by AWS Training & Certification.',
  },
];

export type CareerStatus = 'In Progress' | 'Upcoming' | 'Offer Received' | 'Completed';

export interface CareerInternship {
  id: string;
  organization: string;
  role: string;
  duration: string;
  period: string;
  mode: string;
  status: CareerStatus;
  icon: string;
  details: string[];
}

export const CAREER_INTERNSHIPS: CareerInternship[] = [
  {
    id: 'intern-saiket',
    organization: 'Saiket Systems',
    role: 'Front-End Development Intern',
    duration: '1 month',
    period: '09 December 2026 – 09 January 2027',
    mode: 'Remote',
    status: 'In Progress',
    icon: 'devices',
    details: [
      'Current status: Internship in progress (09 December 2026 – 09 January 2027).',
      'Engagement mode: Remote.',
    ],
  },
  {
    id: 'intern-internmo',
    organization: 'Internmo',
    role: 'Full Stack Development Intern',
    duration: '3 months',
    period: '10 December 2026 – 10 March 2027',
    mode: 'Learning, mentorship and project-based internship',
    status: 'In Progress',
    icon: 'layers',
    details: [
      'Offer date: 06 December 2026.',
      'Type: Learning, mentorship and project-based internship.',
      'Stipend: Performance-based opportunity for eligible top 10% participants, up to ₹10,000 (not permanent employment or a guaranteed paid internship).',
    ],
  },
  {
    id: 'intern-acmegrade',
    organization: 'Acmegrade Pvt. Ltd.',
    role: 'Web Development Intern',
    duration: '2 months',
    period: 'Onboarding / start date pending',
    mode: 'Online',
    status: 'Offer Received',
    icon: 'web',
    details: [
      'Mentor: Mr. Challa Rohit.',
      'Mode: Online • Duration: 2 months.',
      'Status: Offer received; onboarding and start date pending.',
    ],
  },
  {
    id: 'intern-sysslan',
    organization: 'Sysslan IT Solutions',
    role: 'Virtual Intern',
    duration: '30 days',
    period: 'Dates not specified',
    mode: 'Work from Home',
    status: 'Upcoming',
    icon: 'laptop_mac',
    details: [
      'Role: Virtual Intern • Duration: 30 days.',
      'Mode: Work from Home.',
    ],
  },
];

export const CAREER_ACADEMIC = [
  {
    id: 'acad-liet-be',
    degree: 'Bachelor of Engineering in Information Technology',
    institution: 'Lords Institute of Engineering and Technology',
    affiliation: 'Osmania University, Hyderabad',
    project: 'Thyroid Disease Prediction Using Machine Learning',
    achievement: 'Third Prize at IGNITED SPECTRUM-25 Project Expo',
    status: 'In Progress' as CareerStatus,
  },
];

export const CAREER_LEARNING = [
  {
    id: 'learn-python-ai',
    title: 'Python Full Stack Development with AI Tools',
    icon: 'code',
    note: 'Active focus on full-stack web architecture and AI-assisted development workflows.',
  },
  {
    id: 'learn-ccna',
    title: 'CCNA Examination Preparation',
    icon: 'router',
    note: 'Structured study of networking, routing, switching, and IP fundamentals.',
  },
  {
    id: 'learn-aiml',
    title: 'AI and Machine Learning',
    icon: 'neurology',
    note: 'Ongoing exploration of supervised ML, deep learning, NLP, and computer vision.',
  },
  {
    id: 'learn-cloud',
    title: 'Cloud Computing and Networking',
    icon: 'cloud_queue',
    note: 'Continued learning across Microsoft Azure and AWS cloud networking concepts.',
  },
  {
    id: 'learn-cyber',
    title: 'Cybersecurity and Ethical Hacking',
    icon: 'shield_lock',
    note: 'Building practical foundations in network security and ethical hacking.',
  },
];

export type CertType =
  | 'Professional Certification'
  | 'Specialization Completion'
  | 'Course Completion'
  | 'Workshop Participation'
  | 'Achievement';

export type CertCategory =
  | 'AI & Machine Learning'
  | 'Python & Development'
  | 'Cloud & Networking'
  | 'Cybersecurity'
  | 'Workshops & Achievements';

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  recipient: string;
  date: string;
  type: CertType;
  category: CertCategory;
  credentialId: string | null;
  verificationUrl: string | null;
  summary: string;
}

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'microsoft-azure-fundamentals',
    title: 'Microsoft Certified: Azure Fundamentals',
    issuer: 'Microsoft (Certiport)',
    recipient: 'GHULAM MOHAMMED KHAN ASIM',
    date: 'November 23, 2024',
    type: 'Professional Certification',
    category: 'Cloud & Networking',
    credentialId: 'uaqW-XMSn',
    verificationUrl: 'https://verify.certiport.com',
    summary: 'Verified Microsoft Azure Fundamentals certification issued through Certiport.',
  },
  {
    id: 'coursera-real-world-ai-claude',
    title: 'Real-World AI with Claude',
    issuer: 'Advancing Women in Tech (AWIT) via Coursera',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: 'Oct 31, 2026',
    type: 'Specialization Completion',
    category: 'AI & Machine Learning',
    credentialId: 'Q76G6BMVDOFJ',
    verificationUrl: 'https://coursera.org/verify/specialization/Q76G6BMVDOFJ',
    summary:
      '3-course specialization covering AI Fundamentals with Claude, AI Collaboration with Claude, and AI Automation with Claude.',
  },
  {
    id: 'ibm-ai-fundamentals-credly',
    title: 'Artificial Intelligence Fundamentals',
    issuer: 'IBM SkillsBuild',
    recipient: 'Ghulam Mohammed khan Asim',
    date: 'Feb 17, 2026',
    type: 'Specialization Completion',
    category: 'AI & Machine Learning',
    credentialId: 'd3a0d9ae-f99a-47b6-8531-9a0b4eb0afce',
    verificationUrl: 'https://www.credly.com/badges/d3a0d9ae-f99a-47b6-8531-9a0b4eb0afce',
    summary: 'IBM SkillsBuild Artificial Intelligence Fundamentals digital credential verified via Credly.',
  },
  {
    id: 'aws-cloud-practitioner-essentials',
    title: 'AWS Cloud Practitioner Essentials',
    issuer: 'AWS Training & Certification',
    recipient: 'Ghulam Mohammed khan Asim',
    date: 'December 11, 2026',
    type: 'Course Completion',
    category: 'Cloud & Networking',
    credentialId: null,
    verificationUrl: null,
    summary: 'Completion certificate for AWS Cloud Practitioner Essentials.',
  },
  {
    id: 'aws-networking-basics',
    title: 'AWS Networking Basics',
    issuer: 'AWS Training & Certification',
    recipient: 'Ghulam Mohammed khan Asim',
    date: 'December 07, 2026',
    type: 'Course Completion',
    category: 'Cloud & Networking',
    credentialId: null,
    verificationUrl: null,
    summary: 'Completion certificate for AWS Networking Basics.',
  },
  {
    id: 'snit-azure-pipelines',
    title: 'Microsoft Azure Fundamentals - Azure Pipelines (32 Hours)',
    issuer: 'Lords Institute of Engineering and Technology & SNIT Solutions Pvt. Ltd.',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '5th to 22nd November 2024',
    type: 'Course Completion',
    category: 'Cloud & Networking',
    credentialId: null,
    verificationUrl: null,
    summary: '32-hour certification course on Microsoft Azure Fundamentals and Azure Pipelines.',
  },
  {
    id: 'ibm-ai-fundamentals-plan',
    title: 'Artificial Intelligence Fundamentals (Learning Plan)',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    date: '17 Feb 2026',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'PLAN-7913EE1DB030',
    verificationUrl: null,
    summary: 'Completed the IBM SkillsBuild Artificial Intelligence Fundamentals learning plan.',
  },
  {
    id: 'ibm-intro-ai',
    title: 'Introduction to Artificial Intelligence',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    date: '16 Feb 2026',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'ALM-COURSE_4058918',
    verificationUrl: null,
    summary: '1 hr 15 mins IBM SkillsBuild course covering foundational AI concepts.',
  },
  {
    id: 'ibm-future-in-ai',
    title: 'Your Future in AI: The Job Landscape',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    date: '17 Feb 2026',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'ALM-COURSE_4058920',
    verificationUrl: null,
    summary: '50 mins IBM SkillsBuild course exploring AI careers and industry roles.',
  },
  {
    id: 'ibm-ai-ethics',
    title: 'AI Ethics',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    date: '17 Feb 2026',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'ALM-COURSE_4058927',
    verificationUrl: null,
    summary: '1 hr 45 mins IBM SkillsBuild course on responsible and ethical AI.',
  },
  {
    id: 'ibm-nlp-cv',
    title: 'Natural Language Processing and Computer Vision',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    date: '16 Feb 2026',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'ALM-COURSE_4058921',
    verificationUrl: null,
    summary: '1 hr 30 mins IBM SkillsBuild course on NLP and Computer Vision.',
  },
  {
    id: 'ibm-ml-dl',
    title: 'Machine Learning and Deep Learning',
    issuer: 'IBM SkillsBuild',
    recipient: 'Asim khan',
    date: '17 Feb 2026',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'ALM-COURSE_4058919',
    verificationUrl: null,
    summary: '2 hrs IBM SkillsBuild course on Machine Learning and Deep Learning.',
  },
  {
    id: 'beep-ai-mastery',
    title: 'Artificial Intelligence Mastery',
    issuer: 'Beep Learning',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '2026-10-26',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'AI-2023-2026-857ec804-768013',
    verificationUrl: null,
    summary: 'Completed Artificial Intelligence Mastery and passed the skill test.',
  },
  {
    id: 'beep-data-analytics',
    title: 'Data Analytics',
    issuer: 'Beep Learning',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '2026-10-26',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'AI-2023-2026-857ec804-768013-2',
    verificationUrl: null,
    summary: 'Completed Data Analytics and passed the skill test.',
  },
  {
    id: 'beep-generative-ai',
    title: 'Generative AI',
    issuer: 'Beep Learning',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '2026-10-26',
    type: 'Course Completion',
    category: 'AI & Machine Learning',
    credentialId: 'AI-2023-2026-857ec804-768013-5',
    verificationUrl: null,
    summary: 'Completed Generative AI and passed the skill test.',
  },
  {
    id: 'liet-supraja-ethical-hacking',
    title: '3-Day Workshop on Ethical Hacking & Cyber Security - Beyond Security',
    issuer: 'Lords Institute of Engineering and Technology & Supraja Technologies',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '24th to 26th October 2024',
    type: 'Workshop Participation',
    category: 'Cybersecurity',
    credentialId: null,
    verificationUrl: null,
    summary:
      '18-hour workshop on Ethical Hacking & Cyber Security organized by Dept. of IT, LIET with Supraja Technologies.',
  },
  {
    id: 'supraja-ethical-hacking-level1',
    title: '3 Days Practical Hands-on Ethical Hacking & Cyber Security Workshop (Level-1)',
    issuer: 'Supraja Technologies & Lords Institute of Engineering and Technology',
    recipient: 'Ghulam Mohammed Khan',
    date: '24th to 26th October 2024',
    type: 'Workshop Participation',
    category: 'Cybersecurity',
    credentialId: '160922737076',
    verificationUrl: null,
    summary: 'Practical hands-on Level-1 workshop on Ethical Hacking & Cyber Security at LIET, Hyderabad.',
  },
  {
    id: 'ignited-spectrum-25',
    title: 'Third Prize — IGNITED SPECTRUM-25 Project Expo',
    issuer: 'Lords Institute of Engineering and Technology',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '2nd January 2025',
    type: 'Achievement',
    category: 'Workshops & Achievements',
    credentialId: null,
    verificationUrl: null,
    summary: 'Secured Third Prize in IGNITED SPECTRUM-25 Project Expo organized by Dept. of IT, LIET, Hyderabad.',
  },
  {
    id: 'smart-mecs-hackathon',
    title: 'Smart MECS Hackathon',
    issuer: 'Matrusri Engineering College & Soft Computing Research Society',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '03rd August 2024',
    type: 'Workshop Participation',
    category: 'Workshops & Achievements',
    credentialId: null,
    verificationUrl: null,
    summary: 'Participated in Smart MECS Hackathon organized by Dept. of IT in association with SCRS.',
  },
  {
    id: 'be10x-ai-tools-workshop',
    title: 'AI Tools & Claude Workshop',
    issuer: 'be10x',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '',
    type: 'Workshop Participation',
    category: 'Workshops & Achievements',
    credentialId: null,
    verificationUrl: null,
    summary: 'Workshop covering AI-assisted presentations, data analysis, and coding & debugging workflows.',
  },
];

export const RESUME_CONFIG = {
  downloadFilename: 'Ghulam_Mohammed_Khan_Asim_Resume_CV.pdf',
  title: 'Ghulam Mohammed Khan Asim — Resume & CV',
  issuer: 'Information Technology • Python Full Stack, AI & Cybersecurity',
  updatedDate: 'Verified PDF',
};
