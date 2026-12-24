import React, { useId, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  COGNITIVE_COUNTEREXAMPLE,
  COGNITIVE_SAMPLES,
  COGNITIVE_SOURCE_LINKS,
  type CognitiveSampleId,
  DEFAULT_CLASSIFIER_LABEL,
  DEFAULT_CLASSIFIER_SCORE_HUNDREDTHS,
  analyzeWordingRule,
  formatHundredths,
  splitHighlightedSpans,
} from '../utils/cognitiveCaseStudy';

const STARTING_SCORE_TEXT = formatHundredths(DEFAULT_CLASSIFIER_SCORE_HUNDREDTHS);

export const CognitiveCaseStudy: React.FC = () => {
  const [selectedId, setSelectedId] = useState<CognitiveSampleId>('direct');
  const [isCounterexampleOpen, setIsCounterexampleOpen] = useState<boolean>(false);

  const headingId = useId();
  const groupLabelId = useId();

  const activeSample =
    COGNITIVE_SAMPLES.find((sample) => sample.id === selectedId) ??
    COGNITIVE_SAMPLES[0];

  const analysis = useMemo(
    () =>
      analyzeWordingRule(
        activeSample.text,
        DEFAULT_CLASSIFIER_LABEL,
        DEFAULT_CLASSIFIER_SCORE_HUNDREDTHS
      ),
    [activeSample.text]
  );

  const highlight = useMemo(
    () => splitHighlightedSpans(activeSample.text),
    [activeSample.text]
  );

  const counterexampleAnalysis = useMemo(
    () =>
      analyzeWordingRule(
        COGNITIVE_COUNTEREXAMPLE,
        DEFAULT_CLASSIFIER_LABEL,
        DEFAULT_CLASSIFIER_SCORE_HUNDREDTHS
      ),
    []
  );

  const counterexampleHighlight = useMemo(
    () => splitHighlightedSpans(COGNITIVE_COUNTEREXAMPLE),
    []
  );

  const cueLabel =
    analysis.uniqueCueCount === 1 ? '1 unique cue' : `${analysis.uniqueCueCount} unique cues`;

  const statusAnnouncement = `${activeSample.label}: ${cueLabel}, prompt label ${analysis.adjustedLabel}, adjusted score ${analysis.adjustedScoreFormatted}.`;

  return (
    <section
      aria-labelledby={headingId}
      data-cognitive-case-study="true"
      data-cognitive-sample={activeSample.id}
      className="@container border-t-2 border-[var(--border-color)] pt-5 sm:pt-6"
    >
      <div className="grid grid-cols-1 @[680px]:grid-cols-[minmax(0,0.82fr)_minmax(0,1.38fr)] gap-5 @[680px]:gap-7 items-start">
        {/* Left editorial column */}
        <div className="space-y-3 min-w-0">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Engineering case study
          </div>

          <h3
            id={headingId}
            className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-main)] leading-tight"
          >
            What changes when you add &lsquo;maybe&rsquo;?
          </h3>

          <p className="text-sm text-[var(--text-main)] leading-relaxed">
            The chatbot starts with a classifier label and score. A short list
            of phrases can change what the response model sees.
          </p>

          <p className="text-sm font-semibold text-[var(--text-main)] leading-relaxed border-l-2 border-[var(--accent-solid)] pl-3">
            The rule is easy to inspect, but the same phrase can mean different
            things in different sentences.
          </p>

          <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug pt-0.5">
            This walkthrough isolates the wording rule in{' '}
            <code className="text-[var(--text-main)]">modules/cognitive.py</code>.
            It does not measure actual speaker confidence, diagnose a condition
            or guarantee different replies.
          </p>
        </div>

        {/* Right interactive wording comparison */}
        <div className="min-w-0 space-y-3.5 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 sm:p-5 rounded-xs">
          <div className="flex flex-col gap-0.5 border-b border-[var(--border-color)]/25 pb-2.5">
            <span
              id={groupLabelId}
              className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)]"
            >
              Illustrative classifier output &middot; {DEFAULT_CLASSIFIER_LABEL} &middot; {STARTING_SCORE_TEXT}
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Held constant to isolate the wording rule. No model runs here.
            </span>
          </div>

          {/* Three mutually exclusive wording samples */}
          <div
            role="group"
            aria-labelledby={groupLabelId}
            className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2"
          >
            {COGNITIVE_SAMPLES.map((sample) => {
              const isActive = sample.id === activeSample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedId(sample.id)}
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
                  <span className="whitespace-nowrap">{sample.label}</span>
                </button>
              );
            })}
          </div>

          {/* Single polite announcement per selection */}
          <div role="status" aria-live="polite" className="sr-only">
            {statusAnnouncement}
          </div>

          {/* Focal sentence with safe React text and <mark> phrase highlighting */}
          <div
            data-cognitive-sentence="true"
            className="p-4 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] rounded-xs space-y-2.5"
          >
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Sample sentence
            </div>

            <p className="text-base sm:text-lg font-bold text-[var(--text-main)] leading-snug break-words">
              {highlight.segments.map((segment, index) =>
                segment.isMatch ? (
                  <mark
                    key={index}
                    data-cognitive-mark="true"
                    className="bg-[var(--accent-soft)] text-[var(--text-main)] border-b-2 border-[var(--accent-solid)] px-1 py-0.5 rounded-xs font-extrabold"
                  >
                    {segment.text}
                  </mark>
                ) : (
                  <React.Fragment key={index}>{segment.text}</React.Fragment>
                )
              )}
            </p>

            <div className="pt-2 border-t border-[var(--border-color)]/20 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[var(--text-muted)]">
              <span className="font-bold text-[var(--text-main)]" data-cognitive-cue-count={analysis.uniqueCueCount}>
                {cueLabel}
              </span>
              {analysis.matchedPhrases.length === 0 ? (
                <span>&middot; No listed wording cues found</span>
              ) : (
                <span>
                  &middot; Matched:{' '}
                  {analysis.matchedPhrases
                    .map((phrase) => `“${phrase}”`)
                    .join(', ')}
                </span>
              )}
            </div>
          </div>

          {/* Side-by-side comparison: Example classifier output vs Sent to the prompt */}
          <div className="grid grid-cols-1 @[460px]:grid-cols-2 gap-2.5">
            <div
              data-cognitive-card="classifier"
              className="p-3 bg-[var(--bg-card)]/70 border border-[var(--border-color)]/35 rounded-xs space-y-1.5 min-w-0"
            >
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Example classifier output
              </div>
              <div className="flex items-baseline justify-between gap-2 font-mono text-xs">
                <span className="text-[var(--text-muted)]">Label</span>
                <span className="font-bold text-[var(--text-main)]">
                  {analysis.startingLabel}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 font-mono text-xs">
                <span className="text-[var(--text-muted)]">Score</span>
                <span className="font-bold text-[var(--text-main)] tabular-nums">
                  {analysis.startingScoreFormatted}
                </span>
              </div>
            </div>

            <div
              data-cognitive-card="prompt"
              className="p-3 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] rounded-xs space-y-1.5 min-w-0"
            >
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                Sent to the prompt
              </div>
              <div className="flex items-start justify-between gap-2 font-mono text-xs">
                <span className="text-[var(--text-muted)] whitespace-nowrap">Prompt label</span>
                <span
                  data-cognitive-prompt-label="true"
                  className="font-bold text-[var(--text-main)] text-right leading-tight"
                >
                  {analysis.adjustedLabel}
                  {analysis.labelChanged && (
                    <span className="block text-[10px] font-normal text-[var(--text-muted)]">
                      (changed)
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 font-mono text-xs">
                <span className="text-[var(--text-muted)]">Adjusted score</span>
                <span
                  data-cognitive-adjusted-score="true"
                  className="font-bold text-[var(--text-main)] tabular-nums"
                >
                  {analysis.adjustedScoreFormatted}
                </span>
              </div>
            </div>
          </div>

          {/* Readable arithmetic and prompt template summary */}
          <div className="space-y-1.5 pt-0.5">
            <div
              data-cognitive-arithmetic="true"
              className="p-2.5 bg-[var(--bg-card)] border border-[var(--border-color)]/35 rounded-xs font-mono text-xs text-[var(--text-main)] flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 tabular-nums"
            >
              <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">
                Score calculation
              </span>
              <span className="font-bold break-words">
                {analysis.arithmeticText}
              </span>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              <code className="font-mono text-[var(--text-main)]">
                build_prompt
              </code>{' '}
              inserts the original sentence, prompt label and adjusted score,
              and requests <strong className="text-[var(--text-main)]">Advice</strong>,{' '}
              <strong className="text-[var(--text-main)]">Reasoning</strong> and{' '}
              <strong className="text-[var(--text-main)]">Question</strong>.
            </p>
          </div>

          {/* Native counterexample disclosure */}
          <details
            open={isCounterexampleOpen}
            onToggle={(e) => setIsCounterexampleOpen(e.currentTarget.open)}
            data-cognitive-details="true"
            className="border border-[var(--border-color)]/45 bg-[var(--bg-card)] rounded-xs"
          >
            <summary className="flex items-center justify-between gap-2 px-3 py-2.5 min-h-[42px] font-mono text-xs font-bold text-[var(--text-main)] cursor-pointer select-none hover:bg-[var(--bg-surface)]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] list-none [&::-webkit-details-marker]:hidden">
              <span>Where can the rule go wrong?</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-[var(--accent-text)] transition-transform duration-150 motion-reduce:transition-none ${
                  isCounterexampleOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </summary>

            <div className="px-3 pb-3 pt-2 border-t border-[var(--border-color)]/25 space-y-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
              <div className="p-2.5 bg-[var(--bg-surface)] border border-[var(--border-color)]/30 rounded-xs space-y-1">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Repeated-cue counterexample
                </span>
                <p className="text-xs font-bold text-[var(--text-main)] break-words">
                  {counterexampleHighlight.segments.map((segment, index) =>
                    segment.isMatch ? (
                      <mark
                        key={index}
                        className="bg-[var(--accent-soft)] text-[var(--text-main)] border-b border-[var(--accent-solid)] px-0.5 rounded-xs"
                      >
                        {segment.text}
                      </mark>
                    ) : (
                      <React.Fragment key={index}>{segment.text}</React.Fragment>
                    )
                  )}
                </p>
                <p className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  {counterexampleHighlight.occurrenceCount} occurrences &rarr;{' '}
                  {counterexampleAnalysis.uniqueCueCount} unique match &rarr;{' '}
                  {counterexampleAnalysis.arithmeticText}
                </p>
              </div>

              <p className="text-[var(--text-main)]">
                Because the rule checks plain lowercase substrings without word
                boundaries or stemming, a repeated cue counts only once—while a
                sentence merely quoting the word &lsquo;maybe&rsquo; also
                matches. The adjusted score is a prompt heuristic and does not
                establish a person&rsquo;s state of mind.
              </p>

              <p>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)] mr-1.5">
                  Proposed improvement (not implemented)
                </span>
                Test the cue list on quoted phrases and embedded substrings
                before expanding it.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5">
                <a
                  href={COGNITIVE_SOURCE_LINKS.modelSetup.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-link-role="case_study_source"
                  className="inline-flex items-center gap-1 min-h-[36px] font-mono text-[11px] font-bold text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                >
                  <span>{COGNITIVE_SOURCE_LINKS.modelSetup.label}</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={COGNITIVE_SOURCE_LINKS.generationFallback.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-link-role="case_study_source"
                  className="inline-flex items-center gap-1 min-h-[36px] font-mono text-[11px] font-bold text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                >
                  <span>{COGNITIVE_SOURCE_LINKS.generationFallback.label}</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </details>

          {/* Pinned source links */}
          <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={COGNITIVE_SOURCE_LINKS.wordingRule.url}
              target="_blank"
              rel="noopener noreferrer"
              data-link-role="case_study_source"
              className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-xs font-bold text-[var(--accent-text)] underline decoration-2 underline-offset-4 hover:text-[var(--text-main)] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
            >
              <span>{COGNITIVE_SOURCE_LINKS.wordingRule.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={COGNITIVE_SOURCE_LINKS.promptTemplate.url}
              target="_blank"
              rel="noopener noreferrer"
              data-link-role="case_study_source"
              className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-xs font-bold text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-main)] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
            >
              <span>{COGNITIVE_SOURCE_LINKS.promptTemplate.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Distinct purpose note separating Python wording rule from portfolio timing simulator */}
      <p className="mt-5 pt-3.5 border-t border-[var(--border-color)]/30 font-mono text-[11px] text-[var(--text-muted)] leading-relaxed">
        Note: This walkthrough explains the Python text rule from the source
        code. The interactive simulator below includes a separate simulated
        keystroke pause slider for portfolio illustration; the linked Python
        rule checks only the four text substrings.
      </p>
    </section>
  );
};
