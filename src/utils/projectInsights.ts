import { ProjectItem } from '../types/portfolio';

export interface ProjectInsightMetric {
  id: string;
  label: string;
  displayValue: string;
  numericValue?: number;
  unit?: string;
  source: string;
  accent: 'pink' | 'cyan';
  chartScaleGroup?: 'percentage';
}

export interface ProjectChartDatum {
  id: string;
  label: string;
  value: number;
  unit: string;
  source: string;
  accent: 'pink' | 'cyan';
}

export interface ProjectInsightsBundle {
  metrics: ProjectInsightMetric[];
  chartData: ProjectChartDatum[];
  chartTitle?: string;
  chartUnit?: string;
  chartDomainMax?: number;
  repoFullName: string | null;
  hasLiveRepoStats: boolean;
}

export interface CachedGitHubRepoSummary {
  fullName: string;
  stars: number;
  sizeKb: number;
  forks?: number;
  language?: string | null;
}

const GITHUB_CACHE_KEY_V5_PREFIX = 'github_activity_cache_v5:';
const GITHUB_LEGACY_CACHE_KEY = 'github_telemetry_cache_v4';
const sessionRepoCache = new Map<string, CachedGitHubRepoSummary | null>();

/**
 * Extracts `owner/repo` from a GitHub URL only if a specific repository path exists.
 * Generic profile URLs like `https://github.com/YogananthJ` return `null`.
 */
export function extractGitHubRepoSlug(githubUrl: string): string | null {
  if (!githubUrl) return null;
  try {
    const parsed = new URL(githubUrl);
    if (!parsed.hostname.toLowerCase().includes('github.com')) {
      return null;
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 2) {
      return null;
    }
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    return `${owner}/${repo}`;
  } catch {
    return null;
  }
}

/**
 * Counts projects that link to a dedicated GitHub repository (`owner/repo`),
 * excluding general profile URLs, missing links, or empty strings.
 */
export function countDedicatedGitHubRepos(
  projects: readonly { githubUrl?: string }[]
): number {
  const uniqueSlugs = new Set<string>();
  for (const proj of projects) {
    const slug = proj.githubUrl ? extractGitHubRepoSlug(proj.githubUrl) : null;
    if (slug) {
      uniqueSlugs.add(slug.toLowerCase());
    }
  }
  return uniqueSlugs.size;
}

/**
 * Attempts to find cached GitHub repo telemetry from GitHubActivitySection's localStorage cache
 * (versioned v5 first, falling back to legacy v4 repo array) or from the session memory cache.
 */
