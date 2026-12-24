import React, { useId, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FileImage,
  FileVideo,
  MessageSquareText,
  Server,
} from 'lucide-react';

export type WildfireScenarioId = 'image' | 'video' | 'error';

interface WildfireScenario {
  id: WildfireScenarioId;
  label: string;
  inputTitle: string;
  inputDetail: string;
  routingTitle: string;
  routingDetail: string;
  routingHighlight: boolean;
  resultTitle: string;
  resultDetail: string;
  resultIsError: boolean;
  outcome: string;
  extraNote?: string;
  sourceLabel: string;
  sourceUrl: string;
  lineRange: string;
}

const WILDFIRE_COMMIT_BASE =
  'https://github.com/YogananthJ/Wildfire_Detection/blob/74ecc49699c874f58bd44658154ab5d226bf941f';

const FORM_SOURCE_URL = `${WILDFIRE_COMMIT_BASE}/templates/index.html#L469-L479`;
const ALERT_SOURCE_URL = `${WILDFIRE_COMMIT_BASE}/templates/index.html#L488-L509`;

const WILDFIRE_SCENARIOS: readonly WildfireScenario[] = [
  {
    id: 'image',
    label: 'Image',
    inputTitle: 'Example JPEG',
    inputDetail: 'Declared type: image/*',
    routingTitle: 'POST /upload',
    routingDetail: 'Image service · field "image"',
    routingHighlight: true,
    resultTitle: 'Message + image',
    resultDetail: 'Text reply with optional annotated JPEG',
    resultIsError: false,
    outcome:
      'Example reply includes a message and an annotated image. The page can show both.',
    extraNote:
      'Routing checks the declared MIME prefix rather than inspecting file contents.',
    sourceLabel: 'See image routing',
    sourceUrl: `${WILDFIRE_COMMIT_BASE}/app.py#L15-L29`,
    lineRange: 'app.py · lines 15–29',
  },
  {
    id: 'video',
    label: 'Video',
    inputTitle: 'Example MP4',
    inputDetail: 'Declared type: video/*',
    routingTitle: 'POST /upload',
    routingDetail: 'Video service · field "video"',
    routingHighlight: true,
    resultTitle: 'Message only',
    resultDetail: 'No annotated image in this example',
    resultIsError: false,
    outcome:
      'Example reply includes a message only. The page still shows it. A video request can also return an annotated image.',
    extraNote:
      'Routing checks the declared MIME prefix rather than inspecting file contents.',
    sourceLabel: 'See video routing',
    sourceUrl: `${WILDFIRE_COMMIT_BASE}/app.py#L21-L29`,
    lineRange: 'app.py · lines 21–29',
  },
  {
    id: 'error',
    label: 'Service error',
    inputTitle: 'Example valid JPEG',
    inputDetail: 'Declared type: image/*',
    routingTitle: 'Forwarding step',
    routingDetail: 'Inference request timed out',
    routingHighlight: false,
    resultTitle: 'Error · No result',
    resultDetail: 'Template renders error text without an image',
    resultIsError: true,
    outcome:
      'Flask renders an error message without an image. No detection result is available.',
    extraNote:
      'The source passes error text to the page template; it does not return HTTP 400 for this upstream failure.',
    sourceLabel: 'See error handling',
    sourceUrl: `${WILDFIRE_COMMIT_BASE}/app.py#L31-L41`,
    lineRange: 'app.py · lines 31–41',
  },
] as const;

