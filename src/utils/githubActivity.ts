export const GITHUB_USERNAME = 'YogananthJ';
export const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;
export const GITHUB_REPOS_URL = `https://github.com/${GITHUB_USERNAME}?tab=repositories`;

export const GITHUB_CACHE_KEY_PREFIX = 'github_activity_cache_v5:';
export const LEGACY_GITHUB_CACHE_KEY = 'github_telemetry_cache_v4';
export const GITHUB_CACHE_SCHEMA_VERSION = 5;
export const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
export const GITHUB_REQUEST_TIMEOUT_MS = 10_000;
export const GITHUB_MAX_REPO_PAGES = 3;
export const GITHUB_MIN_REFRESH_INTERVAL_MS = 4_000;
export const SECONDARY_RATE_LIMIT_MIN_COOLDOWN_MS = 60_000;

export type ProviderId = 'github-rest' | 'contributions';

export type ResourceStatus = 'idle' | 'ok' | 'partial' | 'unavailable';

export type ErrorKind =
  | 'rate_limit'
  | 'secondary_limit'
  | 'forbidden'
  | 'not_found'
  | 'server'
  | 'offline'
  | 'timeout'
  | 'invalid'
  | 'html_fallback';

export interface ResourceError {
  kind: ErrorKind;
  message: string;
  provider: ProviderId;
  httpStatus?: number;
  retryAfterMs?: number;
  resetAtMs?: number;
}

export interface ResourceEnvelope<T> {
  status: ResourceStatus;
  source: string;
  fetchedAt: string | null;
  savedFromCache: boolean;
  data: T | null;
  error: ResourceError | null;
}

export interface GitHubProfileData {
  login: string;
  publicRepos: number;
  followers: number | null;
  following: number | null;
  htmlUrl: string;
}

export interface NormalizedRepo {
  id: number;
  name: string;
  fullName: string;
  htmlUrl: string;
  description: string | null;
  stargazersCount: number | null;
  forksCount: number | null;
  sizeKb: number | null;
  language: string | null;
  fork: boolean;
  updatedAt: string | null;
  pushedAt: string | null;
}

export interface RepoCoverage {
  reportedPublicRepos: number | null;
  loadedUniqueRepos: number;
  duplicatesRemoved: number;
  pagesFetched: number;
  pagesPlanned: number;
  pageCapReached: boolean;
  pageFailed: boolean;
  complete: boolean;
  reason: string | null;
}

export interface ReposResourceData {
  repos: NormalizedRepo[];
  coverage: RepoCoverage;
}

export interface NormalizedEvent {
  id: string;
  type: string;
  actionLabel: string;
  repoSlug: string;
  repoDisplayName: string;
  repoUrl: string;
  detail: string | null;
  sha: string | null;
  createdAt: string;
  dateKey: string;
}

export interface NormalizedContributionDay {
  date: string; // YYYY-MM-DD (UTC calendar day)
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface CalendarData {
  days: NormalizedContributionDay[];
  upstreamTotalLastYear: number | null;
  upstreamPeriodLabel: string;
  duplicateDatesRemoved: number;
  invalidEntriesIgnored: number;
  futureDatesIgnored: number;
}

export interface GitHubDashboardCache {
  schemaVersion: number;
  username: string;
  profile: ResourceEnvelope<GitHubProfileData>;
  repos: ResourceEnvelope<ReposResourceData>;
  events: ResourceEnvelope<NormalizedEvent[]>;
  calendar: ResourceEnvelope<CalendarData>;
  cooldowns: Record<ProviderId, number | null>;
}

export interface StarSummary {
  value: number | null;
  countedRepos: number;
  missingStarRepos: number;
  scopeLabel: string;
}

export interface LanguageEntry {
  language: string;
  count: number;
  percentage: number;
  color: string;
}

export interface LanguageSummary {
  entries: LanguageEntry[];
  topFive: LanguageEntry[];
  otherLanguagesCount: number;
  otherReposCount: number;
  otherPercentage: number;
  assignedRepos: number;
  unassignedRepos: number;
  totalLoadedRepos: number;
  forksCount: number;
  forksIncluded: true;
  leadLanguage: LanguageEntry | null;
  policyNote: string;
}

export type CalendarCellStatus = 'recorded' | 'missing' | 'future';

export interface CalendarCell {
  date: string;
  dayOfWeek: number; // 0 Sun .. 6 Sat
  status: CalendarCellStatus;
  count: number | null;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface CalendarMonthLabel {
  label: string;
  weekIndex: number;
}

export interface CalendarView {
  range: '26w' | '52w';
  weeks: CalendarCell[][];
  monthLabels: CalendarMonthLabel[];
  spanStart: string;
  spanEnd: string;
  spanLabel: string;
  totalInRange: number | null;
  recordedDays: number;
  missingDays: number;
  futureDays: number;
  expectedDays: number;
  coverageComplete: boolean;
  activeDays: number;
  peakDay: { date: string; count: number } | null;
  longestStreak: number | null;
  currentStreak: number | null;
  streakNote: string | null;
  monthlyTotals: Array<{ monthKey: string; label: string; count: number; missingDays: number }>;
  defaultSelectedDate: string;
}

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178C6',
  JavaScript: '#CA8A04',
  Python: '#3572A5',
  HTML: '#C2410C',
  CSS: '#6D28D9',
  'Jupyter Notebook': '#C2410C',
  Java: '#92400E',
  Astro: '#EA580C',
  C: '#52525B',
  'C++': '#BE185D',
  Shell: '#15803D',
  Rust: '#9A3412',
  Go: '#0369A1',
  Vue: '#047857',
};

const REPO_SLUG_REGEX = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function getCacheStorageKey(username = GITHUB_USERNAME): string {
  return `${GITHUB_CACHE_KEY_PREFIX}${username.toLowerCase()}`;
}

export function createIdleEnvelope<T>(source = 'none'): ResourceEnvelope<T> {
  return {
    status: 'idle',
    source,
    fetchedAt: null,
    savedFromCache: false,
    data: null,
    error: null,
  };
}

export function createEmptyCache(username = GITHUB_USERNAME): GitHubDashboardCache {
  return {
    schemaVersion: GITHUB_CACHE_SCHEMA_VERSION,
    username: username.toLowerCase(),
    profile: createIdleEnvelope<GitHubProfileData>('GitHub REST API (profile)'),
    repos: createIdleEnvelope<ReposResourceData>('GitHub REST API (repositories)'),
    events: createIdleEnvelope<NormalizedEvent[]>('GitHub REST API (public events)'),
    calendar: createIdleEnvelope<CalendarData>('Contribution calendar'),
    cooldowns: {
      'github-rest': null,
      contributions: null,
    },
  };
}

export function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value >= 0;
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_KEY_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function dateKeyToUtcMs(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, m - 1, d, 12, 0, 0);
}