export function getCachedRepoSummary(repoSlug: string): CachedGitHubRepoSummary | null {
  const key = repoSlug.toLowerCase();
  if (sessionRepoCache.has(key)) {
    return sessionRepoCache.get(key) ?? null;
  }

  if (typeof window === 'undefined') return null;

  const owner = key.split('/')[0] || 'yogananthj';

  try {
    const rawV5 = localStorage.getItem(`${GITHUB_CACHE_KEY_V5_PREFIX}${owner}`);
    if (rawV5) {
      const parsedV5 = JSON.parse(rawV5);
      const reposV5: Array<{
        fullName?: string;
        stargazersCount?: number | null;
        sizeKb?: number | null;
        forksCount?: number | null;
        language?: string | null;
      }> = Array.isArray(parsedV5?.repos?.data?.repos) ? parsedV5.repos.data.repos : [];

      const matchV5 = reposV5.find(
        (r) => typeof r.fullName === 'string' && r.fullName.toLowerCase() === key
      );

      if (matchV5 && typeof matchV5.stargazersCount === 'number') {
        const summary: CachedGitHubRepoSummary = {
          fullName: matchV5.fullName || repoSlug,
          stars: matchV5.stargazersCount,
          sizeKb: typeof matchV5.sizeKb === 'number' ? matchV5.sizeKb : 0,
          forks: typeof matchV5.forksCount === 'number' ? matchV5.forksCount : undefined,
          language: matchV5.language ?? null,
        };
        sessionRepoCache.set(key, summary);
        return summary;
      }
    }
  } catch {
    // Ignore v5 cache parse issues
  }

  try {
    const raw = localStorage.getItem(GITHUB_LEGACY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const repos: Array<{
      full_name?: string;
      stargazers_count?: number;
      size?: number;
      forks_count?: number;
      language?: string | null;
    }> = Array.isArray(parsed?.repos) ? parsed.repos : [];

    const match = repos.find(
      (r) => typeof r.full_name === 'string' && r.full_name.toLowerCase() === key
    );

    if (match && typeof match.stargazers_count === 'number') {
      const summary: CachedGitHubRepoSummary = {
        fullName: match.full_name || repoSlug,
        stars: match.stargazers_count,
        sizeKb: typeof match.size === 'number' ? match.size : 0,
        forks: typeof match.forks_count === 'number' ? match.forks_count : undefined,
        language: match.language ?? null,
      };
      sessionRepoCache.set(key, summary);
      return summary;
    }
  } catch {
    // Ignore cache parse issues
  }

  return null;
}

/**
 * Fetches live repository metadata from GitHub REST API (at most once per repo per session).
 * Returns null gracefully if offline, rate-limited, or repository is private/404.
 */
export async function fetchGitHubRepoSummary(
  repoSlug: string,
  signal?: AbortSignal
): Promise<CachedGitHubRepoSummary | null> {
  const cached = getCachedRepoSummary(repoSlug);
  if (cached) return cached;

  const key = repoSlug.toLowerCase();
  if (sessionRepoCache.has(key)) {
    return sessionRepoCache.get(key) ?? null;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return null;
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${repoSlug}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal,
    });

    if (!res.ok) {
      if (res.status === 404 || res.status === 403 || res.status === 429) {
        sessionRepoCache.set(key, null);
      }
      return null;
    }

    const data = await res.json();
    const summary: CachedGitHubRepoSummary = {
      fullName: typeof data.full_name === 'string' ? data.full_name : repoSlug,
      stars: typeof data.stargazers_count === 'number' ? data.stargazers_count : 0,
      sizeKb: typeof data.size === 'number' ? data.size : 0,
      forks: typeof data.forks_count === 'number' ? data.forks_count : undefined,
      language: typeof data.language === 'string' ? data.language : null,
    };
    sessionRepoCache.set(key, summary);
    return summary;
  } catch {
    return null;
  }
}

function formatRepoSize(sizeKb: number): { displayValue: string; unit: string } {
  if (sizeKb >= 1024) {
    return {
      displayValue: `${(sizeKb / 1024).toFixed(1)} MB`,
      unit: 'MB',
    };
  }
  return {
    displayValue: `${sizeKb} KB`,
    unit: 'KB',
  };
}

/**
 * Builds strictly project-specific, verified metrics derived from documented project specs
 * in portfolioData.ts and live/cached GitHub API metadata (when a repo slug exists).
 * Caps output at 4 metrics and only builds a D3 chart series when >= 2 comparable
 * percentage metrics exist on a shared 0-100% scale.
 */
