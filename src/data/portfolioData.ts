export interface ProjectArchNode {
  label: string;
  value: string;
}

export interface ProjectRecord {
  id: string;
  badge: string;
  cardTag: string;
  cardTagAccent?: boolean;
  cardCategory: string;
  title: string;
  subtitle: string;
  metric: string;
  shape: 'box' | 'torus' | 'octahedron';
  image: string;
  imageAlt: string;
  technologies: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  footerLabel?: string;
  desc: string;
  objectives: string;
  highlights: string[];
  archSummary: string;
  archNodes: ProjectArchNode[];
  status: string;
  category: string;
  featuredOnMain: boolean;
}

export interface CertificateRecord {
  id: string;
  title: string;
  issuer: string;
  recipient: string;
  date: string;
  type:
    | 'Professional Certification'
    | 'Specialization Completion'
    | 'Course Completion'
    | 'Workshop Participation'
    | 'Achievement';
  category:
    | 'AI & Machine Learning'
    | 'Python & Development'
    | 'Cloud & Networking'
    | 'Cybersecurity'
    | 'Workshops & Achievements';
  credentialId: string | null;
  verificationUrl: string | null;
  summary: string;
  fileType: 'pdf' | 'image';
  fileUrl?: string;
}

export interface SkillRecord {
  id: string;
  name: string;
  category:
    | 'Programming & Development'
    | 'AI & Machine Learning'
    | 'Cloud & Networking'
    | 'Cybersecurity'
    | 'Tools & Technologies';
  depth: 'Project-Applied' | 'Learning & Coursework';
  icon: string;
  context: string;
}

export interface InternshipRecord {
  id: string;
  organization: string;
  role: string;
  duration: string;
  period: string;
  mode: string;
  status: 'In Progress' | 'Offer Received' | 'Upcoming' | 'Completed';
  icon: string;
  details: string[];
}

export interface RadarDomain {
  key: string;
  label: string;
  title: string;
  tier: 'Project-Applied' | 'Learning & Coursework';
  summary: string;
  evidence: string;
  cx: number;
  cy: number;
}

export interface LabTopologyComponent {
  id: string;
  label: string;
  x: number;
  y: number;
  role: string;
  why: string;
  connectsTo: string;
  files: string[];
}

export interface LabProjectDetail {
  id: string;
  title: string;
  repoSlug: string | null;
  description: string;
  problem: string;
  stack: string[];
  dependencies: string[];
  features: string[];
  arch: string;
  dataFlow: string;
  entryPoints: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  codeKey: 'ts' | 'js' | 'pennywise' | 'snake' | 'html' | 'py';
  isConceptualArch: boolean;
  components: LabTopologyComponent[];
}

export const HOTLINKED_IMAGES = {
  quiz: 'https://lh3.googleusercontent.com/aida/ALJJyrApBiWv9dWWDO-g1RoYBpyUFKR9chKlftUR1XerdptiR6KX7gew4pr4FAxyhDWirtQCiQXMQFginiPhg4OUf8hErE86nseARrCFkqo33ZW7wUnWM_qFzrnYCCAjIU3TIo7jskGi0VBkVOrmq9jnGvZlMSUojxPAvrlomxhjPpCpBnZnqrE8SRw7bSajQIT9LEyeRw8_C6hH1NKxpwWH1AInUfjY8-ySwGzC-s6TjcpCFTktyp5lvnQ5rV0',
  snake: 'https://lh3.googleusercontent.com/aida/ALJJyrAUou3oIn3tPK-ra1hQWhvJr6CXZssghU7ocBDNqe6ZpjU_cRvtybrk96QOGRpNNMRlbrQOrDkYIHxK34qmBYR5FrPg2zKOQCDaKNSZZHfTk22Jm8TXKDLp7V3BZKfJVqCp0n39xElXZ7M7GbyuUbJHMAUvDlqT7uqczL6ifugfCWiHA7h3JY06cgQJioTs_ebdNvKTDCWBpK2YLL5uPkaJ2XylldvT2_KfcKWzpu3qBytEHYoWInVnH4KOuw',
  pennywise: 'https://lh3.googleusercontent.com/aida/ALJJyrDBx0dMBYll4nJRyfv6iXN5QZBhmtoV787zDOP8aTqjzykaYZmtJo8FMXfvz6K1B2w87TYzEUWmswFH2sdPkSIVutq5gQNurIOqEdKHpiDxHF_wHO6MKWo9nuoM7G8AKoNRVlHo3YDi0SNfyyf0TxejFHNSmzK92SZqupeSBNuGP17c-TWrc1x7q2EQP0rJTn7QpNeGB_K69fMyBPe5epDYW11J--M8Y-7kmmOnIxAUWbGaJMYz9OahL48T1Q',
  thyroid: 'https://lh3.googleusercontent.com/aida/ALJJyrCR_kaSL3o2lfB8PRkSoe9FGdZeG5Ss8TfabJjrIdGgzrl2EZBIrPjDIMzLfbRfx0PVX3XyBr3n9zwhyAe6k514IkelGIYJ22lY27cUbJ9qTCEwEraTXC73y1GoDsHhku3-qGEvtS9e4CRh_TcVUxLkD1b5lNERfq7zhN-O82tt6GpCUFX7Qhb16_nnDOPo3Y71GRHrDnkWLk5b36aLs1urCOx4WCivP4UL_ct04QSsPhFtwwMUqAtG4HzXzy4',
};