export function utcMsToDateKey(ms: number): string {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayUtcDateKey(nowMs = Date.now()): string {
  return utcMsToDateKey(nowMs);
}

export function formatUtcDateKey(dateKey: string, includeYear = true): string {
  if (!isValidDateKey(dateKey)) return dateKey;
  const dt = new Date(dateKeyToUtcMs(dateKey));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(dt);
}

export function formatAbsoluteTimestamp(iso: string | null): string | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  }
}

export function formatRelativeTime(iso: string, nowMs = Date.now()): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return 'Unknown date';
  const diffSec = Math.floor((nowMs - ms) / 1000);
  if (diffSec < 0) return formatUtcDateKey(utcMsToDateKey(ms));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days < 30) return `${days}d ago`;
  return formatUtcDateKey(utcMsToDateKey(ms));
}

export function isValidIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || value.length < 10) return false;
  return Number.isFinite(Date.parse(value));
}

export function isSafeGitHubUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    return (
      parsed.protocol === 'https:' &&
      (host === 'github.com' || host === 'www.github.com')
    );
  } catch {
    return false;
  }
}

export function isValidRepoSlug(value: unknown): value is string {
  return typeof value === 'string' && REPO_SLUG_REGEX.test(value);
}

export function toSafeRepoUrl(slug: string, candidateUrl?: unknown): string | null {
  if (isSafeGitHubUrl(candidateUrl)) return candidateUrl;
  if (isValidRepoSlug(slug)) return `https://github.com/${slug}`;
  return null;
}

export function deriveContributionLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 3) return 1;
  if (count <= 6) return 2;
  if (count <= 13) return 3;
  return 4;
}

export function parseRetryAfterMs(headerValue: string | null, nowMs = Date.now()): number | undefined {
  if (!headerValue) return undefined;
  const trimmed = headerValue.trim();
  if (!trimmed) return undefined;
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number(trimmed);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return seconds * 1000;
    }
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, dateMs - nowMs);
  }
  return undefined;
}

