export type RrfMode = 'keyword' | 'hybrid' | 'reranker';

export interface RrfSamplePassage {
  id: 'A' | 'B' | 'C';
  label: string;
  bm25Rank: number | null;
  vectorRank: number | null;
  rerankerRank: number | null;
}

export interface ComputedRrfRow {
  passage: RrfSamplePassage;
  bm25Contribution: number;
  vectorContribution: number;
  rerankerContribution: number;
  hybridScore: number;
  activeScore: number | null;
  rankPosition: number | null;
  isTopResult: boolean;
  isMatched: boolean;
}

export interface ComputedRrfComparison {
  mode: RrfMode;
  rerankerApplied: boolean;
  /** Rows kept in stable fixture order (A, B, C) for calm comparison. */
  rows: ComputedRrfRow[];
  /** Full-precision descending order (winner first). */
  rankedRows: ComputedRrfRow[];
  winner: ComputedRrfRow;
  runnerUp: ComputedRrfRow | null;
  unmatchedRows: ComputedRrfRow[];
  explanation: string;
}

export const RRF_K = 60;

export const PDF_RAG_COMMIT_URL =
  'https://github.com/YogananthJ/PDF-RAG-Chatbot/blob/d852630da43b2cb2481465d4564727cb09ce2643/app.py';

export const RRF_SOURCE_LINKS = {
  vector: {
    label: 'See vector search ranking on GitHub',
    url: `${PDF_RAG_COMMIT_URL}#L330-L364`,
    lineRange: 'app.py · lines 330–364',
  },
  keyword: {
    label: 'See BM25 matching on GitHub',
    url: `${PDF_RAG_COMMIT_URL}#L366-L404`,
    lineRange: 'app.py · lines 366–404',
  },
  hybrid: {
    label: 'See hybrid RRF scoring on GitHub',
    url: `${PDF_RAG_COMMIT_URL}#L352-L404`,
    lineRange: 'app.py · lines 352–404',
  },
  reranker: {
    label: 'See optional reranking on GitHub',
    url: `${PDF_RAG_COMMIT_URL}#L406-L437`,
    lineRange: 'app.py · lines 406–437',
  },
} as const;

export const RRF_SAMPLE_QUESTION =
  'How can I find a paragraph if I use different wording?';

/**
 * Hypothetical fixed rankings local to this case study.
 * Kept separate from src/utils/pdfRagSearch.ts sample corpus.
 */
export const RRF_ILLUSTRATIVE_PASSAGES: readonly RrfSamplePassage[] = [
  {
    id: 'A',
    label: 'Keyword matching',
    bm25Rank: 1,
    vectorRank: 3,
    rerankerRank: 1,
  },
  {
    id: 'B',
    label: 'Searching by meaning',
    bm25Rank: 2,
    vectorRank: 1,
    rerankerRank: 3,
  },
  {
    id: 'C',
    label: 'Document indexing',
    bm25Rank: null,
    vectorRank: 2,
    rerankerRank: 2,
  },
] as const;

export function rrfContribution(rank: number | null | undefined, k: number = RRF_K): number {
  if (rank === null || rank === undefined || !Number.isInteger(rank) || rank < 1) {
    return 0;
  }
  return 1 / (k + rank);
}

export function formatRrfScore(value: number): string {
  return value.toFixed(6);
}

function ordinalWord(rank: number | null): string {
  if (rank === 1) return 'first';
  if (rank === 2) return 'second';
  if (rank === 3) return 'third';
  return rank !== null ? `#${rank}` : 'absent';
}