export const PROJECTS: ProjectRecord[] = [
  {
    id: 'quiz',
    badge: 'INTERACTIVE WEB APPLICATION',
    cardTag: 'Interactive Web App',
    cardCategory: 'JAVASCRIPT',
    title: 'Quiz Application',
    subtitle: 'JavaScript • HTML • CSS',
    metric: 'INTERACTIVE JS ENGINE',
    shape: 'box',
    image: HOTLINKED_IMAGES.quiz,
    imageAlt: 'Interactive JavaScript Quiz Application interface',
    technologies: ['JavaScript', 'HTML', 'CSS', 'Git', 'GitHub'],
    githubUrl: 'https://github.com/khanxstack/quiz-application',
    demoUrl: 'https://khanxstack.github.io/quiz-application',
    desc: 'JavaScript-based interactive quiz application featuring dynamic question rendering, instant answer feedback, and score tracking.',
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
    status: 'REPOSITORY PROJECT',
    category: 'Web Apps',
    featuredOnMain: true,
  },
  {
    id: 'snake',
    badge: 'BROWSER-BASED GAME',
    cardTag: 'Browser Game',
    cardCategory: 'JAVASCRIPT',
    title: 'Snake Game',
    subtitle: 'JavaScript • HTML • CSS',
    metric: 'BROWSER ARCADE LOOP',
    shape: 'torus',
    image: HOTLINKED_IMAGES.snake,
    imageAlt: 'Browser-based Snake Game on dark coordinate grid',
    technologies: ['JavaScript', 'HTML', 'CSS', 'Git', 'GitHub'],
    githubUrl: 'https://github.com/khanxstack/snake-game',
    demoUrl: 'https://khanxstack.github.io/snake-game/',
    desc: 'Browser-based Snake arcade game with responsive keyboard controls, real-time movement, and score tracking.',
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
    status: 'PLAYABLE IN LAB',
    category: 'Games',
    featuredOnMain: true,
  },
  {
    id: 'pennywise',
    badge: 'SMART EXPENSE TRACKER',
    cardTag: 'Smart Expense Tracker',
    cardCategory: 'WEB APP',
    title: 'Pennywise – Smart Expense Tracker',
    subtitle: 'JavaScript • HTML • CSS',
    metric: 'PERSONAL FINANCE TRACKER',
    shape: 'octahedron',
    image: HOTLINKED_IMAGES.pennywise,
    imageAlt: 'Pennywise Smart Expense Tracker interface mockup',
    technologies: ['JavaScript', 'HTML', 'CSS', 'Git', 'GitHub'],
    githubUrl: 'https://github.com/khanxstack/Pennywise-smart-expense-tracker',
    demoUrl: 'https://khanxstack.github.io/Pennywise-smart-expense-tracker/',
    desc: 'Web-based smart expense tracker designed to log daily spending, organize expenses, and track budgets cleanly in the browser.',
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
    status: 'LIVE DEPLOYMENT',
    category: 'Web Apps',
    featuredOnMain: true,
  },
  {
    id: 'thyroid',
    badge: 'ACADEMIC FINAL-YEAR PROJECT • 3RD PRIZE',
    cardTag: '3rd Prize • IGNITED SPECTRUM-25',
    cardTagAccent: true,
    cardCategory: 'FINAL-YEAR ML',
    title: 'Thyroid Disease Prediction Using Machine Learning',
    subtitle: 'Python • Machine Learning • SQL',
    metric: '3RD PRIZE • IGNITED SPECTRUM-25',
    shape: 'octahedron',
    image: HOTLINKED_IMAGES.thyroid,
    imageAlt: 'Thyroid Disease Prediction Using Machine Learning diagnostic visualization',
    technologies: ['Python', 'Machine Learning', 'SQL'],
    githubUrl: null,
    demoUrl: null,
    footerLabel: 'Academic Final-Year Project',
    desc: 'Academic final-year machine learning project predicting thyroid disease from clinical data; awarded Third Prize at the IGNITED SPECTRUM-25 Project Expo.',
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
    status: 'ACADEMIC HONORS',
    category: 'ML / AI',
    featuredOnMain: true,
  },
  {
    id: 'smart-expense',
    badge: 'PERSONAL FINANCE REPOSITORY',
    cardTag: 'Expense Tracker',
    cardCategory: 'JAVASCRIPT',
    title: 'Smart Expense Tracker',
    subtitle: 'JavaScript • HTML5 • CSS3',
    metric: 'MONTHLY BUDGET ENGINE',
    shape: 'box',
    image: HOTLINKED_IMAGES.pennywise,
    imageAlt: 'Smart Expense Tracker monthly metrics view',
    technologies: ['JavaScript', 'HTML5', 'CSS3'],
    githubUrl: 'https://github.com/khanxstack/Smart-Expense-Tracker',
    demoUrl: null,
    desc: 'Repository project for tracking monthly income, expenses, and savings with category/type filters and data export support.',
    objectives: 'Track monthly income, expenses, and savings with category/type filters and export support.',
    highlights: [
      'Monthly income, expense, and savings aggregation.',
      'Category and transaction type filtering.',
      'Data export workflow built in vanilla JavaScript.',
    ],
    archSummary: 'Form Elements -> Filter & Monthly Calculation -> DOM & Export.',
    archNodes: [
      { label: 'INPUTS', value: 'Form & ISO Date' },
      { label: 'ENGINE', value: 'Monthly Filter' },
      { label: 'OUTPUT', value: 'DOM & Export' },
    ],
    status: 'REPOSITORY PROJECT',
    category: 'Web Apps',
    featuredOnMain: false,
  },
  {
    id: 'gmkxcode',
    badge: 'INTERACTIVE COMMAND CENTER',
    cardTag: 'Kinetic Portfolio',
    cardCategory: 'REACT + TS',
    title: 'GMKXCODE — Personal Portfolio',
    subtitle: 'React • TypeScript • Vite • Tailwind CSS',
    metric: 'DUAL-MODE ARCHITECTURE',
    shape: 'octahedron',
    image: HOTLINKED_IMAGES.thyroid,
    imageAlt: 'GMKXCODE Kinetic Portfolio interface',
    technologies: ['React', 'TypeScript', 'Vite', 'Interactive UI'],
    githubUrl: 'https://github.com/khanxstack/GMKXCODE',
    demoUrl: null,
    desc: 'Dual-mode interactive developer command center with Recruiter Mode, Project Lab, Web Audio synth, Developer Terminal, GMKX AI Intelligence Center, Skills Radar, and Digital Identity Card.',
    objectives:
      'Present verified skills, credentials, and interactive technical work in a unified developer, recruiter, and project-demo ecosystem.',
    highlights: [
      'Developer Command Center, Recruiter Mode & ATS Summary, and Project Lab.',
      'Interactive Developer Terminal, Skills Radar, and 3D WebGL geometry.',
      'GMKX AI Intelligence Center with Interview Simulator and Learning Roadmaps.',
    ],
    archSummary: 'User Interaction -> React State & Modules -> Interactive Shells -> GPU-Accelerated Rendering.',
    archNodes: [
      { label: 'UI', value: 'Multi-Mode Shells' },
      { label: '3D / AUDIO', value: 'Three.js + Web Audio' },
      { label: 'INTERACTION', value: 'Lab + AI Center' },
    ],
    status: 'LIVE ARCHITECTURE',
    category: 'Portfolio & Tools',
    featuredOnMain: false,
  },
];

export const RADAR_DOMAINS: RadarDomain[] = [
  {
    key: 'python',
    label: 'Python',
    title: 'Python Engineering',
    tier: 'Project-Applied',
    summary: 'Core language for machine learning pipelines, data preprocessing, and automation workflows.',
    evidence: 'Evidence: Thyroid Disease Prediction ML (3rd Prize, IGNITED SPECTRUM-25) • IBM Python for Data Science',
    cx: 170,
    cy: 78,
  },
  {
    key: 'fullstack',
    label: 'Full Stack',
    title: 'Full Stack Development',
    tier: 'Project-Applied',
    summary: 'Building responsive web applications with HTML5, CSS3, JavaScript, React, TypeScript, SQL, and REST APIs.',
    evidence: 'Evidence: Quiz Application, Snake Game, Pennywise – Smart Expense Tracker • Saiket & Internmo Internships',
    cx: 249.5,
    cy: 124,
  },
  {
    key: 'networking',
    label: 'Networking',
    title: 'Computer Networking',
    tier: 'Learning & Coursework',
    summary: 'Structured study of routing, switching, IP addressing, and cloud networking foundations.',
    evidence: 'Evidence: CCNA Examination Preparation • AWS Networking Basics (Dec 2026)',
    cx: 228.9,
    cy: 204,
  },
  {
    key: 'cybersecurity',
    label: 'Cybersecurity',
    title: 'Cybersecurity & Ethical Hacking',
    tier: 'Learning & Coursework',
    summary: 'Foundational defensive security, ethical hacking concepts, and network defense principles.',
    evidence: 'Evidence: 3-Day Practical Ethical Hacking & Cyber Security Workshops (Supraja Technologies & LIET)',
    cx: 170,
    cy: 238,
  },
  {
    key: 'cloud',
    label: 'Cloud Computing',
    title: 'Cloud Computing',
    tier: 'Learning & Coursework',
    summary: 'Core cloud architecture concepts across Microsoft Azure and Amazon Web Services.',
    evidence: 'Evidence: Microsoft Certified: Azure Fundamentals (Certiport) • AWS Cloud Practitioner Essentials',
    cx: 111.1,
    cy: 204,
  },
  {
    key: 'aiml',
    label: 'AI / ML',
    title: 'AI & Machine Learning',
    tier: 'Project-Applied',
    summary: 'Supervised ML, deep learning, NLP, computer vision, and applied AI workflows.',
    evidence: 'Evidence: Thyroid Disease Prediction ML • Coursera Real-World AI with Claude • IBM SkillsBuild',
    cx: 90.5,
    cy: 124,
  },
];

