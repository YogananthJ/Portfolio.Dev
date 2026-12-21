import { TerminalTheme, TerminalThemeConfig } from '../types/terminal';

export const TERMINAL_THEMES: Record<TerminalTheme, TerminalThemeConfig> = {
  default: {
    name: 'default',
    label: 'Dark Ink & Crimson',
    bg: 'bg-[#121212]',
    headerBg: 'bg-[#1C1C1E]',
    text: 'text-[#F5F2EB]',
    accent: 'text-[#E11D48]',
    secondary: 'text-emerald-400',
    prompt: '#E11D48',
    border: 'border-[#121212] shadow-[8px_8px_0px_0px_#E11D48]',
  },
  matrix: {
    name: 'matrix',
    label: 'Matrix Digital Rain',
    bg: 'bg-[#050D08]',
    headerBg: 'bg-[#0B1A10]',
    text: 'text-emerald-400',
    accent: 'text-emerald-300 font-bold',
    secondary: 'text-emerald-500',
    prompt: '#10B981',
    border: 'border-emerald-600 shadow-[8px_8px_0px_0px_#059669]',
  },
  cyberpunk: {
    name: 'cyberpunk',
    label: 'Cyberpunk 2077',
    bg: 'bg-[#0D0B18]',
    headerBg: 'bg-[#18152B]',
    text: 'text-yellow-300',
    accent: 'text-cyan-400',
    secondary: 'text-fuchsia-400',
    prompt: '#06B6D4',
    border: 'border-cyan-400 shadow-[8px_8px_0px_0px_#F43F5E]',
  },
  dracula: {
    name: 'dracula',
    label: 'Dracula Midnight',
    bg: 'bg-[#1E1F29]',
    headerBg: 'bg-[#282A36]',
    text: 'text-[#F8F8F2]',
    accent: 'text-[#FF79C6]',
    secondary: 'text-[#8BE9FD]',
    prompt: '#BD93F9',
    border: 'border-[#6272A4] shadow-[8px_8px_0px_0px_#BD93F9]',
  },
  amber: {
    name: 'amber',
    label: 'Retro CRT Phosphor',
    bg: 'bg-[#150F00]',
    headerBg: 'bg-[#261B00]',
    text: 'text-amber-400',
    accent: 'text-amber-300 font-bold',
    secondary: 'text-amber-500',
    prompt: '#F59E0B',
    border: 'border-amber-600 shadow-[8px_8px_0px_0px_#D97706]',
  },
  paper: {
    name: 'paper',
    label: 'Archival Monochrome',
    bg: 'bg-[#F5F2EB]',
    headerBg: 'bg-[#EBE6DC]',
    text: 'text-[#121212]',
    accent: 'text-[#E11D48]',
    secondary: 'text-[#121212]/80',
    prompt: '#E11D48',
    border: 'border-[#121212] shadow-[8px_8px_0px_0px_#121212]',
  },
};

export const ASCII_BANNER = `
██╗   ██╗ ██████╗  ██████╗  █████╗ ███╗   ██╗ █████╗ ███╗   ██╗████████╗██╗  ██╗
╚██╗ ██╔╝██╔═══██╗██╔════╝ ██╔══██╗████╗  ██║██╔══██╗████╗  ██║╚══██╔══╝██║  ██║
 ╚████╔╝ ██║   ██║██║  ███╗███████║██╔██╗ ██║███████║██╔██╗ ██║   ██║   ███████║
  ╚██╔╝  ██║   ██║██║   ██║██╔══██║██║╚██╗██║██╔══██║██║╚██╗██║   ██║   ██╔══██║
   ██║   ╚██████╔╝╚██████╔╝██║  ██║██║ ╚████║██║  ██║██║ ╚████║   ██║   ██║  ██║
   ╚═╝    ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝
`;

export const NEOFETCH_LOGO = `
       .---.
      /     \\      YOGANANTH J
     ( () () )     ----------------------------
      \\  _  /      OS: Arch Linux x86_64 / WebOS 2026
       /   \\       Host: Google AI Studio Production
      /|   |\\      Kernel: React 19.0.1 + TypeScript 5.8
     / |   | \\     Uptime: Active & Ready for 2026
    (  |===|  )    Shell: zsh / bash 5.2 (custom CLI)
     \\ |   | /     Resolution: 1440x900 Responsive
      \\|   |/      Theme: Neo-Brutalist Archival
       '---'       Terminal: Yogananth-Interactive-Shell
                   CPU: Neural Tensor Engine (PyTorch/XGBoost)
                   GPU: WebGL 2.0 / Canvas Accelerated
                   Memory: 16GB Virtual Heap Allocated
`;

export const MANIFESTO_PRINCIPLES = [
  {
    title: '01. Function & Grounded Execution Over Vanity',
    body: 'A software model is only as valuable as its reliability in production. Working code, verifiable outputs, and tested edge cases always supersede ungrounded prototypes.',
  },
  {
    title: '02. White-Box Explainability Over Black-Box Opacity',
    body: 'Whether auditing preprocessing assumptions in tabular experiments or analyzing predictions in vision models, engineers must verify how and why algorithms produce outputs.',
  },
  {
    title: '03. Disciplined Modular Architecture',
    body: 'No lazy defaults, no placeholder stubs, and no unnecessary bloat. Interfaces should reflect intentional human discipline, typography math, and domain-native design.',
  },
  {
    title: '04. End-to-End Ownership',
    body: 'True full-stack engineering bridges the mathematical algorithm (Python/PyTorch/Scikit) with the user surface (React/TypeScript/Tailwind) and deployment pipelines.',
  },
];