export function parseRateLimitError(
  status: number,
  headers: Headers,
  bodyText: string,
  provider: ProviderId,
  nowMs = Date.now()
): ResourceError {
  const retryAfterMs = parseRetryAfterMs(headers.get('retry-after'), nowMs);
  const remainingHeader = headers.get('x-ratelimit-remaining');
  const resetHeader = headers.get('x-ratelimit-reset');
  const parsedResetEpochSec =
    resetHeader && /^\d+$/.test(resetHeader.trim()) ? Number(resetHeader.trim()) : null;
  const hasZeroRemaining = remainingHeader?.trim() === '0';
  const resetAtFromHeader =
    parsedResetEpochSec !== null &&
    Number.isFinite(parsedResetEpochSec) &&
    (hasZeroRemaining || status === 429)
      ? parsedResetEpochSec * 1000
      : undefined;

  const lowerBody = bodyText.toLowerCase();
  const isSecondaryLimit =
    lowerBody.includes('secondary rate limit') ||
    lowerBody.includes('abuse detection') ||
    ((status === 403 || status === 429) && retryAfterMs !== undefined && !hasZeroRemaining);

  const retryDeadline = retryAfterMs !== undefined ? nowMs + retryAfterMs : undefined;
  const candidates = [retryDeadline, resetAtFromHeader].filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v) && v > nowMs
  );
  let effectiveResetAtMs = candidates.length > 0 ? Math.max(...candidates) : undefined;

  if (isSecondaryLimit && !effectiveResetAtMs) {
    effectiveResetAtMs = nowMs + SECONDARY_RATE_LIMIT_MIN_COOLDOWN_MS;
  }

  const formatResetClause = (ms?: number): string => {
    if (!ms) return '';
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short',
      }).format(new Date(ms));
      return ` Retry available after ${formatted}.`;
    } catch {
      return '';
    }
  };

  if (status === 404) {
    return {
      kind: 'not_found',
      provider,
      httpStatus: 404,
      message:
        provider === 'github-rest'
          ? `GitHub account or endpoint not found for @${GITHUB_USERNAME}.`
          : 'Contribution calendar endpoint was not found.',
    };
  }

  if (isSecondaryLimit) {
    return {
      kind: 'secondary_limit',
      provider,
      httpStatus: status,
      retryAfterMs: effectiveResetAtMs ? Math.max(0, effectiveResetAtMs - nowMs) : SECONDARY_RATE_LIMIT_MIN_COOLDOWN_MS,
      resetAtMs: effectiveResetAtMs,
      message: `Temporary request limit triggered by the provider.${formatResetClause(effectiveResetAtMs)}`,
    };
  }

  const bodyIndicatesRateLimit =
    lowerBody.includes('api rate limit exceeded') ||
    lowerBody.includes('rate limit exceeded');

  if (status === 429 || (status === 403 && (hasZeroRemaining || effectiveResetAtMs !== undefined || bodyIndicatesRateLimit))) {
    return {
      kind: 'rate_limit',
      provider,
      httpStatus: status,
      retryAfterMs: effectiveResetAtMs ? Math.max(0, effectiveResetAtMs - nowMs) : undefined,
      resetAtMs: effectiveResetAtMs,
      message:
        provider === 'github-rest'
          ? `GitHub API rate limit reached.${formatResetClause(effectiveResetAtMs)}`
          : `Contribution calendar provider rate limit reached.${formatResetClause(effectiveResetAtMs)}`,
    };
  }

  if (status === 403) {
    return {
      kind: 'forbidden',
      provider,
      httpStatus: 403,
      message:
        provider === 'github-rest'
          ? 'Access to this GitHub endpoint was refused (HTTP 403). No rate-limit reset time was reported.'
          : 'Access to the contribution calendar endpoint was refused (HTTP 403).',
    };
  }

  if (status >= 500) {
    return {
      kind: 'server',
      provider,
      httpStatus: status,
      message:
        provider === 'github-rest'
          ? `GitHub returned a server error (HTTP ${status}).`
          : `Contribution calendar provider returned a server error (HTTP ${status}).`,
    };
  }

  return {
    kind: 'invalid',
    provider,
    httpStatus: status,
    message: `Unexpected response (HTTP ${status}) from ${
      provider === 'github-rest' ? 'GitHub API' : 'contribution calendar provider'
    }.`,
  };
}

export function classifyFetchException(err: unknown, provider: ProviderId): ResourceError {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      kind: 'offline',
      provider,
      message: 'You appear to be offline. Showing saved data if available.',
    };
  }

  if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
    return {
      kind: 'timeout',
      provider,
      message: `The ${provider === 'github-rest' ? 'GitHub API' : 'contribution calendar'} request timed out.`,
    };
  }

  return {
    kind: 'offline',
    provider,
    message: `Could not reach ${provider === 'github-rest' ? 'GitHub API' : 'the contribution calendar service'}.`,
  };
}

export function validateProfilePayload(raw: unknown, expectedLogin = GITHUB_USERNAME): GitHubProfileData | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.login !== 'string' || obj.login.toLowerCase() !== expectedLogin.toLowerCase()) {
    return null;
  }
  if (!isNonNegativeInteger(obj.public_repos)) {
    return null;
  }
  const htmlUrl = isSafeGitHubUrl(obj.html_url) ? obj.html_url : `https://github.com/${expectedLogin}`;
  return {
    login: obj.login,
    publicRepos: obj.public_repos,
    followers: isNonNegativeInteger(obj.followers) ? obj.followers : null,
    following: isNonNegativeInteger(obj.following) ? obj.following : null,
    htmlUrl,
  };
}