export const SKILLS_DATA: SkillRecord[] = [
  {
    id: 'skill-python-js-c',
    name: 'Python, JavaScript, C',
    category: 'Programming & Development',
    depth: 'Project-Applied',
    icon: 'code',
    context: 'Python applied in Thyroid Disease Prediction ML; JavaScript applied in Quiz Application, Snake Game & Pennywise; C fundamentals.',
  },
  {
    id: 'skill-web-stack',
    name: 'HTML5, CSS3, React, TypeScript',
    category: 'Programming & Development',
    depth: 'Project-Applied',
    icon: 'web',
    context: 'HTML5 & CSS3 applied across web projects; React & TypeScript studied for component-driven frontend architecture.',
  },
  {
    id: 'skill-sql-rest',
    name: 'SQL, REST API fundamentals',
    category: 'Programming & Development',
    depth: 'Project-Applied',
    icon: 'database',
    context: 'SQL applied in academic ML data workflows alongside REST API integration fundamentals.',
  },
  {
    id: 'skill-ai',
    name: 'Artificial Intelligence',
    category: 'AI & Machine Learning',
    depth: 'Learning & Coursework',
    icon: 'psychology',
    context: 'Backed by IBM SkillsBuild Artificial Intelligence Fundamentals, AI Ethics, and Beep Learning coursework.',
  },
  {
    id: 'skill-ml-dl',
    name: 'Machine Learning and Deep Learning',
    category: 'AI & Machine Learning',
    depth: 'Project-Applied',
    icon: 'neurology',
    context: 'Applied in Thyroid Disease Prediction Using Machine Learning (3rd Prize, IGNITED SPECTRUM-25) & IBM SkillsBuild.',
  },
  {
    id: 'skill-nlp',
    name: 'Natural Language Processing',
    category: 'AI & Machine Learning',
    depth: 'Learning & Coursework',
    icon: 'translate',
    context: 'Studied through IBM SkillsBuild Natural Language Processing and Computer Vision coursework.',
  },
  {
    id: 'skill-cv',
    name: 'Computer Vision',
    category: 'AI & Machine Learning',
    depth: 'Learning & Coursework',
    icon: 'visibility',
    context: 'Studied through IBM SkillsBuild Natural Language Processing and Computer Vision coursework.',
  },
  {
    id: 'skill-ai-tools',
    name: 'AI-powered tools and automation',
    category: 'AI & Machine Learning',
    depth: 'Learning & Coursework',
    icon: 'auto_awesome',
    context: 'Backed by Coursera Real-World AI with Claude Specialization, Generative AI, and be10x AI Tools Workshop.',
  },
  {
    id: 'skill-azure-fund',
    name: 'Microsoft Azure Fundamentals',
    category: 'Cloud & Networking',
    depth: 'Learning & Coursework',
    icon: 'cloud_done',
    context: 'Verified by Microsoft Certified: Azure Fundamentals (Certiport) and 32-hour Azure Pipelines course.',
  },
  {
    id: 'skill-aws-net',
    name: 'AWS Networking Basics',
    category: 'Cloud & Networking',
    depth: 'Learning & Coursework',
    icon: 'hub',
    context: 'Backed by AWS Training & Certification completion in AWS Networking Basics & Cloud Practitioner Essentials.',
  },
  {
    id: 'skill-comp-net',
    name: 'Computer Networking',
    category: 'Cloud & Networking',
    depth: 'Learning & Coursework',
    icon: 'lan',
    context: 'Foundational knowledge of network protocols, routing concepts, and cloud connectivity.',
  },
  {
    id: 'skill-ccna',
    name: 'CCNA fundamentals',
    category: 'Cloud & Networking',
    depth: 'Learning & Coursework',
    icon: 'router',
    context: 'Learning-level foundation in switching, IP addressing, and enterprise networking basics.',
  },
  {
    id: 'skill-cyber-fund',
    name: 'Cybersecurity fundamentals',
    category: 'Cybersecurity',
    depth: 'Learning & Coursework',
    icon: 'security',
    context: 'Core security awareness and defensive principles reinforced through hands-on workshops.',
  },
  {
    id: 'skill-ethical-hacking',
    name: 'Ethical Hacking fundamentals',
    category: 'Cybersecurity',
    depth: 'Learning & Coursework',
    icon: 'terminal',
    context: 'Studied in 3-Day Practical Hands-on Ethical Hacking & Cyber Security Workshops (Supraja Technologies & LIET).',
  },
  {
    id: 'skill-net-sec',
    name: 'Network Security',
    category: 'Cybersecurity',
    depth: 'Learning & Coursework',
    icon: 'shield_lock',
    context: 'Foundational study of network defense concepts and traffic security.',
  },
  {
    id: 'skill-git',
    name: 'Git and GitHub',
    category: 'Tools & Technologies',
    depth: 'Project-Applied',
    icon: 'merge',
    context: 'Used for version control and hosting Quiz Application, Snake Game, and Pennywise on GitHub Pages.',
  },
  {
    id: 'skill-vscode',
    name: 'Visual Studio Code',
    category: 'Tools & Technologies',
    depth: 'Project-Applied',
    icon: 'integration_instructions',
    context: 'Primary code editor used across web development and Python machine learning projects.',
  },
  {
    id: 'skill-azure-tool',
    name: 'Microsoft Azure',
    category: 'Tools & Technologies',
    depth: 'Learning & Coursework',
    icon: 'cloud_queue',
    context: 'Cloud platform fundamentals and Azure Pipelines concepts covered in certification & coursework.',
  },
  {
    id: 'skill-aws-tool',
    name: 'AWS',
    category: 'Tools & Technologies',
    depth: 'Learning & Coursework',
    icon: 'dns',
    context: 'Core AWS cloud concepts and networking basics backed by AWS Training & Certification.',
  },
];

export const CAREER_INTERNSHIPS: InternshipRecord[] = [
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
    status: 'In Progress' as const,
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

export const CERTIFICATES_DATA: CertificateRecord[] = [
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
    fileType: 'pdf',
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
    fileType: 'pdf',
    summary: '3-course specialization covering AI Fundamentals with Claude, AI Collaboration with Claude, and AI Automation with Claude.',
  },
  {
    id: 'ibm-ai-fundamentals-credly',
    title: 'Artificial Intelligence Fundamentals',
    issuer: 'IBM SkillsBuild',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: 'Feb 17, 2026',
    type: 'Specialization Completion',
    category: 'AI & Machine Learning',
    credentialId: 'd3a0d9ae-f99a-47b6-8531-9a0b4eb0afce',
    verificationUrl: 'https://www.credly.com/badges/d3a0d9ae-f99a-47b6-8531-9a0b4eb0afce',
    fileType: 'pdf',
    summary: 'IBM SkillsBuild Artificial Intelligence Fundamentals digital credential verified via Credly.',
  },
  {
    id: 'aws-cloud-practitioner-essentials',
    title: 'AWS Cloud Practitioner Essentials',
    issuer: 'AWS Training & Certification',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: 'December 11, 2026',
    type: 'Course Completion',
    category: 'Cloud & Networking',
    credentialId: null,
    verificationUrl: null,
    fileType: 'pdf',
    summary: 'Completion certificate for AWS Cloud Practitioner Essentials.',
  },
  {
    id: 'aws-networking-basics',
    title: 'AWS Networking Basics',
    issuer: 'AWS Training & Certification',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: 'December 07, 2026',
    type: 'Course Completion',
    category: 'Cloud & Networking',
    credentialId: null,
    verificationUrl: null,
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
    summary: '18-hour workshop on Ethical Hacking & Cyber Security organized by Dept. of IT, LIET with Supraja Technologies.',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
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
    fileType: 'pdf',
    summary: 'Participated in Smart MECS Hackathon organized by Dept. of IT in association with SCRS.',
  },
  {
    id: 'be10x-ai-tools-workshop',
    title: 'AI Tools & Claude Workshop',
    issuer: 'be10x',
    recipient: 'Ghulam Mohammed Khan Asim',
    date: '2025',
    type: 'Workshop Participation',
    category: 'Workshops & Achievements',
    credentialId: null,
    verificationUrl: null,
    fileType: 'pdf',
    summary: 'Workshop covering AI-assisted presentations, data analysis, and coding & debugging workflows.',
  },
];

