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
        // Compact QR table order node routing into real-time Kitchen Display columns
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="10" y="14" width="22" height="22" fill="var(--bg-card)" />
            <rect x="15" y="19" width="6" height="6" fill="var(--accent-solid)" stroke="none" />
            <rect x="24" y="28" width="4" height="4" fill="currentColor" stroke="none" />
            <path d="M32 25 H46" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <rect x="46" y="11" width="26" height="38" fill="var(--bg-card)" stroke="var(--accent-solid)" />
            <line x1="52" y1="21" x2="66" y2="21" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <line x1="52" y1="30" x2="66" y2="30" strokeOpacity="0.65" />
            <line x1="52" y1="39" x2="62" y2="39" strokeOpacity="0.5" />
          </g>
        );

      case 'cognitive-ai':
        // Compact speech bubble containing expressive 3-bar pulse waveform
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <path
              d="M14 12 H70 V42 H36 L22 51 V42 H14 Z"
              fill="var(--bg-card)"
            />
            <line x1="28" y1="22" x2="28" y2="32" strokeWidth="3" />
            <line x1="42" y1="17" x2="42" y2="37" stroke="var(--accent-solid)" strokeWidth="3.4" />
            <line x1="56" y1="21" x2="56" y2="33" stroke="var(--accent-solid)" strokeWidth="3" />
          </g>
        );

      case 'careerpilot-ai':
        // Three ascending milestone points connected by a clear directional path
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M18 44 L42 30 L64 16" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <path d="M55 15 H66 V26" stroke="var(--accent-solid)" strokeWidth="2.6" />
            <circle cx="18" cy="44" r="5.5" fill="var(--bg-card)" />
            <circle cx="42" cy="30" r="5.5" fill="var(--bg-card)" />
            <circle cx="64" cy="16" r="6" fill="var(--accent-solid)" stroke="var(--bg-card)" />
          </g>
        );

      case 'pdf-rag':
        // Document outline with integrated precision magnifying glass
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M14 10 H40 L48 18 V50 H14 Z" fill="var(--bg-card)" />
            <rect x="20" y="25" width="20" height="7" fill="var(--accent-soft)" stroke="var(--accent-solid)" strokeWidth="2" />
            <circle cx="56" cy="30" r="11" fill="var(--bg-card)" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <line x1="64" y1="38" x2="74" y2="48" stroke="var(--accent-solid)" strokeWidth="3.6" />
          </g>
        );

      case 'resume-parser':
        // Single resume document transforming into structured JSON schema fields
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="10" y="12" width="24" height="36" fill="var(--bg-card)" />
            <line x1="15" y1="20" x2="28" y2="20" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <line x1="15" y1="29" x2="29" y2="29" strokeOpacity="0.65" />
            <line x1="15" y1="38" x2="26" y2="38" strokeOpacity="0.5" />
            <path d="M34 30 H48" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <path d="M43 25 L49 30 L43 35" stroke="var(--accent-solid)" strokeWidth="2.4" />
            <rect x="50" y="12" width="24" height="36" fill="var(--bg-card)" stroke="var(--accent-solid)" />
            <path d="M58 21 C55 21, 55 27, 53 30 C55 33, 55 39, 58 39" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <path d="M66 21 C69 21, 69 27, 71 30 C69 33, 69 39, 66 39" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <line x1="59" y1="30" x2="65" y2="30" strokeOpacity="0.75" />
          </g>
        );

      case 'wildfire-detection':
        // Simplified contour ring & reticle around prominent hotspot core
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <circle cx="42" cy="30" r="19" strokeOpacity="0.45" strokeDasharray="5 4" />
            <circle cx="42" cy="30" r="11" stroke="var(--accent-solid)" strokeWidth="2.6" />
            <circle cx="42" cy="30" r="5.5" fill="var(--accent-solid)" stroke="none" />
            <path d="M18 16 V10 H24" strokeWidth="2.4" />
            <path d="M60 10 H66 V16" strokeWidth="2.4" />
            <path d="M18 44 V50 H24" strokeWidth="2.4" />
            <path d="M60 50 H66 V44" strokeWidth="2.4" />
          </g>
        );

      case 'loan-approval':
        // Simplified branching decision tree
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="33" y="9" width="18" height="12" fill="var(--bg-card)" />
            <line x1="42" y1="21" x2="42" y2="30" />
            <path d="M22 40 V30 H62 V40" />
            <line x1="42" y1="30" x2="62" y2="30" stroke="var(--accent-solid)" />
            <line x1="62" y1="30" x2="62" y2="40" stroke="var(--accent-solid)" />
            <circle cx="22" cy="45" r="6" fill="var(--bg-card)" />
            <rect x="55" y="39" width="14" height="14" fill="var(--accent-solid)" stroke="var(--bg-card)" />
          </g>
        );

      case 'food-calorie':
        // Circular plate silhouette divided into segmented meal wedges
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <circle cx="42" cy="30" r="20" fill="var(--bg-card)" />
            <path
              d="M42 15 A15 15 0 0 1 57 30 L42 30 Z"
              fill="var(--accent-solid)"
              stroke="var(--accent-solid)"
            />
            <line x1="42" y1="30" x2="29" y2="38" strokeOpacity="0.65" />
            <line x1="42" y1="30" x2="42" y2="45" strokeOpacity="0.65" />
          </g>
        );

      case 'event-platform':
        // Event discovery card flowing into dual free/Stripe registration endpoints
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="10" y="14" width="26" height="32" fill="var(--bg-card)" />
            <line x1="10" y1="23" x2="36" y2="23" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <line x1="16" y1="32" x2="30" y2="32" strokeOpacity="0.65" />
            <path d="M36 30 H48" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <path d="M48 19 V41" strokeOpacity="0.65" />
            <rect x="48" y="12" width="24" height="14" fill="var(--bg-card)" />
            <rect x="48" y="34" width="24" height="14" fill="var(--bg-card)" stroke="var(--accent-solid)" />
          </g>
        );

      case 'supply-chain':
        // Compact 3-panel Power BI analytical report layout
        return (
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
            <rect x="10" y="11" width="64" height="38" fill="var(--bg-card)" />
            <line x1="18" y1="20" x2="40" y2="20" stroke="var(--accent-solid)" strokeWidth="3" />
            <rect x="18" y="32" width="8" height="11" fill="var(--accent-solid)" stroke="none" />
            <rect x="31" y="27" width="8" height="16" fill="currentColor" fillOpacity="0.7" stroke="none" />
            <rect x="44" y="22" width="8" height="21" fill="var(--accent-solid)" stroke="none" />
            <rect x="57" y="29" width="8" height="14" fill="currentColor" fillOpacity="0.55" stroke="none" />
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
