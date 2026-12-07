export interface HeroChip {
  id: string;
  label: string;
  icon: 'brain' | 'code' | 'atom';
  targetStop?: number;
}

export interface ExperienceItem {
  id: string;
  folder: string;
  company: string;
  role: string;
  location: string;
  startDate: string; // ISO YYYY-MM or YYYY-MM-DD
  endDate: string;   // ISO YYYY-MM, YYYY-MM-DD, or 'present'
  displayRange: string;
  summary: string;
  highlights: string[];
}

export interface ProjectItem {
  stopIndex: number;
  slug: string;
  title: string;
  subtitle: string;
  tag: string;
  category: 'shipped' | 'hackathon';
  description: string;
  features: string[];
  stack: string[];
  role?: string;
  philosophy?: string;
  metrics?: string[];
  githubUrl?: string;
  screenshots?: string[];
  accentColor: string;
  coverVariant:
    | 'hangup'
    | 'bolbahi'
    | 'researchmind'
    | 'motocompanion'
    | 'studyplanner'
    | 'precedent'
    | 'kaamkahisaab';
}

export interface ResearchPaper {
  id: string;
  title: string;
  role: string;
  venue?: string;
  date?: string;
  focus: string;
  visualType: 'bloch' | 'mri' | 'plasmonic';
  summary: string;
}

export interface AchievementHighlight {
  id: string;
  rankNumber: number;
  rankSuffix: string;
  totalParticipants?: number;
  title: string;
  date?: string;
  detail: string;
}

export interface PhotoMoment {
  id: string;
  src: string;
  caption: string;
  alt: string;
  todo?: string;
}

export interface SkillGroup {
  id: string;
  label: string;
  color: 'blue' | 'violet' | 'cyan';
  items: string[];
}

export interface EducationItem {
  id: string;
  folder: string;
  institution: string;
  degree: string;
  board?: string;
  period: string;
  status: string;
  scoreOrStanding: string;
}

export interface FreelanceInfo {
  pageTitle: string;
  greeting: string;
  intro: string;
  servicesHeading: string;
  services: string[];
  closingLines: string[];
}

export interface StopMeta {
  index: number;
  label: string;
  shortLabel: string;
  section: 'home' | 'projects' | 'research' | 'achievements' | 'stack' | 'freelance';
  projectSlug?: string;
}

/**
 * Computes human-readable duration between startDate and endDate ('present' = today).
 */
export function computeDuration(startIso: string, endIso: string): string {
  const parse = (raw: string): Date => {
    if (raw.toLowerCase() === 'present') return new Date();
    const parts = raw.split('-').map(Number);
    const year = parts[0] ?? 2024;
    const month = (parts[1] ?? 1) - 1;
    const day = parts[2] ?? 1;
    return new Date(year, month, day);
  };

  const start = parse(startIso);
  const end = parse(endIso);

  if (end < start) {
    const diffDays = Math.max(1, Math.round((start.getTime() - end.getTime()) / 86400000));
    return `${diffDays} days`;
  }

  const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  if (diffDays <= 45) {
    const monthsApprox = Math.round(diffDays / 30);
    return monthsApprox === 1 ? '1 mo' : `${Math.max(1, diffDays)} days`;
  }

  let totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1;
  if (totalMonths < 1) totalMonths = 1;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years === 0) return `${months} mo${months === 1 ? '' : 's'}`;
  if (months === 0) return `${years} yr${years === 1 ? '' : 's'}`;
  return `${years} yr${years === 1 ? '' : 's'} ${months} mo${months === 1 ? '' : 's'}`;
}

export function formatExperienceFooter(experiences: ExperienceItem[], sinceYear: number): string {
  return `${experiences.length} roles · since ${sinceYear}`;
}

