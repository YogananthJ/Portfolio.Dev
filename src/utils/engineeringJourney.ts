import { ProjectItem } from '../types/portfolio';

export type JourneyMilestoneId =
  | 'vibeathon-2025'
  | 'personal-ai-2025'
  | 'academic-2024-2025'
  | 'foundations-2023-2024';

export interface JourneyProjectSpec {
  projectId: string;
  summary: string;
  note?: string;
  externalUrl?: string;
  externalLabel?: string;
}

export interface JourneyMilestoneSpec {
  id: JourneyMilestoneId;
  period: string;
  typeLabel: string;
  title: string;
  summary: string;
  detailLead: string;
  decisions?: string[];
  foundationPoints?: string[];
  projectLinks: JourneyProjectSpec[];
  technologies: string[];
  additionalTechNote?: string;
}

export interface ResolvedJourneyProject {
  project: ProjectItem;
  summary: string;
  note?: string;
  externalUrl?: string;
  externalLabel?: string;
}

export interface ResolvedJourneyMilestone {
  id: JourneyMilestoneId;
  period: string;
  typeLabel: string;
  title: string;
  summary: string;
  detailLead: string;
  decisions: string[];
  foundationPoints: string[];
  projects: ResolvedJourneyProject[];
  unresolvedProjectIds: string[];
  technologies: string[];
  additionalTechNote?: string;
}

export const INITIAL_EXPANDED_MILESTONE_ID: JourneyMilestoneId = 'vibeathon-2025';

export const JOURNEY_MILESTONE_SPECS: JourneyMilestoneSpec[] = [
  {
    id: 'vibeathon-2025',
    period: '2025',
    typeLabel: 'Hackathon',
    title: 'Top 60 solo finalist at Vibeathon 6.0',
    summary:
      'I built Restaurant Nerve Center in 48 hours, connecting QR ordering, kitchen queues and billing.',
    detailLead:
      'Built solo during the 48-hour sprint (prototyped with Lovable and LLM tooling), linking guest QR table ordering to real-time Kitchen Display queues via Supabase postgres_changes, table status tracking and billing routes.',
    decisions: [
      'Kept explicit staff approval before any AI-assisted operational recommendation or menu change executes, rather than automating floor updates directly.',
    ],
    projectLinks: [
      {
        projectId: 'vibeathon-restaurant',
        summary:
          'Connect QR table ordering, kitchen queues, billing and staff-approved AI recommendations.',
      },
    ],
    technologies: ['React', 'TypeScript', 'Supabase', 'TanStack Router'],
    additionalTechNote: 'Also: Tailwind CSS, AI integration',
  },
  {
    id: 'personal-ai-2025',
    period: '2025',
    typeLabel: 'Personal AI projects',
    title: 'AI applications and agent workflows',
    summary:
      'Independent builds moving from document search and prompt rules to multi-channel agent workflows.',
    detailLead:
      'These four personal projects progressed from retrieving grounded passages and shaping prompt inputs with rule-based cues to orchestrating hosted CrewAI workflows over messaging channels.',
    projectLinks: [
      {
        projectId: 'pdf-rag',
        summary: 'Combine keyword and vector rankings to select passages.',
      },
      {
        projectId: 'cognitive-ai',
        summary: 'Use wording cues to adjust prompt inputs.',
        externalUrl: 'https://cognitive-core-ai.streamlit.app/',
        externalLabel: 'Open Cognitive AI on Streamlit',
      },
      {
        projectId: 'careerpilot-ai',
        summary: 'Deliver long replies in ordered message parts and handle failures.',
      },
      {
        projectId: 'resume-parser',
        summary: 'One agent and one sequential task request nine JSON fields.',
        note: 'No dedicated public repository is published for this CrewAI Studio workflow.',
      },
    ],
    technologies: ['Python', 'ChromaDB', 'BM25', 'CrewAI'],
    additionalTechNote:
      'Also: Gradio, Groq, Streamlit, DistilRoBERTa, FLAN-T5, Caspian SDK, Telegram, Discord',
  },
  {
    id: 'academic-2024-2025',
    period: '2024–2025',
    typeLabel: 'Academic projects',
    title: 'Computer vision, prediction and web systems',
    summary:
      'Work progressing from notebook experiments to upload interfaces, booking flows and BI dashboards.',
    detailLead:
      'Across these five builds, the focus moved from exploring datasets and saved model checkpoints to building web interfaces, payment confirmation flows and descriptive Power BI analysis.',
    projectLinks: [
      {
        projectId: 'wildfire-detection',
        summary: 'Route image and video uploads for inference and handle service errors.',
      },
      {
        projectId: 'loan-approval',
        summary: 'Compare classification approaches across 614 loan records.',
      },
      {
        projectId: 'food-calorie',
        summary: 'Use predicted categories for approximate per-gram lookups.',
      },
      {
        projectId: 'event-platform',
        summary: 'Distinguish direct free booking from paid booking after a checkout webhook.',
      },
      {
        projectId: 'supply-chain',
        summary: 'Compare sales and delivery patterns in Power BI.',
      },
    ],
    technologies: ['Python', 'Flask', 'TensorFlow', 'Next.js'],
    additionalTechNote:
      'Also: Keras, Scikit-learn, MongoDB, Clerk, Stripe, Power BI, YOLOv8 (research)',
  },
  {
    id: 'foundations-2023-2024',
    period: '2023–2024',
    typeLabel: 'Foundations',
    title: 'Programming fundamentals and automation',
    summary:
      'Core algorithms, object-oriented programming, scripting automation and early OpenCV experiments.',
    detailLead:
      'Before moving into LLM workflows and full-stack applications, I focused on core data structures, algorithms, object-oriented fundamentals and small automation scripts.',
    foundationPoints: [
      'Automated administrative workflows and repetitive spreadsheets using Google Apps Script and custom webhooks.',
      'Built early computer vision experiments using OpenCV contour mapping and color-space transformations.',
      'Developed algorithmic and object-oriented foundations across Python, Java and JavaScript.',
    ],
    projectLinks: [],
    technologies: ['Python', 'JavaScript', 'Google Apps Script', 'OpenCV'],
    additionalTechNote: 'Also: Java, Algorithms',
  },
];

