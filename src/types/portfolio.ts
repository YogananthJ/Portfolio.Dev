export type ProjectCategory = 
  | 'all'
  | 'academic'
  | 'personal'
  | 'hackathon'
  | 'genai-agent'
  | 'computer-vision'
  | 'machine-learning'
  | 'full-stack';

export type ProjectKind = 'academic' | 'personal' | 'hackathon';

export interface ProjectSimulatorConfig {
  hasSimulator: boolean;
  type?: 'pdf-rag' | 'resume-parser' | 'cognitive-ai' | 'careerpilot-ai' | 'wildfire';
  title?: string;
  description?: string;
  isIllustrative?: boolean;
  externalLiveUrl?: string;
  externalLabel?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: ProjectCategory;
  categoryLabel: string;
  projectKind: ProjectKind;
  tags: string[];
  metrics: { label: string; value: string; context?: string }[];
  githubUrl: string;
  demoUrl?: string;
  year: string;
  highlights: string[];
  architectureOverview: string;
  simulatorConfig: ProjectSimulatorConfig;
  gradientTheme: string;
  accentColor: string;
  methodologyNote?: string;
  previewImage?: string;
  previewAlt?: string;
  isPrivateRepo?: boolean;
}

export interface SkillItem {
  name: string;
  level: 'Core' | 'Proficient' | 'Exploring';
  usedIn: string[];
  highlight?: boolean;
}

export interface SkillCategoryItem {
  category: string;
  description: string;
  skills: SkillItem[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  kind: 'course' | 'certification';
  issueDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  credentialUrlLabel?: string;
  skillsLearned: string[];
  description: string;
  /** Internal reference key only — do not present publicly as an issuer credential number. */
  badgeCode?: string;
}

export interface EducationItem {
  period: string;
  qualification: string;
  institution: string;
  result: string;
  isLatest?: boolean;
}

export interface MilestoneItem {
  period: string;
  type: 'academic' | 'personal' | 'hackathon' | 'learning' | 'certification';
  typeLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  bullets: string[];
  technologies: string[];
  proofUrl?: string;
  proofLabel?: string;
}

// Keep backward compatibility
export type ExperienceItem = MilestoneItem;
