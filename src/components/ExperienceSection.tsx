import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
} from 'lucide-react';
import { CERTIFICATIONS, EDUCATION, PROJECTS } from '../data/portfolioData';
import { ProjectItem } from '../types/portfolio';
import { useLayout } from '../context/LayoutContext';
import {
  INITIAL_EXPANDED_MILESTONE_ID,
  JourneyMilestoneId,
  resolveJourneyMilestones,
} from '../utils/engineeringJourney';
import {
  ISSUER_LINK_CLARIFICATION,
  formatCredentialCountSummary,
  getCredentialClassificationLabel,
  getCredentialEvidenceLabel,
  getCredentialIssuerLinkAriaLabel,
  getSafeCredentialIssuerUrl,
} from '../utils/credentials';

interface ExperienceSectionProps {
  onOpenProject?: (project: ProjectItem) => void;
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ onOpenProject }) => {
  const [expandedId, setExpandedId] = useState<JourneyMilestoneId | null>(
    INITIAL_EXPANDED_MILESTONE_ID
  );
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { density } = useLayout();
  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const journeyHeadingId = `${baseId}-journey-heading`;
  const educationHeadingId = `${baseId}-education-heading`;
  const credentialsHeadingId = `${baseId}-credentials-heading`;

  const triggerRefs = useRef<Map<JourneyMilestoneId, HTMLButtonElement | null>>(new Map());
  const pendingAnchorRef = useRef<{ id: JourneyMilestoneId; beforeTop: number } | null>(null);

  const { milestones } = useMemo(() => resolveJourneyMilestones(PROJECTS), []);

  const sectionPadClass =
    density === 'compact'
      ? 'py-12 sm:py-16'
      : density === 'spacious'
      ? 'py-16 sm:py-28'
      : 'py-14 sm:py-24';

  const rowPadClass =
    density === 'compact'
      ? 'py-3.5 sm:py-4'
      : density === 'spacious'
      ? 'py-5 sm:py-6'
      : 'py-4 sm:py-5';

  const handleToggle = (id: JourneyMilestoneId) => {
    const triggerEl = triggerRefs.current.get(id);
    if (triggerEl && typeof window !== 'undefined') {
      pendingAnchorRef.current = {
        id,
        beforeTop: triggerEl.getBoundingClientRect().top,
      };
    } else {
      pendingAnchorRef.current = null;
    }
    setExpandedId((prev) => (prev === id ? null : id));
  };

  useLayoutEffect(() => {
    const pending = pendingAnchorRef.current;
    pendingAnchorRef.current = null;
    if (!pending || typeof window === 'undefined') return;

    const triggerEl = triggerRefs.current.get(pending.id);
    if (!triggerEl) return;

    const headerOffset = window.innerWidth < 640 ? 56 : 64;
    const safeMinTop = headerOffset + 12;
    const afterTop = triggerEl.getBoundingClientRect().top;

    // Only adjust if closing a taller previous item pulled this heading upward
    // or pushed it behind the sticky header.
    if (afterTop < safeMinTop) {
      window.scrollBy({ top: afterTop - safeMinTop, behavior: 'auto' });
    } else if (afterTop < pending.beforeTop - 32) {
      const targetTop = Math.max(safeMinTop, Math.min(pending.beforeTop, window.innerHeight - 120));
      const delta = afterTop - targetTop;
      if (Math.abs(delta) > 4) {
        window.scrollBy({ top: delta, behavior: 'auto' });
      }
    }
  }, [expandedId]);

  const handleJumpToCredentials = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('credentials');
    if (!target) return;
    e.preventDefault();
    window.dispatchEvent(new Event('portfolio-cancel-scroll-align'));
    const headerOffset = window.innerWidth < 640 ? 56 : 64;
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset - 16);
    window.scrollTo({
      top,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
    if (window.location.hash !== '#credentials') {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#credentials`);
    }
  };

  const transitionClass = shouldReduceMotion ? '' : 'transition-colors duration-150';

  return (
    <section
      aria-labelledby={headingId}
      className={`${sectionPadClass} border-t border-[var(--border-color)] bg-[var(--bg-canvas)]`}
    >
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2 border-[var(--border-color)] mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-mono font-semibold uppercase tracking-wider bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] mb-3">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>04 — Path &amp; Education</span>
            </div>
            <h2
              id={headingId}
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-[var(--text-main)]"
            >
              Engineering journey
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[var(--text-muted)] font-medium leading-relaxed">
            My path from programming fundamentals to building AI applications, with the projects behind each milestone.
          </p>
        </div>

        {/* 1. Editorial Engineering Journey Timeline */}
        <div className="@container mb-16">
          <div className="flex flex-col @[420px]:flex-row @[420px]:items-baseline justify-between gap-2 @[420px]:gap-4 mb-6">
            <div>
              <h3
                id={journeyHeadingId}
                className="text-sm font-mono font-bold uppercase tracking-wider text-[var(--text-main)]"
              >
                Timeline
              </h3>
              <div className="w-10 h-0.5 bg-[var(--accent)] mt-2" aria-hidden="true" />
            </div>
            <span className="text-[11px] font-mono text-[var(--text-muted)] whitespace-nowrap">
              {milestones.length} dated stages · 10 mapped builds
            </span>
          </div>

          <ol
            aria-labelledby={journeyHeadingId}
            className="w-full"
          >
            {milestones.map((milestone, index) => {
              const isExpanded = expandedId === milestone.id;
              const isFirst = index === 0;
              const isLast = index === milestones.length - 1;
              const triggerId = `${baseId}-trigger-${milestone.id}`;
              const panelId = `${baseId}-panel-${milestone.id}`;

              return (
                <li
                  key={milestone.id}
                  data-milestone-id={milestone.id}
                  className="grid grid-cols-1 @[720px]:grid-cols-[8.5rem_1.75rem_minmax(0,1fr)] items-stretch"
                >
                  {/* Wide-screen Date Rail */}
                  <div
                    className="hidden @[720px]:flex flex-col items-end text-right pr-3 pt-5"
                    aria-hidden="true"
                  >
                    <span className="font-mono text-sm font-bold tabular-nums tracking-wide text-[var(--text-main)]">
                      {milestone.period}
                    </span>
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-text)] mt-1">
                      {milestone.typeLabel}
                    </span>
                  </div>

                  {/* Wide-screen Vertical Rule & Geometric Marker (no negative positioning) */}
                  <div
                    className="hidden @[720px]:flex flex-col items-center shrink-0"
                    aria-hidden="true"
                  >
                    <div
                      className={`w-[2px] h-5 shrink-0 ${
                        isFirst
                          ? 'bg-transparent'
                          : 'bg-[var(--border-color)]/25 dark:bg-[var(--border-color)]/70'
                      }`}
                    />
                    <span
                      data-timeline-marker={milestone.id}
                      className={`w-3.5 h-3.5 shrink-0 border-2 ${transitionClass} ${
                        isExpanded
                          ? 'bg-[var(--accent)] border-[var(--border-color)] shadow-[2px_2px_0px_var(--border-color)]'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-color)]/55 dark:border-[var(--border-color)]'
                      }`}
                    />
                    <div
                      className={`w-[2px] flex-1 ${
                        isLast
                          ? 'bg-transparent'
                          : 'bg-[var(--border-color)]/25 dark:bg-[var(--border-color)]/70'
                      }`}
                    />
                  </div>

                  {/* Content Column */}
                  <div
                    className={`min-w-0 ${
                      isLast ? 'pb-0' : 'pb-3 @[720px]:pb-4'
                    } @[720px]:pl-3`}
                  >
                    <div
                      className={`${transitionClass} ${
                        isExpanded
                          ? 'bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_var(--border-color)]'
                          : 'border-b border-[var(--border-color)]/25 dark:border-[var(--border-color)]/70 hover:bg-[var(--bg-surface)]/55'
                      }`}
                    >
                      {/* Disclosure Trigger — real button, no nested interactive controls */}
                      <button
                        ref={(el) => {
                          triggerRefs.current.set(milestone.id, el);
                        }}
                        id={triggerId}
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() => handleToggle(milestone.id)}
                        className={`w-full text-left cursor-pointer scroll-mt-20 sm:scroll-mt-24 px-4 sm:px-5 ${rowPadClass} flex flex-col sm:flex-row sm:items-start justify-between gap-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]`}
                      >
                        <div className="min-w-0 flex-1">
                          {/* Narrow-container period & type stack */}
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-1.5 @[720px]:hidden">
                            <span className="font-mono text-xs font-bold tabular-nums tracking-wide text-[var(--text-main)]">
                              {milestone.period}
                            </span>
                            <span className="text-[var(--text-muted)] font-mono text-xs" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                              {milestone.typeLabel}
                            </span>
                          </div>

                          <h4 className="font-sans text-lg sm:text-xl font-bold tracking-tight text-[var(--text-main)] leading-snug break-words">
                            {milestone.title}
                          </h4>

                          <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-[68ch]">
                            {milestone.summary}
                          </p>
                        </div>

                        {/* Non-color state indicator */}
                        <span
                          className={`inline-flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-center min-h-[36px] px-2.5 py-1 border font-mono text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${transitionClass} ${
                            isExpanded
                              ? 'border-[var(--border-color)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                              : 'border-[var(--border-color)]/35 dark:border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)]'
                          }`}
                        >
                          <span>{isExpanded ? 'Hide' : 'Details'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {/* Expanded Region — conditionally rendered so hidden content stays out of tab order */}
                      {isExpanded && (
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          className="px-4 sm:px-5 pb-5 sm:pb-6 pt-4 border-t border-[var(--border-color)]/25 dark:border-[var(--border-color)]/70 space-y-5"
                        >
                          <p className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed max-w-[72ch]">
                            {milestone.detailLead}
                          </p>

                          {/* Concrete Engineering Decision(s) */}
                          {milestone.decisions.length > 0 && (
                            <div className="border-l-[3px] border-[var(--accent)] bg-[var(--bg-surface)]/70 px-3.5 py-2.5 space-y-1">
                              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                                Key engineering decision
                              </div>
                              {milestone.decisions.map((decision, idx) => (
                                <p
                                  key={idx}
                                  className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed"
                                >
                                  {decision}
                                </p>
                              ))}
                            </div>
                          )}

                          {/* Foundations List (no invented project actions) */}
                          {milestone.foundationPoints.length > 0 && (
                            <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-main)]">
                              {milestone.foundationPoints.map((point, idx) => (
                                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                                  <span
                                    className="w-1.5 h-1.5 bg-[var(--accent)] shrink-0 mt-2"
                                    aria-hidden="true"
                                  />
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {/* Mapped Canonical Projects */}
                          {milestone.projects.length > 0 && (
                            <div className="space-y-2.5">
                              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                {milestone.projects.length === 1
                                  ? 'Linked project'
                                  : `Linked projects (${milestone.projects.length})`}
                              </div>

                              <ul className="divide-y divide-[var(--border-color)]/20 dark:divide-[var(--border-color)]/60 border-t border-b border-[var(--border-color)]/20 dark:border-[var(--border-color)]/60">
                                {milestone.projects.map((entry) => (
                                  <li
                                    key={entry.project.id}
                                    className="py-3 flex flex-col @[640px]:flex-row @[640px]:items-center justify-between gap-3"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="font-sans text-sm sm:text-[15px] font-bold text-[var(--text-main)] leading-snug">
                                        {entry.project.title}
                                      </div>
                                      <p className="text-xs sm:text-[13px] text-[var(--text-muted)] leading-relaxed mt-0.5">
                                        {entry.summary}
                                      </p>
                                      {entry.note && (
                                        <p className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
                                          {entry.note}
                                        </p>
                                      )}
                                      {entry.externalUrl && entry.externalLabel && (
                                        <a
                                          href={entry.externalUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="mt-1.5 inline-flex items-center gap-1 text-xs font-mono font-bold text-[var(--accent-text)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                                        >
                                          <span>{entry.externalLabel}</span>
                                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                          <span className="sr-only"> (opens in a new tab)</span>
                                        </a>
                                      )}
                                    </div>

                                    {onOpenProject && (
                                      <button
                                        type="button"
                                        onClick={() => onOpenProject(entry.project)}
                                        aria-label={`View project — ${entry.project.title}`}
                                        className={`inline-flex items-center justify-center gap-1.5 shrink-0 self-start @[640px]:self-center min-h-[40px] px-3 py-1.5 bg-[var(--bg-surface)] hover:bg-[var(--accent)] hover:text-white border border-[var(--border-color)] font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--text-main)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${transitionClass}`}
                                      >
                                        <span>View project</span>
                                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                      </button>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Restrained Technologies Summary */}
                          <div className="pt-1 flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
                              Stack:
                            </span>
                            {milestone.technologies.map((tech) => (
                              <span
                                key={tech}
                                className="text-[11px] font-mono px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-color)]/35 dark:border-[var(--border-color)] text-[var(--text-main)]"
                              >
                                {tech}
                              </span>
                            ))}
                            {milestone.additionalTechNote && (
                              <span className="text-[11px] font-mono text-[var(--text-muted)] leading-relaxed">
                                {milestone.additionalTechNote}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Compact Undated Reference — strictly outside the dated <ol> timeline */}
          <div className="mt-7 pt-4 border-t border-dashed border-[var(--border-color)]/35 dark:border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-2">
                Undated
              </span>
              <span className="font-sans text-sm font-bold text-[var(--text-main)]">
                Courses and certification
              </span>
              <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                Anthropic course completions and the owner-reported MongoDB Associate Developer certification are listed separately below without public issue dates.
              </p>
            </div>
            <a
              href="#credentials"
              onClick={handleJumpToCredentials}
              className="inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center min-h-[38px] px-3 py-1.5 border border-[var(--border-color)]/45 dark:border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>View courses &amp; certification</span>
              <ArrowDown className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 2. Academic Transcript — Education */}
        <div id="education" className="@container mb-16 scroll-mt-20 sm:scroll-mt-24">
          <div className="mb-5">
            <h3
              id={educationHeadingId}
              className="text-sm font-mono font-bold uppercase tracking-wider text-[var(--text-main)]"
            >
              Education
            </h3>
            <div className="w-10 h-0.5 bg-[var(--accent)] mt-2" aria-hidden="true" />
          </div>

          <ol
            aria-labelledby={educationHeadingId}
            className="w-full border-t border-b border-[var(--border-color)]/25 dark:border-[var(--border-color)] divide-y divide-[var(--border-color)]/25 dark:divide-[var(--border-color)]"
          >
            {EDUCATION.map((entry) => (
              <li
                key={entry.period}
                className={
                  entry.isLatest
                    ? 'pt-5 pb-6 @[640px]:pt-6 @[640px]:pb-7 border-l-[3px] border-l-[var(--accent)] pl-4 bg-[var(--bg-card)]/40 pr-3'
                    : 'py-4 @[640px]:py-5 pl-[19px] pr-3'
                }
              >
                <div className="grid grid-cols-[1fr_auto] @[640px]:grid-cols-[8.5rem_minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1.5 @[640px]:gap-x-8 @[640px]:gap-y-1">
                  <span className="col-start-1 row-start-1 font-mono text-xs sm:text-[13px] font-semibold tabular-nums tracking-wide text-[var(--text-muted)]">
                    {entry.period}
                  </span>

                  <div className="col-span-2 col-start-1 row-start-2 @[640px]:col-span-1 @[640px]:col-start-2 @[640px]:row-start-1 min-w-0">
                    <h4
                      className={`font-sans tracking-tight text-[var(--text-main)] leading-snug ${
                        entry.isLatest
                          ? 'text-base sm:text-lg font-extrabold'
                          : 'text-[15px] sm:text-base font-bold'
                      }`}
                    >
                      {entry.qualification}
                    </h4>
                    <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      {entry.institution}
                    </p>
                  </div>

                  <span className="col-start-2 row-start-1 justify-self-end @[640px]:col-start-3 @[640px]:row-start-1 font-mono text-xs sm:text-[13px] font-bold tabular-nums text-right text-[var(--text-main)] whitespace-nowrap">
                    {entry.result}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* 3. Courses & Certification — Editorial Layout */}
        <div id="credentials" className="@container scroll-mt-20 sm:scroll-mt-24">
          {(() => {
            const countSummary = formatCredentialCountSummary(CERTIFICATIONS);
            const courseItems = CERTIFICATIONS.filter((cert) => cert.kind === 'course');
            const certificationItems = CERTIFICATIONS.filter((cert) => cert.kind === 'certification');
            const cardPadClass =
              density === 'compact'
                ? 'p-4 sm:p-5'
                : density === 'spacious'
                ? 'p-6 sm:p-7'
                : 'p-5 sm:p-6';

            const renderTopicsDisclosure = (cert: (typeof CERTIFICATIONS)[number]) => {
              if (!cert.skillsLearned || cert.skillsLearned.length === 0) return null;
              return (
                <details className="group border-t border-[var(--border-color)]/25 dark:border-[var(--border-color)]/60 pt-2">
                  <summary
                    aria-label={`Topics covered for ${cert.title}`}
                    className="list-none [&::-webkit-details-marker]:hidden cursor-pointer select-none min-h-[40px] py-1.5 flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)] hover:text-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>Topics covered ({cert.skillsLearned.length})</span>
                    <span className="inline-flex items-center gap-1 shrink-0 text-[10px] text-[var(--text-muted)]">
                      <span className="group-open:hidden">Show</span>
                      <span className="hidden group-open:inline">Hide</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 shrink-0 ${
                          shouldReduceMotion ? '' : 'transition-transform duration-150'
                        } group-open:rotate-180 motion-reduce:transition-none`}
                        aria-hidden="true"
                      />
                    </span>
                  </summary>
                  <ul className="mt-2 pb-1 space-y-1.5 text-xs text-[var(--text-main)]">
                    {cert.skillsLearned.map((topic) => (
                      <li key={topic} className="flex items-start gap-2 leading-relaxed">
                        <span
                          className="w-1.5 h-1.5 bg-[var(--accent)] shrink-0 mt-1.5"
                          aria-hidden="true"
                        />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            };

            const renderEvidenceAndLink = (cert: (typeof CERTIFICATIONS)[number]) => {
              const safeUrl = getSafeCredentialIssuerUrl(cert.credentialUrl);
              const evidenceText = getCredentialEvidenceLabel(cert.kind);
              const linkLabel = cert.credentialUrlLabel || 'Visit issuer';

              return (
                <div className="pt-3 border-t border-[var(--border-color)]/25 dark:border-[var(--border-color)]/60 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <span className="font-mono text-xs font-medium text-[var(--text-main)]">
                    {evidenceText}
                  </span>
                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={getCredentialIssuerLinkAriaLabel(cert)}
                      className="inline-flex items-center gap-1 min-h-[36px] py-1 font-mono text-xs font-bold text-[var(--accent-text)] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span>{linkLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>
              );
            };

            return (
              <>
                <div className="mb-5 space-y-2">
                  <div className="flex flex-col @[480px]:flex-row @[480px]:items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                      <h3
                        id={credentialsHeadingId}
                        className="text-sm font-mono font-bold uppercase tracking-wider text-[var(--text-main)]"
                      >
                        Courses &amp; certification
                      </h3>
                    </div>
                    {countSummary && (
                      <span className="text-[11px] font-mono text-[var(--text-muted)] whitespace-nowrap">
                        {countSummary}
                      </span>
                    )}
                  </div>
                  <div className="w-10 h-0.5 bg-[var(--accent)]" aria-hidden="true" />
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
                    {ISSUER_LINK_CLARIFICATION}
                  </p>
                </div>

                <div className="grid grid-cols-1 @[720px]:grid-cols-2 gap-4 sm:gap-5 items-stretch">
                  {/* Equally weighted course completion cards */}
                  {courseItems.map((cert) => (
                    <article
                      key={cert.id}
                      data-credential-id={cert.id}
                      data-credential-kind={cert.kind}
                      className={`${cardPadClass} bg-[var(--bg-card)] border-2 border-[var(--border-color)] flex flex-col justify-between gap-4 min-w-0`}
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]">
                            {cert.issuer}
                          </span>
                          <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-[var(--text-muted)]">
                            {getCredentialClassificationLabel(cert.kind)}
                          </span>
                        </div>

                        <h4 className="font-sans text-lg font-bold tracking-tight text-[var(--text-main)] leading-snug">
                          {cert.title}
                        </h4>

                        <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-[60ch]">
                          {cert.description}
                        </p>
                      </div>

                      <div className="space-y-3 mt-auto">
                        {renderEvidenceAndLink(cert)}
                        {renderTopicsDisclosure(cert)}
                      </div>
                    </article>
                  ))}

                  {/* Full-width certification row underneath */}
                  {certificationItems.map((cert) => (
                    <article
                      key={cert.id}
                      data-credential-id={cert.id}
                      data-credential-kind={cert.kind}
                      className={`@[720px]:col-span-2 ${cardPadClass} bg-[var(--bg-card)] border-2 border-[var(--border-color)] grid grid-cols-1 @[720px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 @[720px]:gap-8 items-start min-w-0`}
                    >
                      <div className="space-y-2.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]">
                            {cert.issuer}
                          </span>
                          <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-[var(--text-muted)]">
                            {getCredentialClassificationLabel(cert.kind)}
                          </span>
                        </div>

                        <h4 className="font-sans text-lg sm:text-xl font-bold tracking-tight text-[var(--text-main)] leading-snug">
                          {cert.title}
                        </h4>
                      </div>

                      <div className="space-y-3 min-w-0">
                        <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-[62ch]">
                          {cert.description}
                        </p>
                        {renderEvidenceAndLink(cert)}
                        {renderTopicsDisclosure(cert)}
                      </div>
                    </article>
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      </div>
    </section>
  );
};
