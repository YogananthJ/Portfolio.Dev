import {
  DEDICATED_PROJECT_REPO_COUNT,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../data/portfolioData';
import type { ProjectItem, SkillCategoryItem, SkillItem } from '../types/portfolio';

export type ContextGroupLabel = 'Coursework' | 'Credentials & courses' | 'Other experience';

export interface ResolvedProjectEvidence {
  project: ProjectItem;
  id: string;
  title: string;
  categoryLabel: string;
  explanation: string;
}

export interface SupportingContextItem {
  raw: string;
  label: string;
  group: ContextGroupLabel;
  note?: string;
}

export interface ResolvedSkillEntry {
  skillKey: string;
  categoryKey: string;
  categoryIndex: number;
  categoryName: string;
  name: string;
  level: SkillItem['level'];
  highlight: boolean;
  summary: string;
  rawUsedIn: string[];
  projects: ResolvedProjectEvidence[];
  contexts: SupportingContextItem[];
  unknownSlugRefs: string[];
  searchTokens: string;
}

export interface ResolvedSkillCategory {
  categoryKey: string;
  categoryIndex: number;
  name: string;
  description: string;
  skills: ResolvedSkillEntry[];
}

export interface SkillSynergySummary {
  domain: string;
  connectsWith: string;
  description: string;
}

export const ALL_SKILLS_CATEGORY_KEY = '__all__';

export const SKILL_SYNERGIES: SkillSynergySummary[] = [
  {
    domain: 'AI & Machine Learning',
    connectsWith: 'Automation & Agent Orchestration',
    description: 'Foundational ML workflows, structured prompting, and CrewAI agent integrations.',
  },
  {
    domain: 'Full-Stack Web Systems',
    connectsWith: 'AI Model Inference',
    description: 'React & TypeScript interfaces connected to Python/Flask and REST API backends.',
  },
  {
    domain: 'Vector Databases & RAG',
    connectsWith: 'Document Knowledge Retrieval',
    description: 'ChromaDB and BM25 hybrid retrieval with Reciprocal Rank Fusion and page-level citations.',
  },
];

const PROJECTS_BY_ID = new Map<string, ProjectItem>(
  PROJECTS.map((project) => [project.id, project])
);

const SLUG_LIKE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;

function isSlugLike(value: string): boolean {
  return SLUG_LIKE_RE.test(value.trim());
}

/** Concise, source-grounded summaries keyed by skill name. */
const SKILL_SUMMARIES: Record<string, string> = {
  Python:
    'Primary language across personal GenAI assistants, agent integrations, Flask computer vision routing, and academic ML notebooks.',
  'JavaScript (ES6+)':
    'Used in full-stack event and restaurant web applications alongside modern React and Next.js tooling.',
  TypeScript:
    'Used for typed React frontends, routing, and data handling across web apps and this portfolio.',
  SQL:
    'Used for relational querying and table modeling workflows with PostgreSQL and Supabase.',
  Java:
    'Studied through academic object-oriented programming coursework and core algorithmic practice.',
  'Machine Learning':
    'Applied to binary classification, preprocessing, feature engineering, and model comparison in academic coursework.',
  'Deep Learning (CNNs)':
    'Explored in academic image classification and wildfire/smoke deep learning research notebooks.',
  'Generative AI':
    'Applied to document question answering, structured LLM prompting, and hosted agent workflows.',
  'RAG Architecture':
    'Combines ChromaDB vector search with BM25 keyword retrieval and Reciprocal Rank Fusion in the PDF RAG app. The portfolio demo runs over sample passages rather than a live vector database.',
  'Computer Vision (YOLOv8 & OpenCV)':
    'Applied across separate academic YOLOv8 detection research and foundational OpenCV experiments, distinct from the Flask external-inference upload app.',
  'LLM Prompting':
    'Used to structure model inputs, pass wording cues, and constrain output schemas across conversational, RAG, and extraction projects.',
  'Claude (Anthropic)':
    'Covered through the Anthropic Claude 101 course completion and everyday development workflows (not a certified developer credential).',
  'Claude Code':
    'Covered through the Anthropic Claude Code 101 course completion and CLI-assisted development workflows (not a certified developer credential).',
  'ChatGPT / OpenAI APIs':
    'Used in the CrewAI Resume Parser via GPT-4o mini and across everyday development workflows.',
  CrewAI:
    'Used across two separate projects: CareerPilot integrates with a hosted CrewAI REST workflow, while Resume Parser configures one sequential agent and task in CrewAI Studio.',
  'Lovable (AI Full-Stack)':
    'Used for rapid prototyping during the 48-hour Vibeathon sprint workflow.',
  'Streamlit (ML Deployment)':
    'Used to build and deploy the interactive Cognitive-Aware Conversational AI interface.',
  React:
    'Used to build component-based user interfaces for web applications and this portfolio.',
  'Next.js':
    'Used for full-stack routing, server-side checkout flows, and API handlers in the Event Management app.',
  'Node.js & Express':
    'Used for building API backend workflows and request handling in full-stack practice.',
  'HTML5 & CSS3':
    'Core markup and styling foundations applied across all web interfaces.',
  'Tailwind CSS':
    'Utility-first styling used for responsive layouts across web apps and this portfolio.',
  'REST APIs':
    'Used to connect frontends, bots, and web servers to external inference, authentication, checkout, and hosted agent services.',
  MongoDB:
    'Used in Event Management for event and booking records. The owner-reported MongoDB Associate Developer credential is separate from project work.',
  'PostgreSQL / Supabase':
    'Used for relational data modeling and real-time order updates in Restaurant Nerve Center.',
  'Vector Databases (FAISS)':
    'Explored in dense vector retrieval experiments during RAG study.',
  ChromaDB:
    'Used as the in-memory vector store paired with BM25 in the PDF RAG app. The portfolio demo uses local sample passages rather than a live ChromaDB database.',
  'Git & GitHub': `Tracks source code across ${DEDICATED_PROJECT_REPO_COUNT} dedicated repositories out of ${PROJECTS.length} portfolio projects. GitHub Actions is noted only as general tooling without a project-specific pipeline claimed here.`,
  'Playwright (E2E Testing)':
    'Used for browser verification and automated UI regression workflows.',
  'Power BI (Analytics)':
    'Used to create a 3-page interactive supply chain dashboard from historical DataCo records.',
  'Google Apps Script':
    'Used for spreadsheet and administrative workflow automation scripts.',
  Vite:
    'Used as the frontend build tool and development server for this portfolio.',
  Postman:
    'Used for manual REST API testing and response verification.',
  'Linux CLI':
    'Daily shell environment for development, scripting, and tooling workflows.',
  'AI Agents & Multi-Agent Orchestration':
    'Ongoing study area focused on coordinating agent roles, tool usage, and execution flows using CrewAI and LangGraph concepts.',
  'Model Evaluation & Fine-Tuning':
    'Ongoing study area exploring evaluation patterns and benchmarking for open-weight LLMs.',
  'Advanced RAG Patterns':
    'Ongoing study area covering parent-document retrieval and HyDE approaches.',
  'Production LLM Deployment':
    'Ongoing study area examining latency and token-cost trade-offs in serving LLM apps.',
  'Prompt Engineering & System Design':
    'Ongoing study area exploring agent memory structures and tool-calling protocols.',
};

/** Grounded per-(skillName, projectId) explanations. */
const SKILL_PROJECT_EXPLANATIONS: Record<string, Record<string, string>> = {
  Python: {
    'cognitive-ai': 'Runs the Streamlit app, DistilRoBERTa emotion step, hesitation keyword rules, and FLAN-T5 prompt pipeline.',
    'careerpilot-ai': 'Powers the Caspian SDK bot handler, CrewAI REST polling client, 1,900-char chunker, and terminal CLI.',
    'pdf-rag': 'Drives PyMuPDF extraction, ChromaDB + BM25 hybrid retrieval, Reciprocal Rank Fusion, and the Gradio UI.',
    'wildfire-detection': 'Implements the Flask /upload server that validates MIME types and forwards media to external inference endpoints.',
    'loan-approval': 'Notebook workflow for missing-value handling, feature engineering, encoding, and multi-classifier experiments.',
    'food-calorie': 'TensorFlow/Keras notebook evaluating a saved Food-101 classification checkpoint with calorie-per-gram lookup.',
  },
  'JavaScript (ES6+)': {
    'event-platform': 'Supports interactive booking, organizer, and Stripe checkout UI behavior inside Next.js.',
    'vibeathon-restaurant': 'Supports dynamic client-side ordering, kitchen queue updates, and billing workflows.',
  },
  TypeScript: {
    'vibeathon-restaurant': 'Provides typed React components, TanStack Router routes, and Supabase table interactions.',
    'event-platform': 'Types Next.js pages, API routes, MongoDB models, and Stripe webhook handlers.',
  },
  'Machine Learning': {
    'loan-approval': 'Compares ensemble, tree, linear, and KNN classifiers across 614 records with preprocessing and caveats documented.',
  },
  'Deep Learning (CNNs)': {
    'wildfire-detection': 'Separate academic research explored EfficientNetB0, MobileNetV2, ResNet50, and DenseNet121 binary classification.',
    'food-calorie': 'Explores InceptionV3 transfer learning and evaluates a saved 101-class Keras H5 checkpoint on Food-101.',
  },
  'Generative AI': {
    'pdf-rag': 'Generates answers from retrieved PDF passages via Groq with page-level source citations.',
    'cognitive-ai': 'Uses google/flan-t5-base to return structured Advice, Reasoning, and Question responses.',
    'careerpilot-ai': 'Routes user messages to a hosted CrewAI workflow to generate career mentoring responses.',
  },
  'RAG Architecture': {
    'pdf-rag': 'Combines in-memory ChromaDB vector similarity with BM25 keyword search via Reciprocal Rank Fusion. Portfolio demo searches local sample passages, not a live vector DB.',
  },
  'Computer Vision (YOLOv8 & OpenCV)': {
    'wildfire-detection': 'Academic research explored YOLOv8 fire/smoke detection in Colab, separate from the Flask external-inference upload web app.',
  },
  'LLM Prompting': {
    'cognitive-ai': 'Passes detected wording cues and rule-adjusted state into a structured prompt for FLAN-T5 (not clinical or true confidence measurement).',
    'careerpilot-ai': 'Sends user career questions as structured inputs to the hosted CrewAI REST workflow.',
    'pdf-rag': 'Uses evidence-grounded prompts instructing the model to cite retrieved PDF pages.',
    'resume-parser': 'Defines the task prompt requesting 9 structured JSON fields from extracted resume text.',
  },
  'ChatGPT / OpenAI APIs': {
    'resume-parser': 'Uses openai/gpt-4o-mini inside CrewAI Studio to extract candidate fields into JSON.',
  },
  CrewAI: {
    'careerpilot-ai': 'Calls a hosted CrewAI REST API (/kickoff and /status/{kickoff_id}) to process Telegram and Discord requests and return chunked replies.',
    'resume-parser': 'Configures 1 Resume Parser agent and 1 sequential Parse Resume task in CrewAI Studio to request 9 expected JSON fields (with FileReadTool).',
  },
  'Streamlit (ML Deployment)': {
    'cognitive-ai': 'Hosts the interactive UI, session history chart, help sidebar, and live deployment.',
  },
  React: {
    'vibeathon-restaurant': 'Builds QR ordering views, real-time kitchen display queues, table management, and billing screens.',
    'event-platform': 'Powers event discovery, registration flows, and organizer controls within Next.js 14.',
  },
  'Next.js': {
    'event-platform': 'Handles page routing, Clerk-protected organizer views, API routes, and server-side Stripe webhook processing.',
  },
  'Tailwind CSS': {
    'vibeathon-restaurant': 'Styles responsive guest QR menus, kitchen queues, and operational dashboards.',
    'event-platform': 'Styles event listings, search controls, and registration/checkout pages.',
  },
  'REST APIs': {
    'event-platform': 'Exposes Next.js API routes for booking creation, Stripe Checkout sessions, and verified webhooks.',
    'careerpilot-ai': 'Uses Bearer-authenticated HTTP kickoff and status-polling calls to the hosted CrewAI endpoint.',
    'wildfire-detection': 'Dispatches multipart image/* and video/* uploads to external inference endpoints with timeout and error handling.',
  },
  MongoDB: {
    'event-platform': 'Stores events and free/paid booking records through Mongoose models and webhook-confirmed updates.',
  },
  'PostgreSQL / Supabase': {
    'vibeathon-restaurant': 'Persists table orders and pushes real-time postgres_changes updates to kitchen and billing screens.',
  },
  ChromaDB: {
    'pdf-rag': 'Acts as the in-memory dense vector index paired with BM25 in the Gradio app. The portfolio demo uses predefined sample passages, not a live ChromaDB service.',
  },
  'Power BI (Analytics)': {
    'supply-chain': 'Builds a 3-page report analyzing sales trends, late delivery rates, shipping status, and profitability on DataCo records.',
  },
};

interface ContextMeta {
  group: ContextGroupLabel;
  label?: string;
  note?: string;
}

/** Explicit classification for plain-text supporting contexts so nothing is mislabeled. */
const CONTEXT_CLASSIFICATION: Record<string, ContextMeta> = {
  'Academic Object-Oriented Programming': {
    group: 'Coursework',
    note: 'Core OOP coursework and programming exercises. No linked standalone portfolio project.',
  },
  'Claude 101': {
    group: 'Credentials & courses',
    label: 'Claude 101 (Anthropic course completion)',
    note: 'Course completion certificate covering prompt structuring and model capabilities — not a certified developer credential.',
  },
  'Claude Code 101': {
    group: 'Credentials & courses',
    label: 'Claude Code 101 (Anthropic course completion)',
    note: 'Course completion certificate covering CLI-assisted coding workflows — not a certified developer credential.',
  },
  'MongoDB Associate Developer': {
    group: 'Credentials & courses',
    label: 'MongoDB Associate Developer (owner-reported certification)',
    note: 'Listed separately from project work. Covers document modeling, aggregation pipelines, and indexing.',
  },
  'Portfolio Engine': {
    group: 'Other experience',
    label: 'This portfolio application',
    note: 'Used directly in this React, TypeScript, Vite, and Tailwind CSS portfolio.',
  },
  'Supabase / Postgres queries': {
    group: 'Other experience',
    note: 'Relational querying practice and table workflows with Supabase/PostgreSQL.',
  },
  'Development Workflow': {
    group: 'Other experience',
    note: 'Used as part of everyday coding, debugging, and iteration workflows.',
  },
  'Developer CLI Automation': {
    group: 'Other experience',
    note: 'Terminal-assisted navigation, editing, and verification workflows.',
  },
  'Vibeathon Prototyping Workflow': {
    group: 'Other experience',
    note: 'Used during the 48-hour hackathon prototyping workflow.',
  },
  'Full-stack API backends': {
    group: 'Other experience',
    note: 'General practice building HTTP routes and backend handlers.',
  },
  'All Web Projects': {
    group: 'Other experience',
    label: 'Web interfaces across portfolio builds',
    note: 'Semantic HTML and responsive CSS foundations applied across frontend projects.',
  },
  'Relational data modeling': {
    group: 'Other experience',
    note: 'Designing normalized tables, keys, and queries for relational schemas.',
  },
  'Dense vector retrieval experiments': {
    group: 'Other experience',
    note: 'Exploratory experiments testing embedding similarity search locally.',
  },
  'Browser verification workflows': {
    group: 'Other experience',
    note: 'Automated checks for responsiveness, navigation, and interaction stability.',
  },
  'Workflow automation': {
    group: 'Other experience',
    note: 'Spreadsheet and administrative automation scripts.',
  },
  'API testing & verification': {
    group: 'Other experience',
    note: 'Checking request payloads, headers, and HTTP status handling.',
  },
  'Development environment': {
    group: 'Other experience',
    note: 'Shell commands, package execution, and build verification.',
  },
  CrewAI: {
    group: 'Other experience',
    label: 'CrewAI workflow study',
    note: 'General study reference to agent orchestration concepts.',
  },
  'LangGraph study': {
    group: 'Other experience',
    note: 'Ongoing study exploring graph-based agent state flows.',
  },
  'Open-weight LLM benchmarking': {
    group: 'Other experience',
    note: 'Active study area — no dedicated portfolio project linked yet.',
  },
  'Parent-document retriever, HyDE': {
    group: 'Other experience',
    note: 'Active study area exploring advanced retrieval techniques.',
  },
  'Latency & token cost optimization': {
    group: 'Other experience',
    note: 'Active study area examining inference trade-offs.',
  },
  'Agent memory, tool calling protocols': {
    group: 'Other experience',
    note: 'Active study area examining memory patterns and structured tool calls.',
  },
};

function classifyContext(raw: string): SupportingContextItem {
  const mapped = CONTEXT_CLASSIFICATION[raw];
  if (mapped) {
    return {
      raw,
      label: mapped.label ?? raw,
      group: mapped.group,
      note: mapped.note,
    };
  }
  if (/dedicated project repositories/i.test(raw)) {
    return {
      raw,
      label: `${DEDICATED_PROJECT_REPO_COUNT} dedicated repositories across ${PROJECTS.length} projects`,
      group: 'Other experience',
      note: `Count derived directly from project records (${PROJECTS.length - DEDICATED_PROJECT_REPO_COUNT} configured without a dedicated public repository). GitHub Actions is general tooling unless a specific workflow is documented.`,
    };
  }
  return {
    raw,
    label: raw,
    group: 'Other experience',
  };
}

export function normalizeSearchQuery(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function buildSkillCatalog(
  categories: SkillCategoryItem[] = SKILL_CATEGORIES
): ResolvedSkillCategory[] {
  return categories.map((category, categoryIndex) => {
    const categoryKey = `${categoryIndex}:${category.category}`;
    const skills: ResolvedSkillEntry[] = category.skills.map((skill, skillIndex) => {
      const seenProjectIds = new Set<string>();
      const projects: ResolvedProjectEvidence[] = [];
      const contexts: SupportingContextItem[] = [];
      const unknownSlugRefs: string[] = [];

      for (const ref of skill.usedIn) {
        const matchedProject = PROJECTS_BY_ID.get(ref);
        if (matchedProject) {
          if (!seenProjectIds.has(matchedProject.id)) {
            seenProjectIds.add(matchedProject.id);
            const specificExplanation =
              SKILL_PROJECT_EXPLANATIONS[skill.name]?.[matchedProject.id] ??
              matchedProject.tagline;
            projects.push({
              project: matchedProject,
              id: matchedProject.id,
              title: matchedProject.title,
              categoryLabel: matchedProject.categoryLabel,
              explanation: specificExplanation,
            });
          }
          continue;
        }

        if (isSlugLike(ref)) {
          unknownSlugRefs.push(ref);
        }

        contexts.push(classifyContext(ref));
      }

      const searchParts: string[] = [
        skill.name,
        ...skill.usedIn,
        ...projects.map((p) => p.title),
        ...contexts.map((c) => c.label),
      ];

      return {
        skillKey: `${categoryIndex}:${skillIndex}:${skill.name}`,
        categoryKey,
        categoryIndex,
        categoryName: category.category,
        name: skill.name,
        level: skill.level,
        highlight: Boolean(skill.highlight),
        summary:
          SKILL_SUMMARIES[skill.name] ??
          `${skill.name} (${skill.level}) documented across portfolio context.`,
        rawUsedIn: [...skill.usedIn],
        projects,
        contexts,
        unknownSlugRefs,
        searchTokens: normalizeSearchQuery(searchParts.join(' ')),
      };
    });

    return {
      categoryKey,
      categoryIndex,
      name: category.category,
      description: category.description,
      skills,
    };
  });
}

export function getAllSkills(catalog: ResolvedSkillCategory[]): ResolvedSkillEntry[] {
  return catalog.flatMap((category) => category.skills);
}

export function filterSkillsByQuery(
  skills: ResolvedSkillEntry[],
  rawQuery: string
): ResolvedSkillEntry[] {
  const normalized = normalizeSearchQuery(rawQuery);
  if (!normalized) return skills;

  return skills.filter((skill) => {
    if (skill.searchTokens.includes(normalized)) return true;
    // Also match multi-term queries across name/context/project titles without requiring adjacency
    const terms = normalized.split(' ').filter(Boolean);
    return terms.length > 1 && terms.every((term) => skill.searchTokens.includes(term));
  });
}

export function getCategoryCounts(
  catalog: ResolvedSkillCategory[],
  matchedSkills: ResolvedSkillEntry[]
): Record<string, number> {
  const counts: Record<string, number> = {
    [ALL_SKILLS_CATEGORY_KEY]: matchedSkills.length,
  };
  for (const cat of catalog) {
    counts[cat.categoryKey] = 0;
  }
  for (const skill of matchedSkills) {
    counts[skill.categoryKey] = (counts[skill.categoryKey] ?? 0) + 1;
  }
  return counts;
}

export function groupSupportingContexts(
  contexts: SupportingContextItem[]
): { group: ContextGroupLabel; items: SupportingContextItem[] }[] {
  const order: ContextGroupLabel[] = ['Coursework', 'Credentials & courses', 'Other experience'];
  const grouped = new Map<ContextGroupLabel, SupportingContextItem[]>();
  for (const item of contexts) {
    const existing = grouped.get(item.group) ?? [];
    existing.push(item);
    grouped.set(item.group, existing);
  }
  return order
    .filter((group) => (grouped.get(group)?.length ?? 0) > 0)
    .map((group) => ({ group, items: grouped.get(group) ?? [] }));
}

export function getRepositorySourceSummary() {
  return {
    dedicatedRepoCount: DEDICATED_PROJECT_REPO_COUNT,
    totalProjects: PROJECTS.length,
  };
}