export const CURRENTLY_BUILDING = [
  'Studying advanced retrieval patterns including Reciprocal Rank Fusion and cross-encoder reranking',
  'Exploring structured tool-calling and multi-step orchestration with CrewAI workflows',
  'Practicing end-to-end verification and accessibility checks across full-stack React applications',
  'Reviewing model evaluation methodologies and reproducible notebook practices',
];

export const FUN_FACTS = [
  'Wrote his first Python automation script before taking a single formal computer science lecture.',
  'Can identify model overfitting purely from an ASCII terminal training loss log curve.',
  'Prefers Vim keybindings, JetBrains Mono font, and zero-distraction terminal buffers.',
  'Built a Flask wildfire and smoke detection web app with browser audio alerts alongside CNN classification and YOLOv8 object detection research.',
  'Built interactive client-side sandboxes and architecture visualizations across key AI, RAG, and computer vision portfolio projects.',
  'Enjoys turning academic ML experiments into explainable, browser-accessible visual demos.',
];

export const DEV_QUOTES = [
  { quote: 'Simplicity is prerequisite for reliability.', author: 'Edsger W. Dijkstra' },
  { quote: 'Talk is cheap. Show me the code.', author: 'Linus Torvalds' },
  { quote: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.', author: 'Martin Fowler' },
  { quote: 'Premature optimization is the root of all evil.', author: 'Donald Knuth' },
  { quote: 'The best error message is the one that never shows up.', author: 'Thomas Fuchs' },
  { quote: 'First, solve the problem. Then, write the code.', author: 'John Johnson' },
];

export const PROGRAMMING_JOKES = [
  'Why do machine learning algorithms love trees? Because they always branch out without overthinking!',
  'Why do Java developers wear glasses? Because they do not C#!',
  'There are 10 types of people in the world: those who understand binary, and those who do not.',
  'A SQL query walks into a bar, walks up to two tables and asks: "Can I join you?"',
  'Why was the JavaScript developer sad? Because they did not know how to `null` their feelings.',
  'How many programmers does it take to change a light bulb? None, that is a hardware problem.',
];

export const FORTUNES = [
  'Your next gradient descent step will reach a global minimum without vanishing gradients.',
  'A clean pull request with 100% test coverage will be merged on your first attempt today.',
  'You will discover an O(1) optimization in a place everyone assumed was O(n).',
  'The bug is not in your model, it was in the data normalization all along. And you will fix it.',
  'An opportunity to build transformative software is heading your way this season.',
];

export const SERVICES_LIST = [
  {
    name: 'Applied AI & Machine Learning Systems',
    desc: 'Training tabular classification experiments, comparative ensemble workflows, and deep neural image classifiers.',
  },
  {
    name: 'Retrieval-Augmented Generation (RAG) & LLM Tooling',
    desc: 'Building grounded document intelligence assistants with vector databases, semantic re-ranking, and source citations.',
  },
  {
    name: 'Full-Stack Web Application Architecture',
    desc: 'Production-ready React 19, Next.js 14, TypeScript, Supabase, MongoDB, and Flask applications with auth, webhooks, and responsive design.',
  },
  {
    name: 'Computer Vision & Deep Learning Pipelines',
    desc: 'Image/video wildfire & smoke detection web apps, YOLOv8 object detection research, CNN classification, and Food-101 dish classification with calorie lookup.',
  },
  {
    name: 'Data Analytics & Workflow Automation',
    desc: 'Power BI descriptive business intelligence dashboards (supply chain sales, delivery delays, profitability) and Google Apps Script workflow automation.',
  },
];

export const CHANGELOG_ENTRIES = [
  {
    version: 'v2.6.2 (Current)',
    date: 'October 2026',
    changes: [
      'Engineered interactive Developer Command Center terminal with interactive commands & aliases',
      'Added Neofetch card, Matrix digital rain simulation, and architecture diagrams',
      'Integrated live command autocomplete (Tab) and history navigation (Arrow keys)',
      'Integrated personalized anime developer avatar across hero and favicon',
    ],
  },
  {
    version: 'v2.6.0',
    date: 'October 2026',
    changes: [
      'Added Dual-Pane Split-Screen developer workbench with customizable ratios',
      'Built interactive client-side sandboxes for key AI, agentic, RAG, and computer vision systems',
      'Implemented GSAP 3 kinetic typography and 3D card tilt physics',
    ],
  },
  {
    version: 'v2.0.0',
    date: 'Mid 2025',
    changes: [
      'Initial release of full-stack portfolio with React, TypeScript, and Tailwind CSS',
      'Added Loan Approval Prediction and Wildfire Detection academic prototypes',
    ],
  },
];

export const ALL_COMMAND_NAMES = [
  'help', 'about', 'whoami', 'manifesto', 'timeline', 'currently', 'funfact',
  'projects', 'project', 'featured', 'architecture', 'casestudy',
  'github', 'live', 'lab', 'changelog', 'certifications', 'education', 'socials',
  'skills', 'stack', 'ml', 'webdev', 'toolbox', 'learning', 'roadmap',
  'whyhire', 'why-hire', 'why-hire-me', 'fresher', 'why-fresher', 'pitch',
  'matrix', 'quote', 'joke', 'motd', 'fortune', 'theme', 'sudo hire', 'secret', 'hack', 'ping', 'status',
  'contact', 'hire', 'resume', 'linkedin', 'collaborate', 'availability', 'services',
  'history', 'date', 'uptime', 'clear', 'banner', 'neofetch', 'ls', 'cat', 'open', 'exit', 'echo',
  'error', 'errors'
];