export const LAB_PROJECTS: LabProjectDetail[] = [
  {
    id: 'gmkxcode',
    title: 'GMKXCODE — Personal Portfolio',
    repoSlug: 'khanxstack/GMKXCODE',
    description:
      'Interactive technical portfolio featuring Developer Command Center, Recruiter Mode, Project Lab, Interactive Terminal, and GMKX AI Intelligence Center.',
    problem:
      'Present verified skills, credentials, and interactive technical work in a unified developer, recruiter, and project-demo ecosystem.',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS'],
    dependencies: ['Tailwind CSS', 'Three.js', 'Web Audio API', 'GitHub REST API'],
    features: [
      'Developer Command Center',
      'Recruiter Mode & ATS Summary',
      'Project Lab & Architecture Explorer',
      'Interactive Terminal & AI Intelligence Center',
      'Web Audio Synth & Skills Radar',
    ],
    arch: 'User Interaction -> React State -> Experience Mode Shells -> GPU-Accelerated UI Rendering.',
    dataFlow: 'Visitor Action -> Mode State -> Verified Data Store -> Reactive DOM & Audio Feedback',
    entryPoints: ['index.html', 'src/App.tsx', 'package.json', 'README.md'],
    githubUrl: 'https://github.com/khanxstack/GMKXCODE',
    liveUrl: 'https://personal-portfolio-henna-iota-70.vercel.app/',
    codeKey: 'html',
    isConceptualArch: false,
    components: [
      {
        id: 'ui',
        label: 'UI Shells',
        x: 30,
        y: 75,
        role: 'Renders Developer, Recruiter, Project Lab, and AI Center views.',
        why: 'Separates recruiter, developer, and exploration workflows without page reloads.',
        connectsTo: 'Application State',
        files: ['index.html', 'src/App.tsx'],
      },
      {
        id: 'state',
        label: 'App State',
        x: 185,
        y: 75,
        role: 'Manages active mode, modal state, and session/localStorage.',
        why: 'Preserves user state and caches GitHub telemetry safely.',
        connectsTo: 'Feature Modules & GitHub API',
        files: ['src/App.tsx'],
      },
      {
        id: 'features',
        label: 'Lab & AI',
        x: 340,
        y: 75,
        role: 'Powers Project Lab playgrounds, Terminal, and GMKX AI Intelligence Center.',
        why: 'Provides interactive proof of technical capabilities.',
        connectsTo: 'GitHub REST API & Web Audio',
        files: ['src/App.tsx', 'README.md'],
      },
    ],
  },
  {
    id: 'snake',
    title: 'Snake Game',
    repoSlug: 'khanxstack/snake-game',
    description:
      'Classic browser arcade Snake Game built with HTML5 Canvas, responsive keyboard/touch controls, and real-time collision detection.',
    problem: 'Deliver responsive browser arcade gameplay with real-time collision detection and keyboard/touch controls.',
    stack: ['JavaScript', 'HTML5 Canvas', 'CSS3'],
    dependencies: ['HTML5 Canvas 2D Context', 'Browser Keyboard & Touch Events'],
    features: ['Real-time 130ms game loop', 'Arrow/WASD & mobile D-pad controls', 'Collision detection & score tracking'],
    arch: 'Keyboard & Touch Input -> Game Tick Loop (130ms) -> Canvas 2D Renderer.',
    dataFlow: 'Input Event -> Direction Queue -> Grid Position Update -> Collision Check -> Canvas Redraw',
    entryPoints: ['index.html', 'script.js', 'style.css'],
    githubUrl: 'https://github.com/khanxstack/snake-game',
    liveUrl: 'https://khanxstack.github.io/snake-game/',
    codeKey: 'snake',
    isConceptualArch: false,
    components: [
      {
        id: 'input',
        label: 'Input Handler',
        x: 30,
        y: 75,
        role: 'Captures Arrow/WASD keys and mobile D-pad taps.',
        why: 'Prevents reverse-direction self-collision within a tick.',
        connectsTo: 'Game Loop',
        files: ['script.js'],
      },
      {
        id: 'loop',
        label: 'Game Loop',
        x: 185,
        y: 75,
        role: 'Advances snake coordinates, checks food & wall/body collisions.',
        why: 'Maintains deterministic arcade speed.',
        connectsTo: 'Canvas 2D Renderer',
        files: ['script.js'],
      },
      {
        id: 'canvas',
        label: 'Canvas 2D',
        x: 340,
        y: 75,
        role: 'Draws grid, snake segments, food, and live score.',
        why: 'Provides smooth frame updates without DOM reflow.',
        connectsTo: 'User Display',
        files: ['index.html', 'style.css'],
      },
    ],
  },
  {
    id: 'quiz',
    title: 'Quiz Application',
    repoSlug: 'khanxstack/quiz-application',
    description:
      'Interactive multiple-choice quiz app built with React, TypeScript, Vite, and Tailwind CSS featuring instant answer validation and score breakdown.',
    problem: 'Provide a clean multiple-choice quiz workflow with instant validation, explanations, and score tracking.',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS'],
    dependencies: ['react', 'react-dom', 'typescript', 'vite', 'tailwindcss'],
    features: ['Multiple-choice progression', 'Answer validation & explanations', 'Score summary in ResultCard'],
    arch: 'User Selection -> App.tsx State (useState) -> QuestionCard -> ResultCard.',
    dataFlow: 'Option Click -> selectedOption State -> Check Answer -> userAnswers Array -> Derived Score -> ResultCard',
    entryPoints: ['src/App.tsx', 'src/components/QuestionCard.tsx', 'src/components/ResultCard.tsx', 'package.json'],
    githubUrl: 'https://github.com/khanxstack/quiz-application',
    liveUrl: 'https://khanxstack.github.io/quiz-application',
    codeKey: 'ts',
    isConceptualArch: false,
    components: [
      {
        id: 'app',
        label: 'App.tsx State',
        x: 30,
        y: 75,
        role: 'Owns currentIndex, selectedOption, hasChecked, and userAnswers.',
        why: 'Centralizes quiz progression in a single React state machine.',
        connectsTo: 'QuestionCard & ResultCard',
        files: ['src/App.tsx'],
      },
      {
        id: 'qcard',
        label: 'QuestionCard',
        x: 185,
        y: 75,
        role: 'Displays question prompt, options, check button, and feedback.',
        why: 'Keeps question UI modular and reusable.',
        connectsTo: 'App.tsx Callbacks',
        files: ['src/components/QuestionCard.tsx'],
      },
      {
        id: 'rcard',
        label: 'ResultCard',
        x: 340,
        y: 75,
        role: 'Renders final score and completion summary.',
        why: 'Separates end-of-quiz summary from active question flow.',
        connectsTo: 'Restart Handler',
        files: ['src/components/ResultCard.tsx'],
      },
    ],
  },
  {
    id: 'pennywise',
    title: 'Pennywise — Smart Expense Tracker',
    repoSlug: 'khanxstack/Pennywise-smart-expense-tracker',
    description:
      'Live web application for logging personal expenses, organizing spending categories, and monitoring balance summaries.',
    problem: 'Help users log personal transactions, categorize spending, and monitor balances in a distraction-free interface.',
    stack: ['JavaScript', 'HTML5', 'CSS3'],
    dependencies: ['Browser DOM API', 'localStorage'],
    features: ['Transaction logging', 'Category organization', 'Balance & spending summaries'],
    arch: 'Transaction Form -> Filter & Aggregation -> DOM Summary & List.',
    dataFlow: 'Form Submit -> Transaction Entry -> Balance Recalculation -> Summary & List DOM Update',
    entryPoints: ['index.html', 'script.js', 'style.css'],
    githubUrl: 'https://github.com/khanxstack/Pennywise-smart-expense-tracker',
    liveUrl: 'https://khanxstack.github.io/Pennywise-smart-expense-tracker/',
    codeKey: 'pennywise',
    isConceptualArch: false,
    components: [
      {
        id: 'form',
        label: 'Entry Form',
        x: 30,
        y: 75,
        role: 'Collects transaction description, amount, and category.',
        why: 'Validates user input before updating totals.',
        connectsTo: 'Aggregation Logic',
        files: ['index.html', 'script.js'],
      },
      {
        id: 'agg',
        label: 'Aggregator',
        x: 185,
        y: 75,
        role: 'Computes balance, income, and category totals.',
        why: 'Keeps financial totals synchronized with entries.',
        connectsTo: 'DOM List & Summary',
        files: ['script.js'],
      },
      {
        id: 'dom',
        label: 'Summary UI',
        x: 340,
        y: 75,
        role: 'Renders transaction list and balance cards.',
        why: 'Gives immediate visual feedback on spending.',
        connectsTo: 'Browser Display',
        files: ['index.html', 'style.css'],
      },
    ],
  },
  {
    id: 'smart-expense',
    title: 'Smart Expense Tracker',
    repoSlug: 'khanxstack/Smart-Expense-Tracker',
    description:
      'Repository project for tracking monthly income, expenses, and savings with category/type filters and data export support.',
    problem: 'Track monthly income, expenses, and savings with category/type filters and export support.',
    stack: ['JavaScript', 'HTML5', 'CSS3'],
    dependencies: ['Browser DOM API', 'HTML5 Date Input'],
    features: ['Monthly income/expense/savings metrics', 'Category & type filtering', 'Export button support'],
    arch: 'Form Elements -> Filter & Monthly Calculation -> DOM & Export.',
    dataFlow: 'Transaction Form -> ISO Date Normalization -> Category/Type Filter -> Monthly Metrics & Export',
    entryPoints: ['index.html', 'script.js', 'style.css'],
    githubUrl: 'https://github.com/khanxstack/Smart-Expense-Tracker',
    liveUrl: null,
    codeKey: 'js',
    isConceptualArch: false,
    components: [
      {
        id: 'inputs',
        label: 'Form & Date',
        x: 30,
        y: 75,
        role: 'Initializes date input to YYYY-MM-DD and reads form values.',
        why: 'Ensures consistent date formatting across entries.',
        connectsTo: 'Filter Engine',
        files: ['script.js', 'index.html'],
      },
      {
        id: 'filter',
        label: 'Monthly Filter',
        x: 185,
        y: 75,
        role: 'Filters transactions by category and type to compute monthly metrics.',
        why: 'Separates income, expenses, and savings.',
        connectsTo: 'Summary & Export',
        files: ['script.js'],
      },
      {
        id: 'export',
        label: 'DOM & Export',
        x: 340,
        y: 75,
        role: 'Updates balance/list DOM nodes and handles export trigger.',
        why: 'Lets users review and export tracked records.',
        connectsTo: 'User Download',
        files: ['script.js', 'index.html'],
      },
    ],
  },
  {
    id: 'thyroid',
    title: 'Thyroid Disease Prediction Using ML',
    repoSlug: null,
    description:
      'Academic final-year Machine Learning project classifying clinical biomarker data for early thyroid screening (3rd Prize, IGNITED SPECTRUM-25).',
    problem: 'Support early thyroid screening by classifying clinical biomarker data with supervised machine learning.',
    stack: ['Python', 'Machine Learning', 'SQL'],
    dependencies: ['Python', 'pandas / scikit-learn (academic stack)', 'SQL'],
    features: ['Clinical dataset preprocessing', 'Supervised ML classification', 'Awarded 3rd Prize at IGNITED SPECTRUM-25'],
    arch: 'Conceptual Overview: Clinical Dataset -> Preprocessing & Scaling -> ML Classifier Prediction.',
    dataFlow: 'Clinical Biomarkers (SQL/CSV) -> Missing-Value Cleanup & Scaling -> Supervised Classifier -> Risk Prediction',
    entryPoints: ['Public repository unavailable (Academic project)'],
    githubUrl: null,
    liveUrl: null,
    codeKey: 'py',
    isConceptualArch: true,
    components: [
      {
        id: 'data',
        label: 'Clinical Data',
        x: 30,
        y: 75,
        role: 'Stores patient thyroid biomarker records.',
        why: 'Provides labeled training/testing inputs.',
        connectsTo: 'Preprocessing',
        files: ['Unavailable (Academic)'],
      },
      {
        id: 'prep',
        label: 'Preprocessing',
        x: 185,
        y: 75,
        role: 'Cleans missing values and scales numeric features.',
        why: 'Prevents scale bias before model training.',
        connectsTo: 'ML Classifier',
        files: ['Unavailable (Academic)'],
      },
      {
        id: 'clf',
        label: 'ML Classifier',
        x: 340,
        y: 75,
        role: 'Predicts thyroid condition class from biomarkers.',
        why: 'Supports early screening evaluation.',
        connectsTo: 'Prediction Output',
        files: ['Unavailable (Academic)'],
      },
    ],
  },
];