export function computeRrfComparison(
  mode: RrfMode,
  passages: readonly RrfSamplePassage[] = RRF_ILLUSTRATIVE_PASSAGES,
  options?: { rerankerAvailable?: boolean; k?: number }
): ComputedRrfComparison {
  const k = options?.k ?? RRF_K;
  const rerankerAvailable = options?.rerankerAvailable ?? true;
  const rerankerApplied = mode === 'reranker' && rerankerAvailable;

  const baseRows = passages.map((passage) => {
    const bm25Contribution = rrfContribution(passage.bm25Rank, k);
    const vectorContribution = rrfContribution(passage.vectorRank, k);
    const rerankerContribution = rerankerApplied
      ? rrfContribution(passage.rerankerRank, k)
      : 0;
    const hybridScore = vectorContribution + bm25Contribution;
    const activeScore =
      mode === 'keyword' ? null : hybridScore + rerankerContribution;
    const isMatched = mode === 'keyword' ? passage.bm25Rank !== null : true;

    return {
      passage,
      bm25Contribution,
      vectorContribution,
      rerankerContribution,
      hybridScore,
      activeScore,
      isMatched,
    };
  });

  // Sort using full floating-point precision before any display rounding.
  const sorted = [...baseRows].sort((a, b) => {
    if (mode === 'keyword') {
      if (a.passage.bm25Rank === null && b.passage.bm25Rank === null) {
        return a.passage.id.localeCompare(b.passage.id);
      }
      if (a.passage.bm25Rank === null) return 1;
      if (b.passage.bm25Rank === null) return -1;
      if (a.passage.bm25Rank !== b.passage.bm25Rank) {
        return a.passage.bm25Rank - b.passage.bm25Rank;
      }
      return a.passage.id.localeCompare(b.passage.id);
    }

    const scoreDiff = (b.activeScore ?? 0) - (a.activeScore ?? 0);
    if (scoreDiff !== 0) return scoreDiff;
    return a.passage.id.localeCompare(b.passage.id);
  });

  const positionById = new Map<string, number | null>();
  let nextPos = 1;
  for (const entry of sorted) {
    if (entry.isMatched) {
      positionById.set(entry.passage.id, nextPos++);
    } else {
      positionById.set(entry.passage.id, null);
    }
  }

  const rows: ComputedRrfRow[] = baseRows.map((entry) => {
    const rankPosition = positionById.get(entry.passage.id) ?? null;
    return {
      ...entry,
      rankPosition,
      isTopResult: rankPosition === 1,
    };
  });

  const rankedRows = sorted.map((entry) => {
    const rankPosition = positionById.get(entry.passage.id) ?? null;
    return {
      ...entry,
      rankPosition,
      isTopResult: rankPosition === 1,
    };
  });

  const winner = rankedRows[0];
  const runnerUp = rankedRows[1]?.isMatched ? rankedRows[1] : null;
  const unmatchedRows = rankedRows.filter((r) => !r.isMatched);

  let explanation: string;
  if (mode === 'keyword') {
    const unmatchedIds = unmatchedRows.map((r) => r.passage.id).join(' and ');
    explanation = unmatchedIds
      ? `${winner.passage.id} ranks ${ordinalWord(winner.passage.bm25Rank)} for exact keywords while ${unmatchedIds} ${unmatchedRows.length === 1 ? 'has' : 'have'} no keyword match.`
      : `${winner.passage.id} ranks ${ordinalWord(winner.passage.bm25Rank)} for exact keywords.`;
  } else if (mode === 'hybrid') {
    explanation = runnerUp
      ? `${winner.passage.id} ranks ${ordinalWord(winner.passage.vectorRank)} for meaning and ${ordinalWord(winner.passage.bm25Rank)} for keywords, which puts it just ahead of ${runnerUp.passage.id}.`
      : `${winner.passage.id} holds the highest combined rank score.`;
  } else if (!rerankerAvailable) {
    explanation = `Reranker unavailable, so hybrid order stands with ${winner.passage.id} ahead${runnerUp ? ` of ${runnerUp.passage.id}` : ''}.`;
  } else {
    explanation = runnerUp
      ? `The reranker puts ${winner.passage.id} ${ordinalWord(winner.passage.rerankerRank)}. That extra contribution moves it ahead of ${runnerUp.passage.id}.`
      : `The reranker puts ${winner.passage.id} ${ordinalWord(winner.passage.rerankerRank)}.`;
  }

  return {
    mode,
    rerankerApplied,
    rows,
    rankedRows,
    winner,
    runnerUp,
    unmatchedRows,
    explanation,
  };
}
