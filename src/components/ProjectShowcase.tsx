import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import { ProjectItem, ProjectCategory } from '../types/portfolio';
import { PROJECTS } from '../data/portfolioData';
import { ProjectCard } from './ProjectCard';
import {
  FeaturedPdfQueryId,
  FeaturedProjectId,
  FeaturedProjectShowcase,
  FeaturedScreenId,
} from './FeaturedProjectShowcase';
import { useLayout } from '../context/LayoutContext';
import { getGridCardSpanClass, getBentoCardLayout } from '../utils/projectGridLayout';
import {
  clearSearchParam,
  getCurrentUrlParam,
  trackSearchQuery,
} from '../utils/urlActivityTracker';
import {
  Search,
  LayoutGrid,
  List,
  Grid3X3,
  X,
  RotateCcw,
  Code,
  ArrowDown,
} from 'lucide-react';

interface ProjectShowcaseProps {
  onOpenModal: (project: ProjectItem) => void;
}

function resolveInitialSearch(): string {
  const raw = getCurrentUrlParam('search');
  if (!raw) return '';
  return raw;
}

const CATEGORY_DEFS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'genai-agent', label: 'GenAI & Agents' },
  { id: 'academic', label: 'Academic' },
  { id: 'hackathon', label: 'Hackathon' },
  { id: 'full-stack', label: 'Full-Stack' },
  { id: 'computer-vision', label: 'Vision' },
];