export interface CodeSnippetEntry {
  key: 'ts' | 'js' | 'pennywise' | 'snake' | 'html' | 'py';
  projectId: string;
  title: string;
  filePath: string;
  langBadge: string;
  sourceNote: string;
  repoUrl: string | null;
  snippet: string | null;
  levels: {
    beginner: string;
    intermediate: string;
    advanced: string;
  };
  deps: string[];
}

export const CODE_SNIPPETS: Record<CodeSnippetEntry['key'], CodeSnippetEntry> = {
  ts: {
    key: 'ts',
    projectId: 'quiz',
    title: 'Quiz Application — src/App.tsx',
    filePath: 'src/App.tsx',
    langBadge: 'TypeScript / React',
    sourceNote: 'Source: khanxstack/quiz-application',
    repoUrl: 'https://github.com/khanxstack/quiz-application/blob/main/src/App.tsx',
    snippet: `const [currentIndex, setCurrentIndex] = useState(0);
const [selectedOption, setSelectedOption] = useState<number | null>(null);
const [hasChecked, setHasChecked] = useState(false);
const [userAnswers, setUserAnswers] = useState<number[]>([]);

const score = userAnswers.reduce(
  (acc, ans, idx) => (ans === QUIZ_QUESTIONS[idx]?.correctIndex ? acc + 1 : acc),
  0
);

function handleCheckAnswer() {
  if (selectedOption === null || hasChecked) return;
  setHasChecked(true);
  setUserAnswers((prev) => [...prev, selectedOption]);
}`,
    levels: {
      beginner:
        'Simple explanation: App.tsx tracks which question you are on (currentIndex), which answer you clicked (selectedOption), whether you clicked Check (hasChecked), and all saved answers (userAnswers). reduce() counts every match against correctIndex.',
      intermediate:
        'Execution flow: Selecting an option updates selectedOption; checking sets hasChecked = true and records the choice in userAnswers. Score is derived directly from userAnswers and QUIZ_QUESTIONS without extra state.',
      advanced:
        'Design & edge cases: Unidirectional data flow keeps state in App.tsx and passes props/callbacks to QuestionCard and ResultCard. Optional chaining guards against out-of-bounds indices in O(n) reduction.',
    },
    deps: ['React (useState)', 'QuestionCard', 'QuizHeader', 'ResultCard', 'QUIZ_QUESTIONS'],
  },
  snake: {
    key: 'snake',
    projectId: 'snake',
    title: 'Snake Game — script.js',
    filePath: 'script.js',
    langBadge: 'JavaScript / Canvas 2D',
    sourceNote: 'Source: khanxstack/snake-game',
    repoUrl: 'https://github.com/khanxstack/snake-game',
    snippet: `// 130ms Canvas game tick loop
function moveSnake(head, dir) {
  if (dir === 'UP') return { x: head.x, y: head.y - 1 };
  if (dir === 'DOWN') return { x: head.x, y: head.y + 1 };
  if (dir === 'LEFT') return { x: head.x - 1, y: head.y };
  return { x: head.x + 1, y: head.y };
}

function checkCollision(nextHead, body, gridSize) {
  const hitWall = nextHead.x < 0 || nextHead.y < 0 || nextHead.x >= gridSize || nextHead.y >= gridSize;
  const hitSelf = body.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y);
  return hitWall || hitSelf;
}`,
    levels: {
      beginner:
        'Simple explanation: Calculates the snake’s next head position based on the current direction (UP, DOWN, LEFT, or RIGHT) by adding or subtracting 1 on the grid, then checks if it hit a wall or itself.',
      intermediate:
        'Execution flow: Takes the current head {x, y} and direction string, returning a fresh coordinate object without mutating the old head before boundary and self-collision checks run.',
      advanced:
        'Design & performance: Returning pure coordinate objects keeps tick updates deterministic and prevents frame-skipping bugs when multiple keys are pressed inside a 130ms tick.',
    },
    deps: ['HTML5 Canvas 2D', 'Keyboard & Touch Events'],
  },
  pennywise: {
    key: 'pennywise',
    projectId: 'pennywise',
    title: 'Pennywise — script.js',
    filePath: 'script.js',
    langBadge: 'JavaScript / DOM',
    sourceNote: 'Source: khanxstack/Pennywise-smart-expense-tracker',
    repoUrl: 'https://github.com/khanxstack/Pennywise-smart-expense-tracker',
    snippet: `// Pennywise transaction & balance DOM workflow
const transactions = JSON.parse(localStorage.getItem('pennywise_tx') || '[]');

function updateBalanceSummary(items) {
  return items.reduce((total, item) => {
    const amt = Number(item.amount || 0);
    return item.type === 'income' ? total + amt : total - amt;
  }, 0);
}`,
    levels: {
      beginner:
        'Simple explanation: Loads saved transactions from browser storage and totals income minus expenses using reduce() to compute your live balance.',
      intermediate:
        'Execution flow: Accepts transaction items, coerces amount with Number(item.amount || 0), branches on income vs expense, and returns the net balance.',
      advanced:
        'Design & edge cases: Coercing with Number(... || 0) prevents NaN propagation if an input is empty; storing integer cents avoids floating-point rounding drift.',
    },
    deps: ['Browser DOM API', 'JavaScript Array.reduce', 'localStorage'],
  },
  js: {
    key: 'js',
    projectId: 'smart-expense',
    title: 'Smart Expense Tracker — script.js',
    filePath: 'script.js',
    langBadge: 'JavaScript / DOM',
    sourceNote: 'Source: khanxstack/Smart-Expense-Tracker',
    repoUrl: 'https://github.com/khanxstack/Smart-Expense-Tracker/blob/main/script.js',
    snippet: `const form = document.getElementById("transaction-form");
const dateInput = document.getElementById("date");
dateInput.value = new Date().toISOString().slice(0, 10);
const balanceElement = document.getElementById("balance");
const transactionList = document.getElementById("transaction-list");`,
    levels: {
      beginner:
        'Simple explanation: Finds the form, date field, balance text, and transaction list in HTML. toISOString().slice(0, 10) turns today’s date into "YYYY-MM-DD" format.',
      intermediate:
        'Execution flow: Caches DOM element references on startup and normalizes the HTML <input type="date"> value using ISO-8601 substring slicing.',
      advanced:
        'Design & maintainability: Caching DOM nodes once avoids repeated querySelector lookups on every render; timezone offsets near UTC midnight can be handled with local date components.',
    },
    deps: ['Browser DOM API', 'HTML Form Elements'],
  },
  html: {
    key: 'html',
    projectId: 'gmkxcode',
    title: 'GMKXCODE — Multi-Mode Shell Architecture',
    filePath: 'src/App.tsx',
    langBadge: 'React / TypeScript',
    sourceNote: 'Source: khanxstack/GMKXCODE',
    repoUrl: 'https://github.com/khanxstack/GMKXCODE',
    snippet: `type ExperienceMode = 'developer' | 'recruiter' | 'lab';
const [mode, setMode] = useState<ExperienceMode>('developer');
const [aiCenterOpen, setAiCenterOpen] = useState(false);

// Instant mode switching without losing portfolio context
function switchMode(nextMode: ExperienceMode) {
  setMode(nextMode);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}`,
    levels: {
      beginner:
        'Simple explanation: Keeps track of which experience mode (Developer, Recruiter, or Project Lab) is active and switches views cleanly without reloading the page.',
      intermediate:
        'Execution flow: React state coordinates Developer Command Center, Recruiter Dashboard, and Project Lab views while preserving modals, sound settings, and AI chat history.',
      advanced:
        'Architecture & performance: Centralized mode state decouples heavy 3D/Canvas engines cleanly with React lifecycle cleanup on unmount.',
    },
    deps: ['React State', 'TypeScript Discriminated Unions', 'Tailwind CSS'],
  },
  py: {
    key: 'py',
    projectId: 'thyroid',
    title: 'Thyroid ML — Academic Conceptual Overview',
    filePath: 'Unavailable (Academic Project)',
    langBadge: 'Python / ML (Conceptual)',
    sourceNote: 'Academic Final-Year Project • 3rd Prize IGNITED SPECTRUM-25',
    repoUrl: null,
    snippet: null,
    levels: {
      beginner:
        "Verified source code is not publicly hosted for this academic project. Conceptually, patient biomarker inputs are cleaned and passed into a supervised ML classifier to predict thyroid risk.",
      intermediate:
        "Source unavailable publicly. The documented pipeline performs missing-value handling and feature scaling prior to supervised classification in Python with SQL data storage.",
      advanced:
        "Source unavailable publicly. In clinical tabular ML pipelines, fitting scalers strictly on training folds prevents data leakage across biomarkers (TSH, T3, TT4, T4U, FTI).",
    },
    deps: ['Python', 'Machine Learning', 'SQL'],
  },
};