export function buildProjectInsights(
  project: ProjectItem,
  repoSummary: CachedGitHubRepoSummary | null = null
): ProjectInsightsBundle {
  const repoSlug = extractGitHubRepoSlug(project.githubUrl);
  const documented: ProjectInsightMetric[] = [];

  switch (project.id) {
    case 'vibeathon-restaurant':
      documented.push({
        id: 'build-time',
        label: 'Build Time',
        displayValue: '48 hrs',
        numericValue: 48,
        unit: 'hrs',
        source: 'Vibeathon 6.0 Sprint',
        accent: 'pink',
      });
      break;

    case 'cognitive-ai':
      // Omit unverified latency and GoEmotions class-count claims; GitHub API repo stats still render when available.
      break;

    case 'pdf-rag':
      // Omit unverified numerical latency/dimension claims; GitHub API repo stats still render when available.
      break;

    case 'resume-parser':
      documented.push(
        {
          id: 'crew-agents',
          label: 'AI Agents',
          displayValue: '01',
          numericValue: 1,
          unit: 'agent',
          source: 'CrewAI Studio v1',
          accent: 'cyan',
        },
        {
          id: 'crew-tasks',
          label: 'Sequential Workflow',
          displayValue: '1 Task',
          numericValue: 1,
          unit: 'task',
          source: 'Parse Resume',
          accent: 'pink',
        },
        {
          id: 'output-keys',
          label: 'Expected Schema',
          displayValue: '9 Output Fields',
          numericValue: 9,
          unit: 'fields',
          source: 'Structured Output',
          accent: 'cyan',
        }
      );
      break;

    case 'wildfire-detection':
      break;

    case 'loan-approval':
      break;

    case 'food-calorie':
      documented.push(
        {
          id: 'val-accuracy',
          label: 'Val Accuracy (H5)',
          displayValue: '78.02%',
          numericValue: 78.02,
          unit: '%',
          source: 'Loaded Checkpoint (Val)',
          accent: 'pink',
        },
        {
          id: 'val-samples',
          label: 'Validation Set',
          displayValue: '10,100',
          numericValue: 10100,
          unit: 'images',
          source: 'Food-101 Split (0.1)',
          accent: 'cyan',
        },
        {
          id: 'dish-classes',
          label: 'Food Categories',
          displayValue: '101 classes',
          numericValue: 101,
          unit: 'classes',
          source: 'Food-101 Taxonomy',
          accent: 'pink',
        }
      );
      break;

    case 'event-platform':
      break;

    case 'supply-chain':
      documented.push({
        id: 'report-pages',
        label: 'Report Pages',
        displayValue: '3 Pages',
        numericValue: 3,
        unit: 'pages',
        source: 'Power BI Export',
        accent: 'cyan',
      });
      break;

    default:
      break;
  }

  // Append verified live/cached GitHub repository metrics when available (capped at 4 total)
  const combined = [...documented];
  let hasLiveRepoStats = false;

  if (repoSummary) {
    hasLiveRepoStats = true;
    if (combined.length < 4) {
      combined.push({
        id: 'github-stars',
        label: 'GitHub Stars',
        displayValue: `${repoSummary.stars}`,
        numericValue: repoSummary.stars,
        unit: 'stars',
        source: 'GitHub API',
        accent: 'cyan',
      });
    }
    if (combined.length < 4 && repoSummary.sizeKb > 0) {
      const formatted = formatRepoSize(repoSummary.sizeKb);
      combined.push({
        id: 'repo-size',
        label: 'Repo Size',
        displayValue: formatted.displayValue,
        numericValue: repoSummary.sizeKb,
        unit: formatted.unit,
        source: 'GitHub API',
        accent: 'pink',
      });
    }
  }

  const finalMetrics = combined.slice(0, 4);

  // Only produce a D3 bar chart when >= 2 comparable metrics share the percentage scale
  const comparablePercentageMetrics = finalMetrics.filter(
    (m) => m.chartScaleGroup === 'percentage' && typeof m.numericValue === 'number'
  );

  const chartData: ProjectChartDatum[] =
    comparablePercentageMetrics.length >= 2
      ? comparablePercentageMetrics.map((m) => ({
          id: m.id,
          label: m.label,
          value: m.numericValue as number,
          unit: m.unit || '%',
          source: m.source,
          accent: m.accent,
        }))
      : [];

  return {
    metrics: finalMetrics,
    chartData,
    chartTitle:
      chartData.length >= 2 ? 'Model Benchmark Comparison (%)' : undefined,
    chartUnit: chartData.length >= 2 ? '%' : undefined,
    chartDomainMax: chartData.length >= 2 ? 100 : undefined,
    repoFullName: repoSlug,
    hasLiveRepoStats,
  };
}