export function validateRepoItem(raw: unknown): NormalizedRepo | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (!isNonNegativeInteger(obj.id)) return null;
  if (typeof obj.name !== 'string' || obj.name.trim().length === 0) return null;
  const fullName = typeof obj.full_name === 'string' && isValidRepoSlug(obj.full_name)
    ? obj.full_name
    : null;
  if (!fullName) return null;
  const htmlUrl = toSafeRepoUrl(fullName, obj.html_url);
  if (!htmlUrl) return null;

  const language =
    typeof obj.language === 'string' && obj.language.trim().length > 0
      ? obj.language.trim()
      : null;

  return {
    id: obj.id,
    name: obj.name.trim(),
    fullName,
    htmlUrl,
    description:
      typeof obj.description === 'string' && obj.description.trim().length > 0
        ? obj.description.trim()
        : null,
    stargazersCount: isNonNegativeInteger(obj.stargazers_count) ? obj.stargazers_count : null,
    forksCount: isNonNegativeInteger(obj.forks_count) ? obj.forks_count : null,
    sizeKb: isNonNegativeInteger(obj.size) ? obj.size : null,
    language,
    fork: Boolean(obj.fork),
    updatedAt: isValidIsoTimestamp(obj.updated_at) ? obj.updated_at : null,
    pushedAt: isValidIsoTimestamp(obj.pushed_at) ? obj.pushed_at : null,
  };
}

export function dedupeReposById(items: NormalizedRepo[]): { unique: NormalizedRepo[]; duplicatesRemoved: number } {
  const byId = new Map<number, NormalizedRepo>();
  let duplicatesRemoved = 0;
  for (const repo of items) {
    if (byId.has(repo.id)) {
      duplicatesRemoved += 1;
    }
    byId.set(repo.id, repo);
  }
  return { unique: Array.from(byId.values()), duplicatesRemoved };
}

function formatEventActionLabel(type: string, payload: Record<string, unknown> | null): string {
  const action = typeof payload?.action === 'string' ? payload.action : null;
  switch (type) {
    case 'PushEvent':
      return 'Pushed commits to';
    case 'CreateEvent': {
      const refType = typeof payload?.ref_type === 'string' ? payload.ref_type : 'item';
      return `Created ${refType} in`;
    }
    case 'DeleteEvent': {
      const refType = typeof payload?.ref_type === 'string' ? payload.ref_type : 'ref';
      return `Deleted ${refType} in`;
    }
    case 'PullRequestEvent':
      return action ? `${action.charAt(0).toUpperCase() + action.slice(1)} PR in` : 'Pull request in';
    case 'IssuesEvent':
      return action ? `${action.charAt(0).toUpperCase() + action.slice(1)} issue in` : 'Issue activity in';
    case 'IssueCommentEvent':
      return 'Commented on issue in';
    case 'WatchEvent':
      return 'Starred';
    case 'ForkEvent':
      return 'Forked';
    case 'ReleaseEvent':
      return action ? `${action.charAt(0).toUpperCase() + action.slice(1)} release in` : 'Released in';
    case 'PublicEvent':
      return 'Made public';
    default:
      return type.replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2') + ' in';
  }
}

export function validateEventsPayload(raw: unknown): NormalizedEvent[] | null {
  if (!Array.isArray(raw)) return null;
  const normalized: NormalizedEvent[] = [];
  const seenIds = new Set<string>();

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' || typeof obj.id === 'number' ? String(obj.id) : null;
    const type = typeof obj.type === 'string' && obj.type.trim().length > 0 ? obj.type.trim() : null;
    const createdAt = isValidIsoTimestamp(obj.created_at) ? obj.created_at : null;
    const repoObj =
      obj.repo && typeof obj.repo === 'object' && !Array.isArray(obj.repo)
        ? (obj.repo as Record<string, unknown>)
        : null;
    const repoSlug = repoObj && isValidRepoSlug(repoObj.name) ? repoObj.name : null;
    if (!id || !type || !createdAt || !repoSlug) continue;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const repoUrl = toSafeRepoUrl(repoSlug);
    if (!repoUrl) continue;

    const payload =
      obj.payload && typeof obj.payload === 'object' && !Array.isArray(obj.payload)
        ? (obj.payload as Record<string, unknown>)
        : null;

    let detail: string | null = null;
    let sha: string | null = null;
    if (type === 'PushEvent' && Array.isArray(payload?.commits) && payload.commits.length > 0) {
      const firstCommit = payload.commits[0] as Record<string, unknown>;
      if (typeof firstCommit?.message === 'string' && firstCommit.message.trim().length > 0) {
        detail = firstCommit.message.split('\n')[0].trim();
      }
      if (typeof firstCommit?.sha === 'string' && /^[a-fA-F0-9]{7,40}$/.test(firstCommit.sha)) {
        sha = firstCommit.sha.slice(0, 7).toLowerCase();
      }
    } else if (type === 'CreateEvent' && typeof payload?.ref === 'string' && payload.ref.trim().length > 0) {
      detail = payload.ref.trim();
    } else if (type === 'PullRequestEvent' && payload?.pull_request && typeof payload.pull_request === 'object') {
      const pr = payload.pull_request as Record<string, unknown>;
      if (typeof pr.title === 'string' && pr.title.trim().length > 0) {
        detail = pr.title.trim();
      }
    } else if (type === 'IssuesEvent' && payload?.issue && typeof payload.issue === 'object') {
      const issue = payload.issue as Record<string, unknown>;
      if (typeof issue.title === 'string' && issue.title.trim().length > 0) {
        detail = issue.title.trim();
      }
    }

    const prefix = `${GITHUB_USERNAME.toLowerCase()}/`;
    const repoDisplayName = repoSlug.toLowerCase().startsWith(prefix)
      ? repoSlug.slice(GITHUB_USERNAME.length + 1)
      : repoSlug;

    const dateKey = utcMsToDateKey(Date.parse(createdAt));
    normalized.push({
      id,
      type,
      actionLabel: formatEventActionLabel(type, payload),
      repoSlug,
      repoDisplayName,
      repoUrl,
      detail,
      sha,
      createdAt,
      dateKey,
    });
  }

  normalized.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return normalized;
}