export interface InterviewQuestion {
  id: string;
  topic: string;
  diff: 'Beginner' | 'Intermediate' | 'Advanced';
  q?: string;
  opts?: string[];
  ans?: number;
  hint: string;
  exp: string;
  isCoding?: boolean;
  title?: string;
  problem?: string;
  inputFormat?: string;
  expectedOutput?: string;
  starterCode?: string;
  keywords?: string[];
}

export const INTERVIEW_BANK: Record<string, InterviewQuestion[]> = {
  'Python Development': [
    {
      id: 'py-b1',
      topic: 'Data Structures',
      diff: 'Beginner',
      q: 'Which Python data structure stores unique, unordered elements?',
      opts: ['list', 'tuple', 'set', 'dict'],
      ans: 2,
      hint: 'Think about mathematical sets.',
      exp: 'A Python set automatically deduplicates elements and does not maintain insertion index.',
    },
    {
      id: 'py-b2',
      topic: 'Strings & Slicing',
      diff: 'Beginner',
      q: 'What does "GMKX"[::-1] evaluate to in Python?',
      opts: ['"GMKX"', '"XKMG"', '"KMG"', 'Raises TypeError'],
      ans: 1,
      hint: 'Step -1 slices backwards.',
      exp: 'Slice [::-1] steps backwards by 1 through the string, reversing "GMKX" to "XKMG".',
    },
    {
      id: 'py-b3',
      topic: 'Coding Challenge',
      diff: 'Beginner',
      isCoding: true,
      title: 'Reverse a String & Palindrome Check',
      problem:
        'Write a Python function is_palindrome(s) that returns True if s reads the same forwards and backwards (case-insensitive), else False.',
      inputFormat: 's: str (e.g. "Racecar")',
      expectedOutput: 'bool (True or False)',
      starterCode: `def is_palindrome(s: str) -> bool:\n    clean = s.lower()\n    return clean == clean[::-1]\n`,
      keywords: ['def ', 'lower', '::-1', 'return'],
      hint: 'Normalize case with .lower() and compare with [::-1].',
      exp: 'Using clean = s.lower() and clean == clean[::-1] checks palindromes in O(n) time.',
    },
    {
      id: 'py-i1',
      topic: 'Iterators & Generators',
      diff: 'Intermediate',
      q: 'What is the difference between a list comprehension and a generator expression?',
      opts: [
        'No difference',
        'Generator yields lazily using () instead of []',
        'List comprehension cannot filter',
        'Generators are always slower',
      ],
      ans: 1,
      hint: 'Consider memory usage on large datasets.',
      exp: 'Generator expressions compute items lazily one at a time, saving memory compared to building a full list.',
    },
    {
      id: 'py-a1',
      topic: 'ML Pipelines & Leakage',
      diff: 'Advanced',
      q: 'In scikit-learn pipelines, why must StandardScaler.fit() run only on training data?',
      opts: [
        'To reduce CPU time',
        'To prevent data leakage from test statistics',
        'Because test data has no labels',
        'To increase variance',
      ],
      ans: 1,
      hint: 'Think about mean/std leakage.',
      exp: 'Fitting on test data leaks test distribution statistics into training, inflating evaluation accuracy.',
    },
  ],
  'Computer Networking': [
    {
      id: 'net-b1',
      topic: 'DNS & Naming',
      diff: 'Beginner',
      q: 'Which protocol translates human-readable domain names into IP addresses?',
      opts: ['DHCP', 'DNS', 'ARP', 'ICMP'],
      ans: 1,
      hint: 'Domain Name System.',
      exp: 'DNS resolves domain names (like github.com) into IPv4/IPv6 addresses.',
    },
    {
      id: 'net-b2',
      topic: 'TCP vs UDP',
      diff: 'Beginner',
      q: 'Which transport protocol guarantees ordered, acknowledged delivery via a 3-way handshake?',
      opts: ['UDP', 'TCP', 'ICMP', 'ARP'],
      ans: 1,
      hint: 'Connection-oriented protocol.',
      exp: 'TCP establishes a connection (SYN, SYN-ACK, ACK) and retransmits lost segments.',
    },
    {
      id: 'net-i1',
      topic: 'OSI Model & Routing',
      diff: 'Intermediate',
      q: 'At which OSI layer do routers forward packets using IP addresses?',
      opts: ['Layer 2 (Data Link)', 'Layer 3 (Network)', 'Layer 4 (Transport)', 'Layer 7 (Application)'],
      ans: 1,
      hint: 'Switches operate at Layer 2; routers one layer above.',
      exp: 'Routers operate at Layer 3 (Network Layer), making forwarding decisions based on IP addresses.',
    },
    {
      id: 'net-a1',
      topic: 'IPv4 Subnetting',
      diff: 'Advanced',
      q: 'What does a /26 IPv4 subnet mask provide in terms of usable host addresses?',
      opts: ['62 usable hosts', '64 usable hosts', '30 usable hosts', '126 usable hosts'],
      ans: 0,
      hint: '2^(32-26) - 2.',
      exp: 'A /26 mask leaves 6 host bits (64 total addresses), minus 2 for network and broadcast = 62 usable hosts.',
    },
  ],
  Cybersecurity: [
    {
      id: 'sec-b1',
      topic: 'Transport Security',
      diff: 'Beginner',
      q: 'What does HTTPS add on top of standard HTTP?',
      opts: [
        'Faster DNS',
        'TLS/SSL encryption & server authentication',
        'Automatic SQL injection protection',
        'Static IP routing',
      ],
      ans: 1,
      hint: 'Think about transport security.',
      exp: 'HTTPS wraps HTTP inside TLS to encrypt traffic in transit and verify server identity.',
    },
    {
      id: 'sec-i1',
      topic: 'Encryption vs Hashing',
      diff: 'Intermediate',
      q: 'What is the key difference between encryption and hashing?',
      opts: [
        'Encryption is reversible with a key; hashing is one-way',
        'Hashing is reversible; encryption is one-way',
        'They are identical',
        'Hashing requires TLS certificates',
      ],
      ans: 0,
      hint: 'Passwords are hashed; messages are encrypted.',
      exp: 'Encryption transforms data reversibly with a key; cryptographic hashing produces a fixed-length one-way digest.',
    },
    {
      id: 'sec-a1',
      topic: 'Secret Management',
      diff: 'Advanced',
      q: 'Why should API keys never be embedded in client-side frontend bundles?',
      opts: [
        'They slow down CSS',
        'Anyone inspecting browser network/JS bundles can extract them',
        'JSON cannot store strings',
        'Browsers block HTTPS headers',
      ],
      ans: 1,
      hint: 'Client code is public.',
      exp: 'All frontend JavaScript is visible in browser DevTools; secret keys belong on server-side routes or environment variables.',
    },
  ],
  'Full-Stack Development': [
    {
      id: 'fs-b1',
      topic: 'HTTP & REST',
      diff: 'Beginner',
      q: 'Which HTTP method is conventionally used to retrieve a resource without modifying server state?',
      opts: ['POST', 'GET', 'DELETE', 'PATCH'],
      ans: 1,
      hint: 'Safe and idempotent read.',
      exp: 'GET requests retrieve data and should not cause side effects on the server.',
    },
    {
      id: 'fs-i1',
      topic: 'React State & Keys',
      diff: 'Intermediate',
      q: 'In React, why should list items have stable unique key props?',
      opts: [
        'To style them with Tailwind',
        'To help React reconcile added/removed/reordered elements accurately',
        'To enable localStorage',
        'To prevent CORS errors',
      ],
      ans: 1,
      hint: 'Virtual DOM diffing.',
      exp: 'Stable keys let React match elements across renders instead of unnecessarily unmounting or mixing component state.',
    },
  ],
};

