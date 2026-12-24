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
      // Vertical serrated kitchen order ticket with table marker, short item lines, and preparation check
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Hard editorial offset shadow */}
            <path
              d="M112 24 L121 32 L130 24 L139 32 L148 24 L157 32 L166 24 L175 32 L184 24 L193 32 L202 24 L211 32 L218 24 V178 L211 170 L202 178 L193 170 L184 178 L175 170 L166 178 L157 170 L148 178 L139 170 L130 178 L121 170 L112 178 Z"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            {/* Secondary quiet slip tucked slightly behind */}
            <rect x="86" y="48" width="44" height="106" fill="var(--bg-card)" strokeOpacity="0.35" />
            <line x1="94" y1="68" x2="104" y2="68" strokeOpacity="0.25" />
            <line x1="94" y1="84" x2="104" y2="84" strokeOpacity="0.25" />

            {/* Vertical serrated order ticket */}
            <path
              d="M106 18 L115 26 L124 18 L133 26 L142 18 L151 26 L160 18 L169 26 L178 18 L187 26 L196 18 L205 26 L212 18 V172 L205 164 L196 172 L187 164 L178 172 L169 164 L160 172 L151 164 L142 172 L133 164 L124 172 L115 164 L106 172 Z"
              fill="var(--bg-card)"
            />

            {/* Table marker band */}
            <rect x="120" y="38" width="38" height="20" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="1.8" />
            <rect x="126" y="44" width="8" height="8" fill="var(--accent-solid)" stroke="none" />
            <line x1="140" y1="48" x2="152" y2="48" strokeWidth="2" />
            <line x1="168" y1="48" x2="198" y2="48" strokeOpacity="0.45" />

            <line x1="118" y1="70" x2="200" y2="70" strokeOpacity="0.35" strokeDasharray="3 3" />

            {/* Short order item lines */}
            <line x1="120" y1="88" x2="174" y2="88" strokeWidth="2.4" />
            <line x1="184" y1="88" x2="198" y2="88" strokeOpacity="0.55" />
            <line x1="120" y1="106" x2="164" y2="106" strokeOpacity="0.65" />
            <line x1="184" y1="106" x2="198" y2="106" strokeOpacity="0.45" />
            <line x1="120" y1="124" x2="170" y2="124" strokeOpacity="0.5" />
            <line x1="184" y1="124" x2="198" y2="124" strokeOpacity="0.45" />

            {/* Preparation check seal */}
            <line x1="118" y1="140" x2="200" y2="140" strokeOpacity="0.35" />
            <rect x="120" y="147" width="18" height="14" fill="var(--accent-soft)" stroke="var(--accent-solid)" strokeWidth="2" />
            <path d="M124 154 L128 158 L134 150" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <line x1="146" y1="154" x2="196" y2="154" stroke="var(--accent-solid)" strokeWidth="2.2" />
          </g>
        </svg>
      );

    case 'cognitive-ai':
      // Two unequal conversation bubbles with a spaced pause mark between them
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Hard shadow for prompt bubble */}
            <path d="M44 40 H136 V88 H74 L58 104 V88 H44 Z" fill="currentColor" fillOpacity="0.12" stroke="none" />
            {/* Smaller user prompt bubble (top-left) */}
            <path d="M38 34 H130 V82 H68 L52 98 V82 H38 Z" fill="var(--bg-card)" />
            <line x1="54" y1="52" x2="112" y2="52" strokeOpacity="0.7" strokeWidth="2.4" />
            <line x1="54" y1="66" x2="94" y2="66" strokeOpacity="0.4" />

            {/* Spaced pause mark bridging the hesitation beat */}
            <line x1="138" y1="62" x2="156" y2="76" strokeOpacity="0.3" strokeDasharray="3 3" />
            <line x1="176" y1="112" x2="164" y2="100" strokeOpacity="0.3" strokeDasharray="3 3" />
            <rect x="147" y="79" width="26" height="32" fill="var(--bg-surface)" stroke="var(--accent-solid)" strokeWidth="2" />
            <line x1="156" y1="88" x2="156" y2="102" stroke="var(--accent-solid)" strokeWidth="3" />
            <line x1="164" y1="88" x2="164" y2="102" stroke="var(--accent-solid)" strokeWidth="3" />

            {/* Hard shadow for adaptive reply bubble */}
            <path d="M180 96 H288 V160 H264 L250 174 V160 H180 Z" fill="currentColor" fillOpacity="0.12" stroke="none" />
            {/* Larger, calmer adaptive reply bubble (bottom-right) */}
            <path d="M174 90 H282 V154 H258 L244 168 V154 H174 Z" fill="var(--bg-card)" stroke="var(--accent-solid)" strokeWidth="2.4" />
            <line x1="192" y1="110" x2="262" y2="110" stroke="var(--accent-solid)" strokeWidth="2.6" />
            <line x1="192" y1="125" x2="254" y2="125" strokeOpacity="0.7" />
            <line x1="192" y1="139" x2="232" y2="139" strokeOpacity="0.45" />
          </g>
        </svg>
      );

    case 'careerpilot-ai':
      // Branching career roadmap converging clearly onto a chosen milestone flag
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Subtle roadmap grid horizon */}
            <line x1="36" y1="146" x2="284" y2="146" strokeOpacity="0.22" strokeDasharray="4 4" />
            <line x1="36" y1="98" x2="284" y2="98" strokeOpacity="0.14" strokeDasharray="4 4" />

            {/* Alternative quieter route branches */}
            <path
              d="M54 114 C96 114, 112 52, 160 52 C202 52, 212 72, 240 84"
              strokeOpacity="0.4"
              strokeDasharray="5 4"
            />
            <path
              d="M54 114 C96 114, 112 152, 164 152 C206 152, 222 128, 242 96"
              strokeOpacity="0.35"
              strokeDasharray="5 4"
            />

            {/* Primary chosen career path converging onto milestone */}
            <path
              d="M54 114 C104 114, 116 96, 164 96 H244"
              stroke="var(--accent-solid)"
              strokeWidth="3.2"
            />

            {/* Starting node */}
            <circle cx="54" cy="114" r="10" fill="var(--bg-card)" />
            <circle cx="54" cy="114" r="3.5" fill="currentColor" stroke="none" />

            {/* Mid-route nodes */}
            <circle cx="160" cy="52" r="7" fill="var(--bg-card)" strokeOpacity="0.55" />
            <circle cx="164" cy="96" r="8" fill="var(--bg-card)" stroke="var(--accent-solid)" strokeWidth="2.4" />
            <circle cx="164" cy="152" r="7" fill="var(--bg-card)" strokeOpacity="0.45" />

            {/* Destination milestone pedestal & flag */}
            <rect x="234" y="88" width="24" height="16" fill="var(--bg-card)" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <line x1="246" y1="88" x2="246" y2="34" strokeWidth="2.6" />
            {/* Flag hard shadow */}
            <path d="M250 38 H286 L276 52 L286 66 H250 Z" fill="currentColor" fillOpacity="0.14" stroke="none" />
            <path d="M246 34 H284 L274 48 L284 62 H246 Z" fill="var(--accent-solid)" stroke="currentColor" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'pdf-rag':
      // Two stacked pages with one underlined/highlighted passage wired to a compact citation slip
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Hard shadow behind stacked pages */}
            <rect x="74" y="34" width="96" height="128" fill="currentColor" fillOpacity="0.1" stroke="none" />

            {/* Rear stacked page */}
            <rect x="68" y="28" width="96" height="128" fill="var(--bg-card)" strokeOpacity="0.55" />
            <line x1="82" y1="46" x2="146" y2="46" strokeOpacity="0.25" />

            {/* Front page with folded corner */}
            <path d="M46 42 H124 L144 62 V170 H46 Z" fill="var(--bg-card)" />
            <path d="M124 42 V62 H144" strokeOpacity="0.7" />

            {/* Quiet body lines */}
            <line x1="62" y1="76" x2="122" y2="76" strokeOpacity="0.35" />
            <line x1="62" y1="90" x2="112" y2="90" strokeOpacity="0.35" />

            {/* One highlighted & underlined target passage */}
            <rect x="58" y="102" width="74" height="22" fill="var(--accent-soft)" stroke="none" />
            <line x1="62" y1="112" x2="128" y2="112" strokeWidth="2.4" />
            <line x1="62" y1="122" x2="128" y2="122" stroke="var(--accent-solid)" strokeWidth="2.8" />

            <line x1="62" y1="140" x2="118" y2="140" strokeOpacity="0.35" />
            <line x1="62" y1="154" x2="96" y2="154" strokeOpacity="0.25" />

            {/* Clean citation leader line */}
            <path d="M134 113 H178 V96 H196" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <circle cx="134" cy="113" r="4" fill="var(--accent-solid)" stroke="var(--bg-card)" strokeWidth="1.5" />

            {/* Compact citation slip */}
            <rect x="200" y="72" width="84" height="58" fill="currentColor" fillOpacity="0.12" stroke="none" />
            <rect x="196" y="68" width="84" height="58" fill="var(--bg-card)" stroke="var(--accent-solid)" strokeWidth="2.2" />
            {/* Citation bookmark notch */}
            <path d="M210 68 V84 L217 79 L224 84 V68" fill="var(--accent-solid)" stroke="none" />
            <line x1="232" y1="80" x2="266" y2="80" stroke="var(--accent-solid)" strokeWidth="2.4" />
            <line x1="210" y1="98" x2="266" y2="98" strokeOpacity="0.65" />
            <line x1="210" y1="112" x2="250" y2="112" strokeOpacity="0.45" />
          </g>
        </svg>
      );

    case 'resume-parser':
      // Single resume sheet with structured rows flowing directly into bold JSON braces
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Hard shadow on resume sheet */}
            <path d="M44 42 H104 L120 58 V166 H44 Z" fill="currentColor" fillOpacity="0.12" stroke="none" />
            {/* Single resume sheet */}
            <path d="M38 36 H98 L114 52 V160 H38 Z" fill="var(--bg-card)" />
            <path d="M98 36 V52 H114" strokeOpacity="0.7" />
            {/* Name header bar */}
            <rect x="52" y="58" width="38" height="10" fill="currentColor" stroke="none" />
            {/* Structured section rows */}
            <line x1="52" y1="82" x2="98" y2="82" strokeOpacity="0.75" />
            <line x1="52" y1="98" x2="92" y2="98" strokeOpacity="0.55" />
            <line x1="52" y1="114" x2="98" y2="114" strokeOpacity="0.75" />
            <line x1="52" y1="130" x2="86" y2="130" strokeOpacity="0.5" />
            <line x1="52" y1="146" x2="94" y2="146" strokeOpacity="0.55" />

            {/* Single-agent directional arrow */}
            <line x1="124" y1="98" x2="170" y2="98" stroke="var(--accent-solid)" strokeWidth="2.8" />
            <path d="M161 89 L172 98 L161 107" stroke="var(--accent-solid)" strokeWidth="2.8" />

            {/* Prominent standalone JSON braces (unmistakable in grayscale) */}
            <path
              d="M206 38 C192 38, 192 64, 192 78 C192 90, 186 96, 178 98 C186 100, 192 106, 192 118 C192 132, 192 158, 206 158"
              stroke="var(--accent-solid)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M266 38 C280 38, 280 64, 280 78 C280 90, 286 96, 294 98 C286 100, 280 106, 280 118 C280 132, 280 158, 266 158"
              stroke="var(--accent-solid)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />

            {/* Clean JSON key : value bars inside braces */}
            <rect x="212" y="64" width="14" height="6" fill="var(--accent-solid)" stroke="none" />
            <line x1="234" y1="67" x2="258" y2="67" strokeOpacity="0.7" strokeWidth="2.6" />

            <rect x="212" y="86" width="18" height="6" fill="currentColor" stroke="none" />
            <line x1="238" y1="89" x2="258" y2="89" strokeOpacity="0.55" strokeWidth="2.6" />

            <rect x="212" y="108" width="12" height="6" fill="currentColor" stroke="none" />
            <line x1="232" y1="111" x2="258" y2="111" strokeOpacity="0.7" strokeWidth="2.6" />

            <rect x="212" y="130" width="16" height="6" fill="var(--accent-solid)" fillOpacity="0.7" stroke="none" />
            <line x1="236" y1="133" x2="254" y2="133" strokeOpacity="0.5" strokeWidth="2.6" />
          </g>
        </svg>
      );

    case 'wildfire-detection':
      // Stylized terrain raster with one bounded flame/smoke region inside clear corner brackets
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Subtle raster frame */}
            <rect x="44" y="28" width="232" height="142" fill="var(--bg-card)" strokeOpacity="0.35" />

            {/* Stylized mountain ridge / landscape */}
            <path
              d="M44 134 L96 86 L138 122 L176 78 L224 128 L276 92 V170 H44 Z"
              fill="currentColor"
              fillOpacity="0.06"
              strokeOpacity="0.38"
            />
            <line x1="44" y1="146" x2="276" y2="146" strokeOpacity="0.22" />

            {/* Bounded detection region tint */}
            <rect x="118" y="48" width="88" height="96" fill="var(--accent-soft)" stroke="none" />

            {/* Stylized flame silhouette (distinct from radar target) */}
            <path
              d="M162 58 C176 74, 186 86, 184 106 C183 122, 173 132, 160 132 C146 132, 138 120, 140 105 C142 94, 148 88, 152 82 C152 91, 156 95, 158 95 C156 80, 158 68, 162 58 Z"
              fill="var(--accent-solid)"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M160 99 C165 106, 167 112, 165 119 C163 124, 157 125, 154 120 C152 115, 155 108, 160 99 Z"
              fill="var(--bg-card)"
              stroke="none"
            />

            {/* Four bold corner brackets */}
            <path d="M114 68 V44 H138" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M186 44 H210 V68" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M114 124 V148 H138" stroke="var(--accent-solid)" strokeWidth="3.2" />
            <path d="M186 148 H210 V124" stroke="var(--accent-solid)" strokeWidth="3.2" />
          </g>
        </svg>
      );

    case 'loan-approval':
      // Application sheet feeding two equal-weight classifier branches (no approval verdict or stamp)
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Hard shadow under application sheet */}
            <rect x="44" y="56" width="68" height="92" fill="currentColor" fillOpacity="0.12" stroke="none" />
            {/* Small application sheet */}
            <rect x="38" y="50" width="68" height="92" fill="var(--bg-card)" />
            <line x1="50" y1="68" x2="94" y2="68" strokeWidth="2.6" />
            <line x1="50" y1="84" x2="88" y2="84" strokeOpacity="0.55" />
            <line x1="50" y1="98" x2="92" y2="98" strokeOpacity="0.55" />
            <line x1="50" y1="112" x2="82" y2="112" strokeOpacity="0.4" />
            <rect x="50" y="124" width="24" height="8" fill="var(--accent-soft)" stroke="var(--accent-solid)" strokeWidth="1.5" />

            {/* Equal-weight symmetrical classifier split */}
            <line x1="106" y1="96" x2="146" y2="96" stroke="var(--accent-solid)" strokeWidth="2.4" />
            <circle cx="146" cy="96" r="6" fill="var(--bg-card)" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <path d="M152 96 H172 V54 H196" strokeWidth="2.2" />
            <path d="M172 96 V138 H196" strokeWidth="2.2" />

            {/* Classifier Branch A (equal weight) */}
            <rect x="196" y="34" width="84" height="40" fill="var(--bg-card)" />
            <circle cx="212" cy="54" r="5" fill="none" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <line x1="226" y1="48" x2="266" y2="48" strokeOpacity="0.7" />
            <line x1="226" y1="60" x2="254" y2="60" strokeOpacity="0.4" />

            {/* Secondary symmetrical leaf ticks */}
            <line x1="280" y1="44" x2="292" y2="44" strokeOpacity="0.45" />
            <line x1="280" y1="64" x2="292" y2="64" strokeOpacity="0.45" />

            {/* Classifier Branch B (equal weight) */}
            <rect x="196" y="118" width="84" height="40" fill="var(--bg-card)" />
            <circle cx="212" cy="138" r="5" fill="none" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <line x1="226" y1="132" x2="266" y2="132" strokeOpacity="0.7" />
            <line x1="226" y1="144" x2="254" y2="144" strokeOpacity="0.4" />

            <line x1="280" y1="128" x2="292" y2="128" strokeOpacity="0.45" />
            <line x1="280" y1="148" x2="292" y2="148" strokeOpacity="0.45" />
          </g>
        </svg>
      );

    case 'food-calorie':
      // Overhead plate inside a clean viewfinder with a small side reference tag (no macro chart or numbers)
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Viewfinder brackets */}
            <path d="M72 52 V32 H92" stroke="var(--accent-solid)" strokeWidth="3" />
            <path d="M180 32 H200 V52" stroke="var(--accent-solid)" strokeWidth="3" />
            <path d="M72 148 V168 H92" stroke="var(--accent-solid)" strokeWidth="3" />
            <path d="M180 168 H200 V148" stroke="var(--accent-solid)" strokeWidth="3" />

            {/* Overhead plate shadow & rim */}
            <circle cx="141" cy="105" r="52" fill="currentColor" fillOpacity="0.1" stroke="none" />
            <circle cx="136" cy="100" r="52" fill="var(--bg-card)" strokeWidth="2.4" />
            <circle cx="136" cy="100" r="39" strokeOpacity="0.35" />

            {/* Stylized meal arrangement: top-left entree ellipse, right grain scoop, bottom-left herb leaf */}
            <rect
              x="105"
              y="74"
              width="32"
              height="22"
              rx="11"
              fill="var(--accent-soft)"
              stroke="var(--accent-solid)"
              strokeWidth="2"
            />
            <line x1="113" y1="82" x2="127" y2="82" stroke="var(--accent-solid)" strokeWidth="1.8" strokeOpacity="0.7" />
            <line x1="115" y1="88" x2="129" y2="88" stroke="var(--accent-solid)" strokeWidth="1.8" strokeOpacity="0.55" />

            <circle cx="150" cy="108" r="16" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2" />
            <line x1="143" y1="104" x2="155" y2="104" strokeOpacity="0.4" strokeWidth="1.8" />
            <line x1="144" y1="111" x2="156" y2="111" strokeOpacity="0.4" strokeWidth="1.8" />

            <path
              d="M110 120 C110 109, 121 106, 128 112 C126 122, 118 126, 110 120 Z"
              fill="currentColor"
              fillOpacity="0.18"
              stroke="currentColor"
              strokeWidth="1.8"
            />

            {/* Side reference lookup tag */}
            <line x1="202" y1="88" x2="220" y2="88" stroke="var(--accent-solid)" strokeWidth="2" strokeDasharray="3 3" />
            <path d="M224 68 H274 V116 H224 L214 92 Z" fill="currentColor" fillOpacity="0.12" stroke="none" />
            <path d="M220 64 H270 V112 H220 L210 88 Z" fill="var(--bg-card)" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <circle cx="222" cy="88" r="3.5" fill="var(--accent-solid)" stroke="none" />
            <line x1="234" y1="82" x2="260" y2="82" strokeWidth="2.4" />
            <line x1="234" y1="96" x2="254" y2="96" strokeOpacity="0.5" />
          </g>
        </svg>
      );

    case 'event-platform':
      // Horizontal perforated admission ticket with calendar glyph and registration stub (distinct from vertical receipt)
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Hard shadow */}
            <path
              d="M42 54 H210 A8 8 0 0 0 226 54 H286 V90 A12 12 0 0 0 286 114 V154 H226 A8 8 0 0 0 210 154 H42 V114 A12 12 0 0 0 42 90 Z"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            {/* Horizontal notched ticket body */}
            <path
              d="M36 48 H204 A8 8 0 0 0 220 48 H280 V84 A12 12 0 0 0 280 108 V148 H220 A8 8 0 0 0 204 148 H36 V108 A12 12 0 0 0 36 84 Z"
              fill="var(--bg-card)"
              strokeWidth="2.4"
            />

            {/* Perforation divider */}
            <line x1="212" y1="60" x2="212" y2="136" strokeOpacity="0.5" strokeDasharray="5 5" />

            {/* Calendar glyph on main ticket body */}
            <rect x="60" y="72" width="52" height="52" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2" />
            <rect x="60" y="72" width="52" height="14" fill="var(--accent-solid)" stroke="currentColor" strokeWidth="1.8" />
            <line x1="74" y1="64" x2="74" y2="75" strokeWidth="2.8" />
            <line x1="98" y1="64" x2="98" y2="75" strokeWidth="2.8" />
            {/* Minimal calendar grid dots (no fake dates) */}
            <rect x="70" y="96" width="6" height="6" fill="currentColor" fillOpacity="0.45" stroke="none" />
            <rect x="83" y="96" width="6" height="6" fill="var(--accent-solid)" stroke="none" />
            <rect x="96" y="96" width="6" height="6" fill="currentColor" fillOpacity="0.45" stroke="none" />
            <rect x="70" y="109" width="6" height="6" fill="currentColor" fillOpacity="0.45" stroke="none" />
            <rect x="83" y="109" width="6" height="6" fill="currentColor" fillOpacity="0.45" stroke="none" />

            {/* Event title/details abstract bars */}
            <line x1="128" y1="82" x2="192" y2="82" strokeWidth="3" />
            <line x1="128" y1="98" x2="180" y2="98" strokeOpacity="0.6" />
            <line x1="128" y1="112" x2="168" y2="112" strokeOpacity="0.4" />

            {/* Registration stub (no QR, no fake payment text) */}
            <circle cx="248" cy="82" r="10" fill="var(--accent-soft)" stroke="var(--accent-solid)" strokeWidth="2" />
            <path d="M243 82 L247 86 L254 78" stroke="var(--accent-solid)" strokeWidth="2.2" />
            <line x1="228" y1="108" x2="266" y2="108" strokeOpacity="0.65" />
            <line x1="234" y1="120" x2="260" y2="120" strokeOpacity="0.4" />
          </g>
        </svg>
      );

    case 'supply-chain':
      // Three offset report sheets with a simple bar chart and illustrative region markers on the top sheet
      return (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full pointer-events-none select-none"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter">
            {/* Rear sheet 3 (furthest offset) */}
            <rect x="84" y="22" width="184" height="114" fill="var(--bg-surface)" strokeOpacity="0.45" />
            {/* Middle sheet 2 */}
            <rect x="68" y="38" width="184" height="114" fill="var(--bg-card)" strokeOpacity="0.7" />

            {/* Hard shadow behind top sheet */}
            <rect x="58" y="60" width="184" height="114" fill="currentColor" fillOpacity="0.12" stroke="none" />
            {/* Top primary report sheet */}
            <rect x="52" y="54" width="184" height="114" fill="var(--bg-card)" strokeWidth="2.4" />

            {/* Simple sheet header bar */}
            <line x1="68" y1="72" x2="128" y2="72" strokeWidth="3" />
            <line x1="68" y1="82" x2="220" y2="82" strokeOpacity="0.25" />

            {/* Simple illustrative bar chart (left) */}
            <line x1="68" y1="146" x2="146" y2="146" strokeOpacity="0.5" />
            <rect x="74" y="122" width="14" height="24" fill="currentColor" fillOpacity="0.35" stroke="none" />
            <rect x="94" y="108" width="14" height="38" fill="var(--accent-solid)" stroke="none" />
            <rect x="114" y="116" width="14" height="30" fill="currentColor" fillOpacity="0.55" stroke="none" />
            <rect x="134" y="96" width="14" height="50" fill="var(--accent-solid)" fillOpacity="0.85" stroke="none" />

            {/* Divider & illustrative region markers (right) */}
            <line x1="160" y1="92" x2="160" y2="150" strokeOpacity="0.25" />
            <path d="M178 106 C192 98, 206 110, 212 126" strokeOpacity="0.35" strokeDasharray="3 3" />
            <path d="M178 136 C194 142, 204 134, 212 126" strokeOpacity="0.35" strokeDasharray="3 3" />
            <circle cx="178" cy="106" r="6" fill="var(--accent-solid)" stroke="var(--bg-card)" strokeWidth="1.5" />
            <circle cx="212" cy="126" r="6" fill="var(--bg-card)" stroke="currentColor" strokeWidth="2" />
            <circle cx="178" cy="136" r="5" fill="var(--bg-card)" stroke="var(--accent-solid)" strokeWidth="2" />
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
          <g fill="none" stroke="currentColor" strokeWidth="2.2">
            <rect x="48" y="46" width="96" height="112" fill="var(--bg-card)" />
            <line x1="64" y1="70" x2="128" y2="70" strokeOpacity="0.6" />
            <line x1="64" y1="90" x2="120" y2="90" strokeOpacity="0.4" />
            <rect x="64" y="110" width="44" height="24" fill="var(--accent-soft)" stroke="var(--accent-solid)" />
            <path d="M144 102 H190" stroke="var(--accent-solid)" strokeDasharray="4 3" />
            <rect x="190" y="62" width="84" height="80" fill="var(--bg-card)" stroke="var(--accent-solid)" />
            <circle cx="232" cy="102" r="18" strokeOpacity="0.5" />
            <circle cx="232" cy="102" r="6" fill="var(--accent-solid)" stroke="none" />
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