export function getSafeHttpsUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function resolveJourneyMilestones(projects: ProjectItem[]): {
  milestones: ResolvedJourneyMilestone[];
  unresolvedProjectIds: string[];
} {
  const byId = new Map<string, ProjectItem>();
  for (const project of projects) {
    byId.set(project.id, project);
  }

  const allUnresolved: string[] = [];

  const milestones = JOURNEY_MILESTONE_SPECS.map((spec): ResolvedJourneyMilestone => {
    const resolvedProjects: ResolvedJourneyProject[] = [];
    const unresolvedIds: string[] = [];

    for (const link of spec.projectLinks) {
      const project = byId.get(link.projectId);
      if (!project) {
        unresolvedIds.push(link.projectId);
        allUnresolved.push(link.projectId);
        continue;
      }
      const safeExternal = getSafeHttpsUrl(link.externalUrl);
      resolvedProjects.push({
        project,
        summary: link.summary,
        note: link.note,
        externalUrl: safeExternal ?? undefined,
        externalLabel: safeExternal ? link.externalLabel : undefined,
      });
    }

    return {
      id: spec.id,
      period: spec.period,
      typeLabel: spec.typeLabel,
      title: spec.title,
      summary: spec.summary,
      detailLead: spec.detailLead,
      decisions: spec.decisions ?? [],
      foundationPoints: spec.foundationPoints ?? [],
      projects: resolvedProjects,
      unresolvedProjectIds: unresolvedIds,
      technologies: spec.technologies,
      additionalTechNote: spec.additionalTechNote,
    };
  });

  return { milestones, unresolvedProjectIds: allUnresolved };
}
