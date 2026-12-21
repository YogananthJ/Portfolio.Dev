export interface SampleRagChunk {
  id: string;
  citation: string;
  topic: string;
  excerpt: string;
  keywords: string[];
}

export interface RankedRagResult {
  chunk: SampleRagChunk;
  matchedTerms: string[];
  totalTokens: number;
  score: number;
  matchPercent: number;
}

export interface HighlightSegment {
  text: string;
  matched: boolean;
}

export const DEFAULT_RAG_QUERY =
  'What is the context window and token limit of Claude 3.5 Sonnet?';

export const SAMPLE_RAG_CORPUS: SampleRagChunk[] = [
  {
    id: '#doc_section_4B',
    citation: 'Technical Spec, Page 14, ¶3',
    topic: 'Claude 3.5 Sonnet Context & Output Limits',
    excerpt:
      'Claude 3.5 Sonnet operates with a 200,000 token context window (roughly 150,000 words or 500 pages of documentation) and up to 8,192 maximum output tokens per single generation.',
    keywords: [
      'claude',
      '3.5',
      'sonnet',
      'context',
      'window',
      'token',
      'tokens',
      'limit',
      '200k',
      '200000',
      'output',
      '8192',
      'pages',
    ],
  },
  {
    id: '#doc_section_2A',
    citation: 'Architecture Notes, Page 6, ¶1',
    topic: 'Hybrid BM25 & Dense Vector Retrieval',
    excerpt:
      'Hybrid retrieval pairs sparse BM25 lexical matching with dense cosine similarity search over normalized document chunks to balance exact identifier recall with semantic meaning.',
    keywords: [
      'hybrid',
      'bm25',
      'dense',
      'vector',
      'retrieval',
      'search',
      'cosine',
      'similarity',
      'lexical',
      'semantic',
      'rerank',
      'ranking',
    ],
  },
  {
    id: '#doc_section_3C',
    citation: 'Indexing Pipeline, Page 9, ¶4',
    topic: 'Sentence Transformers & In-Memory ChromaDB',
    excerpt:
      'Extracted page chunks are embedded with Sentence Transformers and stored in an ephemeral, session-scoped ChromaDB index paired with BM25 lexical scoring and Reciprocal Rank Fusion.',
    keywords: [
      'chromadb',
      'chroma',
      'embeddings',
      'sentence',
      'transformers',
      'bm25',
      'rrf',
      'reciprocal',
      'rank',
      'fusion',
      'index',
      'indexing',
      'chunk',
      'chunking',
      'vectors',
    ],
  },
  {
    id: '#doc_section_5A',
    citation: 'Grounding Policy, Page 18, ¶2',
    topic: 'Strict Citation Attribution & Hallucination Guardrails',
    excerpt:
      'Fused top-K passages pass into a configurable Groq LLM prompt context with instructions to include [Page N] citations and abstain when evidence is absent from the uploaded PDF.',
    keywords: [
      'citation',
      'citations',
      'grounding',
      'grounded',
      'hallucination',
      'groq',
      'source',
      'attribution',
      'page',
      'paragraph',
      'topk',
      'abstain',
    ],
  },
  {
    id: '#doc_section_1D',
    citation: 'Document Ingestion, Page 4, ¶2',
    topic: 'Structure-Aware PDF Parsing',
    excerpt:
      'Recursive table and heading-aware text splitting keeps structured tables and multi-sentence specifications intact instead of cutting across logical paragraph boundaries.',
    keywords: [
      'pdf',
      'parsing',
      'table',
      'tables',
      'recursive',
      'splitting',
      'boundary',
      'ingestion',
      'document',
      'structure',
    ],
  },
];

export function tokenizeSearchTerms(input: string): string[] {
  const normalized = input.toLowerCase().normalize('NFKC');
  const matches = normalized.match(/[\p{L}\p{N}]+(?:[._-][\p{L}\p{N}]+)*/gu);
  if (!matches) return [];
  const stopWords = new Set([
    'what',
    'is',
    'the',
    'and',
    'of',
    'a',
    'an',
    'in',
    'to',
    'for',
    'on',
    'how',
    'with',
    'are',
  ]);
  const meaningful = matches.filter((t) => !stopWords.has(t));
  return Array.from(new Set(meaningful.length > 0 ? meaningful : matches));
}

export function rankRagChunks(
  query: string,
  topK: number,
  corpus: SampleRagChunk[] = SAMPLE_RAG_CORPUS
): RankedRagResult[] {
  const tokens = tokenizeSearchTerms(query);
  if (tokens.length === 0) {
    return [];
  }

  return corpus
    .map((chunk) => {
      const haystack = `${chunk.topic} ${chunk.excerpt} ${chunk.keywords.join(' ')}`.toLowerCase();
      const matchedTerms = tokens.filter(
        (token) =>
          chunk.keywords.some((kw) => kw.includes(token) || token.includes(kw)) ||
          haystack.includes(token)
      );
      const keywordBonus = chunk.keywords.filter((kw) =>
        tokens.some((token) => kw === token)
      ).length;
      const rawRatio = matchedTerms.length / tokens.length;
      const matchPercent = Math.min(
        99,
        Math.round(rawRatio * 85 + Math.min(keywordBonus, 3) * 4)
      );
      return {
        chunk,
        matchedTerms,
        totalTokens: tokens.length,
        score: matchedTerms.length * 10 + keywordBonus * 3,
        matchPercent,
      };
    })
    .filter((entry) => entry.matchedTerms.length > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Splits verbatim text into plain segments so matched query terms can be
 * safely highlighted using React <mark> elements without HTML injection.
 */
export function getHighlightedSegments(
  text: string,
  matchedTerms: string[]
): HighlightSegment[] {
  const uniqueTerms = Array.from(
    new Set(
      matchedTerms
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
    )
  ).sort((a, b) => b.length - a.length);

  if (uniqueTerms.length === 0 || !text) {
    return [{ text, matched: false }];
  }

  const pattern = new RegExp(`(${uniqueTerms.map(escapeRegExp).join('|')})`, 'gi');
  const segments: HighlightSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), matched: false });
    }
    segments.push({ text: match[0], matched: true });
    lastIndex = match.index + match[0].length;
    if (match[0].length === 0) {
      pattern.lastIndex += 1;
    }
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), matched: false });
  }

  return segments.length > 0 ? segments : [{ text, matched: false }];
}
