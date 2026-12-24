import React, { useId, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  computeRrfComparison,
  formatRrfScore,
  RRF_K,
  RRF_SAMPLE_QUESTION,
  RRF_SOURCE_LINKS,
  type RrfMode,
} from '../utils/rrfCaseStudy';

interface ModeMeta {
  id: RrfMode;
  label: string;
  helperLine: string;
  source: (typeof RRF_SOURCE_LINKS)[keyof typeof RRF_SOURCE_LINKS];
}

const MODE_OPTIONS: readonly ModeMeta[] = [
  {
    id: 'keyword',
    label: 'Keyword',
    helperLine: 'Comparison baseline · Not a production setting',
    source: RRF_SOURCE_LINKS.keyword,
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    helperLine: 'Default search · Combines vector & keyword ranks',
    source: RRF_SOURCE_LINKS.hybrid,
  },
  {
    id: 'reranker',
    label: '+ Reranker',
    helperLine: 'Optional pass · Adds cross-encoder rank',
    source: RRF_SOURCE_LINKS.reranker,
  },
] as const;

export const PdfRagCaseStudy: React.FC = () => {
  const [selectedMode, setSelectedMode] = useState<RrfMode>('hybrid');
  const [isMathOpen, setIsMathOpen] = useState<boolean>(false);
  const headingId = useId();
  const groupLabelId = useId();

  const comparison = useMemo(
    () => computeRrfComparison(selectedMode),
    [selectedMode]
  );

  const activeModeMeta =
    MODE_OPTIONS.find((m) => m.id === selectedMode) ?? MODE_OPTIONS[1];

  const winner = comparison.winner;
  const winnerStatusText =
    selectedMode === 'keyword'
      ? `Keyword mode. Top result: ${winner.passage.id}, ${winner.passage.label}, keyword rank ${winner.passage.bm25Rank}.`
      : `${activeModeMeta.label} mode. Top result: ${winner.passage.id}, ${winner.passage.label}, score ${formatRrfScore(winner.activeScore ?? 0)}.`;

  return (
    <section
      aria-labelledby={headingId}
      data-pdf-rag-case-study="true"
      data-pdf-rag-mode={selectedMode}
      className="@container border-t-2 border-[var(--border-color)] pt-5 sm:pt-6"
    >
      <div className="grid grid-cols-1 @[680px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] gap-5 @[680px]:gap-7 items-start">
        {/* Left editorial column: question, framing, and decision */}
        <div className="space-y-3 min-w-0">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Engineering case study
          </div>

          <h3
            id={headingId}
            className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-main)] leading-tight"
          >
            Which passage should the chatbot use?
          </h3>

          <p className="text-sm text-[var(--text-main)] leading-relaxed">
            A keyword search can find an exact term. A vector search can find
            the same idea in different words. What happens when they pick
            different passages?
          </p>

          <p className="text-sm font-semibold text-[var(--text-main)] leading-relaxed border-l-2 border-[var(--accent-solid)] pl-3">
            The chatbot combines each passage&apos;s position in both lists. An
            optional reranker reads the question and passage together to add a
            third opinion.
          </p>

          <div className="pt-0.5 space-y-0.5 font-mono text-[11px] text-[var(--text-muted)] leading-snug">
            <span className="uppercase tracking-wider font-bold text-[10px] block">
              Sample question
            </span>
            <p className="text-[var(--text-main)] font-medium">
              &ldquo;{RRF_SAMPLE_QUESTION}&rdquo;
            </p>
          </div>
        </div>

        {/* Right interactive rank comparison */}
        <div className="min-w-0 space-y-3 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] p-4 sm:p-5 rounded-xs">
          <div className="flex flex-col gap-0.5 border-b border-[var(--border-color)]/25 pb-2.5">
            <span
              id={groupLabelId}
              className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)]"
            >
              Compare ranking modes
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Illustrative ranks · Calculated locally from fixed sample rankings
            </span>
          </div>

          {/* Three mutually exclusive ranking mode buttons */}
          <div className="space-y-1.5">
            <div
              role="group"
              aria-labelledby={groupLabelId}
              className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2"
            >
              {MODE_OPTIONS.map((mode) => {
                const isActive = mode.id === selectedMode;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedMode(mode.id)}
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
                    <span className="whitespace-nowrap">{mode.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug min-h-[1.25rem]">
              {activeModeMeta.helperLine}
            </p>
          </div>

          {/* Polite status announces only the new winner summary */}
          <div role="status" aria-live="polite" className="sr-only">
            {winnerStatusText}
          </div>

          {/* Stable A / B / C passage rows (no reordering jump across modes) */}
          <ul
            aria-label="Sample passage rankings"
            className="space-y-2 pt-1"
          >
            {comparison.rows.map((row) => {
              const { passage, isTopResult, rankPosition, activeScore, isMatched } = row;
              return (
                <li
                  key={passage.id}
                  data-rrf-row={passage.id}
                  data-rrf-top={isTopResult ? 'true' : 'false'}
                  className={`p-3 rounded-xs border transition-colors duration-150 motion-reduce:transition-none ${
                    isTopResult
                      ? 'bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                      : 'bg-[var(--bg-card)]/60 border-[var(--border-color)]/35'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 shrink-0 font-mono text-xs font-black border ${
                          isTopResult
                            ? 'bg-[var(--accent-solid)] text-white border-[var(--border-color)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-color)]/45'
                        }`}
                      >
                        {passage.id}
                      </span>
                      <span className="text-[13px] font-bold text-[var(--text-main)] leading-snug break-words">
                        {passage.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] shrink-0">
                      {isTopResult ? (
                        <span className="inline-flex items-center gap-1.5 px-1.5 py-0.5 bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-text)] font-bold uppercase tracking-wide text-[10px]">
                          Top result
                        </span>
                      ) : !isMatched ? (
                        <span className="text-[var(--text-muted)] font-semibold">
                          No keyword match
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)] font-semibold tabular-nums">
                          #{rankPosition}
                        </span>
                      )}

                      {activeScore !== null && (
                        <span
                          data-rrf-score={passage.id}
                          className={`tabular-nums font-bold ${
                            isTopResult
                              ? 'text-[var(--text-main)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {formatRrfScore(activeScore)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Wrapped rank chips — no cramped horizontal table at 320px */}
                  <div className="mt-2 pt-2 border-t border-[var(--border-color)]/15 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-[var(--text-muted)]">
                    <span
                      aria-label={
                        passage.bm25Rank !== null
                          ? `BM25 keyword rank ${passage.bm25Rank}`
                          : 'BM25 keyword rank absent, no keyword match'
                      }
                      className={
                        passage.bm25Rank !== null
                          ? 'text-[var(--text-main)]'
                          : 'text-[var(--text-muted)]'
                      }
                    >
                      BM25:{' '}
                      <span className="tabular-nums font-semibold">
                        {passage.bm25Rank !== null ? `#${passage.bm25Rank}` : 'absent'}
                      </span>
                    </span>

                    {selectedMode !== 'keyword' && (
                      <>
                        <span aria-hidden="true" className="opacity-35">·</span>
                        <span
                          aria-label={`Vector search rank ${passage.vectorRank}`}
                          className="text-[var(--text-main)]"
                        >
                          Vector:{' '}
                          <span className="tabular-nums font-semibold">
                            #{passage.vectorRank}
                          </span>
                        </span>
                      </>
                    )}

                    {selectedMode === 'reranker' && (
                      <>
                        <span aria-hidden="true" className="opacity-35">·</span>
                        <span
                          aria-label={`Reranker rank ${passage.rerankerRank}`}
                          className="text-[var(--text-main)]"
                        >
                          Rerank:{' '}
                          <span className="tabular-nums font-semibold">
                            #{passage.rerankerRank}
                          </span>
                        </span>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* One-line derived explanation */}
          <div className="pt-1 space-y-1 border-t border-[var(--border-color)]/25">
            <p
              data-rrf-explanation="true"
              className="text-sm text-[var(--text-main)] leading-relaxed"
            >
              {comparison.explanation}
            </p>
            <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug">
              Ranking signal only, not accuracy or confidence. A changed order is not proof of a better answer.
            </p>
          </div>

          {/* Native expandable math disclosure */}
          <details
            open={isMathOpen}
            onToggle={(e) => setIsMathOpen(e.currentTarget.open)}
            data-rrf-math-details="true"
            className="border border-[var(--border-color)]/45 bg-[var(--bg-card)] rounded-xs"
          >
            <summary className="flex items-center justify-between gap-2 px-3 py-2.5 min-h-[42px] font-mono text-xs font-bold text-[var(--text-main)] cursor-pointer select-none hover:bg-[var(--bg-surface)]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] list-none [&::-webkit-details-marker]:hidden">
              <span>How the score works</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-[var(--accent-text)] transition-transform duration-150 motion-reduce:transition-none ${
                  isMathOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </summary>

            <div className="px-3 pb-3 pt-2 border-t border-[var(--border-color)]/25 space-y-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
              {selectedMode === 'keyword' ? (
                <>
                  <p className="text-[var(--text-main)]">
                    Keyword mode sorts by BM25 rank order only. Positive keyword
                    matches are included; scores at or below zero are skipped,
                    so Passage C has no keyword match and contributes{' '}
                    <span className="font-mono font-bold text-[var(--text-main)]">0</span>.
                  </p>
                  <p>
                    No combined RRF total is calculated in this comparison
                    baseline, and raw BM25 scores are not fabricated.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Each present rank{' '}
                    <span className="font-mono text-[var(--text-main)] font-semibold">r</span>{' '}
                    adds{' '}
                    <span className="font-mono text-[var(--text-main)] font-semibold tabular-nums">
                      1 / ({RRF_K} + r)
                    </span>
                    . An absent rank contributes{' '}
                    <span className="font-mono text-[var(--text-main)] font-semibold">0</span>.
                    Scores are sorted at full precision before rounding to six decimals.
                  </p>

                  <div className="p-2.5 bg-[var(--bg-surface)] border border-[var(--border-color)]/30 font-mono text-[11px] text-[var(--text-main)] space-y-1 break-words tabular-nums">
                    <div className="font-bold text-[var(--accent-text)] uppercase text-[10px] tracking-wider">
                      Top result breakdown · Passage {winner.passage.id}
                    </div>
                    <div>
                      Vector #{winner.passage.vectorRank}: 1/{RRF_K + (winner.passage.vectorRank ?? 0)} ={' '}
                      {formatRrfScore(winner.vectorContribution)}
                    </div>
                    <div>
                      BM25 {winner.passage.bm25Rank !== null ? `#${winner.passage.bm25Rank}` : 'absent'}:{' '}
                      {winner.passage.bm25Rank !== null
                        ? `1/${RRF_K + winner.passage.bm25Rank} = ${formatRrfScore(winner.bm25Contribution)}`
                        : '0 (skipped)'}
                    </div>
                    {selectedMode === 'reranker' && (
                      <div>
                        Rerank {winner.passage.rerankerRank !== null ? `#${winner.passage.rerankerRank}` : 'absent'}:{' '}
                        {winner.passage.rerankerRank !== null
                          ? `1/${RRF_K + winner.passage.rerankerRank} = ${formatRrfScore(winner.rerankerContribution)}`
                          : '0 (not applied)'}
                      </div>
                    )}
                    <div className="pt-1 border-t border-[var(--border-color)]/25 font-bold">
                      Total = {formatRrfScore(winner.activeScore ?? 0)}
                    </div>
                  </div>

                  <p className="font-mono text-[11px] tabular-nums break-words">
                    Missing rank example: Passage C has no BM25 match (0) + Vector #2 (
                    {formatRrfScore(comparison.rows[2].vectorContribution)})
                    {selectedMode === 'reranker'
                      ? ` + Rerank #2 (${formatRrfScore(comparison.rows[2].rerankerContribution)})`
                      : ''}{' '}
                    = <span className="font-bold text-[var(--text-main)]">{formatRrfScore(comparison.rows[2].activeScore ?? 0)}</span>.
                  </p>

                  {selectedMode === 'hybrid' && (
                    <a
                      href={RRF_SOURCE_LINKS.vector.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-link-role="case_study_source"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[var(--accent-text)] underline underline-offset-4 hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                    >
                      <span>{RRF_SOURCE_LINKS.vector.label}</span>
                      <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  )}

                  {selectedMode === 'reranker' && (
                    <p>
                      If the reranker is disabled or unavailable, the chatbot
                      keeps the hybrid scores (A: {formatRrfScore(comparison.rows[0].hybridScore)}, B:{' '}
                      {formatRrfScore(comparison.rows[1].hybridScore)}, C:{' '}
                      {formatRrfScore(comparison.rows[2].hybridScore)}).
                    </p>
                  )}
                </>
              )}
            </div>
          </details>

          {/* Pinned source reference for the active mode */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <a
              href={activeModeMeta.source.url}
              target="_blank"
              rel="noopener noreferrer"
              data-link-role="case_study_source"
              className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-xs font-bold text-[var(--accent-text)] underline decoration-2 underline-offset-4 hover:text-[var(--text-main)] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
            >
              <span>{activeModeMeta.source.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>

            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {activeModeMeta.source.lineRange}
            </span>
          </div>
        </div>
      </div>

      {/* Grounded trade-off and clear distinction from the simulator below */}
      <div className="mt-5 pt-4 border-t border-[var(--border-color)]/30 space-y-1.5 text-sm leading-relaxed">
        <p className="text-[var(--text-main)]">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-2">
            Trade-off
          </span>
          Reranking requires another model pass. If it&apos;s unavailable, the
          chatbot can still use the combined search results.
        </p>

        <p className="font-mono text-[11px] text-[var(--text-muted)]">
          Note: The Interactive Model Simulator below runs a separate deterministic keyword search over five sample passages.
        </p>
      </div>
    </section>
  );
};
