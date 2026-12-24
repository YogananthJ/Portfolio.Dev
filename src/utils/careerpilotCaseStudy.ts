export type CareerPilotScenarioId = 'long-reply' | 'run-failed' | 'timed-out';

export const CAREERPILOT_CHUNK_SIZE = 1900;

export const CAREERPILOT_SAMPLE_LENGTHS = [1900, 1901, 4250] as const;

export type CareerPilotSampleLength = (typeof CAREERPILOT_SAMPLE_LENGTHS)[number];

export const CAREERPILOT_DEFAULT_LENGTH: CareerPilotSampleLength = 4250;

export const CAREERPILOT_COMMIT_BASE =
  'https://github.com/YogananthJ/Careerpilot-Caspian/blob/32c87e0120dcc3e8f3f3011f7136d1b2fbef46ab';

export const CAREERPILOT_SOURCE_LINKS = {
  sharedHandler: {
    label: 'See shared handler',
    url: `${CAREERPILOT_COMMIT_BASE}/caspian_agent.py#L91-L134`,
    lineRange: 'caspian_agent.py · lines 91–134',
  },
  clientOverview: {
    label: 'See kickoff and polling',
    url: `${CAREERPILOT_COMMIT_BASE}/crewai_client.py#L20-L54`,
    lineRange: 'crewai_client.py · lines 20–54',
  },
  pollingLoop: {
    label: 'See the polling loop',
    url: `${CAREERPILOT_COMMIT_BASE}/crewai_client.py#L40-L74`,
    lineRange: 'crewai_client.py · lines 40–74',
  },
  failureHandling: {
    label: 'See failure handling',
    url: `${CAREERPILOT_COMMIT_BASE}/crewai_client.py#L56-L74`,
    lineRange: 'crewai_client.py · lines 56–74',
  },
  replySplitting: {
    label: 'See reply splitting',
    url: `${CAREERPILOT_COMMIT_BASE}/caspian_agent.py#L169-L190`,
    lineRange: 'caspian_agent.py · lines 169–190',
  },
  errorReply: {
    label: 'See retry-later reply',
    url: `${CAREERPILOT_COMMIT_BASE}/caspian_agent.py#L199-L214`,
    lineRange: 'caspian_agent.py · lines 199–214',
  },
} as const;

/**
 * Pure local slicer matching the project's fixed-size chunking loop.
 * Returns part lengths in posting order without creating an empty trailing part.
 */
export function splitMessageLength(
  totalLength: number,
  chunkSize: number = CAREERPILOT_CHUNK_SIZE
): number[] {
  if (
    !Number.isInteger(totalLength) ||
    totalLength <= 0 ||
    !Number.isInteger(chunkSize) ||
    chunkSize <= 0
  ) {
    return [];
  }

  const partCount = Math.ceil(totalLength / chunkSize);
  const parts: number[] = [];

  for (let index = 0; index < partCount; index += 1) {
    const start = index * chunkSize;
    const end = Math.min(start + chunkSize, totalLength);
    parts.push(end - start);
  }

  return parts;
}

export function formatMessageCount(partCount: number): string {
  return partCount === 1 ? '1 message' : `${partCount} messages`;
}

export function formatCharacterCount(count: number): string {
  const formatted = count.toLocaleString('en-US');
  return count === 1 ? `${formatted} character` : `${formatted} characters`;
}