export const PROFILE = {
  identity: {
    fullName: 'Cheran Rajamanikam',
    displayName: 'Cheran R.',
    signatureText: 'Cheran',
    title: 'AI Engineer | Researcher | Builder',
    roleLine: 'AI Engineer · Researcher · Builder',
    location: 'Bengaluru, Karnataka, India',
    buildingSince: 2024,
    tagline: 'Building Intelligence. Engineering Possibilities.',
    email: 'cheranrajamanikam03@gmail.com',
    linkedin: 'https://www.linkedin.com/in/cheran-rajamanikam-7977a2268/',
    github: 'https://github.com/cheranrajamanikam',
    mentorshipAvailable: false,
    openToFreelance: true,
    resumeUrl: '/resume.pdf',
    resumeFilename: 'cheran-rajamanikam-resume.pdf',
    // TODO: Replace public/resume.pdf with your final personally exported PDF if desired
    heroPortrait: {
      src: '/photos/hero-iphone.jpg',
      alt: 'Cheran Rajamanikam holding a light-blue iPhone in a mirror portrait',
    },
    heroSentence: {
      prefix: 'I ',
      chips: [
        { id: 'chip-systems', label: 'build intelligent systems', icon: 'brain', targetStop: 1 },
        { id: 'chip-code', label: 'write code', icon: 'code', targetStop: 3 },
        { id: 'chip-quantum', label: 'quantum + healthcare AI', icon: 'atom', targetStop: 8 },
      ] as HeroChip[],
      connectors: [', ', ', and occasionally chase ', ' ideas that nobody asked for.'],
    },
    bio: 'Aspiring AI Engineer, Researcher and Builder working at the intersection of research and engineering: Healthcare AI, Quantum Machine Learning, Generative AI, agentic systems and full-stack development. Experimentation, research-driven thinking and hands-on product development.',
    careerGoal:
      "Become an AI Research Engineer and pursue a Master's abroad after completing my Bachelor's in 2028.",
  },

  freelance: {
    pageTitle: 'I’m open to freelancing services as well.',
    greeting: 'Hi!',
    intro:
      "I'm a Web & AI Solutions Developer. I help individuals, startups and small businesses build digital solutions.",
    servicesHeading: 'My services include:',
    services: [
      'Responsive website development',
      'Python automation',
      'AI-powered applications and prototypes',
      'Graphic design and presentations',
      'Technical documentation',
    ],
    closingLines: [
      'I focus on creating practical, professional and user-friendly solutions.',
      "I'd love to understand your requirements and see if I can help with your next project.",
      'Looking forward to collaborating!',
    ],
  } as FreelanceInfo,

  intro: {
    bootLines: [
      'BIOS v4.2 · CHERAN.OS',
      'booting cheran.os …',
      'loading models [qsvm, healthcare-ai, agents] …',
      'mounting ~/experience · ~/projects · ~/research …',
      'ready.',
    ],
  },

  experience: [
    {
      id: 'decodelabs',
      folder: 'decodelabs/',
      company: 'DecodeLabs',
      role: 'AI/ML Intern',
      location: 'Remote',
      startDate: '2026-05-18',
      endDate: '2026-06-18',
      displayRange: 'May 18, 2026 – Jun 18, 2026',
      summary:
        'AI/ML application development, ML implementation and experimentation, rule-based chatbot, and AI Career Guidance System (Streamlit).',
      highlights: [
        'AI/ML application development & experimentation',
        'Rule-based chatbot architecture',
        'AI Career Guidance System in Streamlit',
      ],
    },
    {
      id: 'syntecxhub',
      folder: 'syntecxhub/',
      company: 'SyntecxHub',
      role: 'Machine Learning Intern',
      location: 'Remote',
      startDate: '2026-06-01',
      endDate: '2026-07-31',
      displayRange: 'Jun 2026 – Jul 2026',
      summary:
        'Domain-specific classification models with feature engineering and evaluation; end-to-end ML pipelines (preprocessing, deployment, monitoring).',
      highlights: [
        'Domain-specific classification & feature engineering',
        'Model evaluation & validation',
        'End-to-end ML pipelines: preprocessing, deployment, monitoring',
      ],
    },
    {
      id: 'independent',
      folder: 'independent/',
      company: 'Independent AI Development & Research',
      role: 'AI Engineer & Researcher',
      location: 'Bengaluru, India',
      startDate: '2024-01-01',
      endDate: 'present',
      displayRange: '2024 – present',
      summary:
        'AI-powered apps, Healthcare AI research, LLMs, agentic AI systems, full-stack development, ML experimentation, AI automation and developer productivity.',
      highlights: [
        'Healthcare AI & Quantum ML research publications',
        'Production LLM & voice-first agentic AI apps',
        'Full-stack systems & developer tooling',
      ],
    },
  ] as ExperienceItem[],

  education: [
    {
      id: 'oxford',
      folder: 'oxford-college-of-engineering/',
      institution: 'The Oxford College of Engineering, Bengaluru',
      degree: 'B.E. Artificial Intelligence and Machine Learning',
      board: 'VTU',
      period: '2024 – 2028',
      status: 'third year',
      scoreOrStanding: 'First Class Distinction',
    },
    {
      id: 'christ',
      folder: 'christ-university/',
      institution: 'Christ University, Bengaluru',
      degree: 'Pre-University (PUC)',
      period: '2022 – 2024',
      status: 'completed',
      scoreOrStanding: '82%',
    },
  ] as EducationItem[],

  projects: [
    {
      stopIndex: 1,
      slug: 'hangup',
      title: 'HangUp',
      subtitle: 'AI Anti-Scam Co-Pilot',
      tag: 'AI · Cybersecurity',
      category: 'shipped',
      description:
        'Detects real-time voice, text, and screenshot scams targeting Indian users — including digital-arrest threats, fake KYC requests, and OTP fraud — across Tamil, Hindi, Malayalam, and English with live risk scores, explainable evidence, family alerts, and cybercrime reporting guidance.',
      features: [
        'Multimodal detection across live voice, pasted text, and screenshots',
        'Digital-arrest, fake KYC, and OTP fraud playbook stage tracker',
        'Multilingual support: Tamil, Hindi, Malayalam, and English',
        'Explainable risk score breakdown, family alerts & 1930 cybercrime guidance',
      ],
      stack: ['Next.js', 'React', 'Gemini', 'Sarvam AI', 'Supabase', 'Tailwind', 'React Three Fiber'],
      role: 'Creator & Lead Engineer',
      metrics: ['23/23 unit tests', '24/24 evaluation scenarios', 'Lighthouse 98'],
      githubUrl: 'https://github.com/cheranrajamanikam/Hang-Up',
      screenshots: [
        '/projects/hangup-1.png',
        '/projects/hangup-2.jpg',
        '/projects/hangup-3.jpg',
        '/projects/hangup-4.jpg',
      ],
      accentColor: '#ff5a36',
      coverVariant: 'hangup',
    },
    {
      stopIndex: 2,
      slug: 'bolbahi',
      title: 'Bolbahi',
      subtitle: 'Voice-First Fieldwork Assistant',
      tag: 'AI · Voice · Social Impact',
      category: 'shipped',
      description:
        'Multilingual voice ledger built for ASHA, ANM, and Anganwadi community health workers: natural voice reporting, structured field extraction, evidence-linked transcripts, missing-field detection, human review & confirm flow, partial saves, daily audio summaries ("Aaj Ka Hisaab"), and non-sensitive semantic memory.',
      features: [
        'Multilingual voice capture tailored for frontline ASHA/ANM/Anganwadi workflows',
        'Automatic structured extraction with missing-field detection & partial saves',
        'Evidence-linked transcripts with review-and-confirm ledger safeguards',
        'Daily summary briefings ("Aaj Ka Hisaab") & non-sensitive semantic memory',
      ],
      stack: ['React', 'TypeScript', 'Express', 'Gemini', 'OpenAI', 'Groq', 'Sarvam AI', 'PostgreSQL', 'pgvector'],
      role: 'Creator & Full-Stack AI Engineer',
      githubUrl: 'https://github.com/cheranrajamanikam/bolbahi',
      screenshots: ['/projects/bolbahi-1.jpg', '/projects/bolbahi-2.jpg'],
      accentColor: '#f59e0b',
      coverVariant: 'bolbahi',
    },
    {
      stopIndex: 3,
      slug: 'researchmind',
      title: 'ResearchMind',
      subtitle: 'Local-First AI Research Workspace',
      tag: 'AI Research · LLMs',
      category: 'shipped',
      description:
        'Local-first AI research workspace engineered for verifiable scientific work: page-aware PDF ingestion, hybrid semantic and keyword search, evidence-grounded synthesis, exact citation traceability, multi-thread projects, and local LLM execution.',
      features: [
        'Page-aware PDF parsing with bounding-level source grounding',
        'Hybrid vector embeddings + keyword retrieval over SQLite',
        'Project & thread organization running locally with Ollama',
        'Strict citation traceability with zero hallucinated references',
      ],
      stack: ['Python', 'FastAPI', 'React', 'Vite', 'Tailwind', 'SQLite', 'Ollama', 'Embeddings'],
      role: 'Creator & Architect',
      philosophy: 'Evidence, not citations generated by an LLM.',
      githubUrl: 'https://github.com/cheranrajamanikam/researchmind',
      accentColor: '#3b82ff',
      coverVariant: 'researchmind',
    },
    {
      stopIndex: 4,
      slug: 'motocompanion',
      title: 'MotoCompanion',
      subtitle: 'Riding and Safety Platform',
      tag: 'AI · Mobility · Data Science',
      category: 'shipped',
      description:
        'Team mobility platform built for riders, where I served as Data Scientist. Combines route exploration, rider safety intelligence, smart rider matching, community events, bike garage management, live weather overlays, and curated points of interest.',
      features: [
        'Rider safety intelligence & route risk scoring models',
        'Interactive MapLibre + OpenStreetMap + OSRM routing',
        'Rider matching, community events & garage telemetry',
        'Live weather & points-of-interest discovery',
      ],
      stack: ['React', 'TypeScript', 'Tailwind', 'TanStack Start', 'MapLibre', 'OpenStreetMap', 'OSRM', 'Supabase'],
      role: 'Data Scientist (Team Project)',
      githubUrl: 'https://github.com/cheranrajamanikam/Moto_companion',
      accentColor: '#22d3ee',
      coverVariant: 'motocompanion',
    },
    {
      stopIndex: 5,
      slug: 'ai-study-planner',
      title: 'AI Study Planner',
      subtitle: 'Smart Exam Prep & Weak-Topic Coach',
      tag: 'AI · Education',
      category: 'shipped',
      description:
        'Personal study co-pilot that converts syllabus load and exam deadlines into balanced daily study sprints—automatically detecting weak topics from daily logs, reprioritizing high-weight subjects, and recalibrating plans whenever your pace shifts.',
      features: [
        'Personalized daily study blocks generated from exam dates and syllabus weight',
        'Automatic weak-topic detection & targeted revision loops',
        'Real-time progress tracking with adaptive schedule rebalancing',
      ],
      stack: ['Python', 'Adaptive Scheduling', 'Full-Stack Web'],
      role: 'Creator',
      githubUrl: 'https://github.com/cheranrajamanikam/Ai---Study-Planner',
      accentColor: '#8b5cf6',
      coverVariant: 'studyplanner',
    },
    {
      stopIndex: 6,
      slug: 'precedent',
      title: 'Precedent',
      subtitle: 'Pharma CAPA AI Agent',
      tag: 'Hackathon · Agentic AI',
      category: 'hackathon',
      description:
        'Collaborative multi-agent hackathon prototype for pharmaceutical Corrective and Preventive Action (CAPA) workflows: deviation investigation, CAPA recommendations, historical recurrence analysis, and evidence-backed reasoning across Investigator, Skeptic, and Auditor agent roles.',
      features: [
        'Three-role adversarial agent loop: Investigator, Skeptic, Auditor',
        'Deviation investigation & historical recurrence pattern matching',
        'Evidence-backed CAPA recommendations for regulated pharma QA',
      ],
      stack: ['Multi-Agent AI', 'LLMs', 'Evidence Retrieval'],
      role: 'Collaborative Prototype',
      accentColor: '#22d3ee',
      coverVariant: 'precedent',
    },
    {
      stopIndex: 7,
      slug: 'kaam-ka-hisaab',
      title: 'Kaam Ka Hisaab',
      subtitle: 'Voice-First Wage & Work Companion',
      tag: 'Hackathon · Voice · Social Impact',
      category: 'hackathon',
      description:
        'Multilingual voice-first wage and daily work-recording companion empowering informal and daily-wage workers to log shifts, advances, and settlements effortlessly through natural speech.',
      features: [
        'Multilingual voice-first entry for daily-wage & informal labor',
        'Automated shift, advance, and wage balance calculation',
        'Accessible ledger designed for low-literacy mobile workflows',
      ],
      stack: ['Voice AI', 'Multilingual STT', 'Mobile Web'],
      role: 'Hackathon Prototype',
      accentColor: '#10b981',
      coverVariant: 'kaamkahisaab',
    },
  ] as ProjectItem[],

  extraHackathons: ['Traffic Co-Driver', 'AI Speed Breaker'],

  research: {
    papers: [
      {
        id: 'qsvm-breast-cancer',
        title:
          'Hybrid Quantum-Classical Framework for Breast Cancer Detection Using PCA-Optimized Quantum Feature Encoding and QSVM',
        role: 'Co-author',
        focus: 'Quantum ML · Oncology Diagnostics',
        visualType: 'bloch',
        summary:
          'Combines PCA dimensionality reduction with optimized quantum feature maps and Quantum Support Vector Machines for breast cancer classification.',
      },
      {
        id: 'quantum-brain-mri',
        title:
          'Hybrid Quantum-Classical Deep Learning Framework for Brain Tumor Classification Using MRI Images',
        role: 'Co-author',
        focus: 'Quantum Deep Learning · Medical Imaging',
        visualType: 'mri',
        summary:
          'Integrates classical convolutional feature extraction with variational quantum circuits for multi-class MRI brain tumor classification.',
      },
      {
        id: 'parkinsons-biosensor',
        title:
          'Alpha-Synuclein Biosensing with Dual-Mode Plasmonic Micro-Ring Biosensor to Diagnose Parkinson Disease in Early Stages',
        role: 'Co-author',
        venue: 'IEEE',
        date: 'Nov 2025',
        focus: 'Biomedical Photonics · Early Neurodiagnostics',
        visualType: 'plasmonic',
        summary:
          'Investigates dual-mode plasmonic micro-ring resonator biosensing for ultra-sensitive early detection of Alpha-Synuclein biomarkers.',
      },
    ] as ResearchPaper[],
    interests: [
      'Healthcare AI',
      'medical image analysis',
      'medical foundation models',
      'Quantum ML',
      'hybrid quantum-classical AI',
      'trustworthy AI',
      'uncertainty estimation',
      'AI reliability and evaluation',
      'biomedical AI',
    ],
  },

  achievements: {
    highlights: [
      {
        id: 'quad-ai',
        rankNumber: 4,
        rankSuffix: 'th',
        totalParticipants: 774,
        title: 'Quad AI Prompt Wars',
        detail: '4th / 774 · Quad AI Prompt Wars',
      },
      {
        id: 'msft-devnovata',
        rankNumber: 6,
        rankSuffix: 'th',
        title: 'Microsoft × Devnovata Hackathon',
        date: 'Nov 2026',
        detail: '6th · Microsoft × Devnovata Hackathon, Nov 2026',
      },
    ] as AchievementHighlight[],
    events: [
      'WeAreDevelopers Bengaluru 2026',
      'GitHub Copilot Fusion workshop',
      'Developer conferences & workshops',
      'Collaborative AI hackathons',
    ],
    certifications: [
      { name: 'AI Fundamentals', issuer: 'IBM SkillsBuild', date: 'May 2026' },
      { name: 'Lifelong Professional Skills', issuer: 'IBM SkillsBuild', date: 'May 2026' },
      { name: 'AWS Solutions Architecture Job Simulation', issuer: 'Forage', date: 'Dec 2024' },
    ],
    languages: ['English', 'Hindi'],
    photos: [
      {
        id: 'presenting',
        src: '/photos/presenting.jpg',
        caption: 'Presenting',
        alt: 'Cheran presenting data slides to an audience',
      },
      {
        id: 'poster-session',
        src: '/photos/poster-session.jpg',
        caption: 'Research poster session',
        alt: 'Cheran explaining an AI-Blockchain digital forensics research poster',
      },
      {
        id: 'g-lobby',
        src: '/photos/g-lobby.jpg',
        caption: 'On site · TODO confirm event',
        alt: 'Cheran standing beside an illuminated G emblem in a modern lobby',
        todo: 'TODO: confirm event name for g-lobby.jpg',
      },
      {
        id: 'event',
        src: '/photos/event.jpg',
        caption: 'Tech event · TODO confirm event name',
        alt: 'Cheran at an AI developer conference floor with voice AI booths',
        todo: 'TODO: confirm event name for event.jpg',
      },
      {
        id: 'outdoors',
        src: '/photos/outdoors.jpg',
        caption: 'Bengaluru',
        alt: 'Cheran outdoors in Bengaluru surrounded by palms and modern glass architecture',
      },
    ] as PhotoMoment[],
    // Private reference-only photos (copied to public/photos/, never rendered publicly)
    privateLikenessRefs: ['/photos/avatar-ref-1.jpg', '/photos/avatar-ref-2.jpg'],
  },

  skills: [
    {
      id: 'languages',
      label: 'Languages',
      color: 'blue',
      items: ['Python', 'C', 'JavaScript', 'TypeScript', 'SQL'],
    },
    {
      id: 'aiml',
      label: 'AI / ML',
      color: 'violet',
      items: [
        'ML',
        'Deep Learning',
        'CNN',
        'ResNet-50',
        'PCA',
        'scikit-learn',
        'TensorFlow',
        'Keras',
        'NLP',
        'Computer Vision',
        'Hugging Face',
        'LangChain',
        'Generative AI',
        'LLMs',
        'RAG',
        'FAISS',
        'Agentic AI',
        'Prompt Engineering',
      ],
    },
    {
      id: 'quantum',
      label: 'Quantum ML',
      color: 'cyan',
      items: ['Qiskit', 'PennyLane', 'QSVM', 'Variational Quantum Circuits', 'Quantum Kernels', 'hybrid models'],
    },
    {
      id: 'data',
      label: 'Data Science',
      color: 'cyan',
      items: ['NumPy', 'Pandas', 'Matplotlib', 'EDA', 'model evaluation'],
    },
    {
      id: 'frontend',
      label: 'Frontend',
      color: 'blue',
      items: ['React', 'Vite', 'Tailwind', 'HTML', 'CSS'],
    },
    {
      id: 'backend',
      label: 'Backend',
      color: 'violet',
      items: ['FastAPI', 'Node.js', 'Express', 'Django', 'REST APIs'],
    },
    {
      id: 'databases',
      label: 'Databases',
      color: 'cyan',
      items: ['SQLite', 'PostgreSQL', 'MongoDB'],
    },
    {
      id: 'tools',
      label: 'Tools & Cloud',
      color: 'blue',
      items: ['Git', 'GitHub', 'VS Code', 'Ollama', 'Jupyter', 'Unreal Engine', 'AWS'],
    },
    {
      id: 'research',
      label: 'Research',
      color: 'violet',
      items: ['literature review', 'experimentation', 'ablation studies', 'benchmarking', 'research writing'],
    },
  ] as SkillGroup[],
};

export const PORTFOLIO_STOPS: StopMeta[] = [
  { index: 0, label: 'Home', shortLabel: '00', section: 'home' },
  ...PROFILE.projects.map((p) => ({
    index: p.stopIndex,
    label: p.title,
    shortLabel: String(p.stopIndex).padStart(2, '0'),
    section: 'projects' as const,
    projectSlug: p.slug,
  })),
  { index: 8, label: 'Research', shortLabel: '08', section: 'research' },
  { index: 9, label: 'Achievements & Moments', shortLabel: '09', section: 'achievements' },
  { index: 10, label: 'Education, About & Stack', shortLabel: '10', section: 'stack' },
  { index: 11, label: 'Freelancing Services', shortLabel: '11', section: 'freelance' },
];

export const TOTAL_STOPS = PORTFOLIO_STOPS.length;
