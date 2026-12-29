import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Code2,
  Download,
  ExternalLink,
  FolderGit2,
  GitCommit,
  Github,
  Printer,
  RefreshCw,
  Star,
  X,
} from 'lucide-react';
import { soundFX } from '../utils/soundEffects';
import { trackPortfolioExport } from '../utils/ga4';
import { useDialogA11y } from '../hooks/useDialogA11y';
import {
  GITHUB_MAX_REPO_PAGES,
  GITHUB_MIN_REFRESH_INTERVAL_MS,
  GITHUB_PROFILE_URL,
  GITHUB_REPOS_URL,
  GITHUB_REQUEST_TIMEOUT_MS,
  GITHUB_USERNAME,
  classifyFetchException,
  computeCalendarView,
  computeLanguageSummary,
  computeStarSummary,
  createEmptyCache,
  dedupeReposById,
  describeOverallFreshness,
  detectLegacyV4Cache,
  formatAbsoluteTimestamp,
  formatRelativeTime,
  formatUtcDateKey,
  getTodayUtcDateKey,
  isEnvelopeFresh,
  loadDashboardCache,
  normalizeCalendarPayload,
  parseRateLimitError,
  saveDashboardCache,
  validateEventsPayload,
  validateProfilePayload,
  validateRepoItem,
  type CalendarCell,
  type GitHubDashboardCache,
  type NormalizedEvent,
  type ReposResourceData,
  type ResourceEnvelope,
  type ResourceError,
} from '../utils/githubActivity';

interface GitHubActivitySectionProps {
  onExportModalOpenChange?: (isOpen: boolean) => void;
}

const HEATMAP_LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[var(--bg-surface)] border-[var(--border-color)]/35',
  1: 'bg-rose-200 dark:bg-[#581C2E] border-rose-300 dark:border-[#881337]',
  2: 'bg-rose-400 dark:bg-[#9F1239] border-rose-500 dark:border-[#BE123C]',
  3: 'bg-rose-600 dark:bg-[#E11D48] border-rose-700 dark:border-[#F43F5E]',
  4: 'bg-rose-800 dark:bg-[#FB7185] border-rose-900 dark:border-[#FFE4E6]',
};

const PRINT_LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: '#F4F4F5',
  1: '#FECDD3',
  2: '#FB7185',
  3: '#E11D48',
  4: '#881337',
};

const MISSING_CELL_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(135deg, transparent, transparent 2px, rgba(113,113,122,0.35) 2px, rgba(113,113,122,0.35) 4px)',
};

function combineAbortSignals(parent: AbortSignal, timeoutMs: number): AbortSignal {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => {
    controller.abort(new DOMException('Request timed out', 'TimeoutError'));
  }, timeoutMs);

  const onParentAbort = () => {
    window.clearTimeout(timeoutId);
    controller.abort(parent.reason);
  };

  if (parent.aborted) {
    window.clearTimeout(timeoutId);
    controller.abort(parent.reason);
  } else {
    parent.addEventListener('abort', onParentAbort, { once: true });
    controller.signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timeoutId);
        parent.removeEventListener('abort', onParentAbort);
      },
      { once: true }
    );
  }
  return controller.signal;
}

function formatCooldownRemaining(ms: number): string {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return secs === 0 ? `${mins}m` : `${mins}m ${secs}s`;
}

function formatCellStatusText(cell: CalendarCell): string {
  const dateLabel = formatUtcDateKey(cell.date);
  if (cell.status === 'future') {
    return `${dateLabel}: Future date (not included in totals)`;
  }
  if (cell.status === 'missing' || cell.count === null) {
    return `${dateLabel}: Unavailable (no record returned for this date)`;
  }
  if (cell.count === 0) {
    return `${dateLabel}: 0 contributions recorded`;
  }
  return `${dateLabel}: ${cell.count} contribution${cell.count === 1 ? '' : 's'} recorded`;
}

function buildSourceStatusBadge(env: ResourceEnvelope<unknown>): { label: string; tone: string } {
  if (env.status === 'idle') return { label: 'Loading', tone: 'text-zinc-600 bg-zinc-100 border-zinc-300' };
  if (env.status === 'unavailable') return { label: 'Unavailable', tone: 'text-rose-800 bg-rose-50 border-rose-300' };
  if (env.status === 'partial') {
    return {
      label: env.savedFromCache ? 'Partial (saved)' : 'Partial',
      tone: 'text-amber-900 bg-amber-50 border-amber-300',
    };
  }
  if (env.savedFromCache) return { label: 'Saved copy', tone: 'text-zinc-800 bg-zinc-100 border-zinc-300' };
  return { label: 'Loaded', tone: 'text-emerald-900 bg-emerald-50 border-emerald-300' };
}