export function normalizeCalendarPayload(
  rawContributions: unknown,
  rawUpstreamTotal: unknown,
  todayUtcKey = getTodayUtcDateKey()
): CalendarData | null {
  if (!Array.isArray(rawContributions) || rawContributions.length === 0) return null;

  const byDate = new Map<string, NormalizedContributionDay>();
  let duplicateDatesRemoved = 0;
  let invalidEntriesIgnored = 0;
  let futureDatesIgnored = 0;

  for (const entry of rawContributions) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      invalidEntriesIgnored += 1;
      continue;
    }
    const obj = entry as Record<string, unknown>;
    if (!isValidDateKey(obj.date) || !isNonNegativeInteger(obj.count)) {
      invalidEntriesIgnored += 1;
      continue;
    }
    if (obj.date > todayUtcKey) {
      futureDatesIgnored += 1;
      continue;
    }
    const levelRaw = obj.level;
    const validLevel =
      typeof levelRaw === 'number' &&
      Number.isInteger(levelRaw) &&
      levelRaw >= 0 &&
      levelRaw <= 4 &&
      (obj.count === 0 ? levelRaw === 0 : levelRaw >= 1)
        ? (levelRaw as 0 | 1 | 2 | 3 | 4)
        : deriveContributionLevel(obj.count);

    if (byDate.has(obj.date)) {
      duplicateDatesRemoved += 1;
    }
    byDate.set(obj.date, {
      date: obj.date,
      count: obj.count,
      level: validLevel,
    });
  }

  const days = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  if (days.length === 0) return null;

  const upstreamTotalLastYear = isNonNegativeInteger(rawUpstreamTotal) ? rawUpstreamTotal : null;

  return {
    days,
    upstreamTotalLastYear,
    upstreamPeriodLabel: 'Last year (provider-reported)',
    duplicateDatesRemoved,
    invalidEntriesIgnored,
    futureDatesIgnored,
  };
}

export function computeStarSummary(
  reposData: ReposResourceData | null,
  reportedPublicRepos: number | null
): StarSummary {
  if (!reposData || reposData.repos.length === 0) {
    if (reportedPublicRepos === 0) {
      return {
        value: 0,
        countedRepos: 0,
        missingStarRepos: 0,
        scopeLabel: '0 public repositories reported',
      };
    }
    return {
      value: null,
      countedRepos: 0,
      missingStarRepos: 0,
      scopeLabel: 'Star count unavailable',
    };
  }

  let total = 0;
  let countedRepos = 0;
  let missingStarRepos = 0;

  for (const repo of reposData.repos) {
    if (isNonNegativeInteger(repo.stargazersCount)) {
      total += repo.stargazersCount;
      countedRepos += 1;
    } else {
      missingStarRepos += 1;
    }
  }

  if (countedRepos === 0) {
    return {
      value: null,
      countedRepos: 0,
      missingStarRepos,
      scopeLabel: 'No numeric star counts returned',
    };
  }

  const { coverage } = reposData;
  const repoNoun = countedRepos === 1 ? 'repository' : 'repositories';

  if (missingStarRepos > 0) {
    return {
      value: total,
      countedRepos,
      missingStarRepos,
      scopeLabel: `Stars across ${countedRepos} of ${reposData.repos.length} loaded ${repoNoun}`,
    };
  }

  if (!coverage.complete && reportedPublicRepos !== null) {
    return {
      value: total,
      countedRepos,
      missingStarRepos: 0,
      scopeLabel: `Stars across ${countedRepos} loaded ${repoNoun} · ${reportedPublicRepos} public repositories reported`,
    };
  }

  if (!coverage.complete) {
    return {
      value: total,
      countedRepos,
      missingStarRepos: 0,
      scopeLabel: `Stars across ${countedRepos} loaded ${repoNoun} (partial list)`,
    };
  }

  return {
    value: total,
    countedRepos,
    missingStarRepos: 0,
    scopeLabel: `Stars across ${countedRepos} loaded ${repoNoun}`,
  };
}