export interface RoadmapTopic {
  id: string;
  title: string;
  subtopics: string[];
  objectives: string;
  estMin: number;
  exercise: string;
  miniProject: string;
}

export interface LearningRoadmap {
  roadmapId: string;
  title: string;
  careerPath: string;
  domain: string;
  description: string;
  stages: {
    stage: string;
    topics: RoadmapTopic[];
  }[];
}

export const LEARNING_ROADMAPS: Record<string, LearningRoadmap> = {
  python: {
    roadmapId: 'python',
    title: 'Roadmap A — Python Developer',
    careerPath: 'Python Developer',
    domain: 'Python Development',
    description:
      'Structured path from Python syntax and data structures to OOP, APIs, databases, testing, and interview prep.',
    stages: [
      {
        stage: 'Stage 1: Foundations',
        topics: [
          {
            id: 'py-fund',
            title: 'Python Fundamentals & Variables',
            subtopics: ['Syntax', 'Data types', 'Type casting'],
            objectives: 'Understand dynamic typing, primitives, and clean variable naming.',
            estMin: 25,
            exercise: 'Write a temperature converter function with input validation.',
            miniProject: 'CLI Unit Converter',
          },
          {
            id: 'py-flow',
            title: 'Conditions, Loops & Functions',
            subtopics: ['if/elif/else', 'for/while', 'def & return'],
            objectives: 'Control execution flow and decompose reusable functions.',
            estMin: 30,
            exercise: 'Implement is_palindrome(s) and char_freq(text) in Python.',
            miniProject: 'Text Statistics Utility',
          },
          {
            id: 'py-ds',
            title: 'Lists, Tuples, Sets & Dictionaries',
            subtopics: ['Indexing & slicing', 'Deduplication', 'Hash-map lookups'],
            objectives: 'Select the right built-in collection for O(1) lookup vs ordered sequence.',
            estMin: 35,
            exercise: 'Find the second largest unique integer using set().',
            miniProject: 'Word Frequency Indexer',
          },
        ],
      },
      {
        stage: 'Stage 2: Core Engineering',
        topics: [
          {
            id: 'py-oop',
            title: 'Object-Oriented Programming & Exceptions',
            subtopics: ['Classes', '__init__', 'try/except/finally'],
            objectives: 'Model entities cleanly and handle runtime errors gracefully.',
            estMin: 40,
            exercise: 'Design a BankAccount class raising ValueError on overdraft.',
            miniProject: 'Task Manager CLI',
          },
          {
            id: 'py-api',
            title: 'APIs & Database Integration',
            subtopics: ['REST requests', 'SQLite/SQL', 'Error timeouts'],
            objectives: 'Consume HTTP JSON APIs and persist records with parameterized SQL.',
            estMin: 45,
            exercise: 'Fetch GitHub repo metadata with timeout and error handling.',
            miniProject: 'GitHub Repo Inspector',
          },
        ],
      },
    ],
  },
  network: {
    roadmapId: 'network',
    title: 'Roadmap B — Network Engineer',
    careerPath: 'Network Engineer',
    domain: 'Computer Networking',
    description:
      'Core networking from OSI/TCP-IP models and subnetting to VLANs, routing, ACLs, OSPF, and troubleshooting.',
    stages: [
      {
        stage: 'Stage 1: Models & Addressing',
        topics: [
          {
            id: 'net-osi',
            title: 'Networking Fundamentals, OSI & TCP/IP',
            subtopics: ['7 OSI layers', 'Encapsulation', 'TCP vs UDP'],
            objectives: 'Map protocols and devices to OSI Layers 1–7.',
            estMin: 30,
            exercise: 'Trace an HTTPS request from Layer 7 down to Layer 1.',
            miniProject: 'Packet Flow Diagram',
          },
          {
            id: 'net-ip',
            title: 'IPv4, IPv6 & Subnetting',
            subtopics: ['CIDR masks', '/26 host math', 'IPv6 basics'],
            objectives: 'Calculate network, broadcast, and usable host ranges accurately.',
            estMin: 40,
            exercise: 'Compute usable hosts and broadcast address for 192.168.10.0/26.',
            miniProject: 'Subnet Allocation Plan',
          },
        ],
      },
    ],
  },
  cyber: {
    roadmapId: 'cyber',
    title: 'Roadmap C — Cybersecurity & Ethical Hacking',
    careerPath: 'Security Analyst',
    domain: 'Cybersecurity',
    description:
      'Defensive security, cryptography, web security (XSS/CSRF), IDS vs IPS, and secret hygiene.',
    stages: [
      {
        stage: 'Stage 1: Security Foundations',
        topics: [
          {
            id: 'sec-cia',
            title: 'CIA Triad, TLS & Hashing',
            subtopics: ['Confidentiality', 'Integrity', 'TLS handshakes'],
            objectives: 'Distinguish reversible encryption from one-way cryptographic hashing.',
            estMin: 30,
            exercise: 'Compare AES encryption vs SHA-256/bcrypt password hashing.',
            miniProject: 'Security Checklist Audit',
          },
          {
            id: 'sec-web',
            title: 'Web Security & Secret Hygiene',
            subtopics: ['XSS', 'CORS', 'Server-side secrets'],
            objectives: 'Prevent XSS and never leak private credentials in client bundles.',
            estMin: 35,
            exercise: 'Audit a frontend repo for unsafe innerHTML or hardcoded keys.',
            miniProject: 'Static Security Review',
          },
        ],
      },
    ],
  },
};

