import React, { useEffect, useState } from 'react';
import { ProjectItem } from '../types/portfolio';
import {
  ProjectCompactMotif,
  getTechnicalIllustrationLabel,
} from './ProjectCompactMotif';

export interface ProjectPreviewFrameProps {
  project: ProjectItem;
  index: number;
  mode?: 'frame' | 'thumbnail' | 'compact';
  wide?: boolean;
  className?: string;
}

const renderProjectMotif = (project: ProjectItem): React.ReactNode => {
  switch (project.id) {
    case 'vibeathon-restaurant':
      // Guest QR table ordering connected via Supabase realtime into Kitchen Display & staff-approved AI branch
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
            {/* Guest QR order card on left */}
            <rect x="30" y="54" width="64" height="72" fill="var(--bg-card)" />
            <rect x="42" y="66" width="16" height="16" stroke="var(--accent)" />
            <rect x="66" y="66" width="16" height="16" />
            <rect x="42" y="90" width="16" height="16" />
            <rect x="68" y="92" width="10" height="10" fill="var(--accent)" stroke="none" />
            <line x1="42" y1="114" x2="82" y2="114" strokeOpacity="0.45" />

            {/* Supabase postgres_changes connector */}
            <path d="M94 90 H194" stroke="var(--accent)" strokeWidth="2.4" />
            <rect x="128" y="72" width="34" height="36" fill="var(--bg-card)" stroke="var(--accent)" />
            <circle cx="145" cy="90" r="6" fill="var(--accent)" stroke="none" />

            {/* Kitchen Display columns */}
            <rect x="194" y="34" width="94" height="48" fill="var(--bg-card)" />
            <line x1="206" y1="50" x2="270" y2="50" stroke="var(--accent)" strokeWidth="2.4" />
            <line x1="206" y1="64" x2="254" y2="64" strokeOpacity="0.5" />

            <rect x="194" y="96" width="94" height="42" fill="var(--bg-card)" />
            <line x1="206" y1="112" x2="268" y2="112" strokeOpacity="0.65" />
            <line x1="206" y1="124" x2="246" y2="124" strokeOpacity="0.4" />

            {/* Staff-approved AI operations branch */}
            <path d="M145 108 V158 H194" strokeOpacity="0.55" strokeDasharray="4 3" />
            <rect x="194" y="146" width="94" height="24" fill="var(--bg-card)" stroke="var(--accent)" />
            <path d="M206 158 L211 163 L220 153" stroke="var(--accent)" strokeWidth="2.2" />
            <line x1="228" y1="158" x2="276" y2="158" strokeOpacity="0.6" />
          </g>
        </svg>
      );

    case 'cognitive-ai':
      // Cognitive hesitation pacing signal settling into balanced waveform
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2">
            {/* Baseline frame */}
            <line x1="28" y1="100" x2="292" y2="100" strokeOpacity="0.22" strokeDasharray="3 3" />
            {/* Left irregular hesitation cadence bars */}
            <rect x="38" y="64" width="10" height="72" fill="var(--bg-card)" />
            <rect x="58" y="48" width="10" height="104" fill="var(--bg-card)" stroke="var(--accent)" />
            <rect x="84" y="76" width="10" height="48" fill="var(--bg-card)" />
            <rect x="108" y="56" width="10" height="88" fill="var(--bg-card)" stroke="var(--accent)" />

            {/* Adaptive bridge */}
            <circle cx="158" cy="100" r="22" fill="var(--bg-card)" stroke="var(--accent)" strokeWidth="2.5" />
            <circle cx="158" cy="100" r="7" fill="var(--accent)" stroke="none" />

            {/* Smooth modulated wave output */}
            <path
              d="M180 100 C 198 54, 218 54, 234 100 C 250 146, 270 146, 286 100"
              stroke="var(--accent)"
              strokeWidth="2.5"
            />
            <path
              d="M180 100 C 202 74, 222 74, 238 100 C 254 126, 272 126, 286 100"
              strokeOpacity="0.4"
              strokeWidth="1.75"
            />
          </g>
        </svg>
      );

    case 'careerpilot-ai':
      // Chat bubbles leading sequentially into career milestone nodes
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2">
            {/* Abstract dialogue bubbles on left */}
            <path
              d="M34 42 H112 V82 H64 L48 96 V82 H34 Z"
              fill="var(--bg-card)"
              stroke="var(--accent)"
            />
            <line x1="48" y1="57" x2="96" y2="57" strokeOpacity="0.7" />
            <line x1="48" y1="68" x2="82" y2="68" strokeOpacity="0.4" />

            <path
              d="M54 110 H128 V148 H108 L94 160 V148 H54 Z"
              fill="var(--bg-card)"
            />
            <line x1="68" y1="125" x2="114" y2="125" strokeOpacity="0.6" />
            <line x1="68" y1="136" x2="98" y2="136" strokeOpacity="0.35" />

            {/* Guided pathway to milestone steps */}
            <path d="M128 76 H172 V54 H206" stroke="var(--accent)" strokeWidth="2.2" />
            <path d="M128 128 H172 V100 H206" strokeOpacity="0.55" strokeDasharray="4 3" />
            <path d="M172 100 V146 H206" strokeOpacity="0.55" strokeDasharray="4 3" />

            {/* Milestone boxes */}
            <rect x="206" y="38" width="80" height="30" fill="var(--bg-card)" stroke="var(--accent)" />
            <circle cx="220" cy="53" r="4" fill="var(--accent)" stroke="none" />
            <line x1="232" y1="53" x2="274" y2="53" strokeOpacity="0.65" />

            <rect x="206" y="85" width="80" height="30" fill="var(--bg-card)" />
            <circle cx="220" cy="100" r="4" fill="currentColor" stroke="none" opacity="0.55" />
            <line x1="232" y1="100" x2="274" y2="100" strokeOpacity="0.55" />

            <rect x="206" y="132" width="80" height="30" fill="var(--bg-card)" />
            <circle cx="220" cy="147" r="4" fill="currentColor" stroke="none" opacity="0.35" />
            <line x1="232" y1="147" x2="274" y2="147" strokeOpacity="0.45" />
          </g>
        </svg>
      );

    case 'pdf-rag':
      // Document stack wired with citation vectors to a precision search lens
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2">
            {/* Layered Document */}
            <rect x="52" y="42" width="84" height="114" fill="var(--bg-card)" strokeOpacity="0.45" />
            <path d="M40 32 H106 L124 50 V148 H40 Z" fill="var(--bg-card)" />
            <path d="M106 32 V50 H124" strokeOpacity="0.7" />
            <line x1="54" y1="68" x2="108" y2="68" strokeOpacity="0.45" />
            <rect x="52" y="80" width="58" height="16" fill="var(--accent)" fillOpacity="0.16" stroke="var(--accent)" />
            <line x1="54" y1="112" x2="110" y2="112" strokeOpacity="0.45" />
            <line x1="54" y1="126" x2="94" y2="126" strokeOpacity="0.3" />

            {/* Semantic Vector Connection */}
            <path d="M124 88 H196" stroke="var(--accent)" strokeWidth="2.4" strokeDasharray="5 4" />
            <circle cx="160" cy="88" r="5" fill="var(--accent)" stroke="var(--bg-card)" strokeWidth="2" />

            {/* Precision Search Lens */}
            <circle cx="228" cy="88" r="34" fill="var(--bg-card)" stroke="var(--accent)" strokeWidth="2.5" />
            <circle cx="228" cy="88" r="19" strokeOpacity="0.35" />
            <line x1="252" y1="112" x2="278" y2="138" stroke="var(--accent)" strokeWidth="4" strokeLinecap="square" />
          </g>
        </svg>
      );

    case 'resume-parser':
      // Single resume document transformed via single-agent FileReadTool extraction into 9-field JSON
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2">
            {/* Source resume document */}
            <path d="M36 42 H98 L112 56 V158 H36 Z" fill="var(--bg-card)" />
            <path d="M98 42 V56 H112" strokeOpacity="0.65" />
            <rect x="48" y="64" width="42" height="8" fill="var(--accent)" stroke="none" />
            <line x1="48" y1="84" x2="98" y2="84" strokeOpacity="0.65" />
            <line x1="48" y1="98" x2="92" y2="98" strokeOpacity="0.5" />
            <line x1="48" y1="112" x2="96" y2="112" strokeOpacity="0.65" />
            <line x1="48" y1="126" x2="84" y2="126" strokeOpacity="0.45" />
            <line x1="48" y1="140" x2="94" y2="140" strokeOpacity="0.55" />

            {/* Single-agent sequential extraction connector */}
            <line x1="112" y1="100" x2="190" y2="100" stroke="var(--accent)" strokeWidth="2.4" />
            <circle cx="152" cy="100" r="14" fill="var(--bg-card)" stroke="var(--accent)" strokeWidth="2.2" />
            <circle cx="152" cy="100" r="5" fill="var(--accent)" stroke="none" />
            <path d="M183 94 L191 100 L183 106" stroke="var(--accent)" strokeWidth="2.4" />

            {/* Structured 9-field JSON output block */}
            <rect x="194" y="42" width="90" height="116" fill="var(--bg-card)" stroke="var(--accent)" />
            <path d="M214 66 C206 66, 206 84, 200 100 C206 116, 206 134, 214 134" stroke="var(--accent)" strokeWidth="2.2" />
            <path d="M264 66 C272 66, 272 84, 278 100 C272 116, 272 134, 264 134" stroke="var(--accent)" strokeWidth="2.2" />
            <line x1="224" y1="76" x2="254" y2="76" strokeOpacity="0.7" />
            <line x1="220" y1="92" x2="258" y2="92" stroke="var(--accent)" />
            <line x1="222" y1="108" x2="252" y2="108" strokeOpacity="0.65" />
            <line x1="224" y1="124" x2="248" y2="124" strokeOpacity="0.5" />
          </g>
        </svg>
      );

    case 'wildfire-detection':
      // Satellite contour map & thermal infrared anomaly reticle
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.75">
            {/* Topographic contour bands */}
            <path d="M24 148 C 72 120, 108 158, 160 124 C 212 90, 252 128, 298 94" strokeOpacity="0.28" />
            <path d="M24 114 C 82 86, 114 118, 168 88 C 220 58, 258 92, 298 62" strokeOpacity="0.38" />
            <path d="M24 78 C 88 52, 126 84, 174 56 C 224 28, 260 58, 298 34" strokeOpacity="0.22" />

            {/* Thermal hotspot contour rings */}
            <circle cx="176" cy="96" r="46" strokeOpacity="0.35" strokeDasharray="4 4" />
            <circle cx="176" cy="96" r="28" stroke="var(--accent)" strokeOpacity="0.7" strokeWidth="2" />
            <circle cx="176" cy="96" r="11" fill="var(--accent)" stroke="var(--bg-card)" strokeWidth="2" />

            {/* Crosshair reticle corners */}
            <path d="M126 58 V46 H138" stroke="var(--accent)" strokeWidth="2.2" />
            <path d="M214 46 H226 V58" stroke="var(--accent)" strokeWidth="2.2" />
            <path d="M126 134 V146 H138" stroke="var(--accent)" strokeWidth="2.2" />
            <path d="M214 146 H226 V134" stroke="var(--accent)" strokeWidth="2.2" />
          </g>
        </svg>
      );

    case 'loan-approval':
      // Decision tree branching into feature-weighted approval threshold gate
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2">
            {/* Root applicant node */}
            <rect x="134" y="28" width="52" height="28" fill="var(--bg-card)" />
            <line x1="160" y1="56" x2="160" y2="76" stroke="var(--accent)" />
            <path d="M88 94 V76 H232 V94" strokeOpacity="0.6" />

            {/* Split decision branches */}
            <rect x="62" y="94" width="52" height="26" fill="var(--bg-card)" />
            <rect x="206" y="94" width="52" height="26" fill="var(--bg-card)" stroke="var(--accent)" />

            <path d="M88 120 V142 H60" strokeOpacity="0.4" strokeDasharray="3 3" />
            <path d="M88 120 V142 H116" strokeOpacity="0.4" strokeDasharray="3 3" />
            <path d="M232 120 V142 H204" strokeOpacity="0.55" />
            <path d="M232 120 V142 H260" stroke="var(--accent)" strokeWidth="2.4" />

            {/* Leaf threshold nodes */}
            <circle cx="60" cy="152" r="10" fill="var(--bg-card)" />
            <circle cx="116" cy="152" r="10" fill="var(--bg-card)" />
            <circle cx="204" cy="152" r="10" fill="var(--bg-card)" />
            <rect x="248" y="140" width="24" height="24" fill="var(--accent)" stroke="var(--bg-card)" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'food-calorie':
      // Vision segmentation bounding reticle with plate geometry & convolution grid
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2">
            {/* Plate & segmented meal regions */}
            <circle cx="118" cy="100" r="56" fill="var(--bg-card)" />
            <circle cx="118" cy="100" r="38" strokeOpacity="0.35" strokeDasharray="4 3" />
            <path d="M118 62 A38 38 0 0 1 156 100 L118 100 Z" fill="var(--accent)" fillOpacity="0.18" stroke="var(--accent)" />

            {/* Object detection bracket */}
            <path d="M52 54 V36 H70" stroke="var(--accent)" strokeWidth="2.4" />
            <path d="M166 36 H184 V54" stroke="var(--accent)" strokeWidth="2.4" />
            <path d="M52 146 V164 H70" stroke="var(--accent)" strokeWidth="2.4" />
            <path d="M166 164 H184 V146" stroke="var(--accent)" strokeWidth="2.4" />

            {/* Feature extraction tile matrix */}
            <path d="M184 100 H212" stroke="var(--accent)" strokeDasharray="3 3" />
            <rect x="212" y="56" width="68" height="88" fill="var(--bg-card)" />
            <line x1="212" y1="85" x2="280" y2="85" strokeOpacity="0.35" />
            <line x1="212" y1="115" x2="280" y2="115" strokeOpacity="0.35" />
            <line x1="246" y1="56" x2="246" y2="144" strokeOpacity="0.35" />
            <rect x="246" y="56" width="34" height="29" fill="var(--accent)" fillOpacity="0.24" stroke="var(--accent)" />
          </g>
        </svg>
      );

    case 'event-platform':
      // Event discovery catalog branching via Clerk auth into direct MongoDB free booking or Stripe Checkout webhook flow
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
            {/* Event catalog & calendar card */}
            <rect x="30" y="48" width="78" height="104" fill="var(--bg-card)" />
            <rect x="30" y="48" width="78" height="22" fill="var(--accent)" fillOpacity="0.2" stroke="var(--accent)" />
            <line x1="42" y1="88" x2="96" y2="88" strokeOpacity="0.65" />
            <line x1="42" y1="104" x2="88" y2="104" strokeOpacity="0.45" />
            <rect x="42" y="120" width="46" height="16" fill="var(--bg-surface)" stroke="var(--accent)" />

            {/* Clerk auth & registration API hub */}
            <path d="M108 100 H144" stroke="var(--accent)" strokeWidth="2.4" />
            <rect x="144" y="78" width="38" height="44" fill="var(--bg-card)" stroke="var(--accent)" />
            <circle cx="163" cy="94" r="6" />
            <path d="M153 112 C153 105, 173 105, 173 112" />

            {/* Branching free vs paid checkout flows */}
            <path d="M182 90 H206 V58 H214" strokeOpacity="0.6" />
            <path d="M182 110 H206 V142 H214" stroke="var(--accent)" strokeWidth="2.2" />

            {/* Free booking -> MongoDB */}
            <rect x="214" y="38" width="76" height="44" fill="var(--bg-card)" />
            <line x1="226" y1="54" x2="274" y2="54" strokeOpacity="0.65" />
            <line x1="226" y1="68" x2="262" y2="68" strokeOpacity="0.4" />

            {/* Stripe Checkout -> Webhook -> MongoDB */}
            <rect x="214" y="114" width="76" height="52" fill="var(--bg-card)" stroke="var(--accent)" />
            <rect x="226" y="126" width="30" height="8" fill="var(--accent)" stroke="none" />
            <line x1="226" y1="146" x2="276" y2="146" strokeOpacity="0.55" />
            <path d="M266 126 L271 131 L280 122" stroke="var(--accent)" strokeWidth="2.2" />
          </g>
        </svg>
      );

    case 'supply-chain':
      // 3-panel Power BI analytical dashboard wireframe (KPIs, sales bar chart, late delivery comparison)
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
            {/* Report outer frame */}
            <rect x="34" y="32" width="252" height="136" fill="var(--bg-card)" />

            {/* Top KPI strip (3 cards) */}
            <rect x="46" y="44" width="72" height="28" fill="var(--bg-surface)" stroke="var(--accent)" />
            <line x1="54" y1="58" x2="96" y2="58" stroke="var(--accent)" strokeWidth="2.6" />

            <rect x="124" y="44" width="72" height="28" fill="var(--bg-surface)" />
            <line x1="132" y1="58" x2="178" y2="58" strokeOpacity="0.65" strokeWidth="2.4" />

            <rect x="202" y="44" width="72" height="28" fill="var(--bg-surface)" />
            <line x1="210" y1="58" x2="256" y2="58" strokeOpacity="0.65" strokeWidth="2.4" />

            {/* Bottom-left bar chart panel (Sales & Profitability) */}
            <rect x="46" y="82" width="130" height="74" fill="var(--bg-surface)" />
            <rect x="60" y="122" width="16" height="24" fill="var(--accent)" stroke="none" />
            <rect x="84" y="108" width="16" height="38" fill="currentColor" fillOpacity="0.6" stroke="none" />
            <rect x="108" y="96" width="16" height="50" fill="var(--accent)" stroke="none" />
            <rect x="132" y="114" width="16" height="32" fill="currentColor" fillOpacity="0.45" stroke="none" />
            <line x1="54" y1="146" x2="164" y2="146" strokeOpacity="0.55" />

            {/* Bottom-right horizontal delay breakdown panel */}
            <rect x="184" y="82" width="90" height="74" fill="var(--bg-surface)" />
            <line x1="194" y1="98" x2="260" y2="98" stroke="var(--accent)" strokeWidth="3.5" />
            <line x1="194" y1="116" x2="242" y2="116" strokeOpacity="0.65" strokeWidth="3.5" />
            <line x1="194" y1="134" x2="254" y2="134" strokeOpacity="0.45" strokeWidth="3.5" />
          </g>
        </svg>
      );

    default:
      // Generic modular engineering schematic fallback for unknown or test fixture items
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="44" y="44" width="96" height="112" fill="var(--bg-card)" />
            <line x1="60" y1="68" x2="124" y2="68" strokeOpacity="0.6" />
            <line x1="60" y1="88" x2="116" y2="88" strokeOpacity="0.4" />
            <rect x="60" y="108" width="44" height="24" fill="var(--accent)" fillOpacity="0.2" stroke="var(--accent)" />
            <path d="M140 100 H188" stroke="var(--accent)" strokeDasharray="4 3" />
            <rect x="188" y="60" width="88" height="80" fill="var(--bg-card)" stroke="var(--accent)" />
            <circle cx="232" cy="100" r="18" strokeOpacity="0.5" />
            <circle cx="232" cy="100" r="6" fill="var(--accent)" stroke="none" />
          </g>
        </svg>
      );
  }
};