export function computeLanguageSummary(reposData: ReposResourceData | null): LanguageSummary {
  const repos = reposData?.repos ?? [];
  const counts = new Map<string, number>();
  let assignedRepos = 0;
  let unassignedRepos = 0;
  let forksCount = 0;

  for (const repo of repos) {
    if (repo.fork) forksCount += 1;
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
      assignedRepos += 1;
    } else {
      unassignedRepos += 1;
    }
  }

  const sorted = Array.from(counts.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0], 'en', { sensitivity: 'base' });
  });

  const entries: LanguageEntry[] = sorted.map(([language, count]) => ({
    language,
    count,
    percentage: assignedRepos > 0 ? Math.round((count / assignedRepos) * 1000) / 10 : 0,
    color: LANGUAGE_COLORS[language] || '#71717A',
  }));

  const topFive = entries.slice(0, 5);
  const remaining = entries.slice(5);
  const otherReposCount = remaining.reduce((sum, item) => sum + item.count, 0);
  const otherPercentage =
    assignedRepos > 0 ? Math.round((otherReposCount / assignedRepos) * 1000) / 10 : 0;

  const totalLoadedRepos = repos.length;
  const repoNoun = totalLoadedRepos === 1 ? 'repository' : 'repositories';
  const policyNote =
    totalLoadedRepos === 0
      ? 'No repository records loaded.'
      : `1 primary language per unique repository (forks included: ${forksCount}). ${assignedRepos} of ${totalLoadedRepos} loaded ${repoNoun} report a primary language${
          unassignedRepos > 0 ? `; ${unassignedRepos} without a reported language excluded from percentages` : ''
        }. Does not measure code volume or proficiency.`;

  return {
    entries,
    topFive,
    otherLanguagesCount: remaining.length,
    otherReposCount,
    otherPercentage,
    assignedRepos,
    unassignedRepos,
    totalLoadedRepos,
    forksCount,
    forksIncluded: true,
    leadLanguage: topFive[0] ?? null,
    policyNote,
  };
}

