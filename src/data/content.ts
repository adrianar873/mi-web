export const personal = {
  name: 'Adrián Alves Rodríguez',
  role: 'Application Development & Automation Technician',
  hello: 'Hello, I\'m a developer & tech enthusiast.',
  bio: [
    'Passionate about exploring new technologies. When there are servers involved, I\'m already in. I love everything tech: <b>networks</b>, <b>systems</b>, <b>cybersecurity</b>, <b>IoT</b>, <b>drones</b>… anything technology-related catches my attention.',
  ],
};

export const sections = [
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Say hi' },
];

type NowItem = {
  badge: string;
  badgeColor: 'blue' | 'purple';
  title: string;
  summary: string;
};

export const now: NowItem[] = [
  {
    badge: '2026 — present',
    badgeColor: 'blue',
    title: 'Application Development & Automation Technician',
    summary: 'Building apps <b>end to end</b> — database, backend, frontend and deployment — plus <b>internal automations</b>.',
  },
  {
    badge: 'Studying',
    badgeColor: 'purple',
    title: 'Cybersecurity Specialization Course',
    summary: 'Currently taking a <b>specialization course in cybersecurity</b>.',
  },
];

type ExperienceItem = {
  period: string;
  title: string;
  current: boolean;
  bullets: string[];
};

export const experience: ExperienceItem[] = [
  {
    period: '2026 — Present',
    title: 'Application Development & Automation Technician',
    current: true,
    bullets: [
      'Build applications end to end — database, backend, frontend and deployment.',
      'Develop internal automations.',
      'Occasional end-user support.',
    ],
  },
  {
    period: 'Mar 2024 — Jun 2024 · 4 months',
    title: 'IT Technician — Internship',
    current: false,
    bullets: [
      'Equipment setup and commissioning.',
      'LAN configuration.',
      'FOG server management for system imaging.',
      'Hardware maintenance.',
      'End-user support and incident resolution.',
    ],
  },
];

export const projects = [
  {
    name: 'AstroBase — DAM Final Project',
    desc: 'Space catalog with a Spring Boot API, JavaFX desktop and Flutter mobile apps.',
    tags: 'java · spring · flutter',
    url: 'https://github.com/adrianar873/Proyecyo-Final-DAM',
  },
  {
    name: 'Docker Vulnerability Scanner',
    desc: 'CI-ready security scanning for containers with Trivy.',
    tags: 'docker · trivy',
    url: 'https://github.com/adrianar873/trivy-ci-example',
  },
  {
    name: 'What will you build today?',
    desc: 'AI-powered and personalized web to show projects.',
    tags: 'web · ai',
    url: 'https://github.com/adrianar873/mi-web',
  },
  {
    name: 'Docker Nginx Load Balancer',
    desc: 'Load balancing with Docker Compose, 1 balancer + 3 web servers.',
    tags: 'nginx · compose',
    url: 'https://github.com/adrianar873/proyecto-load-balancer',
  },
  {
    name: 'Java Labs',
    desc: 'Threads, processes, IPC, file handling, and database access exercises.',
    tags: 'java',
    url: 'https://github.com/adrianar873/java-labs-procdata',
  },
  {
    name: 'My Digital Garden',
    desc: 'Self-hosted services on a Raspberry Pi 5 — docs and configs.',
    tags: 'raspberry pi',
    url: 'https://github.com/adrianar873/digital-garden',
  },
  {
    name: 'Ansible & Python Automation',
    desc: 'Automated deployment and system information collection.',
    tags: 'ansible · python',
    url: 'https://github.com/adrianar873/Ansibley-Python',
  },
  {
    name: 'Bash Scripts Collection',
    desc: 'Everyday automation and sysadmin tasks.',
    tags: 'bash',
    url: 'https://github.com/adrianar873/Scripting-Bash',
  },
];

export const contact = {
  channels: [
    { label: 'GitHub', value: 'adrianar873', href: 'https://github.com/adrianar873' },
    { label: 'LinkedIn', value: 'Adrián Alves Rodríguez', href: 'https://www.linkedin.com/in/adri%C3%A1n-alves-rodr%C3%ADguez-0539752ab/' },
  ],
};

type SkillCategory = {
  name: string;
  note?: string;
  children?: { name: string; skills: string[] }[];
  skills?: string[];
};

export const skillCategories: SkillCategory[] = [
  {
    name: 'Built with AI agents',
    note: 'Used these technologies',
    children: [
      { name: 'Languages', skills: ['Java', 'Python', 'Flutter', 'TypeScript', 'JavaScript', 'Rust'] },
      { name: 'Frameworks', skills: ['React', 'Next.js', 'Express.js', 'Spring Boot'] },
      { name: 'Data & Automation', skills: ['Pandas', 'openpyxl'] },
    ],
  },
  {
    name: 'Databases',
    skills: ['SQL', 'MySQL', 'PostgreSQL', 'SQLite', 'MongoDB'],
  },
  {
    name: 'Systems & Networks',
    skills: ['Network configuration', 'Network analysis', 'Virtualization', 'DNS', 'DHCP', 'Firewalls', 'VPN', 'Monitoring', 'FTP'],
  },
  {
    name: 'Tools',
    skills: ['Git', 'Docker', 'Linux', 'Bash', 'PowerShell', 'Trello', 'Claude Code', 'OpenCode'],
  },
];

export const notFound = {
  title: 'Page not found',
  error: 'No such file or directory',
  hint: 'The octopus looked everywhere, even inside the server rack. Nothing here.',
  back: 'Back home',
};
