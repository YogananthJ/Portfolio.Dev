import React, { useId, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export type CaseStudyScenarioId = 'approved' | 'dismissed' | 'missing';

interface CaseStudyScenario {
  id: CaseStudyScenarioId;
  label: string;
  result: string;
  technicalDetail: React.ReactNode;
  sourceLabel: string;
  sourceUrl: string;
  lineRange: string;
}

const AUTOPILOT_BASE_URL =
  'https://github.com/YogananthJ/Restaurant_Nerve_Center/blob/298a03fcf28b9ec5fe7859e622596f68377fe3ef/src/routes/_authenticated/autopilot.tsx';

const CASE_STUDY_SCENARIOS: readonly CaseStudyScenario[] = [
  {
    id: 'approved',
    label: 'Approved',
    result: 'The dish is marked unavailable if the update succeeds.',
    technicalDetail: (
      <>
        The app finds the menu item by name and requests an update by ID with{' '}
        <code className="font-mono text-[12px] px-1 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-color)]/35 text-[var(--text-main)] rounded-[2px]">
          is_available
        </code>{' '}
        set to{' '}
        <code className="font-mono text-[12px] px-1 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-color)]/35 text-[var(--text-main)] rounded-[2px]">
          false
        </code>
        .
      </>
    ),
    sourceLabel: 'See the menu update on GitHub',
    sourceUrl: `${AUTOPILOT_BASE_URL}#L324-L334`,
    lineRange: 'autopilot.tsx · lines 324–334',
  },
  {
    id: 'dismissed',
    label: 'Dismissed',
    result: 'The suggestion disappears. Menu availability stays the same.',
    technicalDetail:
      'The app hides the suggestion in the current view without writing to the menu.',
    sourceLabel: 'See dismissal handling on GitHub',
    sourceUrl: `${AUTOPILOT_BASE_URL}#L385-L389`,
    lineRange: 'autopilot.tsx · lines 385–389',
  },
  {
    id: 'missing',
    label: 'Item missing',
    result: 'The app reports the missing dish and skips the update.',
    technicalDetail:
      'The name lookup failed before a database request could be sent.',
    sourceLabel: 'See the missing-item guard on GitHub',
    sourceUrl: `${AUTOPILOT_BASE_URL}#L324-L334`,
    lineRange: 'autopilot.tsx · lines 324–334',
  },
] as const;

export const RestaurantCaseStudy: React.FC = () => {
  const [selectedId, setSelectedId] = useState<CaseStudyScenarioId>('approved');
  const headingId = useId();
  const promptId = useId();

  const activeScenario =
    CASE_STUDY_SCENARIOS.find((s) => s.id === selectedId) ?? CASE_STUDY_SCENARIOS[0];

  return (
    <section
      aria-labelledby={headingId}
      data-restaurant-case-study="true"
      data-case-study-scenario={activeScenario.id}
      className="@container border-t-2 border-[var(--border-color)] pt-5 sm:pt-6"
    >
      <div className="grid grid-cols-1 @[680px]:grid-cols-[minmax(0,0.95fr)_minmax(0,1.2fr)] gap-5 @[680px]:gap-7 items-start">
        {/* Left editorial column: question, problem framing, and decision */}
        <div className="space-y-3 min-w-0">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Engineering case study
          </div>

          <h3
            id={headingId}
            className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-main)] leading-tight"
          >
            Who takes a dish off the menu?
          </h3>

          <p className="text-sm text-[var(--text-main)] leading-relaxed">
            A guest can order by QR code while the kitchen updates the menu. If a
            dish runs out, staff need a way to take it off sale without acting on
            every AI suggestion.
          </p>

          <p className="text-sm font-semibold text-[var(--text-main)] leading-relaxed border-l-2 border-[var(--accent-solid)] pl-3">
            Autopilot proposes the change. A staff member decides whether to apply
            it.
          </p>

          <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug pt-0.5">
            Suggested change · Mark{' '}
            <span className="text-[var(--text-main)] font-semibold">
              Wild Mushroom Risotto
            </span>{' '}
            unavailable
          </p>
        </div>

        {/* Right interactive scenario comparison */}
        <div className="min-w-0 space-y-3 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 sm:p-5 rounded-xs">
          <div className="flex flex-col gap-0.5 border-b border-[var(--border-color)]/25 pb-2.5">
            <span
              id={promptId}
              className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)]"
            >
              Compare the outcomes
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Illustrative example · No live restaurant changes
            </span>
          </div>

          {/* Three mutually exclusive explanatory scenario selectors */}
          <div
            role="group"
            aria-labelledby={promptId}
            className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2"
          >
            {CASE_STUDY_SCENARIOS.map((scenario) => {
              const isActive = scenario.id === activeScenario.id;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedId(scenario.id)}
                  className={`inline-flex items-center justify-start min-[420px]:justify-center gap-2 min-h-[44px] sm:min-h-[40px] px-3 py-2 font-mono text-xs font-bold border-2 rounded-xs transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    isActive
                      ? 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-main)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                      : 'bg-transparent border-[var(--border-color)]/35 text-[var(--text-muted)] hover:border-[var(--border-color)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]/60'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 shrink-0 rounded-none ${
                      isActive
                        ? 'bg-[var(--accent-solid)]'
                        : 'bg-transparent border border-current opacity-60'
                    }`}
                  />
                  <span className="whitespace-nowrap">{scenario.label}</span>
                </button>
              );
            })}
          </div>

          {/* Polite status announces only the changed result summary */}
          <div role="status" aria-live="polite" className="sr-only">
            {`${activeScenario.label}: ${activeScenario.result}`}
          </div>

          {/* Consistent single outcome panel */}
          <div
            data-case-study-outcome={activeScenario.id}
            className="pt-2 space-y-2.5 border-t border-[var(--border-color)]/25"
          >
            <p className="text-[15px] font-bold text-[var(--text-main)] leading-snug">
              {activeScenario.result}
            </p>

            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {activeScenario.technicalDetail}
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <a
                href={activeScenario.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-link-role="case_study_source"
                className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-xs font-bold text-[var(--accent-text)] underline decoration-2 underline-offset-4 hover:text-[var(--text-main)] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
              >
                <span>{activeScenario.sourceLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>

              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {activeScenario.lineRange}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grounded trade-off and clearly separated possible improvement */}
      <div className="mt-5 pt-4 border-t border-[var(--border-color)]/30 space-y-2 text-sm leading-relaxed">
        <p className="text-[var(--text-main)]">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-2">
            Trade-off
          </span>
          Staff review adds a step during a busy shift. It also lets the team
          reject a suggestion before it changes the menu.
        </p>

        <p className="text-[var(--text-muted)]">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)] mr-2">
            Next improvement
          </span>
          Pass a stable menu item ID with each recommendation so a renamed dish
          can still be identified.
        </p>
      </div>
    </section>
  );
};
