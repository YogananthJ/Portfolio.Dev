import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ProjectItem } from '../types/portfolio';
import {
  AlertCircle,
  Bot,
  Braces,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Maximize2,
  Play,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';

import {
  DEFAULT_RAG_QUERY,
  rankRagChunks,
} from '../utils/pdfRagSearch';

interface ProjectSimulatorProps {
  project: ProjectItem;
}

const DEFAULT_COGNITIVE_PROMPT =
  'I have been struggling for hours trying to optimize this model convergence and feel really stuck.';
const DEFAULT_COGNITIVE_PAUSE = 850;
const DEFAULT_RAG_TOP_K = 3;

const WILDFIRE_SAMPLE_HOTSPOTS = [
  { id: 'H-01', label: 'Primary Core Anomaly', sampleScore: 96.4, sector: 'Northwest Ridge' },
  { id: 'H-02', label: 'Secondary Plume Edge', sampleScore: 82.5, sector: 'East Basin' },
] as const;

interface SampleResumeData {
  name: string;
  email: string;
  phone: string;
  skills: {
    technical: string[];
    soft: string[];
  };
  education: Array<{
    degree: string;
    institution: string;
    period: string;
    grade: string;
  }>;
  experience: Array<{
    role: string;
    organization: string;
    period: string;
    summary: string;
  }>;
  certifications: Array<{
    title: string;
    issuer: string;
    year: string;
  }>;
  projects: Array<{
    name: string;
    summary: string;
    technologies: string[];
  }>;
  achievements: string[];
}

interface SampleResumeProfile {
  id: 'student-ml' | 'frontend-dev';
  buttonLabel: string;
  roleHeadline: string;
  filePathLabel: string;
  downloadFilename: string;
  parsedJson: SampleResumeData;
}

const SAMPLE_RESUME_PROFILES: Record<'student-ml' | 'frontend-dev', SampleResumeProfile> = {
  'student-ml': {
    id: 'student-ml',
    buttonLabel: 'CS Student — AI/ML',
    roleHeadline: 'B.Tech AI & ML Undergraduate · Applied ML & Vision Projects',
    filePathLabel: 'samples/cs_student_ai_ml_resume.txt',
    downloadFilename: 'cs-student-ai-ml-parsed-resume.json',
    parsedJson: {
      name: 'Aarav Nair',
      email: 'aarav.nair@example.com',
      phone: '+91 90000 10421',
      skills: {
        technical: ['Python', 'PyTorch', 'Scikit-learn', 'OpenCV', 'SQL', 'Git'],
        soft: ['Analytical Problem Solving', 'Technical Documentation', 'Team Collaboration'],
      },
      education: [
        {
          degree: 'B.Tech in Artificial Intelligence and Machine Learning',
          institution: 'South Valley Institute of Technology (Example Campus)',
          period: '2022–2026',
          grade: 'CGPA 8.1 / 10',
        },
      ],
      experience: [
        {
          role: 'Machine Learning Project Trainee (Academic)',
          organization: 'Applied Vision Lab, SVIT',
          period: 'Jan 2025 – Apr 2025',
          summary:
            'Prepared image preprocessing notebooks and comparative binary classification experiments in Python.',
        },
      ],
      certifications: [
        {
          title: 'Python for Data Science Foundations',
          issuer: 'Open Learning Consortium (Example)',
          year: '2024',
        },
      ],
      projects: [
        {
          name: 'Campus Document Search Utility',
          summary:
            'Indexed lecture notes using TF-IDF and cosine similarity for fast topic lookup.',
          technologies: ['Python', 'Scikit-learn', 'PyMuPDF'],
        },
        {
          name: 'Crop Leaf Image Classifier',
          summary:
            'Explored a baseline convolutional classifier across labeled leaf image subsets.',
          technologies: ['Python', 'PyTorch', 'OpenCV'],
        },
      ],
      achievements: [
        'Top 10 team finalist at SVIT Campus AI Hackathon 2025',
        'Co-authored introductory Pandas and NumPy lab study notes',
      ],
    },
  },
  'frontend-dev': {
    id: 'frontend-dev',
    buttonLabel: 'Frontend Developer',
    roleHeadline: 'Frontend Developer · React, TypeScript & Accessible UI Systems',
    filePathLabel: 'samples/frontend_developer_resume.txt',
    downloadFilename: 'frontend-developer-parsed-resume.json',
    parsedJson: {
      name: 'Meera Krishnan',
      email: 'meera.krishnan@example.com',
      phone: '+91 90000 20845',
      skills: {
        technical: ['React', 'TypeScript', 'Tailwind CSS', 'HTML5', 'Playwright', 'REST APIs'],
        soft: ['Cross-Functional Communication', 'Accessibility Advocacy', 'Code Review Clarity'],
      },
      education: [
        {
          degree: 'B.E. in Computer Science and Engineering',
          institution: 'Coimbatore Metro Engineering College (Example Campus)',
          period: '2021–2025',
          grade: 'CGPA 8.4 / 10',
        },
      ],
      experience: [
        {
          role: 'Frontend Development Intern',
          organization: 'Studio Gridcraft (Example Co.)',
          period: 'May 2024 – Aug 2024',
          summary:
            'Implemented responsive UI controls, keyboard navigation states, and end-to-end form checks in TypeScript.',
        },
      ],
      certifications: [
        {
          title: 'Web Accessibility Fundamentals',
          issuer: 'Open Web Standards Academy (Example)',
          year: '2024',
        },
      ],
      projects: [
        {
          name: 'Accessible Event Schedule Builder',
          summary:
            'Responsive React and TypeScript timetable builder with keyboard shortcuts and print layout.',
          technologies: ['React', 'TypeScript', 'Tailwind CSS'],
        },
        {
          name: 'Design Token Contrast Inspector',
          summary:
            'Browser tool verifying WCAG AA color contrast ratios across light and dark CSS variables.',
          technologies: ['TypeScript', 'Vite', 'Playwright'],
        },
      ],
      achievements: [
        'Reduced UI layout regressions across intern sprints using automated Playwright checks',
        'Led peer workshops on semantic HTML landmarks and keyboard focus order',
      ],
    },
  },
};

export const ProjectSimulator: React.FC<ProjectSimulatorProps> = ({ project }) => {
  const baseId = useId();
  const shouldReduceMotion = Boolean(useReducedMotion());

  // 1. Cognitive AI State
  const [cognitiveInput, setCognitiveInput] = useState<string>(DEFAULT_COGNITIVE_PROMPT);
  const [hesitationPause, setHesitationPause] = useState<number>(DEFAULT_COGNITIVE_PAUSE);

  // 2. CareerPilot AI State
  const [careerRole, setCareerRole] = useState<'ai-engineer' | 'fullstack-dev' | 'mlops'>(
    'ai-engineer'
  );
  const [experienceLevel, setExperienceLevel] = useState<
    'student' | 'junior' | 'career-switcher'
  >('student');
  const [weeklyHours, setWeeklyHours] = useState<number>(15);

  // 3. PDF RAG State
  const [ragQuery, setRagQuery] = useState<string>(DEFAULT_RAG_QUERY);
  const [submittedRagQuery, setSubmittedRagQuery] = useState<string>(DEFAULT_RAG_QUERY);
  const [retrievalTopK, setRetrievalTopK] = useState<number>(DEFAULT_RAG_TOP_K);
  const [ragError, setRagError] = useState<string | null>(null);

  // 4. CrewAI Resume Parser Playground State
  const [selectedResumeProfile, setSelectedResumeProfile] = useState<
    'student-ml' | 'frontend-dev'
  >('student-ml');
  const [extractionStatus, setExtractionStatus] = useState<'idle' | 'running' | 'completed'>('idle');
  const [activeExtractionStage, setActiveExtractionStage] = useState<0 | 1 | 2 | 3>(0);
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'error'>('idle');
  const [isJsonExpanded, setIsJsonExpanded] = useState<boolean>(false);

  const stageTimersRef = useRef<number[]>([]);
  const copyFeedbackTimerRef = useRef<number | null>(null);
  const downloadCleanupTimerRef = useRef<number | null>(null);
  const expandButtonRef = useRef<HTMLButtonElement | null>(null);
  const expandedDialogRef = useRef<HTMLDivElement | null>(null);
  const expandedCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  // 5. Wildfire Satellite State
  const [spectralBand, setSpectralBand] = useState<'rgb' | 'swir' | 'thermal'>('thermal');
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(80);

  const clearResumeTimers = useCallback(() => {
    stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    stageTimersRef.current = [];
  }, []);

  const clearCopyTimer = useCallback(() => {
    if (copyFeedbackTimerRef.current !== null) {
      window.clearTimeout(copyFeedbackTimerRef.current);
      copyFeedbackTimerRef.current = null;
    }
  }, []);

  // Clear transient state & timers on project switch or unmount
  useEffect(() => {
    setRagError(null);
    clearResumeTimers();
    clearCopyTimer();
    setExtractionStatus('idle');
    setActiveExtractionStage(0);
    setCopyFeedback('idle');
    setIsJsonExpanded(false);
  }, [project.id, clearResumeTimers, clearCopyTimer]);

  useEffect(() => {
    return () => {
      clearResumeTimers();
      clearCopyTimer();
      if (downloadCleanupTimerRef.current !== null) {
        window.clearTimeout(downloadCleanupTimerRef.current);
      }
    };
  }, [clearResumeTimers, clearCopyTimer]);

  // Capture-phase Escape & Tab/Shift+Tab focus containment for Expanded JSON nested dialog
  useEffect(() => {
    if (!isJsonExpanded) return;

    const rafId = window.requestAnimationFrame(() => {
      expandedCloseBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setIsJsonExpanded(false);
        window.requestAnimationFrame(() => {
          expandButtonRef.current?.focus();
        });
        return;
      }

      if (e.key === 'Tab') {
        const container = expandedDialogRef.current;
        if (!container) return;

        e.stopImmediatePropagation();

        const focusable = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusable.length === 0) {
          e.preventDefault();
          container.focus({ preventScroll: true });
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !container.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
          return;
        }

        if (e.shiftKey && (active === first || active === container)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, [isJsonExpanded]);

  // --- Cognitive AI Evaluation ---
  const cognitiveTrimmed = cognitiveInput.trim();
  const cognitiveEval = useMemo(() => {
    if (!cognitiveTrimmed) {
      return null;
    }
    const lower = cognitiveTrimmed.toLowerCase();
    const hasStruggle =
      lower.includes('stuck') ||
      lower.includes('struggling') ||
      lower.includes('fail') ||
      lower.includes('difficult') ||
      lower.includes('not understand');
    const hasCuriosity =
      lower.includes('how') ||
      lower.includes('why') ||
      lower.includes('learn') ||
      lower.includes('explain') ||
      lower.includes('derivation');

    let emotion = 'Neutral Inquisitive';
    let stressScore = 24;
    let adaptedTone = 'Direct & Concise';
    let suggestedResponse =
      'Step-by-step check: inspect learning rate decay schedules and validate input feature normalization first.';

    if (hasStruggle || hesitationPause > 700) {
      emotion = 'Friction / High Hesitation';
      stressScore = 78;
      adaptedTone = 'Empathetic & Guided Breakdown';
      suggestedResponse =
        'I can see this step feels blocked. Let us debug this calmly one piece at a time: start by isolating the loss curve and verifying batch scaling before tuning hyperparameters.';
    } else if (hasCuriosity) {
      emotion = 'Confident Exploration';
      stressScore = 15;
      adaptedTone = 'Technical Deep-Dive';
      suggestedResponse =
        'Key mechanism: cross-entropy penalizes confident wrong predictions logarithmically, while key-value caching preserves multi-head token alignments across longer sequences.';
    }

    return { emotion, stressScore, adaptedTone, suggestedResponse };
  }, [cognitiveTrimmed, hesitationPause]);

  // --- CareerPilot Dynamic Roadmap ---
  const careerPlan = useMemo(() => {
    const roleMap = {
      'ai-engineer': {
        label: 'AI Engineer',
        gapFocus: 'Missing deployed RAG indexing and structured AI agent workflow evidence.',
        weeks: [
          'Week 1-2: Build a hybrid BM25 + ChromaDB dense retriever with grounded citations.',
          'Week 3: Connect a structured CrewAI workflow returning strict JSON schemas.',
          'Week 4: Deploy interactive demo with test verification and architecture notes.',
        ],
      },
      'fullstack-dev': {
        label: 'Full-Stack Developer',
        gapFocus: 'Need verifiable end-to-end API testing, auth guards, and responsive UI states.',
        weeks: [
          'Week 1-2: Build typed REST endpoints with schema validation and webhook idempotency.',
          'Week 3: Add accessible React state handling for loading, error, and mobile layouts.',
          'Week 4: Write Playwright E2E regression tests and document trade-offs in README.',
        ],
      },
      mlops: {
        label: 'MLOps Engineer',
        gapFocus: 'Need reproducible model evaluation splits, telemetry checks, and container packaging.',
        weeks: [
          'Week 1-2: Containerize inference service and standardize train/validation split scripts.',
          'Week 3: Track holdout recall, false-alarm rate, and latency regressions per commit.',
          'Week 4: Automate CI smoke checks and health-probe recovery.',
        ],
      },
    } as const;

    const backgroundNote =
      experienceLevel === 'student'
        ? 'Emphasis: turn coursework into reproducible, publicly testable deployments.'
        : experienceLevel === 'junior'
          ? 'Emphasis: showcase reliability, automated tests, and failure recovery over boilerplate.'
          : 'Emphasis: connect prior problem-solving domain expertise to verifiable engineering builds.';

    return {
      ...roleMap[careerRole],
      backgroundNote,
      totalHours: weeklyHours * 4,
    };
  }, [careerRole, experienceLevel, weeklyHours]);

  // --- PDF RAG Deterministic Sample Matcher ---
  const ragMatches = useMemo(
    () => rankRagChunks(submittedRagQuery, retrievalTopK),
    [submittedRagQuery, retrievalTopK]
  );

  const ragTextareaRows = useMemo(() => {
    const explicitLines = ragQuery.split('\n').length - 1;
    const wrappedLines = Math.ceil(Math.max(ragQuery.length, 1) / 28);
    return Math.min(6, Math.max(2, wrappedLines + explicitLines));
  }, [ragQuery]);

  const handleRagSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = ragQuery.trim();
    if (!trimmed) {
      setRagError('Enter a question or keywords to search the illustrative sample chunks.');
      return;
    }
    setRagError(null);
    setSubmittedRagQuery(trimmed);
  };

  const handleRagReset = () => {
    setRagQuery(DEFAULT_RAG_QUERY);
    setSubmittedRagQuery(DEFAULT_RAG_QUERY);
    setRetrievalTopK(DEFAULT_RAG_TOP_K);
    setRagError(null);
  };

  // --- CrewAI Resume Extraction Playground Derived Data & Handlers ---
  const activeResumeProfile = SAMPLE_RESUME_PROFILES[selectedResumeProfile];
  const formattedResumeJson = useMemo(
    () => JSON.stringify(activeResumeProfile.parsedJson, null, 2),
    [activeResumeProfile]
  );

  const handleSelectResumeProfile = (profileId: 'student-ml' | 'frontend-dev') => {
    clearResumeTimers();
    clearCopyTimer();
    setSelectedResumeProfile(profileId);
    setExtractionStatus('idle');
    setActiveExtractionStage(0);
    setCopyFeedback('idle');
    setIsJsonExpanded(false);
  };

  const handleRunResumeDemo = () => {
    if (extractionStatus === 'running') return;
    clearResumeTimers();
    clearCopyTimer();
    setCopyFeedback('idle');

    if (shouldReduceMotion) {
      setActiveExtractionStage(3);
      setExtractionStatus('completed');
      return;
    }

    setExtractionStatus('running');
    setActiveExtractionStage(1);

    const t1 = window.setTimeout(() => {
      setActiveExtractionStage(2);
    }, 360);
    const t2 = window.setTimeout(() => {
      setActiveExtractionStage(3);
    }, 740);
    const t3 = window.setTimeout(() => {
      setExtractionStatus('completed');
    }, 1100);

    stageTimersRef.current = [t1, t2, t3];
  };

  const handleResetResumeDemo = () => {
    clearResumeTimers();
    clearCopyTimer();
    setExtractionStatus('idle');
    setActiveExtractionStage(0);
    setCopyFeedback('idle');
    setIsJsonExpanded(false);
  };

  const handleCopyResumeJson = async () => {
    if (extractionStatus !== 'completed') return;
    clearCopyTimer();
    try {
      await navigator.clipboard.writeText(formattedResumeJson);
      setCopyFeedback('copied');
      copyFeedbackTimerRef.current = window.setTimeout(() => {
        setCopyFeedback('idle');
      }, 2200);
    } catch {
      setCopyFeedback('error');
      copyFeedbackTimerRef.current = window.setTimeout(() => {
        setCopyFeedback('idle');
      }, 2800);
    }
  };

  const handleDownloadResumeJson = () => {
    if (extractionStatus !== 'completed') return;
    const blob = new Blob([formattedResumeJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeResumeProfile.downloadFilename;
    document.body.appendChild(link);
    link.click();
    if (downloadCleanupTimerRef.current !== null) {
      window.clearTimeout(downloadCleanupTimerRef.current);
    }
    downloadCleanupTimerRef.current = window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 500);
  };

  const handleCloseExpandedJson = () => {
    setIsJsonExpanded(false);
    window.requestAnimationFrame(() => {
      expandButtonRef.current?.focus();
    });
  };

  // --- Wildfire Threshold Filtering ---
  const activeWildfireHotspots = useMemo(
    () => WILDFIRE_SAMPLE_HOTSPOTS.filter((h) => h.sampleScore >= confidenceThreshold),
    [confidenceThreshold]
  );

  switch (project.simulatorConfig.type) {
    case 'cognitive-ai':
      return (
        <div className="@container w-full min-w-0 space-y-5">
          <div className="flex flex-col @[540px]:flex-row @[540px]:items-center justify-between gap-3 p-3.5 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-xs text-xs font-mono">
            <div className="min-w-0">
              <span className="text-[var(--accent-text)] font-bold flex items-center gap-1.5 break-words">
                <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Interactive Simulation · Client-Side Heuristic</span>
              </span>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                Client-side keyword and pause heuristic preview. Open the Live Streamlit App for pretrained DistilRoBERTa emotion classification, keyword hesitation adjustment, and FLAN-T5 generation.
              </p>
            </div>
            {project.simulatorConfig.externalLiveUrl && (
              <a
                href={project.simulatorConfig.externalLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-project-id={project.id}
                data-link-role="project_demo"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] font-bold transition-colors duration-150 motion-reduce:transition-none rounded-xs whitespace-nowrap shrink-0"
              >
                <span>{project.simulatorConfig.externalLabel || 'Open Live Streamlit App'}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 @[720px]:grid-cols-12 gap-5">
            <div className="@[720px]:col-span-6 space-y-4 min-w-0">
              <div>
                <label
                  htmlFor={`${baseId}-cognitive-prompt`}
                  className="block text-xs font-mono font-bold uppercase text-[var(--text-main)] mb-1.5"
                >
                  Input Message Prompt
                </label>
                <textarea
                  id={`${baseId}-cognitive-prompt`}
                  value={cognitiveInput}
                  onChange={(e) => setCognitiveInput(e.target.value)}
                  rows={4}
                  aria-invalid={!cognitiveTrimmed}
                  className="w-full min-w-0 p-3 text-xs font-mono leading-relaxed bg-[var(--bg-canvas)] border-2 border-[var(--border-color)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-solid)] rounded-xs"
                  placeholder="Type a message expressing confidence or frustration..."
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-1.5">
                  <label
                    htmlFor={`${baseId}-hesitation-range`}
                    className="text-[var(--text-main)] font-semibold"
                  >
                    Simulated Keystroke Hesitation Pause
                  </label>
                  <span className="font-bold text-[var(--accent-text)] tabular-nums">
                    {hesitationPause} ms
                  </span>
                </div>
                <input
                  id={`${baseId}-hesitation-range`}
                  type="range"
                  min={100}
                  max={1500}
                  step={50}
                  value={hesitationPause}
                  aria-valuetext={`${hesitationPause} milliseconds`}
                  onChange={(e) => setHesitationPause(Number(e.target.value))}
                  className="w-full simulator-range cursor-pointer min-h-[32px]"
                />
                <div className="flex justify-between gap-2 text-[10px] font-mono text-[var(--text-muted)] mt-1">
                  <span>Fast (100ms)</span>
                  <span>Moderate (500ms)</span>
                  <span>Paused (1500ms)</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCognitiveInput(
                      'I do not understand how this vector math works, everything is failing.'
                    );
                    setHesitationPause(1100);
                  }}
                  className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-[11px] font-mono font-bold bg-[var(--bg-surface)] border-2 border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer"
                >
                  Preset: High Frustration
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCognitiveInput(
                      'Explain the mathematical derivation of cross-entropy loss.'
                    );
                    setHesitationPause(250);
                  }}
                  className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-[11px] font-mono font-bold bg-[var(--bg-surface)] border-2 border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer"
                >
                  Preset: Analytical
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCognitiveInput(DEFAULT_COGNITIVE_PROMPT);
                    setHesitationPause(DEFAULT_COGNITIVE_PAUSE);
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-[11px] font-mono font-bold bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent-solid)] transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="@[720px]:col-span-6 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 space-y-4 min-w-0 rounded-xs">
              <div className="text-xs font-mono font-bold uppercase text-[var(--text-main)] border-b border-[var(--border-color)] pb-2 flex flex-wrap items-center justify-between gap-2">
                <span>Heuristic Tone Output</span>
                <span className="text-[10px] font-bold text-[var(--accent-text)]">
                  Local Keyword + Pause Rule
                </span>
              </div>

              {!cognitiveEval ? (
                <div
                  role="alert"
                  className="p-3 bg-[var(--bg-card)] border-2 border-amber-600/50 text-xs font-mono text-[var(--text-main)] flex items-start gap-2 rounded-xs"
                >
                  <AlertCircle
                    className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold">Input prompt is empty.</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Enter a message above or select a preset to evaluate simulated tone modulation.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 @[380px]:grid-cols-2 gap-3">
                    <div className="p-2.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs">
                      <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
                        Detected State
                      </span>
                      <span className="text-xs font-bold text-[var(--accent-text)] font-mono mt-0.5 block break-words">
                        {cognitiveEval.emotion}
                      </span>
                    </div>
                    <div className="p-2.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs">
                      <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
                        Simulated Friction Index
                      </span>
                      <span className="text-xs font-bold text-[var(--text-main)] font-mono tabular-nums mt-0.5 block">
                        {cognitiveEval.stressScore} / 100
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs">
                    <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block mb-1">
                      Dynamic Prompt Condition Modulation
                    </span>
                    <span className="text-xs font-bold font-mono text-[var(--text-main)] block mb-2">
                      Tone: {cognitiveEval.adaptedTone}
                    </span>
                    <div className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)] leading-relaxed break-words rounded-xs">
                      &ldquo;{cognitiveEval.suggestedResponse}&rdquo;
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      );

    case 'careerpilot-ai':
      return (
        <div className="@container w-full min-w-0 space-y-5">
          <div className="flex flex-col @[540px]:flex-row @[540px]:items-center justify-between gap-3 p-3.5 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-xs text-xs font-mono">
            <div className="min-w-0">
              <span className="text-[var(--accent-text)] font-bold flex items-center gap-1.5 break-words">
                <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Interactive Simulation · Local Roadmap Template</span>
              </span>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                Configure role, background, and weekly hours to inspect the illustrative 4-week milestone template. Open Telegram for the multi-channel Caspian SDK and CrewAI REST bot.
              </p>
            </div>
            {project.simulatorConfig.externalLiveUrl && (
              <a
                href={project.simulatorConfig.externalLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-project-id={project.id}
                data-link-role="project_demo"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] font-bold transition-colors duration-150 motion-reduce:transition-none rounded-xs whitespace-nowrap shrink-0"
              >
                <span>{project.simulatorConfig.externalLabel || 'Chat on Telegram'}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 @[720px]:grid-cols-12 gap-5">
            <div className="@[720px]:col-span-5 space-y-4 min-w-0">
              <div>
                <span
                  id={`${baseId}-career-role-label`}
                  className="block text-xs font-mono font-bold uppercase text-[var(--text-main)] mb-1.5"
                >
                  Target Career Trajectory
                </span>
                <div
                  role="group"
                  aria-labelledby={`${baseId}-career-role-label`}
                  className="grid grid-cols-1 @[400px]:grid-cols-3 gap-2"
                >
                  {(['ai-engineer', 'fullstack-dev', 'mlops'] as const).map((role) => {
                    const isSelected = careerRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setCareerRole(role)}
                        className={`min-h-[44px] sm:min-h-[40px] p-2 text-xs font-mono font-bold border-2 text-center transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--accent-solid)] text-white border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                            : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)]'
                        }`}
                      >
                        {role === 'ai-engineer'
                          ? 'AI Engineer'
                          : role === 'fullstack-dev'
                            ? 'Full-Stack'
                            : 'MLOps'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-career-bg`}
                  className="block text-xs font-mono font-bold uppercase text-[var(--text-main)] mb-1.5"
                >
                  Candidate Background
                </label>
                <select
                  id={`${baseId}-career-bg`}
                  value={experienceLevel}
                  onChange={(e) =>
                    setExperienceLevel(
                      e.target.value as 'student' | 'junior' | 'career-switcher'
                    )
                  }
                  className="w-full min-h-[44px] sm:min-h-[40px] p-2.5 text-xs font-mono bg-[var(--bg-canvas)] border-2 border-[var(--border-color)] text-[var(--text-main)] focus:outline-none focus:border-[var(--accent-solid)] rounded-xs"
                >
                  <option value="student">Computer Science Student / Self-Taught</option>
                  <option value="junior">Junior Developer (0-1 Year)</option>
                  <option value="career-switcher">Non-CS Technical Transitioner</option>
                </select>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-1.5">
                  <label
                    htmlFor={`${baseId}-career-hours`}
                    className="text-[var(--text-main)] font-semibold"
                  >
                    Dedicated Weekly Hours
                  </label>
                  <span className="font-bold text-[var(--accent-text)] tabular-nums">
                    {weeklyHours} hrs/week
                  </span>
                </div>
                <input
                  id={`${baseId}-career-hours`}
                  type="range"
                  min={5}
                  max={40}
                  step={5}
                  value={weeklyHours}
                  aria-valuetext={`${weeklyHours} hours per week`}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full simulator-range cursor-pointer min-h-[32px]"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setCareerRole('ai-engineer');
                  setExperienceLevel('student');
                  setWeeklyHours(15);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-[11px] font-mono font-bold bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent-solid)] transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Reset Parameters</span>
              </button>
            </div>

            <div className="@[720px]:col-span-7 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 space-y-4 min-w-0 rounded-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
                <span className="text-xs font-mono font-bold uppercase text-[var(--text-main)]">
                  Structured Roadmap Preview
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-text)] font-bold rounded-xs">
                  {careerPlan.label} · {careerPlan.totalHours}h Total
                </span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="p-3 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-[var(--accent-text)]">
                      Phase 1: Diagnostic Assessment
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Evaluated</span>
                    </span>
                  </div>
                  <p className="text-[var(--text-muted)] text-[11px] leading-relaxed">
                    {careerPlan.gapFocus} {careerPlan.backgroundNote}
                  </p>
                </div>

                <div className="p-3 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-[var(--text-main)]">
                      Phase 2: 4-Week Action Sprint
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                      Estimated {careerPlan.totalHours} Hours
                    </span>
                  </div>
                  <ul className="text-[11px] text-[var(--text-muted)] space-y-1.5 mt-2">
                    {careerPlan.weeks.map((stepText) => (
                      <li key={stepText} className="flex items-start gap-2">
                        <span className="text-[var(--accent-text)] font-bold shrink-0" aria-hidden="true">
                          •
                        </span>
                        <span className="leading-relaxed">{stepText}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 bg-emerald-500/10 border border-emerald-600/35 rounded-xs">
                  <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Target Portfolio Deliverable</span>
                  </span>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    A public GitHub repository with automated checks and an interactive demo rather than static tutorial snippets.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'pdf-rag':
      return (
        <div className="@container w-full min-w-0 space-y-5">
          <div className="flex flex-col @[540px]:flex-row @[540px]:items-center justify-between gap-3 p-3.5 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-xs text-xs font-mono">
            <div className="min-w-0">
              <span className="text-[var(--accent-text)] font-bold flex items-center gap-1.5 break-words">
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Illustrative Local Demo · Predefined Sample Corpus</span>
              </span>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                Deterministic keyword retrieval over 5 predefined sample chunks. Open the Live Demo for the deployed Gradio app using PyMuPDF, in-memory ChromaDB, BM25, RRF, optional reranking, and configurable Groq generation.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                Local Sample Matcher
              </span>
              {project.simulatorConfig.externalLiveUrl && (
                <a
                  href={project.simulatorConfig.externalLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-project-id={project.id}
                  data-link-role="project_demo"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] font-bold transition-colors duration-150 motion-reduce:transition-none rounded-xs whitespace-nowrap shrink-0"
                >
                  <span>{project.simulatorConfig.externalLabel || 'Live Demo'}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 @[720px]:grid-cols-12 gap-5">
            <form
              onSubmit={handleRagSearch}
              noValidate
              className="@[720px]:col-span-6 space-y-4 min-w-0"
            >
              <div className="min-w-0">
                <label
                  htmlFor={`${baseId}-rag-query`}
                  className="block text-xs font-mono font-bold uppercase text-[var(--text-main)] mb-1.5"
                >
                  Sample Query
                </label>
                <textarea
                  id={`${baseId}-rag-query`}
                  value={ragQuery}
                  rows={ragTextareaRows}
                  aria-describedby={
                    ragError ? `${baseId}-rag-error` : `${baseId}-rag-hint`
                  }
                  aria-invalid={Boolean(ragError)}
                  onChange={(e) => {
                    setRagQuery(e.target.value);
                    if (ragError && e.target.value.trim()) {
                      setRagError(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      (e.ctrlKey || e.metaKey) &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      handleRagSearch();
                    }
                  }}
                  placeholder="Ask about Claude 3.5 Sonnet, ChromaDB, BM25, RRF, Groq, or citations..."
                  className="w-full min-w-0 min-h-[4.25rem] max-h-44 p-3 text-xs font-mono leading-relaxed bg-[var(--bg-canvas)] border-2 border-[var(--border-color)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-solid)] rounded-xs resize-y break-words"
                />
                <p
                  id={`${baseId}-rag-hint`}
                  className="text-[10px] font-mono text-[var(--text-muted)] mt-1"
                >
                  Multiline editable · Press Ctrl/Cmd + Enter or click Search
                </p>

                {ragError && (
                  <p
                    id={`${baseId}-rag-error`}
                    role="alert"
                    className="mt-2 p-2.5 bg-red-500/10 border border-red-600/40 text-red-700 dark:text-red-300 text-xs font-mono flex items-start gap-2 rounded-xs"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{ragError}</span>
                  </p>
                )}

                <div className="mt-3 flex flex-col @[360px]:flex-row flex-wrap items-stretch @[360px]:items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] text-xs font-mono font-bold transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Search</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRagReset}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 bg-[var(--bg-surface)] hover:border-[var(--accent-solid)] text-[var(--text-main)] hover:text-[var(--accent-text)] border border-[var(--border-color)] text-xs font-mono font-bold transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-1.5">
                  <label
                    htmlFor={`${baseId}-rag-topk`}
                    className="font-bold uppercase text-[var(--text-main)]"
                  >
                    Top-K Sample Chunks
                  </label>
                  <span className="font-bold text-[var(--accent-text)] tabular-nums">
                    K = {retrievalTopK}
                  </span>
                </div>
                <input
                  id={`${baseId}-rag-topk`}
                  type="range"
                  min={2}
                  max={5}
                  step={1}
                  value={retrievalTopK}
                  aria-valuetext={`Top ${retrievalTopK} chunks`}
                  onChange={(e) => setRetrievalTopK(Number(e.target.value))}
                  className="w-full simulator-range cursor-pointer min-h-[32px]"
                />
              </div>

              <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-mono rounded-xs">
                <span className="text-[10px] font-bold uppercase text-[var(--text-muted)] block mb-1">
                  Sample Corpus Topics (5 Predefined Chunks)
                </span>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  Covers illustrative Claude 3.5 Sonnet limits, hybrid BM25 + dense search, Sentence Transformers + ChromaDB indexing, Groq citation grounding, and structure-aware PDF chunking.
                </p>
              </div>
            </form>

            <div className="@[720px]:col-span-6 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 space-y-3 font-mono text-xs min-w-0 rounded-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
                <span className="font-bold text-[var(--text-main)] uppercase">
                  Matched Sample Chunks
                </span>
                <span className="text-[10px] text-[var(--accent-text)] font-bold tabular-nums">
                  {ragMatches.length} of {retrievalTopK} Top-K Returned
                </span>
              </div>

              {ragMatches.length === 0 ? (
                <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-color)] space-y-2 rounded-xs">
                  <p className="font-bold text-[var(--text-main)]">
                    No matching sample chunks found for &ldquo;{submittedRagQuery}&rdquo;.
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    Try terms such as <span className="text-[var(--text-main)] font-semibold">Claude</span>,{' '}
                    <span className="text-[var(--text-main)] font-semibold">ChromaDB</span>,{' '}
                    <span className="text-[var(--text-main)] font-semibold">BM25</span>, or{' '}
                    <span className="text-[var(--text-main)] font-semibold">citations</span>, or click Reset.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {ragMatches.map(({ chunk, matchedTerms, totalTokens, matchPercent }, idx) => (
                      <div
                        key={chunk.id}
                        className="p-2.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--text-muted)] mb-1">
                          <span className="font-bold text-[var(--text-main)]">
                            #{idx + 1} · CHUNK {chunk.id}
                          </span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
                            {matchedTerms.length}/{totalTokens} terms · Score {matchPercent}%
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-main)] leading-relaxed break-words">
                          &ldquo;{chunk.excerpt}&rdquo;
                        </p>
                        <div className="mt-2 text-[10px] text-[var(--text-muted)] border-t border-[var(--border-color)] pt-1.5 flex flex-wrap justify-between gap-2">
                          <span>Citation: {chunk.citation}</span>
                          <span className="text-[var(--accent-text)] font-bold">
                            Matched: {matchedTerms.slice(0, 4).join(', ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-2.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs">
                    <span className="text-[10px] font-bold uppercase text-[var(--accent-text)] block mb-1">
                      Illustrative Grounded Summary (Top Match)
                    </span>
                    <p className="text-[11px] text-[var(--text-main)] leading-relaxed break-words">
                      [{ragMatches[0].chunk.citation}] {ragMatches[0].chunk.excerpt}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      );

    case 'resume-parser': {
      const candidate = activeResumeProfile.parsedJson;
      const isCompleted = extractionStatus === 'completed';
      const isRunning = extractionStatus === 'running';
      const stageDefinitions = [
        {
          id: 1 as const,
          label: '01 — Read Resume',
          detail: 'FileReadTool inspects {resume_path} text content',
        },
        {
          id: 2 as const,
          label: '02 — Extract Information',
          detail: 'Models Resume Parser (openai/gpt-4o-mini) extraction across sample text',
        },
        {
          id: 3 as const,
          label: '03 — Structure JSON',
          detail: 'Formats sample profile across 9 illustrative output fields',
        },
      ];

      return (
        <div
          className="@container w-full min-w-0 space-y-4 font-mono"
          data-resume-playground="true"
          data-playground-state={extractionStatus}
        >
          {/* Playground Header & Persistent Sample Disclosure */}
          <div className="p-3.5 bg-[var(--accent-soft)] border-2 border-[var(--accent-border)] rounded-xs space-y-2 text-xs">
            <div className="flex flex-col @[520px]:flex-row @[520px]:items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[var(--accent-text)] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Braces className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Resume Extraction Playground</span>
                </div>
                <p className="text-[11px] text-[var(--text-main)] mt-1 leading-relaxed">
                  Explore how a sample resume is organized across 9 illustrative output fields.
                </p>
              </div>

              <span className="inline-flex items-center self-start @[520px]:self-center px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)] rounded-xs whitespace-nowrap">
                Interactive Demo
              </span>
            </div>

            <div className="pt-2 border-t border-[var(--accent-border)]/50 space-y-1.5 text-[11px] text-[var(--text-muted)]">
              <p data-resume-disclosure="true" className="leading-relaxed">
                This demonstration uses sample data. No resume is uploaded and no live AI request is made.
              </p>
              <p className="text-[10px] font-bold text-[var(--text-main)] leading-relaxed break-words">
                Spec: 1 agent · 1 task · Sequential workflow · gpt-4o-mini · FileReadTool · 9 output fields
              </p>
            </div>
          </div>

          {/* Controls Row: Candidate Switcher + Action Controls */}
          <div className="flex flex-col @[680px]:flex-row @[680px]:items-end justify-between gap-3 p-3 bg-[var(--bg-card)] border-2 border-[var(--border-color)] rounded-xs">
            <div className="min-w-0 flex-1">
              <span
                id={`${baseId}-resume-profile-label`}
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)] mb-1.5"
              >
                Sample Candidate Profile
              </span>
              <div
                role="group"
                aria-labelledby={`${baseId}-resume-profile-label`}
                className="grid grid-cols-1 @[400px]:grid-cols-2 gap-2"
              >
                {(['student-ml', 'frontend-dev'] as const).map((profileKey) => {
                  const prof = SAMPLE_RESUME_PROFILES[profileKey];
                  const isSelected = selectedResumeProfile === profileKey;
                  return (
                    <button
                      key={profileKey}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectResumeProfile(profileKey)}
                      className={`min-h-[44px] sm:min-h-[40px] px-3 py-2 text-xs font-bold border-2 text-left transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--accent-solid)] text-white border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)]'
                      }`}
                    >
                      <span className="block truncate">{prof.buttonLabel}</span>
                      <span
                        className={`block text-[10px] font-normal truncate mt-0.5 ${
                          isSelected ? 'text-white/90' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {prof.parsedJson.name} · {prof.parsedJson.email}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRunResumeDemo}
                disabled={isRunning}
                data-resume-run="true"
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 text-xs font-bold uppercase tracking-wider border-2 border-[var(--border-color)] rounded-xs transition-colors duration-150 motion-reduce:transition-none ${
                  isRunning
                    ? 'bg-[var(--bg-surface)] text-[var(--text-muted)] cursor-not-allowed opacity-70'
                    : 'bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white shadow-[2px_2px_0px_0px_var(--border-color)] cursor-pointer'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                <span>{isRunning ? 'Running Demo...' : isCompleted ? 'Re-Run Demo' : 'Run Demo'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetResumeDemo}
                data-resume-reset="true"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-2 text-xs font-bold uppercase bg-[var(--bg-surface)] border-2 border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Sequential Single-Agent Stepper */}
          <div className="p-3 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] rounded-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold uppercase tracking-wider text-[var(--text-main)]">
                Sequential Workflow (1 Agent · 1 Task)
              </span>
              <span
                role="status"
                aria-live="polite"
                className={`font-bold uppercase text-[10px] ${
                  isCompleted
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : isRunning
                      ? 'text-[var(--accent-text)]'
                      : 'text-[var(--text-muted)]'
                }`}
              >
                {isCompleted
                  ? 'Status: Completed (9 Output Fields Ready)'
                  : isRunning
                    ? `Status: Running Step ${activeExtractionStage} of 3`
                    : 'Status: Ready'}
              </span>
            </div>

            <div className="grid grid-cols-1 @[560px]:grid-cols-3 gap-2">
              {stageDefinitions.map((stage) => {
                const statusLabel = isCompleted
                  ? 'Completed'
                  : activeExtractionStage > stage.id
                    ? 'Completed'
                    : isRunning && activeExtractionStage === stage.id
                      ? 'In Progress'
                      : 'Ready';

                const isDone = statusLabel === 'Completed';
                const isActive = statusLabel === 'In Progress';

                return (
                  <div
                    key={stage.id}
                    data-resume-stage={stage.id}
                    data-stage-status={statusLabel.toLowerCase().replace(/\s+/g, '-')}
                    className={`p-2.5 border-2 rounded-xs transition-colors duration-150 motion-reduce:transition-none ${
                      isDone
                        ? 'bg-[var(--bg-card)] border-emerald-600/70 dark:border-emerald-500/60'
                        : isActive
                          ? 'bg-[var(--bg-card)] border-[var(--accent-solid)] shadow-[2px_2px_0px_0px_var(--accent-solid)]'
                          : 'bg-[var(--bg-card)] border-[var(--border-color)]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="text-[var(--text-main)]">{stage.label}</span>
                      <span
                        className={`text-[10px] uppercase whitespace-nowrap ${
                          isDone
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isActive
                              ? 'text-[var(--accent-text)]'
                              : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1 leading-snug">
                      {stage.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Two-Column Workspace: Miniature Sample Resume (Left) -> Structured 9-Field JSON (Right) */}
          <div className="grid grid-cols-1 @[720px]:grid-cols-12 gap-4 min-w-0">
            {/* Left Column: Miniature Source Resume Derived Directly from activeResumeProfile.parsedJson */}
            <div className="@[720px]:col-span-6 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_0px_var(--border-color)] rounded-xs p-3.5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--text-main)]">
                  <FileText className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                  <span>Input Sample Resume</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] truncate max-w-full">
                  {'{resume_path}'}: {activeResumeProfile.filePathLabel}
                </span>
              </div>

              <div
                data-resume-preview-doc="true"
                className="p-3 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xs space-y-2.5 text-[11px] leading-relaxed font-sans text-[var(--text-main)]"
              >
                <div className="border-b border-[var(--border-color)] pb-2">
                  <div className="font-bold text-sm text-[var(--text-main)]">{candidate.name}</div>
                  <div className="text-[11px] text-[var(--accent-text)] font-medium mt-0.5">
                    {activeResumeProfile.roleHeadline}
                  </div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>{candidate.email}</span>
                    <span>{candidate.phone}</span>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
                    Skills
                  </div>
                  <p className="text-[11px] mt-0.5">
                    <strong className="font-semibold">Technical:</strong> {candidate.skills.technical.join(', ')}
                  </p>
                  <p className="text-[11px] mt-0.5">
                    <strong className="font-semibold">Soft:</strong> {candidate.skills.soft.join(', ')}
                  </p>
                </div>

                <div>
                  <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
                    Education
                  </div>
                  {candidate.education.map((edu, idx) => (
                    <div key={idx} className="mt-0.5">
                      <span className="font-semibold">{edu.degree}</span> — {edu.institution} ({edu.period}, {edu.grade})
                    </div>
                  ))}
                </div>

                <div>
                  <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
                    Experience
                  </div>
                  {candidate.experience.map((exp, idx) => (
                    <div key={idx} className="mt-0.5">
                      <span className="font-semibold">{exp.role}</span> · {exp.organization} ({exp.period}) — {exp.summary}
                    </div>
                  ))}
                </div>

                <div>
                  <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
                    Projects
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                    {candidate.projects.map((proj, idx) => (
                      <li key={idx}>
                        <span className="font-semibold">{proj.name}:</span> {proj.summary} ({proj.technologies.join(', ')})
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 @[440px]:grid-cols-2 gap-2 pt-1 border-t border-[var(--border-color)]/60">
                  <div>
                    <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
                      Certifications
                    </div>
                    {candidate.certifications.map((cert, idx) => (
                      <div key={idx} className="mt-0.5 text-[10.5px]">
                        {cert.title} — {cert.issuer} ({cert.year})
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
                      Achievements
                    </div>
                    <ul className="list-disc pl-4 mt-0.5 text-[10.5px] space-y-0.5">
                      {candidate.achievements.map((ach, idx) => (
                        <li key={idx}>{ach}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Structured 9-Field JSON Output & Export Actions */}
            <div className="@[720px]:col-span-6 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_0px_var(--border-color)] rounded-xs p-3.5 flex flex-col justify-between gap-3 min-w-0">
              <div className="space-y-2.5 min-w-0 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--text-main)]">
                    <Braces className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                    <span>Structured JSON Output</span>
                  </div>
                  <span className="text-[10px] font-bold text-[var(--text-muted)]">
                    {isCompleted ? '9 Output Fields (Illustrative Sample)' : '9 Output Fields (Illustrative Sample)'}
                  </span>
                </div>

                {/* Output Container */}
                {isCompleted ? (
                  <pre
                    data-resume-json-output="true"
                    tabIndex={0}
                    aria-label={`Illustrative structured JSON output for ${candidate.name}`}
                    className="flex-1 min-h-[220px] max-h-[340px] overflow-auto p-3 bg-[#121212] text-[#F5F2EB] border border-[var(--border-color)] rounded-xs text-[11px] leading-relaxed whitespace-pre-wrap break-words"
                  >
                    <code>{formattedResumeJson}</code>
                  </pre>
                ) : (
                  <div
                    data-resume-json-placeholder="true"
                    className="flex-1 min-h-[220px] p-4 bg-[var(--bg-surface)] border border-dashed border-[var(--border-color)] rounded-xs flex flex-col items-center justify-center text-center gap-2"
                  >
                    <Braces className="w-6 h-6 text-[var(--accent-text)] opacity-80" aria-hidden="true" />
                    <p className="text-xs font-bold text-[var(--text-main)]">
                      {isRunning
                        ? 'Stepping through local Parse Resume demo...'
                        : 'Awaiting Interactive Demo'}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] max-w-xs leading-relaxed">
                      {isRunning
                        ? 'Stepping through Read Resume, Extract Information, and Structure JSON across 9 illustrative output fields.'
                        : 'Click Run Demo above to step through the 1 agent, 1 task sequential workflow and view 9 illustrative output fields.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons Bar: Copy, Download, Expand */}
              <div className="pt-2.5 border-t border-[var(--border-color)] space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyResumeJson}
                    disabled={!isCompleted}
                    data-resume-copy="true"
                    aria-label={copyFeedback === 'copied' ? 'Copied JSON to clipboard' : 'Copy JSON to clipboard'}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs font-bold border-2 rounded-xs transition-colors duration-150 motion-reduce:transition-none ${
                      !isCompleted
                        ? 'bg-[var(--bg-surface)] border-[var(--border-color)]/50 text-[var(--text-muted)] cursor-not-allowed opacity-60'
                        : copyFeedback === 'copied'
                          ? 'bg-emerald-600 text-white border-[var(--border-color)] cursor-pointer'
                          : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] cursor-pointer'
                    }`}
                  >
                    {copyFeedback === 'copied' ? (
                      <>
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Copied JSON!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadResumeJson}
                    disabled={!isCompleted}
                    data-resume-download="true"
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs font-bold border-2 rounded-xs transition-colors duration-150 motion-reduce:transition-none ${
                      !isCompleted
                        ? 'bg-[var(--bg-surface)] border-[var(--border-color)]/50 text-[var(--text-muted)] cursor-not-allowed opacity-60'
                        : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] cursor-pointer'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Download JSON</span>
                  </button>

                  <button
                    ref={expandButtonRef}
                    type="button"
                    onClick={() => setIsJsonExpanded(true)}
                    disabled={!isCompleted}
                    data-resume-expand="true"
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs font-bold border-2 rounded-xs transition-colors duration-150 motion-reduce:transition-none ${
                      !isCompleted
                        ? 'bg-[var(--bg-surface)] border-[var(--border-color)]/50 text-[var(--text-muted)] cursor-not-allowed opacity-60'
                        : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] cursor-pointer'
                    }`}
                  >
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Expand JSON</span>
                  </button>
                </div>

                {copyFeedback === 'error' && (
                  <p role="alert" className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
                    Clipboard access was blocked by the browser. Use Download JSON or Expand JSON to copy manually.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Expand JSON Accessible Dialog */}
          {isJsonExpanded && isCompleted && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${baseId}-expanded-json-title`}
              data-resume-json-modal="true"
              onClick={(e) => {
                if (e.target === e.currentTarget) handleCloseExpandedJson();
              }}
              className="fixed inset-0 z-[120] bg-black/75 flex items-center justify-center p-3 sm:p-6"
            >
              <div
                ref={expandedDialogRef}
                tabIndex={-1}
                className="w-full max-w-3xl max-h-[88dvh] bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[6px_6px_0px_0px_var(--accent-solid)] rounded-xs flex flex-col overflow-hidden focus:outline-none"
              >
                <div className="px-4 py-3 bg-[var(--bg-surface)] border-b-2 border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4
                      id={`${baseId}-expanded-json-title`}
                      className="text-xs sm:text-sm font-bold uppercase text-[var(--text-main)] truncate"
                    >
                      Parsed JSON Output — {candidate.name}
                    </h4>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      9 output fields (illustrative sample JSON) · Press Escape or Close to return
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyResumeJson}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-bold bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] rounded-xs cursor-pointer"
                    >
                      {copyFeedback === 'copied' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadResumeJson}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-bold bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] rounded-xs cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>

                    <button
                      ref={expandedCloseBtnRef}
                      type="button"
                      onClick={handleCloseExpandedJson}
                      aria-label="Close expanded JSON view"
                      data-resume-json-close="true"
                      className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 text-xs font-bold bg-[var(--accent-solid)] text-white border border-[var(--border-color)] rounded-xs cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Close</span>
                    </button>
                  </div>
                </div>

                <div className="p-4 overflow-auto flex-1 bg-[#121212] text-[#F5F2EB]">
                  <pre
                    tabIndex={0}
                    aria-label={`Expanded illustrative JSON for ${candidate.name}`}
                    className="text-xs leading-relaxed whitespace-pre-wrap break-words focus:outline-2 focus:outline-[var(--accent)]"
                  >
                    <code>{formattedResumeJson}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    case 'wildfire':
      return (
        <div className="@container w-full min-w-0 space-y-5">
          <div className="flex flex-col @[540px]:flex-row @[540px]:items-center justify-between gap-3 p-3.5 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-xs text-xs font-mono">
            <div className="min-w-0">
              <span className="text-[var(--accent-text)] font-bold flex items-center gap-1.5 break-words">
                <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Illustrative Satellite Hotspot Explorer</span>
              </span>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                Explore illustrative spectral views and sample hotspot thresholds. This educational demo uses predefined examples, separate from the Flask image/video upload app and research models.
              </p>
            </div>
            {project.simulatorConfig.externalLiveUrl ? (
              <a
                href={project.simulatorConfig.externalLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-project-id={project.id}
                data-link-role="project_demo"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] font-bold transition-colors duration-150 motion-reduce:transition-none rounded-xs whitespace-nowrap shrink-0"
              >
                <span>{project.simulatorConfig.externalLabel || 'Open Live App'}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-[10px] text-[var(--text-muted)] font-mono shrink-0">
                Illustrative Demo
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 @[720px]:grid-cols-12 gap-5">
            <div className="@[720px]:col-span-5 space-y-4 min-w-0">
              <div>
                <span
                  id={`${baseId}-band-label`}
                  className="block text-xs font-mono font-bold uppercase text-[var(--text-main)] mb-1.5"
                >
                  Illustrative Spectral Band
                </span>
                <div
                  role="group"
                  aria-labelledby={`${baseId}-band-label`}
                  className="grid grid-cols-1 @[400px]:grid-cols-3 gap-2"
                >
                  {(['rgb', 'swir', 'thermal'] as const).map((band) => {
                    const isSelected = spectralBand === band;
                    return (
                      <button
                        key={band}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSpectralBand(band)}
                        className={`min-h-[44px] sm:min-h-[40px] p-2 text-xs font-mono font-bold border-2 text-center transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--accent-solid)] text-white border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                            : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)]'
                        }`}
                      >
                        {band === 'rgb'
                          ? 'Visible RGB'
                          : band === 'swir'
                            ? 'SWIR Band'
                            : 'Thermal TIR'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-1.5">
                  <label
                    htmlFor={`${baseId}-wildfire-threshold`}
                    className="text-[var(--text-main)] font-semibold"
                  >
                    Confidence Threshold
                  </label>
                  <span className="font-bold text-[var(--accent-text)] tabular-nums">
                    {confidenceThreshold}%
                  </span>
                </div>
                <input
                  id={`${baseId}-wildfire-threshold`}
                  type="range"
                  min={60}
                  max={98}
                  step={1}
                  value={confidenceThreshold}
                  aria-valuetext={`${confidenceThreshold} percent confidence threshold`}
                  onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                  className="w-full simulator-range cursor-pointer min-h-[32px]"
                />
              </div>

              <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-mono rounded-xs">
                <span className="text-[10px] font-bold uppercase text-[var(--text-muted)] block mb-1">
                  Educational Simulation Note
                </span>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  These Visible RGB, SWIR, and Thermal TIR presets visualize illustrative sample hotspots for UI exploration. The actual Flask web app accepts user image/video uploads routed to external inference, alongside CNN classification &amp; YOLOv8 research.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSpectralBand('thermal');
                  setConfidenceThreshold(80);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-[11px] font-mono font-bold bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent-solid)] transition-colors duration-150 motion-reduce:transition-none rounded-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Reset Sensor</span>
              </button>
            </div>

            <div className="@[720px]:col-span-7 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 space-y-3 font-mono text-xs min-w-0 rounded-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
                <span className="font-bold text-[var(--text-main)] uppercase">
                  Sample Raster Threshold View
                </span>
                <span className="text-[10px] text-[var(--accent-text)] font-bold tabular-nums">
                  HOTSPOTS &ge; {confidenceThreshold}%: {activeWildfireHotspots.length} / 2
                </span>
              </div>

              <div className="relative h-44 bg-zinc-900 border border-[var(--border-color)] flex items-center justify-center overflow-hidden rounded-xs">
                {/* Illustrative Thermal Anomaly Raster */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-75"
                  style={{
                    backgroundColor:
                      spectralBand === 'rgb'
                        ? '#3f3f46'
                        : spectralBand === 'swir'
                          ? '#18181b'
                          : '#09090b',
                    backgroundImage: [
                      activeWildfireHotspots.some((h) => h.id === 'H-01')
                        ? 'radial-gradient(circle at 42% 40%, rgba(225,29,72,0.8) 0%, transparent 42%)'
                        : 'none',
                      activeWildfireHotspots.some((h) => h.id === 'H-02')
                        ? 'radial-gradient(circle at 75% 65%, rgba(249,115,22,0.8) 0%, transparent 34%)'
                        : 'none',
                    ]
                      .filter((v) => v !== 'none')
                      .join(', '),
                  }}
                />
                <div className="relative z-10 text-center text-white text-xs font-mono bg-black/75 px-3 py-2 border border-white/25 rounded-xs mx-3">
                  <span className="block font-bold">
                    Band Active: {spectralBand.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-white/85 block mt-0.5 tabular-nums">
                    {activeWildfireHotspots.length > 0
                      ? `Sample Peaks Flagged: ${activeWildfireHotspots
                          .map((h) => `${h.sampleScore}%`)
                          .join(' · ')}`
                      : `No sample anomalies above ${confidenceThreshold}%`}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-[11px] text-[var(--text-muted)] pt-1 tabular-nums">
                <span>Mode: Illustrative Sample Raster</span>
                <span>Sample Threshold Peaks: 96.4% &amp; 82.5%</span>
                <span>Flask App: Image &amp; Video Upload</span>
              </div>
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className="p-6 text-center text-xs font-mono text-[var(--text-muted)] border border-[var(--border-color)] bg-[var(--bg-surface)] rounded-xs">
          This project does not feature an interactive simulator. Inspect the architecture and source repository above.
        </div>
      );
  }
};
