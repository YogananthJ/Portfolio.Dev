export type CognitiveSampleId = 'direct' | 'one-cue' | 'two-cues';

export const HESITATION_PHRASES = [
  'maybe',
  'i guess',
  'not sure',
  'probably',
] as const;

export type HesitationPhrase = (typeof HESITATION_PHRASES)[number];

/** Integer hundredths deducted per unique matched phrase (0.20). */
export const PENALTY_HUNDREDTHS = 20;

export const DEFAULT_CLASSIFIER_LABEL = 'neutral';

/** Illustrative fixed starting score in integer hundredths (0.85). */
export const DEFAULT_CLASSIFIER_SCORE_HUNDREDTHS = 85;

export const COGNITIVE_COMMIT_BASE =
  'https://github.com/YogananthJ/cognitive-aware-ai-chatbot/blob/ebf62b38b5065fdcce847030ceb6b7844ee8fd38';

export const COGNITIVE_SOURCE_LINKS = {
  wordingRule: {
    label: 'See the wording rule',
    url: `${COGNITIVE_COMMIT_BASE}/modules/cognitive.py#L1-L24`,
    lineRange: 'modules/cognitive.py · lines 1–24',
  },
  promptTemplate: {
    label: 'See the prompt template',
    url: `${COGNITIVE_COMMIT_BASE}/modules/prompt_engine.py#L1-L28`,
    lineRange: 'modules/prompt_engine.py · lines 1–28',
  },
  modelSetup: {
    label: 'See model setup',
    url: `${COGNITIVE_COMMIT_BASE}/app.py#L43-L78`,
    lineRange: 'app.py · lines 43–78',
  },
  generationFallback: {
    label: 'See generation fallback',
    url: `${COGNITIVE_COMMIT_BASE}/app.py#L121-L150`,
    lineRange: 'app.py · lines 121–150',
  },
} as const;

export interface CognitiveSampleFixture {
  id: CognitiveSampleId;
  label: string;
  text: string;
}

export const COGNITIVE_SAMPLES: readonly CognitiveSampleFixture[] = [
  {
    id: 'direct',
    label: 'Direct',
    text: 'Should I start with Python?',
  },
  {
    id: 'one-cue',
    label: 'One cue',
    text: 'Maybe I should start with Python?',
  },
  {
    id: 'two-cues',
    label: 'Two cues',
    text: 'I’m not sure. Maybe I should start with Python?',
  },
] as const;

export const COGNITIVE_COUNTEREXAMPLE =
  'Maybe, maybe I should start with Python.';

export interface WordingAnalysisResult {
  startingLabel: string;
  startingScoreHundredths: number;
  startingScoreFormatted: string;
  matchedPhrases: HesitationPhrase[];
  uniqueCueCount: number;
  adjustedLabel: string;
  labelChanged: boolean;
  adjustedScoreHundredths: number;
  adjustedScoreFormatted: string;
  wasClamped: boolean;
  arithmeticText: string;
}

export interface HighlightSegment {
  text: string;
  isMatch: boolean;
}

export function formatHundredths(value: number): string {
  const safe = Math.max(0, Math.round(value));
  const whole = Math.floor(safe / 100);
  const cents = String(safe % 100).padStart(2, '0');
  return `${whole}.${cents}`;
}

/**
 * Pure local implementation of the exact substring wording rule from
 * modules/cognitive.py using integer hundredths arithmetic for supplied
 * two-decimal inputs. Not a general claim about Python float rounding.
 */
export function analyzeWordingRule(
  text: string,
  startingLabel: string = DEFAULT_CLASSIFIER_LABEL,
  startingScoreHundredths: number = DEFAULT_CLASSIFIER_SCORE_HUNDREDTHS
): WordingAnalysisResult {
  const safeStartHundredths = Math.max(0, Math.round(startingScoreHundredths));
  const lower = text.toLowerCase();

  const matchedPhrases = HESITATION_PHRASES.filter((phrase) =>
    lower.includes(phrase)
  );
  const uniqueCueCount = matchedPhrases.length;

  const adjustedLabel =
    uniqueCueCount > 0 && startingLabel === 'neutral'
      ? 'uncertain'
      : startingLabel;
  const labelChanged = adjustedLabel !== startingLabel;

  const rawAdjustedHundredths =
    safeStartHundredths - uniqueCueCount * PENALTY_HUNDREDTHS;
  const wasClamped = rawAdjustedHundredths < 0;
  const adjustedScoreHundredths = Math.max(0, rawAdjustedHundredths);

  const startingScoreFormatted = formatHundredths(safeStartHundredths);
  const penaltyFormatted = formatHundredths(PENALTY_HUNDREDTHS);
  const adjustedScoreFormatted = formatHundredths(adjustedScoreHundredths);

  const arithmeticText = `${startingScoreFormatted} − ${uniqueCueCount} × ${penaltyFormatted} = ${adjustedScoreFormatted}${
    wasClamped ? ' (clamped at 0.00)' : ''
  }`;

  return {
    startingLabel,
    startingScoreHundredths: safeStartHundredths,
    startingScoreFormatted,
    matchedPhrases,
    uniqueCueCount,
    adjustedLabel,
    labelChanged,
    adjustedScoreHundredths,
    adjustedScoreFormatted,
    wasClamped,
    arithmeticText,
  };
}

/**
 * Splits input text into safe plain-text and matched-substring spans without
 * changing original casing or punctuation. Overlapping spans are merged.
 */
export function splitHighlightedSpans(text: string): {
  segments: HighlightSegment[];
  occurrenceCount: number;
} {
  if (!text) {
    return { segments: [], occurrenceCount: 0 };
  }

  const lower = text.toLowerCase();
  const rawRanges: Array<{ start: number; end: number }> = [];

  for (const phrase of HESITATION_PHRASES) {
    let searchFrom = 0;
    while (searchFrom < lower.length) {
      const idx = lower.indexOf(phrase, searchFrom);
      if (idx === -1) break;
      rawRanges.push({ start: idx, end: idx + phrase.length });
      searchFrom = idx + phrase.length;
    }
  }

  if (rawRanges.length === 0) {
    return {
      segments: [{ text, isMatch: false }],
      occurrenceCount: 0,
    };
  }

  rawRanges.sort((a, b) => a.start - b.start || b.end - a.end);

  const merged: Array<{ start: number; end: number }> = [];
  for (const range of rawRanges) {
    const prev = merged[merged.length - 1];
    if (prev && range.start <= prev.end) {
      prev.end = Math.max(prev.end, range.end);
    } else {
      merged.push({ ...range });
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const range of merged) {
    if (range.start > cursor) {
      segments.push({
        text: text.slice(cursor, range.start),
        isMatch: false,
      });
    }
    segments.push({
      text: text.slice(range.start, range.end),
      isMatch: true,
    });
    cursor = range.end;
  }

  if (cursor < text.length) {
    segments.push({
      text: text.slice(cursor),
      isMatch: false,
    });
  }

  return {
    segments,
    occurrenceCount: rawRanges.length,
  };
}