export const FALLBACK_GITHUB_REPOS = [
  {
    id: 1,
    name: 'GMKXCODE',
    full_name: 'khanxstack/GMKXCODE',
    description: 'Kinetic interactive portfolio with Developer Command Center, Recruiter Mode, and Project Lab.',
    language: 'TypeScript',
    stargazers_count: 4,
    forks_count: 1,
    html_url: 'https://github.com/khanxstack/GMKXCODE',
    updated_at: '2026-12-10T10:00:00Z',
  },
  {
    id: 2,
    name: 'quiz-application',
    full_name: 'khanxstack/quiz-application',
    description: 'Interactive React + TypeScript Quiz Application with instant feedback and score breakdown.',
    language: 'TypeScript',
    stargazers_count: 3,
    forks_count: 1,
    html_url: 'https://github.com/khanxstack/quiz-application',
    updated_at: '2026-11-28T14:20:00Z',
  },
  {
    id: 3,
    name: 'Pennywise-smart-expense-tracker',
    full_name: 'khanxstack/Pennywise-smart-expense-tracker',
    description: 'Smart expense tracker web app for daily spending logs, categories, and balance summaries.',
    language: 'JavaScript',
    stargazers_count: 2,
    forks_count: 0,
    html_url: 'https://github.com/khanxstack/Pennywise-smart-expense-tracker',
    updated_at: '2026-11-15T09:15:00Z',
  },
  {
    id: 4,
    name: 'snake-game',
    full_name: 'khanxstack/snake-game',
    description: 'Classic HTML5 Canvas Snake arcade game with responsive controls and live scoring.',
    language: 'JavaScript',
    stargazers_count: 2,
    forks_count: 1,
    html_url: 'https://github.com/khanxstack/snake-game',
    updated_at: '2026-10-20T16:40:00Z',
  },
  {
    id: '5',
    name: 'Smart-Expense-Tracker',
    full_name: 'khanxstack/Smart-Expense-Tracker',
    description: 'Monthly income, expenses, and savings tracker with category filtering and export support.',
    language: 'JavaScript',
    stargazers_count: 1,
    forks_count: 0,
    html_url: 'https://github.com/khanxstack/Smart-Expense-Tracker',
    updated_at: '2026-09-12T11:30:00Z',
  },
];

export function getVerifiedAiReply(q: string): string {
  const s = q.toLowerCase();
  if (
    s.includes('project') ||
    s.includes('built') ||
    s.includes('thyroid') ||
    s.includes('pennywise') ||
    s.includes('snake') ||
    s.includes('quiz')
  ) {
    return 'Asim has built verified projects including: (1) Quiz Application (React/TS/JS), (2) Snake Game (HTML5 Canvas), (3) Pennywise – Smart Expense Tracker, (4) Smart Expense Tracker, and (5) Thyroid Disease Prediction Using Machine Learning (final-year academic project, awarded Third Prize at IGNITED SPECTRUM-25 Project Expo).';
  }
  if (
    s.includes('education') ||
    s.includes('degree') ||
    s.includes('college') ||
    s.includes('intern') ||
    s.includes('experience') ||
    s.includes('saiket') ||
    s.includes('internmo')
  ) {
    return 'Education: B.E. in Information Technology at Lords Institute of Engineering and Technology (Osmania University, Hyderabad). Internships: Saiket Systems (Front-End Dev Intern, 09 Dec 2026–09 Jan 2027, In Progress), Internmo (Full Stack Dev Intern, 10 Dec 2026–10 Mar 2027, In Progress), Acmegrade Pvt. Ltd. (Web Dev Intern, Offer Received), and Sysslan IT Solutions (Virtual Intern, Upcoming).';
  }
  if (
    s.includes('cert') ||
    s.includes('award') ||
    s.includes('azure') ||
    s.includes('aws') ||
    s.includes('ibm') ||
    s.includes('coursera')
  ) {
    return 'He holds 20 verified credentials, including Microsoft Certified: Azure Fundamentals (Certiport), Real-World AI with Claude (AWIT via Coursera), IBM SkillsBuild (AI Fundamentals, AI Ethics, ML & DL, NLP, CV), AWS Networking Basics & Cloud Practitioner Essentials, and Third Prize at IGNITED SPECTRUM-25.';
  }
  if (
    s.includes('skill') ||
    s.includes('tech') ||
    s.includes('stack') ||
    s.includes('python') ||
    s.includes('cloud') ||
    s.includes('cyber') ||
    s.includes('network')
  ) {
    return 'Project-Applied skills include Python, JavaScript, HTML5, CSS3, SQL, Machine Learning, Git & GitHub, and VS Code. Coursework & Learning areas include React, TypeScript, REST APIs, Deep Learning, NLP, Computer Vision, Microsoft Azure, AWS, Networking (CCNA prep), and Cybersecurity fundamentals.';
  }
  if (
    s.includes('contact') ||
    s.includes('email') ||
    s.includes('linkedin') ||
    s.includes('github') ||
    s.includes('hire') ||
    s.includes('resume')
  ) {
    return 'You can reach Ghulam Mohammed Khan Asim via email (gmkasim.official@gmail.com), GitHub (github.com/khanxstack), or LinkedIn (linkedin.com/in/gmkasim), or inspect his verified Resume & CV directly from the Resume section or Recruiter Access dashboard.';
  }
  return 'I can answer verified questions about Asim’s education, 4 internships, 4+ projects, technical skills, 20 certifications, or contact details. You can also explore Project Intelligence, Code Explainer, Interview Simulator, or Learning Roadmaps in the left pane.';
}

export const RECRUITER_SUMMARY_TEXT = `CANDIDATE EXECUTIVE SUMMARY — GHULAM MOHAMMED KHAN ASIM (GMKXCODE)
====================================================================
Role Target: Software Developer | Python Developer | Network & Security Engineer
Location: Hyderabad, India | Status: Entry-Level / Fresher (Open to Opportunities)
Email: gmkasim.official@gmail.com | GitHub: github.com/khanxstack | LinkedIn: linkedin.com/in/gmkasim

EDUCATION
• Bachelor of Engineering in Information Technology
  Lords Institute of Engineering and Technology (Osmania University, Hyderabad)
• Final-Year Project: Thyroid Disease Prediction Using Machine Learning
• Academic Honor: Third Prize — IGNITED SPECTRUM-25 Project Expo (Jan 2025)

VERIFIED TECHNICAL SKILLS
• Project-Applied: Python, JavaScript, HTML5, CSS3, SQL, Machine Learning, Git & GitHub, VS Code
• Coursework & Foundations: React, TypeScript, REST APIs, Deep Learning, NLP, Computer Vision,
  Microsoft Azure, AWS, Computer Networking (CCNA Fundamentals), Cybersecurity & Ethical Hacking

INTERNSHIP TRACKS (4 RECORDS)
• Saiket Systems — Front-End Development Intern (Remote, Dec 2026 – Jan 2027, In Progress)
• Internmo — Full Stack Development Intern (Mentorship & Project-based, Dec 2026 – Mar 2027, In Progress)
• Acmegrade Pvt. Ltd. — Web Development Intern (Online, 2 Months, Offer Received)
• Sysslan IT Solutions — Virtual Intern (WFH, 30 Days, Upcoming)

SELECTED PROJECTS
• Thyroid Disease Prediction Using ML — Python, ML, SQL (3rd Prize, IGNITED SPECTRUM-25)
• Quiz Application — React, TypeScript, Vite, Tailwind CSS
• Pennywise – Smart Expense Tracker — JavaScript, HTML5, CSS3 (Live Deployment)
• Snake Game — HTML5 Canvas, JavaScript (Live Playable Engine)

KEY CREDENTIALS (20 VERIFIED RECORDS)
• Microsoft Certified: Azure Fundamentals (Certiport ID: uaqW-XMSn)
• Real-World AI with Claude Specialization (Coursera / AWIT ID: Q76G6BMVDOFJ)
• IBM SkillsBuild: Artificial Intelligence Fundamentals (Credly Verified)
• AWS Cloud Practitioner Essentials & AWS Networking Basics
• 3-Day Practical Hands-On Ethical Hacking & Cyber Security Workshops (Supraja Technologies & LIET)`;
