import React, { useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  MessageSquareText,
  Send,
  Workflow,
} from 'lucide-react';
import {
  CAREERPILOT_CHUNK_SIZE,
  CAREERPILOT_DEFAULT_LENGTH,
  CAREERPILOT_SAMPLE_LENGTHS,
  CAREERPILOT_SOURCE_LINKS,
  type CareerPilotSampleLength,
  type CareerPilotScenarioId,
  formatCharacterCount,
  formatMessageCount,
  splitMessageLength,
} from '../utils/careerpilotCaseStudy';

interface ScenarioMeta {
  id: CareerPilotScenarioId;
  label: string;
}

const CAREERPILOT_SCENARIOS: readonly ScenarioMeta[] = [
  { id: 'long-reply', label: 'Long reply' },
  { id: 'run-failed', label: 'Run failed' },
  { id: 'timed-out', label: 'Timed out' },
] as const;

export const CareerPilotCaseStudy: React.FC = () => {
  const [selectedId, setSelectedId] = useState<CareerPilotScenarioId>('long-reply');
  const [sampleLength, setSampleLength] = useState<CareerPilotSampleLength>(
    CAREERPILOT_DEFAULT_LENGTH
  );
  const [isSplitNoteOpen, setIsSplitNoteOpen] = useState<boolean>(false);

  const headingId = useId();
  const groupLabelId = useId();
  const lengthSelectId = useId();

  const messageParts = useMemo(
    () => splitMessageLength(sampleLength, CAREERPILOT_CHUNK_SIZE),
    [sampleLength]
  );

  const messageCountLabel = formatMessageCount(messageParts.length);

  const statusAnnouncement = useMemo(() => {
    if (selectedId === 'long-reply') {
      return `Long reply: ${formatCharacterCount(sampleLength)} split into ${messageCountLabel} (${messageParts
        .map((len) => len.toLocaleString('en-US'))
        .join(', ')} characters) posted in order to the same thread.`;
    }
    if (selectedId === 'run-failed') {
      return 'Run failed: FAILURE or FAILED raises an error and attempts a generic retry-later reply without an automatic rerun.';
    }
    return 'Timed out: After 30 status checks without a terminal result, the client raises TimeoutError and attempts a generic retry-later reply without starting another job.';
  }, [messageCountLabel, messageParts, sampleLength, selectedId]);

  const activeSource =
    selectedId === 'long-reply'
      ? CAREERPILOT_SOURCE_LINKS.replySplitting
      : selectedId === 'run-failed'
        ? CAREERPILOT_SOURCE_LINKS.failureHandling
        : CAREERPILOT_SOURCE_LINKS.pollingLoop;

  const isErrorState = selectedId !== 'long-reply';

  return (
    <section
      aria-labelledby={headingId}
      data-careerpilot-case-study="true"
      data-careerpilot-scenario={selectedId}
      className="@container border-t-2 border-[var(--border-color)] pt-5 sm:pt-6"
    >
      <div className="grid grid-cols-1 @[680px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] gap-5 @[680px]:gap-7 items-start">
        {/* Left editorial column */}
        <div className="space-y-3 min-w-0">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Engineering case study
          </div>

          <h3
            id={headingId}
            className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-main)] leading-tight"
          >
            How does a long AI reply reach the chat?
          </h3>

          <p className="text-sm text-[var(--text-main)] leading-relaxed">
            Telegram and Discord share one message handler. It sends the question
            to CrewAI, checks the run status and posts the answer back to the
            original conversation.
          </p>

          <p className="text-sm font-semibold text-[var(--text-main)] leading-relaxed border-l-2 border-[var(--accent-solid)] pl-3">
            Keeping delivery logic in the shared handler lets both channels reuse
            the same polling loop, fixed-size reply slicing and fallback error
            reply.
          </p>

          <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug pt-0.5">
            These files show the messaging and REST integration layer only.
            Internal agent count, names, delegation, model choice and uptime are
            not defined here.
          </p>
        </div>

        {/* Right interactive orchestration walkthrough */}
        <div className="min-w-0 space-y-3 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 sm:p-5 rounded-xs">
          <div className="flex flex-col gap-0.5 border-b border-[var(--border-color)]/25 pb-2.5">
            <span
              id={groupLabelId}
              className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)]"
            >
              Trace a reply
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Illustrative workflow · No messages sent
            </span>
          </div>

          {/* Three mutually exclusive scenarios */}
          <div
            role="group"
            aria-labelledby={groupLabelId}
            className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2"
          >
            {CAREERPILOT_SCENARIOS.map((scenario) => {
              const isActive = scenario.id === selectedId;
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

          {/* Single polite announcement per state change */}
          <div role="status" aria-live="polite" className="sr-only">
            {statusAnnouncement}
          </div>

          {/* Compact three-step path */}
          <ol
            aria-label="Message delivery path"
            className="flex flex-col @[500px]:grid @[500px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)_auto_minmax(0,1.1fr)] items-stretch gap-1.5 pt-1"
          >
            {/* Step 1: Message received */}
            <li className="p-2.5 bg-[var(--bg-card)]/70 border border-[var(--border-color)]/35 rounded-xs min-w-0 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <MessageSquareText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Message received</span>
              </div>
              <div className="text-xs font-bold text-[var(--text-main)] leading-snug break-words">
                Telegram or Discord
              </div>
              <div className="font-mono text-[10.5px] text-[var(--text-muted)] leading-snug">
                <span className="block">msg.text &rarr;</span>
                <span className="block whitespace-nowrap">ask_careerpilot</span>
              </div>
            </li>

            <li
              aria-hidden="true"
              className="flex items-center justify-center text-[var(--text-muted)]"
            >
              <ArrowDown className="w-3.5 h-3.5 @[500px]:hidden" />
              <ArrowRight className="w-3.5 h-3.5 hidden @[500px]:block" />
            </li>

            {/* Step 2: CrewAI run */}
            <li
              data-cp-stage="run"
              data-cp-highlighted={isErrorState ? 'true' : 'false'}
              className={`p-2.5 rounded-xs min-w-0 flex flex-col gap-1 ${
                isErrorState
                  ? 'bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                  : 'bg-[var(--bg-card)]/70 border border-[var(--border-color)]/35'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {selectedId === 'timed-out' ? (
                  <Clock
                    className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                ) : selectedId === 'run-failed' ? (
                  <AlertTriangle
                    className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                ) : (
                  <Workflow className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>CrewAI run</span>
              </div>
              <div className="text-xs font-bold text-[var(--text-main)] leading-snug break-words">
                {selectedId === 'long-reply'
                  ? 'POST /kickoff → SUCCESS'
                  : selectedId === 'run-failed'
                    ? 'FAILURE or FAILED'
                    : '30 status checks reached'}
              </div>
              <div className="font-mono text-[11px] text-[var(--text-muted)] leading-snug break-words">
                {selectedId === 'long-reply'
                  ? 'Returns result.raw (fallback if missing)'
                  : selectedId === 'run-failed'
                    ? 'Raises an error immediately'
                    : 'TimeoutError · no cancel sent'}
              </div>
            </li>

            <li
              aria-hidden="true"
              className="flex items-center justify-center text-[var(--text-muted)]"
            >
              <ArrowDown className="w-3.5 h-3.5 @[500px]:hidden" />
              <ArrowRight className="w-3.5 h-3.5 hidden @[500px]:block" />
            </li>

            {/* Step 3: Reply */}
            <li
              data-cp-stage="reply"
              data-cp-highlighted="true"
              className="p-2.5 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] rounded-xs min-w-0 flex flex-col gap-1"
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Send
                  className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)]"
                  aria-hidden="true"
                />
                <span>Reply</span>
              </div>
              <div className="text-xs font-bold text-[var(--text-main)] leading-snug break-words">
                {selectedId === 'long-reply'
                  ? `${messageCountLabel} in order`
                  : 'Retry-later message'}
              </div>
              <div className="font-mono text-[11px] text-[var(--text-muted)] leading-snug break-words">
                {selectedId === 'long-reply'
                  ? 'thread.post() · 1,900-char slice'
                  : selectedId === 'run-failed'
                    ? 'Attempted · no automatic rerun'
                    : 'Attempted · no new job started'}
              </div>
            </li>
          </ol>

          {/* Prominent changing outcome area */}
          <div
            data-careerpilot-outcome={selectedId}
            className="pt-2.5 space-y-3 border-t border-[var(--border-color)]/25"
          >
            {selectedId === 'long-reply' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <label
                    htmlFor={lengthSelectId}
                    className="font-mono text-xs font-bold text-[var(--text-main)]"
                  >
                    Sample reply length
                  </label>
                  <select
                    id={lengthSelectId}
                    value={sampleLength}
                    onChange={(e) =>
                      setSampleLength(Number(e.target.value) as CareerPilotSampleLength)
                    }
                    className="min-h-[40px] px-3 py-1.5 font-mono text-xs font-bold bg-[var(--bg-card)] text-[var(--text-main)] border-2 border-[var(--border-color)] rounded-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    {CAREERPILOT_SAMPLE_LENGTHS.map((len) => (
                      <option key={len} value={len}>
                        {formatCharacterCount(len)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p
                      data-cp-summary="true"
                      className="text-sm font-bold text-[var(--text-main)] leading-snug"
                    >
                      {messageCountLabel} posted to the same thread in order
                    </p>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      Slice size: {CAREERPILOT_CHUNK_SIZE.toLocaleString('en-US')} chars
                    </span>
                  </div>

                  {/* Single static illustration of numbered message parts */}
                  <ol
                    aria-label="Numbered message parts posted in order"
                    data-cp-parts-list="true"
                    className="grid grid-cols-1 min-[420px]:grid-cols-2 @[520px]:grid-cols-3 gap-2"
                  >
                    {messageParts.map((partLen, index) => (
                      <li
                        key={`${sampleLength}-${index}`}
                        data-cp-part-length={partLen}
                        className="p-3 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] rounded-xs flex flex-col gap-1 min-w-0"
                      >
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)] tabular-nums">
                          Part {index + 1} of {messageParts.length}
                        </span>
                        <span className="font-mono text-sm font-bold text-[var(--text-main)] tabular-nums leading-tight">
                          {formatCharacterCount(partLen)}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          thread.post()
                        </span>
                      </li>
                    ))}
                  </ol>

                  <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug">
                    1,900 characters is a slice size chosen in this project, not a
                    claim about current platform limits.
                  </p>
                </div>
              </>
            )}

            {selectedId === 'run-failed' && (
              <div className="space-y-2">
                <p
                  data-cp-summary="true"
                  className="text-sm font-bold text-[var(--text-main)] leading-snug"
                >
                  FAILURE or FAILED ends the run without a reply to split.
                </p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  The client raises an error immediately when status reports{' '}
                  <code className="font-mono font-bold text-[var(--text-main)]">
                    FAILURE
                  </code>{' '}
                  or{' '}
                  <code className="font-mono font-bold text-[var(--text-main)]">
                    FAILED
                  </code>
                  . The handler catches it and attempts one generic retry-later
                  reply. No automatic rerun is triggered and no numbered parts are
                  posted.
                </p>
                <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug">
                  Note: Attempting the error message is a best-effort fallback, not
                  confirmation that the user received a new run result.
                </p>
              </div>
            )}

            {selectedId === 'timed-out' && (
              <div className="space-y-2">
                <p
                  data-cp-summary="true"
                  className="text-sm font-bold text-[var(--text-main)] leading-snug"
                >
                  The client stops waiting after 30 status checks.
                </p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  It sends{' '}
                  <code className="font-mono font-bold text-[var(--text-main)]">
                    inputs.user_message
                  </code>{' '}
                  to <code className="font-mono text-[var(--text-main)]">POST /kickoff</code>,
                  then checks{' '}
                  <code className="font-mono text-[var(--text-main)]">
                    GET /status/&#123;kickoff_id&#125;
                  </code>{' '}
                  up to 30 times with no initial sleep before the first check and a
                  2-second pause after non-terminal states. Both request types use{' '}
                  <code className="font-mono text-[var(--text-main)]">timeout=30</code>.
                </p>
                <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug">
                  Raising TimeoutError does not establish a fixed total duration or
                  cancel the remote CrewAI job. The handler attempts the same
                  retry-later reply and does not start another job.
                </p>
              </div>
            )}
          </div>

          {/* Native disclosure */}
          <details
            open={isSplitNoteOpen}
            onToggle={(e) => setIsSplitNoteOpen(e.currentTarget.open)}
            data-careerpilot-split-details="true"
            className="border border-[var(--border-color)]/45 bg-[var(--bg-card)] rounded-xs"
          >
            <summary className="flex items-center justify-between gap-2 px-3 py-2.5 min-h-[42px] font-mono text-xs font-bold text-[var(--text-main)] cursor-pointer select-none hover:bg-[var(--bg-surface)]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] list-none [&::-webkit-details-marker]:hidden">
              <span>Why split the reply?</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-[var(--accent-text)] transition-transform duration-150 motion-reduce:transition-none ${
                  isSplitNoteOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </summary>

            <div className="px-3 pb-3 pt-2 border-t border-[var(--border-color)]/25 space-y-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
              <p className="text-[var(--text-main)]">
                Fixed-size slicing keeps each posted piece short (at most 1,900
                characters), so long answers are sent sequentially to the same
                thread. Because it cuts strictly by character count, a slice can
                break inside a word or formatting block.
              </p>

              <p>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)] mr-1.5">
                  Possible improvement (not implemented)
                </span>
                Paragraph-aware splitting could break on blank lines or sentence
                boundaries before falling back to character slices.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5">
                <a
                  href={CAREERPILOT_SOURCE_LINKS.sharedHandler.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-link-role="case_study_source"
                  className="inline-flex items-center gap-1 min-h-[36px] font-mono text-[11px] font-bold text-[var(--accent-text)] underline underline-offset-4 hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                >
                  <span>{CAREERPILOT_SOURCE_LINKS.sharedHandler.label}</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={CAREERPILOT_SOURCE_LINKS.errorReply.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-link-role="case_study_source"
                  className="inline-flex items-center gap-1 min-h-[36px] font-mono text-[11px] font-bold text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                >
                  <span>{CAREERPILOT_SOURCE_LINKS.errorReply.label}</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={CAREERPILOT_SOURCE_LINKS.clientOverview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-link-role="case_study_source"
                  className="inline-flex items-center gap-1 min-h-[36px] font-mono text-[11px] font-bold text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                >
                  <span>{CAREERPILOT_SOURCE_LINKS.clientOverview.label}</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </details>

          {/* Active scenario pinned source reference */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <a
              href={activeSource.url}
              target="_blank"
              rel="noopener noreferrer"
              data-link-role="case_study_source"
              className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-xs font-bold text-[var(--accent-text)] underline decoration-2 underline-offset-4 hover:text-[var(--text-main)] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
            >
              <span>{activeSource.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>

            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {activeSource.lineRange}
            </span>
          </div>
        </div>
      </div>

      {/* Distinct purpose note separating orchestration walkthrough from roadmap simulator */}
      <p className="mt-5 pt-3.5 border-t border-[var(--border-color)]/30 font-mono text-[11px] text-[var(--text-muted)] leading-relaxed">
        Note: This walkthrough explains chat-to-CrewAI integration from the
        source code. The Roadmap Preview Sandbox below displays illustrative
        4-week study templates—recommended skills shown there are sample advice,
        not technologies used by the bot.
      </p>
    </section>
  );
};