export function computeCalendarView(
  calendarData: CalendarData | null,
  range: '26w' | '52w',
  todayUtcKey = getTodayUtcDateKey()
): CalendarView | null {
  if (!calendarData || calendarData.days.length === 0) return null;

  const dayMap = new Map<string, NormalizedContributionDay>();
  for (const d of calendarData.days) {
    if (d.date <= todayUtcKey) {
      dayMap.set(d.date, d);
    }
  }
  if (dayMap.size === 0) return null;

  const sortedKeys = Array.from(dayMap.keys()).sort();
  const latestDataKey = sortedKeys[sortedKeys.length - 1];
  const anchorKey = latestDataKey <= todayUtcKey ? latestDataKey : todayUtcKey;

  const anchorMs = dateKeyToUtcMs(anchorKey);
  const anchorDow = new Date(anchorMs).getUTCDay(); // 0=Sun..6=Sat
  const saturdayEndMs = anchorMs + (6 - anchorDow) * 86_400_000;
  const numWeeks = range === '26w' ? 26 : 52;
  const totalCells = numWeeks * 7;
  const startMs = saturdayEndMs - (totalCells - 1) * 86_400_000;

  const weeks: CalendarCell[][] = [];
  const monthLabels: CalendarMonthLabel[] = [];
  const monthlyMap = new Map<string, { label: string; count: number; missingDays: number }>();

  let lastMonth = -1;
  let totalInRange = 0;
  let recordedDays = 0;
  let missingDays = 0;
  let futureDays = 0;
  let activeDays = 0;
  let peakDay: { date: string; count: number } | null = null;

  for (let w = 0; w < numWeeks; w += 1) {
    const week: CalendarCell[] = [];
    for (let dow = 0; dow < 7; dow += 1) {
      const cellMs = startMs + (w * 7 + dow) * 86_400_000;
      const dateStr = utcMsToDateKey(cellMs);
      const isFuture = dateStr > anchorKey || dateStr > todayUtcKey;

      if (dow === 0) {
        const dt = new Date(cellMs);
        const curMonth = dt.getUTCMonth();
        if (curMonth !== lastMonth) {
          monthLabels.push({
            label: new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(dt),
            weekIndex: w,
          });
          lastMonth = curMonth;
        }
      }

      if (isFuture) {
        futureDays += 1;
        week.push({ date: dateStr, dayOfWeek: dow, status: 'future', count: null, level: 0 });
        continue;
      }

      const monthKey = dateStr.slice(0, 7);
      const monthLabel = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(cellMs));
      const existingMonth = monthlyMap.get(monthKey) ?? { label: monthLabel, count: 0, missingDays: 0 };

      const match = dayMap.get(dateStr);
      if (!match) {
        missingDays += 1;
        existingMonth.missingDays += 1;
        monthlyMap.set(monthKey, existingMonth);
        week.push({ date: dateStr, dayOfWeek: dow, status: 'missing', count: null, level: 0 });
        continue;
      }

      recordedDays += 1;
      totalInRange += match.count;
      existingMonth.count += match.count;
      monthlyMap.set(monthKey, existingMonth);

      if (match.count > 0) {
        activeDays += 1;
        if (!peakDay || match.count > peakDay.count) {
          peakDay = { date: dateStr, count: match.count };
        }
      }

      week.push({
        date: dateStr,
        dayOfWeek: dow,
        status: 'recorded',
        count: match.count,
        level: match.level,
      });
    }
    weeks.push(week);
  }

  // Contiguous streak calculation strictly across consecutive UTC days (missing breaks streak)
  let longestStreak = 0;
  let runningStreak = 0;
  const flatNonFuture = weeks.flat().filter((c) => c.status !== 'future');
  for (const cell of flatNonFuture) {
    if (cell.status === 'recorded' && cell.count !== null && cell.count > 0) {
      runningStreak += 1;
      if (runningStreak > longestStreak) longestStreak = runningStreak;
    } else {
      runningStreak = 0;
    }
  }

  let currentStreak: number | null = 0;
  for (let i = flatNonFuture.length - 1; i >= 0; i -= 1) {
    const cell = flatNonFuture[i];
    if (cell.status === 'missing') {
      currentStreak = i === flatNonFuture.length - 1 ? null : currentStreak;
      break;
    }
    if (cell.count !== null && cell.count > 0) {
      currentStreak = (currentStreak ?? 0) + 1;
    } else {
      break;
    }
  }

  const expectedDays = recordedDays + missingDays;
  const coverageComplete = missingDays === 0 && recordedDays > 0;
  const streakNote =
    missingDays > 0
      ? `Streaks reflect contiguous recorded days only (${missingDays} missing ${
          missingDays === 1 ? 'day breaks' : 'days break'
        } streaks).`
      : null;

  const spanStart = utcMsToDateKey(startMs);
  const spanEnd = anchorKey;
  const spanLabel = `${formatUtcDateKey(spanStart)} – ${formatUtcDateKey(spanEnd)} (UTC)`;

  const monthlyTotals = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([monthKey, val]) => ({ monthKey, ...val }));

  return {
    range,
    weeks,
    monthLabels,
    spanStart,
    spanEnd,
    spanLabel,
    totalInRange: recordedDays > 0 ? totalInRange : null,
    recordedDays,
    missingDays,
    futureDays,
    expectedDays,
    coverageComplete,
    activeDays,
    peakDay,
    longestStreak: recordedDays > 0 ? longestStreak : null,
    currentStreak: recordedDays > 0 ? currentStreak : null,
    streakNote,
    monthlyTotals,
    defaultSelectedDate: anchorKey,
  };
}

export function groupEventsByDate(events: NormalizedEvent[]): Array<{ date: string; count: number }> {
  const counts = new Map<string, number>();
  for (const evt of events) {
    counts.set(evt.dateKey, (counts.get(evt.dateKey) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, count]) => ({ date, count }));
}

export function isEnvelopeFresh<T>(envelope: ResourceEnvelope<T>, nowMs = Date.now()): boolean {
  if (!envelope.fetchedAt) return false;
  if (envelope.status === 'idle' || envelope.status === 'unavailable') return false;
  const fetchedMs = Date.parse(envelope.fetchedAt);
  if (!Number.isFinite(fetchedMs)) return false;
  return nowMs - fetchedMs < GITHUB_CACHE_TTL_MS;
}