export const GitHubActivitySection: React.FC<GitHubActivitySectionProps> = ({
  onExportModalOpenChange,
}) => {
  const reactId = useId();
  const headingId = `${reactId}-heading`;
  const statusRegionId = `${reactId}-status`;
  const exportDisabledReasonId = `${reactId}-export-reason`;

  const [state, setState] = useState<GitHubDashboardCache>(() => {
    const cached = loadDashboardCache(GITHUB_USERNAME);
    return cached ?? createEmptyCache(GITHUB_USERNAME);
  });
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    const cached = loadDashboardCache(GITHUB_USERNAME);
    if (!cached) return true;
    const anyData =
      cached.profile.data !== null ||
      cached.repos.data !== null ||
      cached.events.data !== null ||
      cached.calendar.data !== null;
    return !anyData;
  });
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [storageWarning, setStorageWarning] = useState<boolean>(false);
  const [legacyInvalidated, setLegacyInvalidated] = useState<boolean>(() => detectLegacyV4Cache());
  const [actionMessage, setActionMessage] = useState<string>('');
  const [heatMapRange, setHeatMapRange] = useState<'26w' | '52w'>('52w');
  const [showAllEvents, setShowAllEvents] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [focusedDate, setFocusedDate] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const stateRef = useRef<GitHubDashboardCache>(state);
  stateRef.current = state;

  const mountedRef = useRef<boolean>(true);
  const inFlightRef = useRef<Promise<void> | null>(null);
  const activeAbortRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef<number>(0);
  const lastManualRefreshRef = useRef<number>(0);
  const calendarScrollRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const exportModalRef = useRef<HTMLDivElement | null>(null);
  const exportTriggerRef = useRef<HTMLButtonElement | null>(null);

  useDialogA11y(isExportModalOpen, exportModalRef, () => {
    setIsExportModalOpen(false);
  });

  useEffect(() => {
    onExportModalOpenChange?.(isExportModalOpen);
  }, [isExportModalOpen, onExportModalOpenChange]);

  // Restore focus explicitly if modal closes via Escape/click
  const wasExportOpenRef = useRef<boolean>(false);
  useEffect(() => {
    if (wasExportOpenRef.current && !isExportModalOpen) {
      window.requestAnimationFrame(() => {
        exportTriggerRef.current?.focus();
      });
    }
    wasExportOpenRef.current = isExportModalOpen;
  }, [isExportModalOpen]);

  // Track active provider cooldowns and tick automatically so buttons re-enable without reload
  const restCooldownUntil = state.cooldowns['github-rest'];
  const contribCooldownUntil = state.cooldowns.contributions;
  const restCooldownRemaining =
    restCooldownUntil && restCooldownUntil > nowTick ? restCooldownUntil - nowTick : 0;
  const contribCooldownRemaining =
    contribCooldownUntil && contribCooldownUntil > nowTick ? contribCooldownUntil - nowTick : 0;

  useEffect(() => {
    const activeDeadlines = [restCooldownUntil, contribCooldownUntil].filter(
      (d): d is number => typeof d === 'number' && d > Date.now()
    );
    if (activeDeadlines.length === 0) return undefined;

    const intervalId = window.setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      const stillActive = activeDeadlines.some((d) => d > now);
      if (!stillActive) {
        window.clearInterval(intervalId);
        setActionMessage('Cooldown ended. You can refresh GitHub data now.');
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [restCooldownUntil, contribCooldownUntil]);

  // Clean up on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      activeAbortRef.current?.abort();
    };
  }, []);

  const commitState = useCallback((next: GitHubDashboardCache) => {
    stateRef.current = next;
    if (mountedRef.current) {
      setState(next);
    }
    const saved = saveDashboardCache(next);
    if (!saved && mountedRef.current) {
      setStorageWarning(true);
    }
  }, []);

  const retainWithError = useCallback(
    <T,>(prev: ResourceEnvelope<T>, error: ResourceError): ResourceEnvelope<T> => {
      if (prev.data !== null && prev.fetchedAt !== null) {
        return {
          ...prev,
          status: prev.status === 'partial' ? 'partial' : 'ok',
          savedFromCache: true,
          error,
        };
      }
      return {
        ...prev,
        status: 'unavailable',
        savedFromCache: false,
        error,
      };
    },
    []
  );

  const runFetch = useCallback(
    async (options: { force?: boolean; scope?: 'all' | 'rest' | 'calendar' } = {}) => {
      const force = Boolean(options.force);
      const scope = options.scope ?? 'all';

      // Deduplicate concurrent calls
      if (inFlightRef.current) {
        return inFlightRef.current;
      }

      const now = Date.now();
      setNowTick(now);

      if (force) {
        if (now - lastManualRefreshRef.current < GITHUB_MIN_REFRESH_INTERVAL_MS) {
          setActionMessage('Please wait a few seconds before refreshing again.');
          return;
        }
      }

      const current = stateRef.current;
      const shouldFetchRest =
        scope === 'all' || scope === 'rest';
      const shouldFetchCalendar =
        scope === 'all' || scope === 'calendar';

      const needRest =
        shouldFetchRest &&
        (force ||
          !isEnvelopeFresh(current.profile, now) ||
          !isEnvelopeFresh(current.repos, now) ||
          !isEnvelopeFresh(current.events, now));

      const needCalendar =
        shouldFetchCalendar && (force || !isEnvelopeFresh(current.calendar, now));

      const restBlockedUntil = current.cooldowns['github-rest'];
      const contribBlockedUntil = current.cooldowns.contributions;
      const restBlocked = typeof restBlockedUntil === 'number' && restBlockedUntil > now;
      const contribBlocked = typeof contribBlockedUntil === 'number' && contribBlockedUntil > now;

      if (!needRest && !needCalendar) {
        if (mountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
        return;
      }

      if (needRest && restBlocked && (!needCalendar || contribBlocked)) {
        const waitMs = Math.max(
          restBlocked ? restBlockedUntil - now : 0,
          contribBlocked ? contribBlockedUntil - now : 0
        );
        setActionMessage(`Rate limit cooldown active. Retry available in ${formatCooldownRemaining(waitMs)}.`);
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      if (force) {
        lastManualRefreshRef.current = now;
        setIsRefreshing(true);
        setActionMessage('Refreshing GitHub data…');
      } else {
        const hasAny =
          current.profile.data !== null ||
          current.repos.data !== null ||
          current.events.data !== null ||
          current.calendar.data !== null;
        if (!hasAny) {
          setIsLoading(true);
        } else {
          setIsRefreshing(true);
        }
      }

      const mySeq = requestSeqRef.current + 1;
      requestSeqRef.current = mySeq;
      const controller = new AbortController();
      activeAbortRef.current = controller;

      const task = (async () => {
        const next: GitHubDashboardCache = {
          ...stateRef.current,
          cooldowns: { ...stateRef.current.cooldowns },
        };
        const restHeaders: HeadersInit = { Accept: 'application/vnd.github+json' };
        const cacheBust = force ? `&_t=${now}` : '';
        const cacheBustRoot = force ? `?_t=${now}` : '';

        // --- Group A: GitHub REST API (profile, repos, events) ---
        if (needRest && !restBlocked) {
          let reportedPublicRepos: number | null = next.profile.data?.publicRepos ?? null;
          let restRateLimitedError: ResourceError | null = null;

          // 1. Profile
          if (force || !isEnvelopeFresh(next.profile, now)) {
            try {
              const profileRes = await fetch(
                `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}${cacheBustRoot}`,
                {
                  headers: restHeaders,
                  signal: combineAbortSignals(controller.signal, GITHUB_REQUEST_TIMEOUT_MS),
                }
              );

              if (!profileRes.ok) {
                const bodyText = await profileRes.text().catch(() => '');
                const parsedErr = parseRateLimitError(
                  profileRes.status,
                  profileRes.headers,
                  bodyText,
                  'github-rest',
                  Date.now()
                );
                if (parsedErr.resetAtMs) {
                  next.cooldowns['github-rest'] = parsedErr.resetAtMs;
                  restRateLimitedError = parsedErr;
                } else if (parsedErr.kind === 'rate_limit' || parsedErr.kind === 'secondary_limit') {
                  restRateLimitedError = parsedErr;
                }
                next.profile = retainWithError(next.profile, parsedErr);
              } else {
                const contentType = profileRes.headers.get('content-type') || '';
                if (!contentType.includes('application/json')) {
                  next.profile = retainWithError(next.profile, {
                    kind: 'html_fallback',
                    provider: 'github-rest',
                    message: 'Profile endpoint did not return JSON.',
                  });
                } else {
                  const json = await profileRes.json().catch(() => null);
                  const validated = validateProfilePayload(json, GITHUB_USERNAME);
                  if (!validated) {
                    next.profile = retainWithError(next.profile, {
                      kind: 'invalid',
                      provider: 'github-rest',
                      message: 'Profile response did not match the expected schema.',
                    });
                  } else {
                    reportedPublicRepos = validated.publicRepos;
                    next.profile = {
                      status: 'ok',
                      source: 'GitHub REST API (profile)',
                      fetchedAt: new Date().toISOString(),
                      savedFromCache: false,
                      data: validated,
                      error: null,
                    };
                  }
                }
              }
            } catch (err) {
              if (controller.signal.aborted) return;
              next.profile = retainWithError(next.profile, classifyFetchException(err, 'github-rest'));
            }
          }

          // Suppress subsequent REST calls if we just hit a quota/secondary limit
          if (restRateLimitedError) {
            if (force || !isEnvelopeFresh(next.repos, now)) {
              next.repos = retainWithError(next.repos, restRateLimitedError);
            }
            if (force || !isEnvelopeFresh(next.events, now)) {
              next.events = retainWithError(next.events, restRateLimitedError);
            }
          } else {
            // 2. Repositories (deduped by ID, capped at 3 pages, explicit coverage reporting)
            if (force || !isEnvelopeFresh(next.repos, now)) {
              const pagesPlanned =
                reportedPublicRepos !== null && reportedPublicRepos > 0
                  ? Math.min(Math.ceil(reportedPublicRepos / 100), GITHUB_MAX_REPO_PAGES)
                  : reportedPublicRepos === 0
                  ? 0
                  : 1;
              const rawItems: ReturnType<typeof validateRepoItem>[] = [];
              let pagesFetched = 0;
              let pageFailed = false;
              let repoErr: ResourceError | null = null;
              let reachedShortPage = false;

              if (pagesPlanned === 0) {
                next.repos = {
                  status: 'ok',
                  source: 'GitHub REST API (repositories)',
                  fetchedAt: new Date().toISOString(),
                  savedFromCache: false,
                  data: {
                    repos: [],
                    coverage: {
                      reportedPublicRepos: 0,
                      loadedUniqueRepos: 0,
                      duplicatesRemoved: 0,
                      pagesFetched: 0,
                      pagesPlanned: 0,
                      pageCapReached: false,
                      pageFailed: false,
                      complete: true,
                      reason: null,
                    },
                  },
                  error: null,
                };
              } else {
                for (let page = 1; page <= pagesPlanned; page += 1) {
                  try {
                    const pageRes = await fetch(
                      `https://api.github.com/users/${encodeURIComponent(
                        GITHUB_USERNAME
                      )}/repos?per_page=100&page=${page}&sort=updated${cacheBust}`,
                      {
                        headers: restHeaders,
                        signal: combineAbortSignals(controller.signal, GITHUB_REQUEST_TIMEOUT_MS),
                      }
                    );
                    if (!pageRes.ok) {
                      const bodyText = await pageRes.text().catch(() => '');
                      repoErr = parseRateLimitError(
                        pageRes.status,
                        pageRes.headers,
                        bodyText,
                        'github-rest',
                        Date.now()
                      );
                      if (repoErr.resetAtMs) {
                        next.cooldowns['github-rest'] = repoErr.resetAtMs;
                      }
                      if (repoErr.kind === 'rate_limit' || repoErr.kind === 'secondary_limit') {
                        restRateLimitedError = repoErr;
                      }
                      pageFailed = true;
                      break;
                    }
                    const ct = pageRes.headers.get('content-type') || '';
                    if (!ct.includes('application/json')) {
                      repoErr = {
                        kind: 'html_fallback',
                        provider: 'github-rest',
                        message: 'Repository list endpoint did not return JSON.',
                      };
                      pageFailed = true;
                      break;
                    }
                    const pageJson = await pageRes.json().catch(() => null);
                    if (!Array.isArray(pageJson)) {
                      repoErr = {
                        kind: 'invalid',
                        provider: 'github-rest',
                        message: 'Repository list response was not an array.',
                      };
                      pageFailed = true;
                      break;
                    }
                    pagesFetched += 1;
                    for (const item of pageJson) {
                      const validated = validateRepoItem(item);
                      if (validated) rawItems.push(validated);
                    }
                    if (pageJson.length < 100) {
                      reachedShortPage = true;
                      break;
                    }
                  } catch (err) {
                    if (controller.signal.aborted) return;
                    repoErr = classifyFetchException(err, 'github-rest');
                    pageFailed = true;
                    break;
                  }
                }

                const validList = rawItems.filter((x): x is NonNullable<typeof x> => x !== null);
                const { unique, duplicatesRemoved } = dedupeReposById(validList);
                const pageCapReached =
                  !pageFailed &&
                  !reachedShortPage &&
                  pagesFetched >= GITHUB_MAX_REPO_PAGES &&
                  (reportedPublicRepos === null || unique.length < reportedPublicRepos);
                const countMismatch =
                  reportedPublicRepos !== null && unique.length !== reportedPublicRepos;
                const complete = !pageFailed && !pageCapReached && !countMismatch;

                let reason: string | null = null;
                if (pageFailed) {
                  reason =
                    reportedPublicRepos !== null
                      ? `Loaded ${unique.length} of ${reportedPublicRepos} reported public repositories (a page request failed).`
                      : `Loaded ${unique.length} repositories before a page request failed.`;
                } else if (pageCapReached) {
                  reason =
                    reportedPublicRepos !== null
                      ? `Loaded ${unique.length} of ${reportedPublicRepos} reported public repositories (stopped at ${GITHUB_MAX_REPO_PAGES}-page request limit).`
                      : `Loaded ${unique.length} repositories (stopped at ${GITHUB_MAX_REPO_PAGES}-page request limit).`;
                } else if (countMismatch && reportedPublicRepos !== null) {
                  reason = `Loaded ${unique.length} unique repositories; profile reports ${reportedPublicRepos}.`;
                }

                if (unique.length === 0 && pageFailed) {
                  next.repos = retainWithError(
                    next.repos,
                    repoErr ?? {
                      kind: 'invalid',
                      provider: 'github-rest',
                      message: 'Could not load public repositories.',
                    }
                  );
                } else if (unique.length === 0 && reportedPublicRepos && reportedPublicRepos > 0) {
                  next.repos = retainWithError(next.repos, {
                    kind: 'invalid',
                    provider: 'github-rest',
                    message: 'Repository endpoint returned no valid repository records.',
                  });
                } else {
                  const data: ReposResourceData = {
                    repos: unique,
                    coverage: {
                      reportedPublicRepos,
                      loadedUniqueRepos: unique.length,
                      duplicatesRemoved,
                      pagesFetched,
                      pagesPlanned,
                      pageCapReached,
                      pageFailed,
                      complete,
                      reason,
                    },
                  };
                  next.repos = {
                    status: complete ? 'ok' : 'partial',
                    source: 'GitHub REST API (repositories)',
                    fetchedAt: new Date().toISOString(),
                    savedFromCache: false,
                    data,
                    error: pageFailed ? repoErr : null,
                  };
                }
              }
            }

            // 3. Public Events (independent bounded feed — never converted into contributions)
            if (restRateLimitedError) {
              if (force || !isEnvelopeFresh(next.events, now)) {
                next.events = retainWithError(next.events, restRateLimitedError);
              }
            } else if (force || !isEnvelopeFresh(next.events, now)) {
              try {
                const eventsRes = await fetch(
                  `https://api.github.com/users/${encodeURIComponent(
                    GITHUB_USERNAME
                  )}/events/public?per_page=100${cacheBust}`,
                  {
                    headers: restHeaders,
                    signal: combineAbortSignals(controller.signal, GITHUB_REQUEST_TIMEOUT_MS),
                  }
                );
                if (!eventsRes.ok) {
                  const bodyText = await eventsRes.text().catch(() => '');
                  const evtErr = parseRateLimitError(
                    eventsRes.status,
                    eventsRes.headers,
                    bodyText,
                    'github-rest',
                    Date.now()
                  );
                  if (evtErr.resetAtMs) {
                    next.cooldowns['github-rest'] = evtErr.resetAtMs;
                  }
                  next.events = retainWithError(next.events, evtErr);
                } else {
                  const ct = eventsRes.headers.get('content-type') || '';
                  if (!ct.includes('application/json')) {
                    next.events = retainWithError(next.events, {
                      kind: 'html_fallback',
                      provider: 'github-rest',
                      message: 'Public events endpoint did not return JSON.',
                    });
                  } else {
                    const eventsJson = await eventsRes.json().catch(() => null);
                    const validatedEvents = validateEventsPayload(eventsJson);
                    if (!validatedEvents) {
                      next.events = retainWithError(next.events, {
                        kind: 'invalid',
                        provider: 'github-rest',
                        message: 'Public events response was not a valid list.',
                      });
                    } else {
                      next.events = {
                        status: 'ok',
                        source: 'GitHub REST API (public events)',
                        fetchedAt: new Date().toISOString(),
                        savedFromCache: false,
                        data: validatedEvents,
                        error: null,
                      };
                    }
                  }
                }
              } catch (err) {
                if (controller.signal.aborted) return;
                next.events = retainWithError(
                  next.events,
                  classifyFetchException(err, 'github-rest')
                );
              }
            }
          }
        } else if (needRest && restBlocked && restBlockedUntil) {
          const cdErr: ResourceError = {
            kind: 'rate_limit',
            provider: 'github-rest',
            resetAtMs: restBlockedUntil,
            message: `GitHub API cooldown active. Retry available in ${formatCooldownRemaining(
              restBlockedUntil - now
            )}.`,
          };
          next.profile = retainWithError(next.profile, cdErr);
          next.repos = retainWithError(next.repos, cdErr);
          next.events = retainWithError(next.events, cdErr);
        }

        // --- Group B: Contribution Calendar (proxy -> permitted fallback ONLY when proxy unavailable/non-JSON) ---
        if (needCalendar && !contribBlocked) {
          let resolved = false;
          let calendarErr: ResourceError | null = null;
          let allowDirectFallback = false;

          try {
            const proxyRes = await fetch(
              `/api/github-contributions?username=${encodeURIComponent(GITHUB_USERNAME)}${
                force ? '&force=true' : ''
              }`,
              {
                signal: combineAbortSignals(controller.signal, GITHUB_REQUEST_TIMEOUT_MS),
              }
            );
            const ct = proxyRes.headers.get('content-type') || '';

            if (proxyRes.status === 404) {
              // Static preview with no backend proxy route
              allowDirectFallback = true;
              calendarErr = {
                kind: 'not_found',
                provider: 'contributions',
                httpStatus: 404,
                message: 'Same-origin contributions proxy is not available here.',
              };
            } else if (proxyRes.ok && !ct.includes('application/json')) {
              // Static preview SPA HTML 200 fallback
              allowDirectFallback = true;
              calendarErr = {
                kind: 'html_fallback',
                provider: 'contributions',
                httpStatus: proxyRes.status,
                message: 'Contributions proxy returned HTML instead of JSON.',
              };
            } else if (!proxyRes.ok) {
              const bodyText = await proxyRes.text().catch(() => '');
              calendarErr = parseRateLimitError(
                proxyRes.status,
                proxyRes.headers,
                bodyText,
                'contributions',
                Date.now()
              );
              if (calendarErr.resetAtMs) {
                next.cooldowns.contributions = calendarErr.resetAtMs;
              }
              // Do NOT bypass throttled upstream or server errors by calling upstream directly
              allowDirectFallback = false;
            } else {
              const json = await proxyRes.json().catch(() => null);
              if (json && json.stale === true) {
                // Server returned its stale cache because upstream failed; preserve prior timestamp honestly
                const staleFetchedAt =
                  typeof json.fetchedAt === 'string' && Number.isFinite(Date.parse(json.fetchedAt))
                    ? json.fetchedAt
                    : next.calendar.fetchedAt;
                const normalizedStale = normalizeCalendarPayload(
                  json.contributions,
                  json.totalContributions,
                  getTodayUtcDateKey(Date.now())
                );
                if (normalizedStale && staleFetchedAt) {
                  next.calendar = {
                    status: 'ok',
                    source: 'Same-origin proxy (cached upstream copy)',
                    fetchedAt: staleFetchedAt,
                    savedFromCache: true,
                    data: normalizedStale,
                    error: {
                      kind: 'server',
                      provider: 'contributions',
                      message: 'Upstream contribution service failed during refresh; showing saved calendar.',
                    },
                  };
                  resolved = true;
                } else {
                  calendarErr = {
                    kind: 'invalid',
                    provider: 'contributions',
                    message: 'Contribution proxy returned incomplete cached data.',
                  };
                }
              } else {
                const normalized = normalizeCalendarPayload(
                  json?.contributions,
                  json?.totalContributions,
                  getTodayUtcDateKey(Date.now())
                );
                if (json?.success !== false && normalized) {
                  const serverFetchedAt =
                    typeof json?.fetchedAt === 'string' && Number.isFinite(Date.parse(json.fetchedAt))
                      ? json.fetchedAt
                      : new Date().toISOString();
                  next.calendar = {
                    status: 'ok',
                    source: 'Same-origin proxy (/api/github-contributions)',
                    fetchedAt: serverFetchedAt,
                    savedFromCache: false,
                    data: normalized,
                    error: null,
                  };
                  resolved = true;
                } else {
                  calendarErr = {
                    kind: 'invalid',
                    provider: 'contributions',
                    message: 'Contribution calendar response did not contain valid dated counts.',
                  };
                }
              }
            }
          } catch (err) {
            if (controller.signal.aborted) return;
            // Network/route failure on proxy (e.g. static host); allow direct fallback if online
            calendarErr = classifyFetchException(err, 'contributions');
            allowDirectFallback = calendarErr.kind !== 'offline';
          }

          if (!resolved && allowDirectFallback) {
            try {
              const directRes = await fetch(
                `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(
                  GITHUB_USERNAME
                )}?y=last${cacheBust}`,
                {
                  headers: { Accept: 'application/json' },
                  signal: combineAbortSignals(controller.signal, GITHUB_REQUEST_TIMEOUT_MS),
                }
              );
              if (!directRes.ok) {
                const bodyText = await directRes.text().catch(() => '');
                calendarErr = parseRateLimitError(
                  directRes.status,
                  directRes.headers,
                  bodyText,
                  'contributions',
                  Date.now()
                );
                if (calendarErr.resetAtMs) {
                  next.cooldowns.contributions = calendarErr.resetAtMs;
                }
              } else {
                const ct = directRes.headers.get('content-type') || '';
                if (!ct.includes('application/json')) {
                  calendarErr = {
                    kind: 'html_fallback',
                    provider: 'contributions',
                    message: 'Public contribution service did not return JSON.',
                  };
                } else {
                  const directJson = await directRes.json().catch(() => null);
                  const normalized = normalizeCalendarPayload(
                    directJson?.contributions,
                    directJson?.total?.lastYear,
                    getTodayUtcDateKey(Date.now())
                  );
                  if (normalized) {
                    next.calendar = {
                      status: 'ok',
                      source: 'Public contribution feed (github-contributions-api.jogruber.de)',
                      fetchedAt: new Date().toISOString(),
                      savedFromCache: false,
                      data: normalized,
                      error: null,
                    };
                    resolved = true;
                  } else {
                    calendarErr = {
                      kind: 'invalid',
                      provider: 'contributions',
                      message: 'Contribution calendar feed did not contain valid dated counts.',
                    };
                  }
                }
              }
            } catch (err) {
              if (controller.signal.aborted) return;
              calendarErr = classifyFetchException(err, 'contributions');
            }
          }

          if (!resolved) {
            next.calendar = retainWithError(
              next.calendar,
              calendarErr ?? {
                kind: 'invalid',
                provider: 'contributions',
                message: 'Contribution calendar is unavailable right now.',
              }
            );
          }
        } else if (needCalendar && contribBlocked && contribBlockedUntil) {
          next.calendar = retainWithError(next.calendar, {
            kind: 'rate_limit',
            provider: 'contributions',
            resetAtMs: contribBlockedUntil,
            message: `Contribution calendar cooldown active. Retry available in ${formatCooldownRemaining(
              contribBlockedUntil - now
            )}.`,
          });
        }

        // Guard against stale late responses
        if (!mountedRef.current || requestSeqRef.current !== mySeq || controller.signal.aborted) {
          return;
        }

        if (next.calendar.data !== null) {
          setLegacyInvalidated(false);
        }

        commitState(next);
        setNowTick(Date.now());
        if (force) {
          const freshness = describeOverallFreshness(next);
          setActionMessage(
            freshness.kind === 'fresh'
              ? 'GitHub activity refreshed.'
              : `Refresh complete: ${freshness.label}.`
          );
        }
      })();

      inFlightRef.current = task;
      try {
        await task;
      } finally {
        if (inFlightRef.current === task) {
          inFlightRef.current = null;
        }
        if (activeAbortRef.current === controller) {
          activeAbortRef.current = null;
        }
        if (mountedRef.current && requestSeqRef.current === mySeq) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [commitState, retainWithError]
  );

  // Initial load on mount
  useEffect(() => {
    runFetch({ force: false, scope: 'all' });
  }, [runFetch]);

  // Derived metrics (strictly validated & honest)
  const reportedPublicRepos = state.profile.data?.publicRepos ?? null;
  const starSummary = useMemo(
    () => computeStarSummary(state.repos.data, reportedPublicRepos),
    [state.repos.data, reportedPublicRepos]
  );
  const languageSummary = useMemo(
    () => computeLanguageSummary(state.repos.data),
    [state.repos.data]
  );
  const calendarView = useMemo(
    () => computeCalendarView(state.calendar.data, heatMapRange, getTodayUtcDateKey()),
    [state.calendar.data, heatMapRange]
  );

  const freshness = useMemo(() => describeOverallFreshness(state), [state]);
  const eventsList: NormalizedEvent[] = state.events.data ?? [];
  const visibleEvents = showAllEvents ? eventsList.slice(0, 20) : eventsList.slice(0, 6);

  const hasAnyUsableData =
    state.profile.data !== null ||
    state.repos.data !== null ||
    state.events.data !== null ||
    state.calendar.data !== null;

  // Keep roving tab index synced to a valid cell inside the current calendar view
  const flatCells = useMemo(() => (calendarView ? calendarView.weeks.flat() : []), [calendarView]);
  const cellIndexByDate = useMemo(() => {
    const map = new Map<string, number>();
    flatCells.forEach((cell, idx) => map.set(cell.date, idx));
    return map;
  }, [flatCells]);

  const activeFocusedDate = useMemo(() => {
    if (!calendarView) return null;
    if (focusedDate && cellIndexByDate.has(focusedDate)) return focusedDate;
    return calendarView.defaultSelectedDate;
  }, [calendarView, focusedDate, cellIndexByDate]);

  const activeSelectedCell = useMemo(() => {
    if (!calendarView) return null;
    const target = selectedDate ?? activeFocusedDate ?? calendarView.defaultSelectedDate;
    const idx = cellIndexByDate.get(target);
    return idx !== undefined ? flatCells[idx] : null;
  }, [calendarView, selectedDate, activeFocusedDate, cellIndexByDate, flatCells]);

  // Scroll calendar wrapper to show latest dates first on narrow viewports
  useEffect(() => {
    const scroller = calendarScrollRef.current;
    if (!scroller || !calendarView) return;
    window.requestAnimationFrame(() => {
      scroller.scrollLeft = scroller.scrollWidth;
    });
  }, [calendarView, heatMapRange]);

  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, cell: CalendarCell) => {
    if (!calendarView) return;
    const currentIdx = cellIndexByDate.get(cell.date);
    if (currentIdx === undefined) return;
    let nextIdx: number | null = null;

    switch (e.key) {
      case 'ArrowLeft':
        nextIdx = Math.max(0, currentIdx - 7);
        break;
      case 'ArrowRight':
        nextIdx = Math.min(flatCells.length - 1, currentIdx + 7);
        break;
      case 'ArrowUp':
        nextIdx = Math.max(0, currentIdx - 1);
        break;
      case 'ArrowDown':
        nextIdx = Math.min(flatCells.length - 1, currentIdx + 1);
        break;
      case 'Home':
        nextIdx = 0;
        break;
      case 'End': {
        const lastNonFuture = [...flatCells].reverse().find((c) => c.status !== 'future');
        nextIdx = lastNonFuture ? (cellIndexByDate.get(lastNonFuture.date) ?? flatCells.length - 1) : flatCells.length - 1;
        break;
      }
      case 'Enter':
      case ' ':
        e.preventDefault();
        setSelectedDate(cell.date);
        setActionMessage(formatCellStatusText(cell));
        return;
      default:
        return;
    }

    if (nextIdx !== null && nextIdx !== currentIdx) {
      e.preventDefault();
      const targetCell = flatCells[nextIdx];
      setFocusedDate(targetCell.date);
      setSelectedDate(targetCell.date);
      const btn = cellRefs.current.get(targetCell.date);
      btn?.focus();
    }
  };

  // Compute readable header timestamp summary
  const sourceTimestamps = useMemo(() => {
    const entries = [
      { label: 'Profile', env: state.profile },
      { label: 'Repositories', env: state.repos },
      { label: 'Public events', env: state.events },
      { label: 'Contribution calendar', env: state.calendar },
    ];
    return entries;
  }, [state]);

  const headerTimestampLabel = useMemo(() => {
    const valid = sourceTimestamps
      .map((s) => s.env.fetchedAt)
      .filter((ts): ts is string => typeof ts === 'string' && Number.isFinite(Date.parse(ts)));
    if (valid.length === 0) return null;
    const uniqueMinutes = new Set(valid.map((ts) => Math.floor(Date.parse(ts) / 60_000)));
    if (uniqueMinutes.size > 1) {
      const latest = valid.sort((a, b) => Date.parse(b) - Date.parse(a))[0];
      return `Mixed source ages · latest ${formatAbsoluteTimestamp(latest)}`;
    }
    return `Updated ${formatAbsoluteTimestamp(valid[0])}`;
  }, [sourceTimestamps]);

  const handleManualRefresh = () => {
    soundFX.playClick();
    runFetch({ force: true, scope: 'all' });
  };

  const handleRetryCalendar = () => {
    soundFX.playClick();
    runFetch({ force: true, scope: 'calendar' });
  };

  const handleRetryRest = () => {
    soundFX.playClick();
    runFetch({ force: true, scope: 'rest' });
  };

  const handleDownloadJSON = () => {
    if (!hasAnyUsableData) return;
    soundFX.playClick();
    trackPortfolioExport('github_audit_json', 'github-activity');

    const payload = {
      schemaVersion: 5,
      user: GITHUB_USERNAME,
      profileUrl: GITHUB_PROFILE_URL,
      exportedAt: new Date().toISOString(),
      overallStatus: freshness.label,
      // Backwards-friendly top-level summary fields (explicit null when unavailable)
      publicRepoCount: reportedPublicRepos,
      totalStars: starSummary.value,
      starsScope: starSummary.scopeLabel,
      sources: {
        profile: {
          status: state.profile.status,
          source: state.profile.source,
          fetchedAt: state.profile.fetchedAt,
          savedFromCache: state.profile.savedFromCache,
          error: state.profile.error?.message ?? null,
        },
        repos: {
          status: state.repos.status,
          source: state.repos.source,
          fetchedAt: state.repos.fetchedAt,
          savedFromCache: state.repos.savedFromCache,
          coverage: state.repos.data?.coverage ?? null,
          error: state.repos.error?.message ?? null,
        },
        events: {
          status: state.events.status,
          source: state.events.source,
          fetchedAt: state.events.fetchedAt,
          savedFromCache: state.events.savedFromCache,
          returnedCount: state.events.data ? state.events.data.length : null,
          error: state.events.error?.message ?? null,
        },
        calendar: {
          status: state.calendar.status,
          source: state.calendar.source,
          fetchedAt: state.calendar.fetchedAt,
          savedFromCache: state.calendar.savedFromCache,
          error: state.calendar.error?.message ?? null,
        },
      },
      languageSummary:
        state.repos.data !== null
          ? {
              assignedRepos: languageSummary.assignedRepos,
              unassignedRepos: languageSummary.unassignedRepos,
              totalLoadedRepos: languageSummary.totalLoadedRepos,
              forksIncluded: true,
              forksCount: languageSummary.forksCount,
              policyNote: languageSummary.policyNote,
              languages: languageSummary.entries,
            }
          : null,
      calendar:
        calendarView && state.calendar.data
          ? {
              selectedRange: calendarView.range,
              spanStart: calendarView.spanStart,
              spanEnd: calendarView.spanEnd,
              totalInRange: calendarView.totalInRange,
              recordedDays: calendarView.recordedDays,
              missingDays: calendarView.missingDays,
              futureDays: calendarView.futureDays,
              coverageComplete: calendarView.coverageComplete,
              activeDays: calendarView.activeDays,
              peakDay: calendarView.peakDay,
              longestStreak: calendarView.longestStreak,
              currentStreak: calendarView.currentStreak,
              streakNote: calendarView.streakNote,
              upstreamTotalLastYear: state.calendar.data.upstreamTotalLastYear,
              upstreamPeriodLabel: state.calendar.data.upstreamPeriodLabel,
              days: state.calendar.data.days,
            }
          : null,
      recentEvents: state.events.data
        ? state.events.data.slice(0, 20).map((evt) => ({
            id: evt.id,
            type: evt.type,
            action: evt.actionLabel,
            repo: evt.repoSlug,
            repoUrl: evt.repoUrl,
            createdAt: evt.createdAt,
            detail: evt.detail,
            sha: evt.sha,
          }))
        : null,
      notes: [
        'Public events are a bounded feed and are never converted into contribution counts, streaks, or calendar days.',
        'Unknown values are represented explicitly as null.',
        'Language shares count one primary language per unique loaded repository (forks included) and exclude repositories without a reported language.',
      ],
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `github-activity-${GITHUB_USERNAME}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setActionMessage('Downloaded GitHub activity JSON report.');
  };

  const handlePrint = () => {
    soundFX.playClick();
    trackPortfolioExport('github_report_print', 'github-activity');
    window.print();
  };

  const allRefreshBlocked =
    restCooldownRemaining > 0 && contribCooldownRemaining > 0;

  return (
    <section
      aria-labelledby={headingId}
      className="py-16 sm:py-20 border-t-2 border-[var(--border-color)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Polite live region for screen reader announcements */}
        <p id={statusRegionId} className="sr-only" aria-live="polite" aria-atomic="true">
          {actionMessage}
        </p>

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b-2 border-[var(--border-color)] mb-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-mono font-semibold uppercase tracking-wider bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] mb-3">
              <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>03 — Open-Source Activity</span>
            </div>
            <h2
              id={headingId}
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-[var(--text-main)]"
            >
              GitHub activity
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-muted)] font-mono">
              <a
                href={GITHUB_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundFX.playClick()}
                className="inline-flex items-center gap-1 font-bold text-[var(--accent-text)] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span>@{GITHUB_USERNAME}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
              {headerTimestampLabel && (
                <span className="text-xs sm:text-[13px]">{headerTimestampLabel}</span>
              )}
            </div>
          </div>

          {/* Actions wrap cleanly below heading on small screens */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing || allRefreshBlocked}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[var(--bg-card)] hover:bg-[var(--bg-surface)] border-2 border-[var(--border-color)] text-[var(--text-main)] shadow-[2px_2px_0px_var(--border-color)] transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 shrink-0 ${isRefreshing ? 'animate-spin motion-reduce:animate-none' : ''}`}
                aria-hidden="true"
              />
              <span>
                {isRefreshing
                  ? 'Refreshing…'
                  : allRefreshBlocked
                  ? `Wait ${formatCooldownRemaining(Math.max(restCooldownRemaining, contribCooldownRemaining))}`
                  : 'Refresh'}
              </span>
            </button>

            <button
              ref={exportTriggerRef}
              type="button"
              onClick={() => {
                if (!hasAnyUsableData) return;
                soundFX.playClick();
                setIsExportModalOpen(true);
              }}
              disabled={!hasAnyUsableData}
              aria-describedby={!hasAnyUsableData ? exportDisabledReasonId : undefined}
              title={
                hasAnyUsableData
                  ? 'Open printable and JSON report export'
                  : 'No GitHub data loaded to export yet'
              }
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[var(--accent-solid)] hover:opacity-90 border-2 border-[var(--border-color)] text-white shadow-[2px_2px_0px_var(--border-color)] transition-opacity motion-reduce:transition-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Export report</span>
            </button>
            {!hasAnyUsableData && (
              <span id={exportDisabledReasonId} className="sr-only">
                Export is disabled until at least one GitHub data source is available.
              </span>
            )}
          </div>
        </div>

        {/* One quiet status line (only non-redundant context) */}
        {(isLoading ||
          (legacyInvalidated && !state.calendar.data) ||
          storageWarning ||
          restCooldownRemaining > 0 ||
          (freshness.kind === 'fresh' && !headerTimestampLabel) ||
          (freshness.kind === 'saved' && !headerTimestampLabel)) && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)]">
            <span>
              {isLoading
                ? 'Loading public profile, repositories, events, and calendar…'
                : legacyInvalidated && !state.calendar.data
                ? 'Older cached contribution data was skipped because its source could not be confirmed.'
                : storageWarning
                ? 'Browser storage is unavailable; data is kept for this session only.'
                : freshness.label}
            </span>
            {restCooldownRemaining > 0 && (
              <span className="text-[var(--accent-text)] font-semibold">
                GitHub API retry in {formatCooldownRemaining(restCooldownRemaining)}
              </span>
            )}
          </div>
        )}

        {/* 1. Compact 4-Column Summary Strip */}
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Public repositories */}
          <div className="p-4 sm:p-5 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_var(--border-color)] flex flex-col justify-between min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <FolderGit2 className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              <span>Public repositories</span>
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-black text-[var(--text-main)] tabular-nums leading-none">
              {isLoading && reportedPublicRepos === null ? (
                <div className="h-9 w-16 bg-[var(--bg-surface)] animate-pulse motion-reduce:animate-none" />
              ) : reportedPublicRepos !== null ? (
                reportedPublicRepos
              ) : (
                <span className="text-xl sm:text-2xl font-bold text-[var(--text-muted)]" aria-label="Unavailable">
                  —
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] font-mono text-[var(--text-muted)] leading-snug">
              {reportedPublicRepos !== null
                ? 'From GitHub profile (separate from 10 portfolio projects)'
                : state.profile.error?.message || 'Unavailable'}
            </p>
          </div>

          {/* Stars */}
          <div className="p-4 sm:p-5 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_var(--border-color)] flex flex-col justify-between min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Star className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              <span>Stars</span>
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-black text-[var(--text-main)] tabular-nums leading-none">
              {isLoading && starSummary.value === null ? (
                <div className="h-9 w-16 bg-[var(--bg-surface)] animate-pulse motion-reduce:animate-none" />
              ) : starSummary.value !== null ? (
                starSummary.value
              ) : (
                <span className="text-xl sm:text-2xl font-bold text-[var(--text-muted)]" aria-label="Unavailable">
                  —
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] font-mono text-[var(--text-muted)] leading-snug">
              {starSummary.value !== null
                ? starSummary.scopeLabel
                : state.repos.error?.message || starSummary.scopeLabel}
            </p>
          </div>

          {/* Primary language */}
          <div className="p-4 sm:p-5 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_var(--border-color)] flex flex-col justify-between min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Code2 className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              <span>Primary language</span>
            </div>
            <div className="mt-2 text-2xl sm:text-3xl font-black text-[var(--text-main)] leading-tight break-words">
              {isLoading && state.repos.data === null ? (
                <div className="h-8 w-24 bg-[var(--bg-surface)] animate-pulse motion-reduce:animate-none" />
              ) : languageSummary.leadLanguage ? (
                languageSummary.leadLanguage.language
              ) : (
                <span className="text-xl sm:text-2xl font-bold text-[var(--text-muted)]" aria-label="Unavailable">
                  —
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] font-mono text-[var(--text-muted)] leading-snug">
              {languageSummary.leadLanguage
                ? `${languageSummary.leadLanguage.count} of ${languageSummary.assignedRepos} assigned (${languageSummary.leadLanguage.percentage.toFixed(1)}%)`
                : state.repos.data
                ? 'No primary language reported'
                : 'Repository list unavailable'}
            </p>
          </div>

          {/* Contributions (selected period only — NEVER 1381, NEVER event count) */}
          <div className="p-4 sm:p-5 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_var(--border-color)] flex flex-col justify-between min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Calendar className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              <span>Contributions</span>
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-black text-[var(--text-main)] tabular-nums leading-none">
              {isLoading && !calendarView ? (
                <div className="h-9 w-16 bg-[var(--bg-surface)] animate-pulse motion-reduce:animate-none" />
              ) : calendarView && calendarView.totalInRange !== null ? (
                calendarView.totalInRange.toLocaleString()
              ) : (
                <span className="text-xl sm:text-2xl font-bold text-[var(--text-muted)]" aria-label="Unavailable">
                  —
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] font-mono text-[var(--text-muted)] leading-snug">
              {calendarView
                ? `${heatMapRange === '26w' ? '6-month' : '52-week'} calendar (${
                    calendarView.coverageComplete
                      ? `${calendarView.recordedDays} days`
                      : `${calendarView.recordedDays} of ${calendarView.expectedDays} days`
                  })`
                : 'Unavailable (calendar feed required)'}
            </p>
          </div>
        </div>

        {/* Inline partial notice for profile/repos if saved or partial */}
        {(state.repos.status === 'partial' || state.repos.error || state.profile.error) && (
          <div
            role="status"
            className="mb-6 p-3 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] text-xs font-mono text-[var(--text-main)] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <AlertCircle className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5 min-w-0">
                {state.repos.data?.coverage.reason && (
                  <p>{state.repos.data.coverage.reason}</p>
                )}
                {state.profile.error && (
                  <p>
                    Profile:{' '}
                    {state.profile.savedFromCache && state.profile.fetchedAt
                      ? `showing saved copy from ${formatAbsoluteTimestamp(state.profile.fetchedAt)}. `
                      : ''}
                    {state.profile.error.message}
                  </p>
                )}
                {state.repos.error && !state.repos.data?.coverage.reason && (
                  <p>
                    Repositories:{' '}
                    {state.repos.savedFromCache && state.repos.fetchedAt
                      ? `showing saved copy from ${formatAbsoluteTimestamp(state.repos.fetchedAt)}. `
                      : ''}
                    {state.repos.error.message}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleRetryRest}
              disabled={isRefreshing || restCooldownRemaining > 0}
              className="px-3 py-1.5 min-h-[36px] text-[11px] font-bold uppercase tracking-wider bg-[var(--bg-card)] border-2 border-[var(--border-color)] text-[var(--text-main)] hover:bg-[var(--accent-solid)] hover:text-white transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              {restCooldownRemaining > 0
                ? `Retry in ${formatCooldownRemaining(restCooldownRemaining)}`
                : 'Retry GitHub API'}
            </button>
          </div>
        )}

        {/* 2. Main Visual: Contribution Calendar */}
        <div className="mb-6 p-4 sm:p-6 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_var(--border-color)]">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-[var(--border-color)]/30 mb-4">
            <div className="min-w-0">
              <h3 className="font-display text-lg sm:text-xl font-black uppercase tracking-tight text-[var(--text-main)]">
                Contribution calendar
              </h3>
              <p className="mt-1 text-xs font-mono text-[var(--text-muted)]">
                {calendarView
                  ? `${heatMapRange === '26w' ? '6 Months' : '1 Year (52 weeks)'} · ${calendarView.spanLabel}`
                  : 'Dated daily contribution counts from the contribution calendar provider.'}
              </p>
              {state.calendar.fetchedAt && (
                <p className="mt-0.5 text-[11px] font-mono text-[var(--text-muted)]">
                  {state.calendar.savedFromCache ? 'Saved calendar from ' : 'Calendar fetched '}
                  {formatAbsoluteTimestamp(state.calendar.fetchedAt)} · {state.calendar.source}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {/* Range Toggle */}
              <div
                role="group"
                aria-label="Contribution calendar range"
                className="inline-flex border-2 border-[var(--border-color)] bg-[var(--bg-surface)] p-0.5 font-mono text-xs"
              >
                <button
                  type="button"
                  aria-pressed={heatMapRange === '26w'}
                  onClick={() => {
                    soundFX.playClick();
                    setHeatMapRange('26w');
                  }}
                  className={`min-h-[34px] px-3 py-1 font-bold transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    heatMapRange === '26w'
                      ? 'bg-[var(--accent-solid)] text-white'
                      : 'text-[var(--text-main)] hover:bg-[var(--bg-card)]'
                  }`}
                >
                  6 Months
                </button>
                <button
                  type="button"
                  aria-pressed={heatMapRange === '52w'}
                  onClick={() => {
                    soundFX.playClick();
                    setHeatMapRange('52w');
                  }}
                  className={`min-h-[34px] px-3 py-1 font-bold transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    heatMapRange === '52w'
                      ? 'bg-[var(--accent-solid)] text-white'
                      : 'text-[var(--text-main)] hover:bg-[var(--bg-card)]'
                  }`}
                >
                  1 Year
                </button>
              </div>
            </div>
          </div>

          {/* Inline calendar error / saved notice (only when a saved calendar is also displayed) */}
          {state.calendar.error && calendarView && (
            <div
              role="status"
              className="mb-4 p-3 bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)] flex flex-wrap items-center justify-between gap-2.5"
            >
              <span className="flex items-start gap-2 min-w-0 flex-1">
                <AlertCircle className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {state.calendar.fetchedAt
                    ? `Showing saved calendar from ${formatAbsoluteTimestamp(state.calendar.fetchedAt)}. `
                    : ''}
                  {state.calendar.error.message}
                </span>
              </span>
              <button
                type="button"
                onClick={handleRetryCalendar}
                disabled={isRefreshing || contribCooldownRemaining > 0}
                className="px-3 py-1.5 min-h-[34px] text-[11px] font-bold uppercase tracking-wider bg-[var(--bg-card)] border-2 border-[var(--border-color)] text-[var(--text-main)] hover:bg-[var(--accent-solid)] hover:text-white transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {contribCooldownRemaining > 0
                  ? `Retry in ${formatCooldownRemaining(contribCooldownRemaining)}`
                  : 'Retry calendar'}
              </button>
            </div>
          )}

          {isLoading && !calendarView ? (
            <div className="h-[180px] bg-[var(--bg-surface)] border border-[var(--border-color)]/30 animate-pulse motion-reduce:animate-none" />
          ) : !calendarView ? (
            <div className="py-10 px-4 bg-[var(--bg-surface)] border border-dashed border-[var(--border-color)]/60 text-center space-y-3">
              <p className="text-sm font-bold text-[var(--text-main)]">
                Contribution calendar is unavailable
              </p>
              <p className="text-xs font-mono text-[var(--text-muted)] max-w-[56ch] mx-auto leading-relaxed">
                {state.calendar.error ? `${state.calendar.error.message} ` : ''}
                Daily contribution counts are only shown when returned by the contribution calendar provider. Public events are kept separate below and are not turned into a calendar or streak.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <a
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[var(--bg-card)] border-2 border-[var(--border-color)] text-[var(--text-main)] hover:bg-[var(--accent-solid)] hover:text-white shadow-[2px_2px_0px_var(--border-color)] transition-colors motion-reduce:transition-none"
                >
                  <span>View profile on GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleRetryCalendar}
                  disabled={isRefreshing || contribCooldownRemaining > 0}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[var(--bg-card)] border-2 border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent)] transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {contribCooldownRemaining > 0
                      ? `Retry in ${formatCooldownRemaining(contribCooldownRemaining)}`
                      : 'Retry calendar'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Always-visible selected / explored day readout (pointer, keyboard & touch) */}
              <div className="mb-3 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-color)]/40 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[var(--text-main)] font-semibold">
                  {activeSelectedCell
                    ? formatCellStatusText(activeSelectedCell)
                    : 'Select or focus a day to inspect its count'}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {calendarView.missingDays > 0
                    ? `${calendarView.missingDays} missing ${
                        calendarView.missingDays === 1 ? 'day' : 'days'
                      } in range`
                    : `${calendarView.recordedDays} days covered`}
                </span>
              </div>

              <p className="mb-2 text-[11px] font-mono text-[var(--text-muted)] md:hidden">
                Scroll horizontally to inspect earlier weeks. Latest dates appear first.
              </p>

              {/* Calendar Grid Scroll Region (ONLY this container scrolls horizontally) */}
              <div
                ref={calendarScrollRef}
                role="region"
                aria-label="Scrollable contribution calendar"
                tabIndex={-1}
                className="overflow-x-auto pb-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <div className="inline-block min-w-max pr-1">
                  {/* Month Labels */}
                  <div className="relative h-4 mb-1.5 ml-8 select-none">
                    {calendarView.monthLabels.map((m, idx) => {
                      const prev = calendarView.monthLabels[idx - 1];
                      const next = calendarView.monthLabels[idx + 1];
                      if (idx === 0 && next && next.weekIndex - m.weekIndex < 3) return null;
                      if (prev && !(idx === 1 && prev.weekIndex === 0) && m.weekIndex - prev.weekIndex < 3) return null;
                      return (
                        <span
                          key={`${m.label}-${m.weekIndex}`}
                          style={{ left: `${m.weekIndex * 16}px` }}
                          className="absolute top-0 text-[10px] font-mono text-[var(--text-muted)] whitespace-nowrap"
                        >
                          {m.label}
                        </span>
                      );
                    })}
                  </div>

                  {/* Weekday labels + Week columns */}
                  <div className="flex items-start">
                    <div
                      aria-hidden="true"
                      className="flex flex-col gap-[3px] text-[10px] font-mono text-[var(--text-muted)] pr-2 w-8 shrink-0 select-none"
                    >
                      <span className="h-[13px] leading-[13px] opacity-0">Sun</span>
                      <span className="h-[13px] leading-[13px]">Mon</span>
                      <span className="h-[13px] leading-[13px] opacity-0">Tue</span>
                      <span className="h-[13px] leading-[13px]">Wed</span>
                      <span className="h-[13px] leading-[13px] opacity-0">Thu</span>
                      <span className="h-[13px] leading-[13px]">Fri</span>
                      <span className="h-[13px] leading-[13px] opacity-0">Sat</span>
                    </div>

                    <div
                      role="grid"
                      aria-label={`GitHub contribution calendar for ${calendarView.spanLabel}`}
                      className="flex gap-[3px]"
                    >
                      {calendarView.weeks.map((week, wIdx) => (
                        <div key={`w-${wIdx}`} role="row" className="flex flex-col gap-[3px]">
                          {week.map((cell) => {
                            const isRovingFocus = cell.date === activeFocusedDate;
                            const isSelected = activeSelectedCell?.date === cell.date;
                            const cellLabel = formatCellStatusText(cell);

                            let appearanceClass = '';
                            let cellStyle: React.CSSProperties | undefined;

                            if (cell.status === 'future') {
                              appearanceClass =
                                'bg-transparent border border-dashed border-[var(--border-color)]/25 opacity-45';
                            } else if (cell.status === 'missing') {
                              appearanceClass = 'bg-transparent border border-dashed border-zinc-500/70';
                              cellStyle = MISSING_CELL_STYLE;
                            } else {
                              appearanceClass = `border ${HEATMAP_LEVEL_CLASSES[cell.level]}`;
                            }

                            return (
                              <button
                                key={cell.date}
                                ref={(el) => {
                                  if (el) {
                                    cellRefs.current.set(cell.date, el);
                                  } else {
                                    cellRefs.current.delete(cell.date);
                                  }
                                }}
                                type="button"
                                role="gridcell"
                                tabIndex={isRovingFocus ? 0 : -1}
                                aria-label={cellLabel}
                                aria-selected={isSelected}
                                onKeyDown={(e) => handleGridKeyDown(e, cell)}
                                onFocus={() => {
                                  setFocusedDate(cell.date);
                                  setSelectedDate(cell.date);
                                }}
                                onMouseEnter={() => setSelectedDate(cell.date)}
                                onClick={() => {
                                  setFocusedDate(cell.date);
                                  setSelectedDate(cell.date);
                                  setActionMessage(cellLabel);
                                }}
                                style={cellStyle}
                                className={`w-[13px] h-[13px] rounded-[2px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--bg-card)] ${appearanceClass} ${
                                  isSelected ? 'ring-2 ring-[var(--border-color)] dark:ring-white z-10' : ''
                                }`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Calendar stats + legend */}
              <div className="mt-4 pt-3.5 border-t border-[var(--border-color)]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs font-mono">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--text-muted)]">
                  <span>
                    <strong className="text-[var(--text-main)] tabular-nums">
                      {calendarView.totalInRange?.toLocaleString() ?? '—'}
                    </strong>{' '}
                    in selected period
                  </span>
                  <span>
                    <strong className="text-[var(--text-main)] tabular-nums">
                      {calendarView.activeDays}
                    </strong>{' '}
                    active {calendarView.activeDays === 1 ? 'day' : 'days'}
                  </span>
                  <span>
                    Longest streak:{' '}
                    <strong className="text-[var(--text-main)] tabular-nums">
                      {calendarView.longestStreak !== null ? `${calendarView.longestStreak}d` : '—'}
                    </strong>
                  </span>
                  <span>
                    Current streak:{' '}
                    <strong className="text-[var(--text-main)] tabular-nums">
                      {calendarView.currentStreak !== null ? `${calendarView.currentStreak}d` : '—'}
                    </strong>
                  </span>
                </div>

                {/* Accessible non-color-only legend */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <span className={`w-3 h-3 rounded-[2px] border ${HEATMAP_LEVEL_CLASSES[0]}`} aria-hidden="true" />
                    <span>0</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className={`w-3 h-3 rounded-[2px] border ${HEATMAP_LEVEL_CLASSES[1]}`} aria-hidden="true" />
                    <span>1–3</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className={`w-3 h-3 rounded-[2px] border ${HEATMAP_LEVEL_CLASSES[2]}`} aria-hidden="true" />
                    <span>4–6</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className={`w-3 h-3 rounded-[2px] border ${HEATMAP_LEVEL_CLASSES[3]}`} aria-hidden="true" />
                    <span>7–13</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className={`w-3 h-3 rounded-[2px] border ${HEATMAP_LEVEL_CLASSES[4]}`} aria-hidden="true" />
                    <span>14+</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-3 h-3 rounded-[2px] border border-dashed border-zinc-500/70"
                      style={MISSING_CELL_STYLE}
                      aria-hidden="true"
                    />
                    <span>Missing</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-3 h-3 rounded-[2px] border border-dashed border-[var(--border-color)]/35 opacity-55"
                      aria-hidden="true"
                    />
                    <span>Future</span>
                  </span>
                </div>
              </div>

              {(calendarView.streakNote ||
                (state.calendar.data?.upstreamTotalLastYear !== null &&
                  state.calendar.data?.upstreamTotalLastYear !== undefined &&
                  state.calendar.data.upstreamTotalLastYear !== calendarView.totalInRange)) && (
                <div className="mt-2 space-y-1 text-[11px] font-mono text-[var(--text-muted)]">
                  {calendarView.streakNote && <p>{calendarView.streakNote}</p>}
                  {state.calendar.data?.upstreamTotalLastYear !== null &&
                    state.calendar.data?.upstreamTotalLastYear !== undefined &&
                    state.calendar.data.upstreamTotalLastYear !== calendarView.totalInRange && (
                      <p>
                        Provider-reported rolling annual total ({state.calendar.data.upstreamPeriodLabel}):{' '}
                        <strong className="text-[var(--text-main)] tabular-nums">
                          {state.calendar.data.upstreamTotalLastYear.toLocaleString()}
                        </strong>
                        .
                      </p>
                    )}
                </div>
              )}

              {/* Readable text alternative */}
              <details className="mt-3 pt-3 border-t border-[var(--border-color)]/20 text-xs font-mono">
                <summary className="cursor-pointer font-semibold text-[var(--accent-text)] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                  Text summary of contribution calendar
                </summary>
                <div className="mt-3 space-y-2 text-[var(--text-muted)]">
                  <p>
                    Date span: <strong className="text-[var(--text-main)]">{calendarView.spanLabel}</strong>.{' '}
                    Recorded days: {calendarView.recordedDays} of {calendarView.expectedDays}.{' '}
                    {calendarView.missingDays > 0 ? `Missing days: ${calendarView.missingDays}. ` : ''}
                    {calendarView.futureDays > 0 ? `Future week padding excluded: ${calendarView.futureDays} days.` : ''}
                  </p>
                  {calendarView.peakDay && (
                    <p>
                      Highest recorded day: {formatUtcDateKey(calendarView.peakDay.date)} (
                      {calendarView.peakDay.count} contribution{calendarView.peakDay.count === 1 ? '' : 's'}).
                    </p>
                  )}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-1 pt-1">
                    {calendarView.monthlyTotals.map((m) => (
                      <li key={m.monthKey} className="tabular-nums">
                        <span className="text-[var(--text-main)] font-semibold">{m.label}:</span> {m.count}
                        {m.missingDays > 0 ? ` (${m.missingDays} missing)` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </>
          )}
        </div>

        {/* 3. Supporting Balanced Pair: Languages by repository & Recent public activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Languages by repository */}
          <div className="lg:col-span-5 p-4 sm:p-6 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_var(--border-color)] space-y-4 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-color)]/30">
              <h3 className="font-display text-lg font-black uppercase tracking-tight text-[var(--text-main)]">
                Languages by repository
              </h3>
              {state.repos.fetchedAt && (
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  {state.repos.savedFromCache ? 'Saved' : 'Loaded'}{' '}
                  {formatAbsoluteTimestamp(state.repos.fetchedAt)}
                </span>
              )}
            </div>

            {isLoading && state.repos.data === null ? (
              <div className="space-y-3 py-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-9 bg-[var(--bg-surface)] animate-pulse motion-reduce:animate-none" />
                ))}
              </div>
            ) : languageSummary.topFive.length === 0 ? (
              <div className="py-6 text-xs font-mono text-[var(--text-muted)] space-y-2">
                <p>
                  {state.repos.data === null
                    ? state.repos.error?.message || 'Repository list is unavailable.'
                    : 'No primary languages were reported across the loaded repositories.'}
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {languageSummary.topFive.map((lang) => (
                  <li key={lang.language} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs font-mono">
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 shrink-0 border border-[var(--border-color)]/40"
                          style={{ backgroundColor: lang.color }}
                          aria-hidden="true"
                        />
                        <span className="font-bold text-[var(--text-main)] break-words">
                          {lang.language}
                        </span>
                      </span>
                      <span className="text-[var(--text-muted)] tabular-nums shrink-0">
                        {lang.count} of {languageSummary.assignedRepos} ({lang.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 bg-[var(--bg-surface)] border border-[var(--border-color)]/40 overflow-hidden"
                      role="presentation"
                    >
                      <div
                        className="h-full"
                        style={{
                          width: `${Math.max(2, lang.percentage)}%`,
                          backgroundColor: lang.color,
                        }}
                      />
                    </div>
                  </li>
                ))}

                {languageSummary.otherLanguagesCount > 0 && (
                  <li className="space-y-1 pt-1 border-t border-[var(--border-color)]/20">
                    <div className="flex items-baseline justify-between gap-2 text-xs font-mono">
                      <span className="font-semibold text-[var(--text-muted)]">
                        Other ({languageSummary.otherLanguagesCount}{' '}
                        {languageSummary.otherLanguagesCount === 1 ? 'language' : 'languages'})
                      </span>
                      <span className="text-[var(--text-muted)] tabular-nums shrink-0">
                        {languageSummary.otherReposCount} of {languageSummary.assignedRepos} (
                        {languageSummary.otherPercentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 bg-[var(--bg-surface)] border border-[var(--border-color)]/40 overflow-hidden"
                      role="presentation"
                    >
                      <div
                        className="h-full bg-zinc-500"
                        style={{ width: `${Math.max(2, languageSummary.otherPercentage)}%` }}
                      />
                    </div>
                  </li>
                )}
              </ul>
            )}

            <p className="pt-3 border-t border-[var(--border-color)]/30 text-[11px] font-mono text-[var(--text-muted)] leading-relaxed">
              {languageSummary.policyNote}
            </p>
          </div>

          {/* Recent public activity */}
          <div className="lg:col-span-7 p-4 sm:p-6 bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_var(--border-color)] space-y-4 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-color)]/30">
              <div className="flex items-center gap-2">
                <GitCommit className="w-4 h-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                <h3 className="font-display text-lg font-black uppercase tracking-tight text-[var(--text-main)]">
                  Recent public activity
                </h3>
              </div>
              {state.events.fetchedAt && (
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  {state.events.savedFromCache ? 'Saved' : 'Loaded'}{' '}
                  {formatAbsoluteTimestamp(state.events.fetchedAt)}
                </span>
              )}
            </div>

            {state.events.error && (
              <div
                role="status"
                className="p-3 bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)] flex flex-wrap items-center justify-between gap-2"
              >
                <span className="flex items-start gap-2 min-w-0 flex-1">
                  <AlertCircle className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {state.events.data && state.events.fetchedAt
                      ? `Showing saved events from ${formatAbsoluteTimestamp(state.events.fetchedAt)}. `
                      : ''}
                    {state.events.error.message}
                  </span>
                </span>
              </div>
            )}

            {isLoading && state.events.data === null ? (
              <div className="space-y-2.5 py-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-14 bg-[var(--bg-surface)] animate-pulse motion-reduce:animate-none" />
                ))}
              </div>
            ) : state.events.data === null ? (
              <div className="py-8 text-xs font-mono text-[var(--text-muted)]">
                Public event feed is unavailable right now. Browse repositories directly on GitHub below.
              </div>
            ) : eventsList.length === 0 ? (
              <div className="py-8 text-xs font-mono text-[var(--text-muted)] leading-relaxed">
                No public events were returned in the recent feed. An empty feed does not indicate inactivity.
              </div>
            ) : (
              <>
                <ul className="divide-y divide-[var(--border-color)]/25">
                  {visibleEvents.map((evt) => (
                    <li
                      key={evt.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-sm text-[var(--text-main)] leading-snug break-words">
                          <span className="text-[var(--text-muted)]">{evt.actionLabel} </span>
                          <a
                            href={evt.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-[var(--text-main)] hover:text-[var(--accent-text)] underline decoration-[var(--border-color)]/40 hover:decoration-current break-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          >
                            {evt.repoDisplayName}
                          </a>
                        </p>
                        {evt.detail && (
                          <p className="text-xs font-mono text-[var(--text-muted)] break-words">
                            {evt.detail}
                            {evt.sha ? <span className="ml-2 opacity-80">({evt.sha})</span> : null}
                          </p>
                        )}
                      </div>
                      <time
                        dateTime={evt.createdAt}
                        title={formatAbsoluteTimestamp(evt.createdAt) ?? evt.dateKey}
                        className="text-[11px] font-mono text-[var(--text-muted)] shrink-0 tabular-nums"
                      >
                        {formatUtcDateKey(evt.dateKey)} · {formatRelativeTime(evt.createdAt)}
                      </time>
                    </li>
                  ))}
                </ul>

                {eventsList.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllEvents((prev) => !prev)}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] border-2 border-[var(--border-color)] text-[var(--text-main)] transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    {(() => {
                      if (showAllEvents) return 'Show fewer events';
                      const remaining = Math.min(20, eventsList.length) - 6;
                      return `Show ${remaining} more ${remaining === 1 ? 'event' : 'events'}`;
                    })()}
                  </button>
                )}
              </>
            )}

            <div className="pt-3 border-t border-[var(--border-color)]/30 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[var(--text-muted)]">
                Bounded public event feed (separate from contribution counts)
              </span>
              <a
                href={GITHUB_REPOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundFX.playClick()}
                className="inline-flex items-center gap-1 font-bold text-[var(--accent-text)] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span>Browse repositories</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Export Dialog & Light Printable Report */}
      {isExportModalOpen && typeof document !== 'undefined' && createPortal(
        <div
          data-github-print-overlay="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/75 overflow-y-auto"
          onClick={() => setIsExportModalOpen(false)}
        >
          <div
            ref={exportModalRef}
            data-github-print-dialog="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${reactId}-export-title`}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[6px_6px_0px_var(--border-color)] w-full max-w-3xl p-4 sm:p-6 space-y-5 my-8 max-h-[90vh] overflow-y-auto focus:outline-none"
          >
            {/* Modal Chrome */}
            <div data-github-print-chrome="true" className="flex items-start justify-between gap-3 pb-4 border-b-2 border-[var(--border-color)]">
              <div className="min-w-0">
                <h2
                  id={`${reactId}-export-title`}
                  className="font-display text-lg sm:text-xl font-black uppercase text-[var(--text-main)]"
                >
                  Export GitHub activity report
                </h2>
                <p className="text-xs font-mono text-[var(--text-muted)] mt-0.5">
                  Snapshot status: <strong className="text-[var(--text-main)]">{freshness.label}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                aria-label="Close export report dialog"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center border-2 border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--accent-solid)] hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Light Printable Report Surface */}
            <div
              id="github-pdf-report-container"
              className="bg-white text-[#121212] border border-zinc-300 p-5 sm:p-6 space-y-5 font-sans"
            >
              {/* Report Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b-2 border-[#121212] print-avoid-break">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-600">
                    GitHub Activity Snapshot
                  </p>
                  <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#121212]">
                    Yogananth J (@{GITHUB_USERNAME})
                  </h3>
                  <p className="text-xs font-mono text-zinc-700 mt-0.5">{GITHUB_PROFILE_URL}</p>
                </div>
                <div className="text-xs font-mono text-zinc-700 sm:text-right space-y-0.5">
                  <div className="font-bold text-[#121212]">{freshness.label}</div>
                  <div>Exported: {formatAbsoluteTimestamp(new Date().toISOString())}</div>
                </div>
              </div>

              {/* Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print-avoid-break">
                <div className="min-w-0 p-3 border border-zinc-300 bg-zinc-50">
                  <div className="text-[10px] font-mono uppercase text-zinc-600">Public repos</div>
                  <div
                    className={
                      reportedPublicRepos !== null
                        ? 'text-2xl font-black text-[#121212] tabular-nums mt-0.5'
                        : 'text-base sm:text-lg font-black text-[#121212] break-words mt-1'
                    }
                  >
                    {reportedPublicRepos !== null ? reportedPublicRepos : 'Unavailable'}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-600 mt-0.5">Profile count</div>
                </div>

                <div className="min-w-0 p-3 border border-zinc-300 bg-zinc-50">
                  <div className="text-[10px] font-mono uppercase text-zinc-600">Stars</div>
                  <div
                    className={
                      starSummary.value !== null
                        ? 'text-2xl font-black text-[#121212] tabular-nums mt-0.5'
                        : 'text-base sm:text-lg font-black text-[#121212] break-words mt-1'
                    }
                  >
                    {starSummary.value !== null ? starSummary.value : 'Unavailable'}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-600 mt-0.5 leading-tight">
                    {starSummary.scopeLabel}
                  </div>
                </div>

                <div className="min-w-0 p-3 border border-zinc-300 bg-zinc-50">
                  <div className="text-[10px] font-mono uppercase text-zinc-600">Primary language</div>
                  <div className="text-base sm:text-lg font-black text-[#121212] mt-1 break-words">
                    {languageSummary.leadLanguage?.language ?? 'Unavailable'}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-600 mt-0.5">
                    {languageSummary.leadLanguage
                      ? `${languageSummary.leadLanguage.count} of ${languageSummary.assignedRepos} (${languageSummary.leadLanguage.percentage.toFixed(1)}%)`
                      : 'No language data'}
                  </div>
                </div>

                <div className="min-w-0 p-3 border border-zinc-300 bg-zinc-50">
                  <div className="text-[10px] font-mono uppercase text-zinc-600">
                    Contributions ({heatMapRange === '26w' ? '6 mo' : '52 wk'})
                  </div>
                  <div
                    className={
                      calendarView && calendarView.totalInRange !== null
                        ? 'text-2xl font-black text-[#121212] tabular-nums mt-0.5'
                        : 'text-base sm:text-lg font-black text-[#121212] break-words mt-1'
                    }
                  >
                    {calendarView && calendarView.totalInRange !== null
                      ? calendarView.totalInRange.toLocaleString()
                      : 'Unavailable'}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-600 mt-0.5">
                    {calendarView
                      ? `${calendarView.recordedDays} of ${calendarView.expectedDays} days`
                      : 'Calendar unavailable'}
                  </div>
                </div>
              </div>

              {/* Contribution Calendar Section in Report */}
              <div className="p-3.5 border border-zinc-300 space-y-2 print-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-mono font-bold uppercase text-[#121212]">
                    Contribution calendar
                  </span>
                  <span className="text-[11px] font-mono text-zinc-700">
                    {calendarView ? calendarView.spanLabel : 'Unavailable'}
                  </span>
                </div>

                {!calendarView ? (
                  <p className="text-xs font-mono text-zinc-700">
                    Contribution calendar data is unavailable for this report. Public events are not used to generate a calendar or streak.
                  </p>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-[2px] py-1">
                      {calendarView.weeks.map((week, wIdx) => (
                        <div key={`pw-${wIdx}`} className="flex flex-col gap-[2px]">
                          {week.map((cell) => {
                            if (cell.status === 'future') {
                              return (
                                <div
                                  key={cell.date}
                                  className="w-[7px] h-[7px] border border-dashed border-zinc-300"
                                />
                              );
                            }
                            if (cell.status === 'missing') {
                              return (
                                <div
                                  key={cell.date}
                                  className="w-[7px] h-[7px] border border-dashed border-zinc-500"
                                  style={MISSING_CELL_STYLE}
                                />
                              );
                            }
                            return (
                              <div
                                key={cell.date}
                                style={{ backgroundColor: PRINT_LEVEL_COLORS[cell.level] }}
                                className="w-[7px] h-[7px] border border-zinc-300/60"
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                    <p className="text-[10.5px] font-mono text-zinc-700">
                      Total in selected range: {calendarView.totalInRange?.toLocaleString() ?? '—'} · Active days:{' '}
                      {calendarView.activeDays} · Longest streak:{' '}
                      {calendarView.longestStreak !== null ? `${calendarView.longestStreak}d` : '—'} · Current streak:{' '}
                      {calendarView.currentStreak !== null ? `${calendarView.currentStreak}d` : '—'}
                      {calendarView.missingDays > 0 ? ` · ${calendarView.missingDays} missing days` : ''}
                    </p>
                  </>
                )}
              </div>

              {/* Languages in Report */}
              <div className="space-y-2 print-avoid-break">
                <div className="text-xs font-mono font-bold uppercase text-[#121212]">
                  Languages by repository
                </div>
                {languageSummary.topFive.length === 0 ? (
                  <p className="text-xs font-mono text-zinc-700">No primary language data available.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-mono">
                    {languageSummary.topFive.map((l) => (
                      <div key={l.language} className="flex items-center justify-between border border-zinc-200 px-2.5 py-1.5">
                        <span className="flex items-center gap-1.5 font-semibold text-[#121212]">
                          <span className="w-2.5 h-2.5" style={{ backgroundColor: l.color }} />
                          <span>{l.language}</span>
                        </span>
                        <span className="text-zinc-700 tabular-nums">
                          {l.count} ({l.percentage.toFixed(1)}%)
                        </span>
                      </div>
                    ))}
                    {languageSummary.otherLanguagesCount > 0 && (
                      <div className="flex items-center justify-between border border-zinc-200 px-2.5 py-1.5">
                        <span className="font-semibold text-zinc-700">
                          Other ({languageSummary.otherLanguagesCount})
                        </span>
                        <span className="text-zinc-700 tabular-nums">
                          {languageSummary.otherReposCount} ({languageSummary.otherPercentage.toFixed(1)}%)
                        </span>
                      </div>
                    )}
                  </div>
                )}
                <p className="text-[10px] font-mono text-zinc-600">{languageSummary.policyNote}</p>
              </div>

              {/* Recent Public Events in Report */}
              <div className="space-y-1.5 print-avoid-break">
                <div className="text-xs font-mono font-bold uppercase text-[#121212]">
                  Recent public events (up to 5)
                </div>
                {state.events.data === null ? (
                  <p className="text-xs font-mono text-zinc-700">Public events feed unavailable.</p>
                ) : eventsList.length === 0 ? (
                  <p className="text-xs font-mono text-zinc-700">No public events returned in the recent feed.</p>
                ) : (
                  <ul className="space-y-1 text-[11px] font-mono">
                    {eventsList.slice(0, 5).map((e) => (
                      <li
                        key={e.id}
                        className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-1"
                      >
                        <span className="min-w-0">
                          <span className="text-zinc-600">{e.actionLabel} </span>
                          <span className="font-bold text-[#121212]">{e.repoDisplayName}</span>
                          {e.detail ? <span className="text-zinc-600"> — {e.detail}</span> : null}
                        </span>
                        <span className="text-zinc-600 shrink-0 tabular-nums">
                          {formatUtcDateKey(e.dateKey)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Per-Source Provenance Table */}
              <div className="space-y-1.5 pt-2 border-t border-zinc-300 print-avoid-break">
                <div className="text-[11px] font-mono font-bold uppercase text-[#121212]">
                  Sources &amp; coverage
                </div>
                <table className="w-full text-[10.5px] font-mono border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-300 text-left text-zinc-600">
                      <th className="py-1 pr-2">Resource</th>
                      <th className="py-1 pr-2">Status</th>
                      <th className="py-1 pr-2">Source</th>
                      <th className="py-1">Fetched</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sourceTimestamps.map(({ label, env }) => {
                      const badge = buildSourceStatusBadge(env);
                      return (
                        <tr key={label} className="border-b border-zinc-200 align-top">
                          <td className="py-1 pr-2 font-semibold text-[#121212]">{label}</td>
                          <td className="py-1 pr-2">
                            <span className={`inline-block px-1.5 py-0.5 border text-[9.5px] ${badge.tone}`}>
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-1 pr-2 text-zinc-700">{env.source}</td>
                          <td className="py-1 text-zinc-700">
                            {formatAbsoluteTimestamp(env.fetchedAt) ?? 'Unavailable'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="text-[10px] font-mono text-zinc-600 pt-1">
                  Generated from public browser requests. No private tokens used. Missing fields are labeled explicitly rather than filled with estimates.
                </p>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div data-github-print-chrome="true" className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleDownloadJSON}
                disabled={!hasAnyUsableData}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] border-2 border-[var(--border-color)] text-[var(--text-main)] shadow-[2px_2px_0px_var(--border-color)] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Download JSON</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[var(--accent-solid)] hover:opacity-90 border-2 border-[var(--border-color)] text-white shadow-[2px_2px_0px_var(--border-color)] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Print / Save as PDF</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};
