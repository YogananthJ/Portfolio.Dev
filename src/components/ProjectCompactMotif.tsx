import React from 'react';

export interface ProjectCompactMotifProps {
  projectId: string;
}

const TECHNICAL_LABELS: Record<string, string> = {
  'vibeathon-restaurant': 'KITCHEN OPS',
  'cognitive-ai': 'COGNITIVE AI',
  'careerpilot-ai': 'CAREER PATH',
  'pdf-rag': 'DOCUMENT SEARCH',
  'resume-parser': 'RESUME PARSER',
  'wildfire-detection': 'FIRE DETECTION',
  'loan-approval': 'RISK ANALYSIS',
  'food-calorie': 'FOOD VISION',
  'event-platform': 'EVENT FLOW',
  'supply-chain': 'BI REPORT',
};

export function getTechnicalIllustrationLabel(projectId: string): string {
  return TECHNICAL_LABELS[projectId] ?? 'SYSTEM SCHEMATIC';
}

export const ProjectCompactMotif: React.FC<ProjectCompactMotifProps> = ({ projectId }) => {
  const renderGlyph = (): React.ReactNode => {
    switch (projectId) {
      case 'vibeathon-restaurant':
        // Vertical serrated order ticket with preparation check
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <path
              d="M24 6 L30 12 L36 6 L42 12 L48 6 L54 12 L60 6 V54 L54 48 L48 54 L42 48 L36 54 L30 48 L24 54 Z"
              fill="var(--bg-card)"
            />
            <line x1="33" y1="20" x2="51" y2="20" strokeOpacity="0.65" strokeWidth="2.6" />
            <line x1="33" y1="29" x2="47" y2="29" strokeOpacity="0.45" strokeWidth="2.6" />
            <path d="M34 40 L40 45 L51 34" stroke="var(--accent-solid)" strokeWidth="3.2" />
          </g>
        );

      case 'cognitive-ai':
        // Speech bubble with clean spaced pause mark
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M14 11 H70 V42 H36 L22 52 V42 H14 Z" fill="var(--bg-card)" />
            <line x1="36" y1="20" x2="36" y2="33" stroke="var(--accent-solid)" strokeWidth="4.2" />
            <line x1="48" y1="20" x2="48" y2="33" stroke="var(--accent-solid)" strokeWidth="4.2" />
          </g>
        );

      case 'careerpilot-ai':
        // Forked path converging onto a milestone flag
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M12 40 C26 40, 26 26, 46 26" strokeOpacity="0.4" strokeDasharray="4 4" />
            <path d="M12 40 H30 L42 30 H56" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <circle cx="12" cy="40" r="4.5" fill="var(--bg-card)" />
            <line x1="56" y1="48" x2="56" y2="10" strokeWidth="3" />
            <path d="M56 10 H74 L68 18 L74 26 H56 Z" fill="var(--accent-solid)" stroke="currentColor" strokeWidth="2.2" />
          </g>
        );

      case 'pdf-rag':
        // Stacked page silhouette with one underlined highlighted passage
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="30" y="7" width="32" height="40" fill="var(--bg-card)" strokeOpacity="0.5" />
            <path d="M20 13 H44 L52 21 V53 H20 Z" fill="var(--bg-card)" />
            <line x1="28" y1="26" x2="44" y2="26" strokeOpacity="0.4" strokeWidth="2.4" />
            <rect x="26" y="33" width="22" height="8" fill="var(--accent-soft)" stroke="none" />
            <line x1="28" y1="39" x2="46" y2="39" stroke="var(--accent-solid)" strokeWidth="3" />
          </g>
        );

      case 'resume-parser':
        // Document sheet transforming into prominent JSON braces
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="10" y="10" width="24" height="40" fill="var(--bg-card)" />
            <line x1="15" y1="19" x2="29" y2="19" strokeWidth="2.8" />
            <line x1="15" y1="29" x2="27" y2="29" strokeOpacity="0.55" />
            <line x1="15" y1="39" x2="25" y2="39" strokeOpacity="0.4" />
            <path d="M36 30 H45" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <path
              d="M57 12 C51 12, 51 24, 46 30 C51 36, 51 48, 57 48"
              stroke="var(--accent-solid)"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              d="M67 12 C73 12, 73 24, 78 30 C73 36, 73 48, 67 48"
              stroke="var(--accent-solid)"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
          </g>
        );

      case 'wildfire-detection':
        // Stylized flame inside four corner brackets
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M16 20 V9 H27" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M57 9 H68 V20" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M16 40 V51 H27" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M57 51 H68 V40" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path
              d="M42 15 C49 23, 54 30, 52 38 C51 44, 46 47, 42 47 C36 47, 32 42, 33 36 C34 31, 36 28, 38 26 C38 30, 40 31, 41 31 C40 24, 40 19, 42 15 Z"
              fill="var(--accent-solid)"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'loan-approval':
        // Application sheet feeding equal-weight symmetrical classifier branches
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="10" y="14" width="22" height="32" fill="var(--bg-card)" />
            <line x1="15" y1="24" x2="27" y2="24" strokeOpacity="0.65" />
            <line x1="15" y1="34" x2="25" y2="34" strokeOpacity="0.4" />
            <path d="M32 30 H44" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <path d="M44 18 V42" strokeWidth="2.6" />
            <line x1="44" y1="18" x2="54" y2="18" />
            <line x1="44" y1="42" x2="54" y2="42" />
            <rect x="54" y="11" width="18" height="14" fill="var(--bg-card)" stroke="var(--accent-solid)" />
            <rect x="54" y="35" width="18" height="14" fill="var(--bg-card)" stroke="var(--accent-solid)" />
          </g>
        );

      case 'food-calorie':
        // Overhead plate framed inside viewfinder corners
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M16 20 V9 H27" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M57 9 H68 V20" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M16 40 V51 H27" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M57 51 H68 V40" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <circle cx="42" cy="30" r="15" fill="var(--bg-card)" />
            <rect x="33" y="22" width="11" height="7" rx="3.5" fill="var(--accent-solid)" stroke="none" />
            <circle cx="47" cy="34" r="5" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.8" />
          </g>
        );

      case 'event-platform':
        // Horizontal notched admission ticket with calendar glyph and registration stub
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <path
              d="M8 14 H76 V25 A5 5 0 0 0 76 35 V46 H8 V35 A5 5 0 0 0 8 25 Z"
              fill="var(--bg-card)"
            />
            <line x1="56" y1="18" x2="56" y2="42" strokeOpacity="0.5" strokeDasharray="4 4" />
            <rect x="20" y="21" width="24" height="18" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2.2" />
            <line x1="20" y1="27" x2="44" y2="27" stroke="var(--accent-solid)" strokeWidth="3.6" />
            <circle cx="66" cy="30" r="3" fill="var(--accent-solid)" stroke="none" />
          </g>
        );

      case 'supply-chain':
        // Offset report sheet with clean illustrative bar chart
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="22" y="9" width="52" height="34" fill="var(--bg-surface)" strokeOpacity="0.5" />
            <rect x="10" y="17" width="52" height="34" fill="var(--bg-card)" />
            <rect x="20" y="34" width="7" height="10" fill="currentColor" fillOpacity="0.5" stroke="none" />
            <rect x="32" y="26" width="7" height="18" fill="var(--accent-solid)" stroke="none" />
            <rect x="44" y="30" width="7" height="14" fill="var(--accent-solid)" stroke="none" />
          </g>
        );

      default:
        // Reusable fallback geometric schematic for future unknown project identifiers
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="12" y="16" width="24" height="28" fill="var(--bg-card)" />
            <line x1="36" y1="30" x2="48" y2="30" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <rect x="48" y="16" width="24" height="28" fill="var(--bg-card)" stroke="var(--accent-solid)" />
            <circle cx="60" cy="30" r="4.5" fill="var(--accent-solid)" stroke="none" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 84 60"
      className="w-full h-full pointer-events-none select-none"
      aria-hidden="true"
      focusable="false"
    >
      {renderGlyph()}
    </svg>
  );
};