const failedPreviewUrls = new Set<string>();

export const ProjectPreviewFrame: React.FC<ProjectPreviewFrameProps> = ({
  project,
  index,
  mode = 'frame',
  wide = false,
  className = '',
}) => {
  const [imageFailed, setImageFailed] = useState<boolean>(() =>
    Boolean(project.previewImage && failedPreviewUrls.has(project.previewImage))
  );

  // Reset error state per project/image while honoring URLs that already failed
  useEffect(() => {
    setImageFailed(
      Boolean(project.previewImage && failedPreviewUrls.has(project.previewImage))
    );
  }, [project.id, project.previewImage]);

  const showGenuineImage = Boolean(project.previewImage && !imageFailed);
  const isCompactMode = mode === 'compact' || mode === 'thumbnail';
  const technicalLabel = getTechnicalIllustrationLabel(project.id);
  const frameClasses =
    mode === 'compact'
      ? 'w-14 h-10 aspect-[16/10] border border-[var(--border-color)]'
      : mode === 'thumbnail'
        ? 'w-full aspect-[16/10] border-2 border-[var(--border-color)]'
        : 'w-full aspect-[16/10] sm:aspect-auto sm:h-[210px] md:h-[var(--project-preview-height,220px)] border-2 border-[var(--border-color)]';

  return (
    <div
      data-project-preview={showGenuineImage ? 'image' : 'illustration'}
      data-preview-mode={mode}
      data-preview-project-id={project.id}
      data-preview-wide={wide ? 'true' : 'false'}
      className={`relative overflow-hidden bg-[var(--bg-surface)] paper-grid rounded-xs shrink-0 ${frameClasses} ${className}`}
    >
      {showGenuineImage ? (
        <img
          src={project.previewImage}
          alt={project.previewAlt || `${project.title} preview`}
          width={640}
          height={400}
          loading={index < 3 ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            if (project.previewImage) {
              failedPreviewUrls.add(project.previewImage);
            }
            setImageFailed(true);
          }}
          className={`w-full h-full block select-none ${
            mode === 'frame'
              ? 'object-contain object-center p-1.5 sm:p-2'
              : 'object-cover object-top'
          }`}
        />
      ) : isCompactMode ? (
        <div
          className={`w-full h-full flex items-center justify-center text-[var(--text-main)] pointer-events-none ${
            mode === 'thumbnail' ? 'p-2.5 sm:p-3' : 'p-0.5'
          }`}
          aria-hidden="true"
        >
          <ProjectCompactMotif projectId={project.id} />
        </div>
      ) : (
        <div
          className="relative w-full h-full flex items-center justify-center text-[var(--text-main)] pointer-events-none p-2.5 pb-7 sm:p-3.5 sm:pb-7"
          aria-hidden="true"
        >
          {renderProjectMotif(project)}
          <span
            data-preview-tech-label="true"
            className="absolute bottom-2 left-2.5 px-1.5 py-0.5 bg-[var(--bg-card)]/95 border border-[var(--border-color)]/35 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-main)] leading-none rounded-xs select-none"
          >
            {technicalLabel}
          </span>
        </div>
      )}
    </div>
  );
};