export function loadDashboardCache(username = GITHUB_USERNAME): GitHubDashboardCache | null {
  if (typeof window === 'undefined') return null;
  const key = getCacheStorageKey(username);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GitHubDashboardCache>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.schemaVersion !== GITHUB_CACHE_SCHEMA_VERSION ||
      typeof parsed.username !== 'string' ||
      parsed.username.toLowerCase() !== username.toLowerCase()
    ) {
      return null;
    }

    const base = createEmptyCache(username);

    // Re-validate each envelope independently so corrupt fields cannot leak in
    if (parsed.profile && typeof parsed.profile === 'object') {
      const p = parsed.profile as ResourceEnvelope<GitHubProfileData>;
      const validData =
        p.data && isNonNegativeInteger(p.data.publicRepos) && typeof p.data.login === 'string'
          ? p.data
          : null;
      if (validData && isValidIsoTimestamp(p.fetchedAt)) {
        base.profile = {
          status: 'ok',
          source: typeof p.source === 'string' ? p.source : 'GitHub REST API (profile)',
          fetchedAt: p.fetchedAt,
          savedFromCache: true,
          data: validData,
          error: null,
        };
      }
    }

    if (parsed.repos && typeof parsed.repos === 'object') {
      const r = parsed.repos as ResourceEnvelope<ReposResourceData>;
      if (
        r.data &&
        Array.isArray(r.data.repos) &&
        r.data.coverage &&
        isValidIsoTimestamp(r.fetchedAt)
      ) {
        base.repos = {
          status: r.status === 'partial' ? 'partial' : 'ok',
          source: typeof r.source === 'string' ? r.source : 'GitHub REST API (repositories)',
          fetchedAt: r.fetchedAt,
          savedFromCache: true,
          data: r.data,
          error: r.error ?? null,
        };
      }
    }

    if (parsed.events && typeof parsed.events === 'object') {
      const e = parsed.events as ResourceEnvelope<NormalizedEvent[]>;
      if (Array.isArray(e.data) && isValidIsoTimestamp(e.fetchedAt)) {
        const sanitized = e.data.filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            isValidRepoSlug(item.repoSlug) &&
            isSafeGitHubUrl(item.repoUrl) &&
            isValidIsoTimestamp(item.createdAt) &&
            isValidDateKey(item.dateKey)
        );
        base.events = {
          status: 'ok',
          source: typeof e.source === 'string' ? e.source : 'GitHub REST API (public events)',
          fetchedAt: e.fetchedAt,
          savedFromCache: true,
          data: sanitized,
          error: null,
        };
      }
    }

    if (parsed.calendar && typeof parsed.calendar === 'object') {
      const c = parsed.calendar as ResourceEnvelope<CalendarData>;
      if (
        c.data &&
        Array.isArray(c.data.days) &&
        c.data.days.length > 0 &&
        isValidIsoTimestamp(c.fetchedAt)
      ) {
        const normalized = normalizeCalendarPayload(c.data.days, c.data.upstreamTotalLastYear);
        if (normalized) {
          base.calendar = {
            status: 'ok',
            source: typeof c.source === 'string' ? c.source : 'Contribution calendar',
            fetchedAt: c.fetchedAt,
            savedFromCache: true,
            data: {
              ...normalized,
              upstreamPeriodLabel:
                typeof c.data.upstreamPeriodLabel === 'string'
                  ? c.data.upstreamPeriodLabel
                  : normalized.upstreamPeriodLabel,
            },
            error: null,
          };
        }
      }
    }

    if (parsed.cooldowns && typeof parsed.cooldowns === 'object') {
      const now = Date.now();
      const restCd = parsed.cooldowns['github-rest'];
      const contribCd = parsed.cooldowns.contributions;
      base.cooldowns = {
        'github-rest': typeof restCd === 'number' && Number.isFinite(restCd) && restCd > now ? restCd : null,
        contributions:
          typeof contribCd === 'number' && Number.isFinite(contribCd) && contribCd > now ? contribCd : null,
      };
    }

    return base;
  } catch {
    return null;
  }
}

export function saveDashboardCache(cache: GitHubDashboardCache): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(getCacheStorageKey(cache.username), JSON.stringify(cache));
    return true;
  } catch {
    // Storage blocked or quota exceeded — gracefully continue in memory
    return false;
  }
}

export function detectLegacyV4Cache(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(LEGACY_GITHUB_CACHE_KEY) !== null;
  } catch {
    return false;
  }
}

export function describeOverallFreshness(cache: GitHubDashboardCache): {
  kind: 'empty' | 'fresh' | 'mixed' | 'saved' | 'partial';
  label: string;
} {
  const envelopes = [cache.profile, cache.repos, cache.events, cache.calendar];
  const withData = envelopes.filter((e) => e.data !== null && e.fetchedAt !== null);
  if (withData.length === 0) {
    return { kind: 'empty', label: 'No data loaded' };
  }
  const hasUnavailable = envelopes.some((e) => e.status === 'unavailable' || e.status === 'partial');
  const timestamps = Array.from(
    new Set(withData.map((e) => Math.floor(Date.parse(e.fetchedAt as string) / 60_000)))
  );
  const anySaved = withData.some((e) => e.savedFromCache);

  if (timestamps.length > 1) {
    return {
      kind: 'mixed',
      label: hasUnavailable ? 'Partial data · mixed source ages' : 'Mixed source ages',
    };
  }
  if (hasUnavailable) {
    return {
      kind: 'partial',
      label: anySaved ? 'Partial saved data' : 'Partial data',
    };
  }
  if (anySaved) {
    return {
      kind: 'saved',
      label: 'Saved data',
    };
  }
  return {
    kind: 'fresh',
    label: 'Updated',
  };
}