export const WildfireCaseStudy: React.FC = () => {
  const [selectedId, setSelectedId] = useState<WildfireScenarioId>('image');
  const [isWordingOpen, setIsWordingOpen] = useState<boolean>(false);
  const headingId = useId();
  const groupLabelId = useId();

  const active =
    WILDFIRE_SCENARIOS.find((s) => s.id === selectedId) ?? WILDFIRE_SCENARIOS[0];

  const InputIcon = active.id === 'video' ? FileVideo : FileImage;

  return (
    <section
      aria-labelledby={headingId}
      data-wildfire-case-study="true"
      data-wildfire-scenario={active.id}
      className="@container border-t-2 border-[var(--border-color)] pt-5 sm:pt-6"
    >
      <div className="grid grid-cols-1 @[680px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] gap-5 @[680px]:gap-7 items-start">
        {/* Left editorial column: question, framing, and architectural decision */}
        <div className="space-y-3 min-w-0">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Engineering case study
          </div>

          <h3
            id={headingId}
            className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-main)] leading-tight"
          >
            What happens after you upload a file?
          </h3>

          <p className="text-sm text-[var(--text-main)] leading-relaxed">
            Flask checks the file type and sends it to an image or video
            service. The service returns a message and can also send back an
            annotated image.
          </p>

          <p className="text-sm font-semibold text-[var(--text-main)] leading-relaxed border-l-2 border-[var(--accent-solid)] pl-3">
            Keeping inference separate lets the web interface handle both file
            types. It also makes results dependent on the external service.
          </p>

          <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug pt-0.5">
            Missing or unsupported uploads are rejected with HTTP 400 before
            forwarding. Upstream timeouts render error text in the template.
          </p>
        </div>

        {/* Right interactive request-flow walkthrough */}
        <div className="min-w-0 space-y-3 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 sm:p-5 rounded-xs">
          <div className="flex flex-col gap-0.5 border-b border-[var(--border-color)]/25 pb-2.5">
            <span
              id={groupLabelId}
              className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)]"
            >
              Trace a request
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Illustrative request flow · No upload or live detection
            </span>
          </div>

          {/* Three mutually exclusive scenario selectors */}
          <div
            role="group"
            aria-labelledby={groupLabelId}
            className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2"
          >
            {WILDFIRE_SCENARIOS.map((scenario) => {
              const isActive = scenario.id === active.id;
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

          {/* Polite status announces only the changed outcome summary */}
          <div role="status" aria-live="polite" className="sr-only">
            {`${active.label}: ${active.outcome}`}
          </div>

          {/* Compact three-stage flow: Input -> Flask routing -> Result */}
          <ol
            aria-label="Request flow stages"
            className="flex flex-col @[500px]:grid @[500px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)_auto_minmax(0,1.1fr)] items-stretch gap-1.5 pt-1"
          >
            {/* Stage 1: Input */}
            <li className="p-2.5 bg-[var(--bg-card)]/70 border border-[var(--border-color)]/35 rounded-xs min-w-0 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <InputIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Input</span>
              </div>
              <div className="text-xs font-bold text-[var(--text-main)] leading-snug break-words">
                {active.inputTitle}
              </div>
              <div className="font-mono text-[11px] text-[var(--text-muted)] leading-snug break-words">
                {active.inputDetail}
              </div>
            </li>

            <li
              aria-hidden="true"
              className="flex items-center justify-center text-[var(--text-muted)]"
            >
              <ArrowDown className="w-3.5 h-3.5 @[500px]:hidden" />
              <ArrowRight className="w-3.5 h-3.5 hidden @[500px]:block" />
            </li>

            {/* Stage 2: Flask routing */}
            <li
              data-wf-stage="routing"
              data-wf-highlighted={active.routingHighlight ? 'true' : 'false'}
              className={`p-2.5 rounded-xs min-w-0 flex flex-col gap-1 ${
                active.routingHighlight
                  ? 'bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                  : 'bg-[var(--bg-card)]/70 border border-[var(--border-color)]/35'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Server
                  className={`w-3.5 h-3.5 shrink-0 ${
                    active.routingHighlight ? 'text-[var(--accent-text)]' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>Flask routing</span>
              </div>
              <div className="text-xs font-bold text-[var(--text-main)] leading-snug break-words">
                {active.routingTitle}
              </div>
              <div className="font-mono text-[11px] text-[var(--text-muted)] leading-snug break-words">
                {active.routingDetail}
              </div>
            </li>

            <li
              aria-hidden="true"
              className="flex items-center justify-center text-[var(--text-muted)]"
            >
              <ArrowDown className="w-3.5 h-3.5 @[500px]:hidden" />
              <ArrowRight className="w-3.5 h-3.5 hidden @[500px]:block" />
            </li>

            {/* Stage 3: Result */}
            <li
              data-wf-stage="result"
              data-wf-highlighted={active.resultIsError ? 'true' : 'false'}
              className={`p-2.5 rounded-xs min-w-0 flex flex-col gap-1 ${
                active.resultIsError
                  ? 'bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                  : 'bg-[var(--bg-card)]/70 border border-[var(--border-color)]/35'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {active.resultIsError ? (
                  <AlertTriangle
                    className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                ) : (
                  <MessageSquareText
                    className="w-3.5 h-3.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>Result</span>
              </div>
              <div className="text-xs font-bold text-[var(--text-main)] leading-snug break-words">
                {active.resultTitle}
              </div>
              <div className="font-mono text-[11px] text-[var(--text-muted)] leading-snug break-words">
                {active.resultDetail}
              </div>
            </li>
          </ol>

          {/* Outcome explanation + shared distinction line */}
          <div
            data-wildfire-outcome={active.id}
            className="pt-2 space-y-1.5 border-t border-[var(--border-color)]/25"
          >
            <p className="text-sm font-bold text-[var(--text-main)] leading-snug">
              {active.outcome}
            </p>
            {active.extraNote && (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {active.extraNote}
              </p>
            )}
            <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug">
              Either successful route may return an optional annotated image. A
              valid reply without an image is different from a failed service
              call.
            </p>
          </div>

          {/* Native expandable template-condition disclosure */}
          <details
            open={isWordingOpen}
            onToggle={(e) => setIsWordingOpen(e.currentTarget.open)}
            data-wildfire-wording-details="true"
            className="border border-[var(--border-color)]/45 bg-[var(--bg-card)] rounded-xs"
          >
            <summary className="flex items-center justify-between gap-2 px-3 py-2.5 min-h-[42px] font-mono text-xs font-bold text-[var(--text-main)] cursor-pointer select-none hover:bg-[var(--bg-surface)]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] list-none [&::-webkit-details-marker]:hidden">
              <span>Why the wording matters</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-[var(--accent-text)] transition-transform duration-150 motion-reduce:transition-none ${
                  isWordingOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </summary>

            <div className="px-3 pb-3 pt-2 border-t border-[var(--border-color)]/25 space-y-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
              <p className="text-[var(--text-main)]">
                The current template looks for the words &lsquo;Fire&rsquo; or
                &lsquo;Smoke&rsquo; with those capital letters. Even &lsquo;No
                Fire detected&rsquo; contains &lsquo;Fire&rsquo;, so that
                example would match the rule.
              </p>

              <div className="p-2.5 bg-[var(--bg-surface)] border border-[var(--border-color)]/30 font-mono text-[11px] text-[var(--text-main)] break-words">
                <span className="font-bold text-[var(--text-muted)] uppercase text-[10px] tracking-wider block mb-0.5">
                  Hypothetical string check (not a model output)
                </span>
                &ldquo;No Fire detected&rdquo; &rarr; contains &ldquo;Fire&rdquo; &rarr; matches condition
              </div>

              <p>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)] mr-1.5">
                  Proposed improvement (not implemented)
                </span>
                Use a separate result status for fire, smoke, both, neither or
                an error. Let the message explain the status.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5">
                <a
                  href={ALERT_SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-link-role="case_study_source"
                  className="inline-flex items-center gap-1 min-h-[36px] font-mono text-[11px] font-bold text-[var(--accent-text)] underline underline-offset-4 hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                >
                  <span>See the alert condition</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={FORM_SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-link-role="case_study_source"
                  className="inline-flex items-center gap-1 min-h-[36px] font-mono text-[11px] font-bold text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                >
                  <span>See the upload form</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </details>

          {/* Pinned source reference for the active scenario */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <a
              href={active.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-link-role="case_study_source"
              className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-xs font-bold text-[var(--accent-text)] underline decoration-2 underline-offset-4 hover:text-[var(--text-main)] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
            >
              <span>{active.sourceLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>

            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {active.lineRange}
            </span>
          </div>
        </div>
      </div>

      {/* Distinct purpose note separating this walkthrough from the threshold simulator below */}
      <p className="mt-5 pt-3.5 border-t border-[var(--border-color)]/30 font-mono text-[11px] text-[var(--text-muted)] leading-relaxed">
        Note: This walkthrough explains Flask request handling from the source
        code. The Interactive Model Simulator below explores visual raster
        thresholding on separate illustrative sample data.
      </p>
    </section>
  );
};