// Reserve width for the maximum possible category count so digits changing (e.g. 10 → 9) never reflow wrapped rows.
const COUNT_BADGE_MIN_WIDTH_BY_DIGITS: Record<number, string> = {
  1: 'min-w-[calc(1ch+0.75rem+2px)]',
  2: 'min-w-[calc(2ch+0.75rem+2px)]',
  3: 'min-w-[calc(3ch+0.75rem+2px)]',
};
const MAX_COUNT_BADGE_MIN_WIDTH =
  COUNT_BADGE_MIN_WIDTH_BY_DIGITS[Math.max(1, String(PROJECTS.length).length)] ??
  'min-w-[calc(4ch+0.75rem+2px)]';

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({ onOpenModal }) => {
  const { viewMode, setViewMode, density } = useLayout();
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>(resolveInitialSearch);
  const [featuredProjectId, setFeaturedProjectId] =
    useState<FeaturedProjectId>('vibeathon-restaurant');
  const [featuredScreenId, setFeaturedScreenId] = useState<FeaturedScreenId>('menu');
  const [featuredPdfQueryId, setFeaturedPdfQueryId] =
    useState<FeaturedPdfQueryId>('hybrid');
  const searchDebounceRef = useRef<number | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const pendingToolbarTopRef = useRef<number | null>(null);

  const featuredProject = useMemo(
    () => PROJECTS.find((p) => p.id === 'vibeathon-restaurant') ?? null,
    []
  );
  const featuredPdfProject = useMemo(
    () => PROJECTS.find((p) => p.id === 'pdf-rag') ?? null,
    []
  );
  const isDefaultUnfilteredView = selectedCategory === 'all' && !searchQuery.trim();

  const captureToolbarAnchor = () => {
    const toolbarEl = toolbarRef.current;
    if (!toolbarEl) return;
    pendingToolbarTopRef.current = toolbarEl.getBoundingClientRect().top;
  };

  useLayoutEffect(() => {
    const prevTop = pendingToolbarTopRef.current;
    if (prevTop === null) return;
    pendingToolbarTopRef.current = null;
    const toolbarEl = toolbarRef.current;
    if (!toolbarEl) return;
    const nextTop = toolbarEl.getBoundingClientRect().top;
    const delta = nextTop - prevTop;
    if (Math.abs(delta) > 0.5) {
      window.scrollBy({ top: delta, behavior: 'instant' });
    }
  }, [isDefaultUnfilteredView]);

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        window.clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const searchMatchingProjects = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return PROJECTS;
    return PROJECTS.filter(
      (proj) =>
        proj.title.toLowerCase().includes(query) ||
        proj.tagline.toLowerCase().includes(query) ||
        proj.description.toLowerCase().includes(query) ||
        proj.categoryLabel.toLowerCase().includes(query) ||
        proj.tags.some((t) => t.toLowerCase().includes(query))
    );
  }, [searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      all: searchMatchingProjects.length,
      'genai-agent': 0,
      academic: 0,
      hackathon: 0,
      'full-stack': 0,
      'computer-vision': 0,
      'machine-learning': 0,
      personal: 0,
    };
    for (const proj of searchMatchingProjects) {
      if (proj.category in counts) counts[proj.category] += 1;
      if (proj.projectKind !== proj.category && proj.projectKind in counts) {
        counts[proj.projectKind] += 1;
      }
    }
    return counts;
  }, [searchMatchingProjects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'all') return searchMatchingProjects;
    return searchMatchingProjects.filter(
      (proj) => proj.category === selectedCategory || proj.projectKind === selectedCategory
    );
  }, [searchMatchingProjects, selectedCategory]);

  const handleSearchChange = (nextVal: string) => {
    window.dispatchEvent(new Event('portfolio-cancel-scroll-align'));
    const wasDefault = selectedCategory === 'all' && !searchQuery.trim();
    const willBeDefault = selectedCategory === 'all' && !nextVal.trim();
    if (wasDefault !== willBeDefault) {
      captureToolbarAnchor();
    }
    setSearchQuery(nextVal);
    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current);
    }
    if (!nextVal.trim()) {
      clearSearchParam();
    } else {
      searchDebounceRef.current = window.setTimeout(() => {
        trackSearchQuery(nextVal);
      }, 200);
    }
  };

  const handleCategoryChange = (nextCat: ProjectCategory) => {
    window.dispatchEvent(new Event('portfolio-cancel-scroll-align'));
    const wasDefault = selectedCategory === 'all' && !searchQuery.trim();
    const willBeDefault = nextCat === 'all' && !searchQuery.trim();
    if (wasDefault !== willBeDefault) {
      captureToolbarAnchor();
    }
    setSelectedCategory(nextCat);
  };

  const handleClearSearch = () => {
    window.dispatchEvent(new Event('portfolio-cancel-scroll-align'));
    const wasDefault = selectedCategory === 'all' && !searchQuery.trim();
    const willBeDefault = selectedCategory === 'all';
    if (wasDefault !== willBeDefault) {
      captureToolbarAnchor();
    }
    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current);
    }
    setSearchQuery('');
    clearSearchParam();
  };

  const handleResetFilters = () => {
    window.dispatchEvent(new Event('portfolio-cancel-scroll-align'));
    const wasDefault = selectedCategory === 'all' && !searchQuery.trim();
    if (!wasDefault) {
      captureToolbarAnchor();
    }
    setSelectedCategory('all');
    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current);
    }
    setSearchQuery('');
    clearSearchParam();
    window.requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    });
  };

  const handleBrowseAllProjects = () => {
    const toolbarEl = toolbarRef.current;
    if (!toolbarEl) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    toolbarEl.scrollIntoView({ behavior: prefersReduced ? 'instant' : 'smooth', block: 'start' });
    window.setTimeout(
      () => {
        searchInputRef.current?.focus({ preventScroll: true });
      },
      prefersReduced ? 0 : 180
    );
  };

  const densityGapClass =
    density === 'compact'
      ? 'gap-4 [--grid-gap:1rem]'
      : density === 'spacious'
        ? 'gap-9 [--grid-gap:2.25rem]'
        : 'gap-6 [--grid-gap:1.5rem]';
  const listGapClass =
    density === 'compact' ? 'gap-4' : density === 'spacious' ? 'gap-7' : 'gap-5';
  const densityPadClass =
    density === 'compact' ? 'py-14' : density === 'spacious' ? 'py-28' : 'py-24';

  const selectedCategoryDef = CATEGORY_DEFS.find((c) => c.id === selectedCategory);

  return (
    <section
      id="projects"
      className={`${densityPadClass} border-t border-[var(--border-color)] bg-[var(--bg-canvas)] relative`}
    >
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Section Header matching website theme */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--border-color)] mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-mono font-semibold uppercase tracking-wider bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] mb-3">
              <Code className="w-3.5 h-3.5" />
              <span>Selected Work</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-[var(--text-main)]">
                Projects Showcased
              </h2>
              <button
                type="button"
                onClick={handleBrowseAllProjects}
                className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[var(--accent-text)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
              >
                <span>Browse all projects</span>
                <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Layout Mode Controls */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <span
              data-testid="project-match-summary"
              aria-live="polite"
              className="text-xs font-mono text-[var(--text-muted)] tabular-nums"
            >
              Showing{' '}
              <strong className="text-[var(--text-main)]">{filteredProjects.length}</strong>{' '}
              matching {filteredProjects.length === 1 ? 'project' : 'projects'}
              {selectedCategory !== 'all' && selectedCategoryDef
                ? ` · ${selectedCategoryDef.label}`
                : ''}
            </span>
            <div
              role="group"
              aria-label="Project layout view mode"
              className="inline-flex items-center gap-1 bg-[var(--bg-surface)] border border-[var(--border-color)] p-1 rounded-xs"
            >
              {[
                { id: 'grid' as const, label: 'Grid', icon: LayoutGrid },
                { id: 'bento' as const, label: 'Bento', icon: Grid3X3 },
                { id: 'list' as const, label: 'List', icon: List },
              ].map((mode) => {
                const Icon = mode.icon;
                const active = viewMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setViewMode(mode.id)}
                    aria-pressed={active}
                    aria-label={`${mode.label} view`}
                    title={`${mode.label} view`}
                    className={`min-w-[36px] min-h-[36px] p-2 inline-flex items-center justify-center transition-[background-color,color,transform] duration-150 active:scale-[0.95] cursor-pointer rounded-xs ${
                      active
                        ? 'bg-[var(--accent-solid)] text-white shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Featured Project Editorial Showcase (Default Unfiltered View Only) */}
        {isDefaultUnfilteredView && featuredProject && featuredPdfProject && (
          <FeaturedProjectShowcase
            restaurantProject={featuredProject}
            pdfProject={featuredPdfProject}
            activeProjectId={featuredProjectId}
            onSelectProject={setFeaturedProjectId}
            selectedScreenId={featuredScreenId}
            onSelectScreen={setFeaturedScreenId}
            selectedPdfQueryId={featuredPdfQueryId}
            onSelectPdfQuery={setFeaturedPdfQueryId}
            onOpenModal={onOpenModal}
          />
        )}

        {/* Filter & Search Toolbar */}
        <div
          ref={toolbarRef}
          data-gallery-toolbar="true"
          className="scroll-mt-20 sm:scroll-mt-24 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10"
        >
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5 bg-[var(--bg-surface)] border border-[var(--border-color)] p-1.5 rounded-xs"
          >
            {CATEGORY_DEFS.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  type="button"
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 text-xs font-mono font-bold uppercase transition-[background-color,color,border-color,box-shadow,transform] duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0 rounded-xs border ${
                    isSelected
                      ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)] shadow-sm ring-2 ring-[var(--accent)]/30'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`inline-flex items-center justify-center tabular-nums text-[10px] px-1.5 py-0.5 rounded-xs border ${MAX_COUNT_BADGE_MIN_WIDTH} ${
                      isSelected
                        ? 'bg-black/25 text-white border-transparent'
                        : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)]/40'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && searchQuery) {
                  handleClearSearch();
                }
              }}
              aria-label="Search projects by title or technology"
              placeholder="Search projects..."
              className="w-full pl-9 pr-8 py-2 text-xs font-mono bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors duration-150 rounded-xs"
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                type="button"
                aria-label="Clear project search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs px-6 py-14 text-center">
            <p className="text-sm font-mono font-bold uppercase text-[var(--text-main)]">
              No projects match your current filter.
            </p>
            <p className="text-xs font-mono text-[var(--text-muted)] mt-1.5">
              Clear your search or switch back to all categories to view all builds.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold uppercase bg-[var(--accent-solid)] text-white hover:bg-[var(--accent-solid-hover)] transition-[background-color,transform] duration-150 active:scale-[0.97] cursor-pointer rounded-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}

        {/* --- INTELLIGENT BALANCED GRID VIEW (DEFAULT) --- */}
        {filteredProjects.length > 0 && viewMode === 'grid' && (
          <div
            data-gallery-layout="grid"
            className={`project-gallery-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 ${densityGapClass}`}
          >
            {filteredProjects.map((project, index) => {
              const spanClass = getGridCardSpanClass(index, filteredProjects.length);
              return (
                <div key={project.id} className={`h-full min-w-0 ${spanClass}`}>
                  <ProjectCard
                    project={project}
                    onOpenModal={onOpenModal}
                    index={index}
                    layout="grid"
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* --- BALANCED ASYMMETRIC BENTO VIEW --- */}
        {filteredProjects.length > 0 && viewMode === 'bento' && (
          <div
            data-gallery-layout="bento"
            className={`project-gallery-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 ${densityGapClass}`}
          >
            {filteredProjects.map((project, index) => {
              const { colSpanClass, isWide } = getBentoCardLayout(index, filteredProjects.length);
              return (
                <div key={project.id} className={`h-full min-w-0 ${colSpanClass}`}>
                  <ProjectCard
                    project={project}
                    onOpenModal={onOpenModal}
                    index={index}
                    variant={isWide ? 'wide' : 'standard'}
                    layout="bento"
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* --- EDITORIAL LIST VIEW --- */}
        {filteredProjects.length > 0 && viewMode === 'list' && (
          <div className={`flex flex-col ${listGapClass}`}>
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpenModal={onOpenModal}
                index={index}
                layout="list"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
