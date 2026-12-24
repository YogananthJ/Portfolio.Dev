import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronRight,
  FolderGit2,
  Network,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import {
  ALL_SKILLS_CATEGORY_KEY,
  buildSkillCatalog,
  filterSkillsByQuery,
  getAllSkills,
  getCategoryCounts,
  groupSupportingContexts,
  normalizeSearchQuery,
  SKILL_SYNERGIES,
  type ContextGroupLabel,
  type ResolvedSkillEntry,
} from '../utils/skillsEvidence';

export interface SkillsSectionProps {
  onOpenProject?: (project: ProjectItem) => void;
  /** Kept optional for backwards compatibility; prefer onOpenProject. */
  onSelectProjectTag?: (tag: string) => void;
}

const WIDE_LAYOUT_MIN_WIDTH = 860;
const FALLBACK_HEADER_OFFSET = 84;

function getStickyHeaderOffset(): number {
  if (typeof document === 'undefined') return FALLBACK_HEADER_OFFSET;
  const header = document.querySelector('header');
  if (!header) return FALLBACK_HEADER_OFFSET;
  const rect = header.getBoundingClientRect();
  return Math.max(FALLBACK_HEADER_OFFSET, Math.ceil(rect.height) + 16);
}

function getContextIcon(group: ContextGroupLabel) {
  switch (group) {
    case 'Coursework':
      return BookOpen;
    case 'Credentials & courses':
      return Sparkles;
    default:
      return Briefcase;
  }
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ onOpenProject }) => {
  const catalog = useMemo(() => buildSkillCatalog(), []);
  const allSkills = useMemo(() => getAllSkills(catalog), [catalog]);
  const defaultCategoryKey = catalog[0]?.categoryKey ?? ALL_SKILLS_CATEGORY_KEY;
  const defaultSkillKey = catalog[0]?.skills[0]?.skillKey ?? null;

  const [activeCategoryKey, setActiveCategoryKey] = useState<string>(defaultCategoryKey);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSkillKey, setSelectedSkillKey] = useState<string | null>(defaultSkillKey);

  // Saved browse state so clearing search restores the user's prior category & skill
  const previousBrowseRef = useRef<{ categoryKey: string; skillKey: string | null }>({
    categoryKey: defaultCategoryKey,
    skillKey: defaultSkillKey,
  });

  // Actual container-width driven layout switch (wide split vs narrow disclosure)
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isWide, setIsWide] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= WIDE_LAYOUT_MIN_WIDTH : true
  );

  // Measure whether sticky detail panel fits comfortably below the sticky header
  const detailRef = useRef<HTMLDivElement | null>(null);
  const [stickyOffset, setStickyOffset] = useState<number>(FALLBACK_HEADER_OFFSET);
  const [shouldStickDetail, setShouldStickDetail] = useState<boolean>(false);

  // Focus & mobile disclosure scroll-anchor refs
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const pendingScrollAnchorRef = useRef<{ button: HTMLButtonElement; beforeTop: number } | null>(
    null
  );

  // Unique IDs for strict accessibility relationships
  const reactId = useId();
  const headingId = `${reactId}-heading`;
  const searchInputId = `${reactId}-search`;
  const detailRegionId = `${reactId}-detail`;
  const statusId = `${reactId}-status`;

  const normalizedQuery = useMemo(() => normalizeSearchQuery(searchQuery), [searchQuery]);
  const isSearchActive = normalizedQuery.length > 0;

  // Cross-category matches computed first; counts never disappear or jump width
  const matchedAcrossAll = useMemo(
    () => filterSkillsByQuery(allSkills, searchQuery),
    [allSkills, searchQuery]
  );

  const categoryCounts = useMemo(
    () => getCategoryCounts(catalog, matchedAcrossAll),
    [catalog, matchedAcrossAll]
  );

  const visibleSkills = useMemo(() => {
    if (activeCategoryKey === ALL_SKILLS_CATEGORY_KEY) {
      return matchedAcrossAll;
    }
    return matchedAcrossAll.filter((skill) => skill.categoryKey === activeCategoryKey);
  }, [matchedAcrossAll, activeCategoryKey]);

  const activeCategoryName = useMemo(() => {
    if (activeCategoryKey === ALL_SKILLS_CATEGORY_KEY) return 'All skills';
    return catalog.find((c) => c.categoryKey === activeCategoryKey)?.name ?? 'All skills';
  }, [activeCategoryKey, catalog]);

  // Effective selected skill:
  // - Wide mode: always keep a valid selection when results exist (no blank right panel).
  // - Narrow mode: preserve user collapse (null) when explicitly closed, or valid visible skill.
  const effectiveSelectedSkill: ResolvedSkillEntry | null = useMemo(() => {
    if (visibleSkills.length === 0) return null;
    if (selectedSkillKey) {
      const exact = visibleSkills.find((s) => s.skillKey === selectedSkillKey);
      if (exact) return exact;
      // Only fall back to first visible skill if previous selection is no longer visible
      return visibleSkills[0];
    }
    return isWide ? visibleSkills[0] : null;
  }, [visibleSkills, selectedSkillKey, isWide]);

  // Track container width via ResizeObserver so narrow panes (workbench/mobile) switch cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = (width: number) => {
      setIsWide(width >= WIDE_LAYOUT_MIN_WIDTH);
    };

    updateWidth(el.getBoundingClientRect().width);

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Dynamically toggle sticky right detail panel only when it fits in viewport below sticky header
  useEffect(() => {
    if (!isWide) {
      setShouldStickDetail(false);
      return;
    }

    const measureStickyFit = () => {
      const offset = getStickyHeaderOffset();
      setStickyOffset(offset);
      const panelEl = detailRef.current;
      if (!panelEl) {
        setShouldStickDetail(false);
        return;
      }
      const panelHeight = panelEl.getBoundingClientRect().height;
      const available = window.innerHeight - offset - 24;
      setShouldStickDetail(panelHeight > 0 && panelHeight <= available);
    };

    measureStickyFit();
    window.addEventListener('resize', measureStickyFit);

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && detailRef.current) {
      ro = new ResizeObserver(measureStickyFit);
      ro.observe(detailRef.current);
    }

    return () => {
      window.removeEventListener('resize', measureStickyFit);
      ro?.disconnect();
    };
  }, [isWide, effectiveSelectedSkill?.skillKey]);

  // Compensate vertical scroll when collapsing an earlier row on narrow disclosure layout
  useLayoutEffect(() => {
    const anchor = pendingScrollAnchorRef.current;
    if (!anchor) return;
    pendingScrollAnchorRef.current = null;
    if (!anchor.button.isConnected) return;
    const afterTop = anchor.button.getBoundingClientRect().top;
    const delta = afterTop - anchor.beforeTop;
    if (Math.abs(delta) > 1) {
      window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior });
    }
  }, [selectedSkillKey]);

  // Save browse state while query is blank
  useEffect(() => {
    if (!isSearchActive) {
      previousBrowseRef.current = {
        categoryKey: activeCategoryKey,
        skillKey: selectedSkillKey,
      };
    }
  }, [isSearchActive, activeCategoryKey, selectedSkillKey]);

  const handleSearchChange = (nextValue: string) => {
    const wasActive = normalizedQuery.length > 0;
    const nextNormalized = normalizeSearchQuery(nextValue);
    const willBeActive = nextNormalized.length > 0;

    setSearchQuery(nextValue);

    if (!wasActive && willBeActive) {
      // Transition: blank -> searching across all categories automatically
      previousBrowseRef.current = {
        categoryKey: activeCategoryKey,
        skillKey: effectiveSelectedSkill?.skillKey ?? selectedSkillKey,
      };
      setActiveCategoryKey(ALL_SKILLS_CATEGORY_KEY);

      const matches = filterSkillsByQuery(allSkills, nextValue);
      const currentStillVisible = matches.some((s) => s.skillKey === selectedSkillKey);
      setSelectedSkillKey(currentStillVisible ? selectedSkillKey : matches[0]?.skillKey ?? null);
      return;
    }

    if (wasActive && !willBeActive) {
      // Transition: searching -> blank, restore previous browse category & skill where valid
      const prev = previousBrowseRef.current;
      const validCat =
        prev.categoryKey === ALL_SKILLS_CATEGORY_KEY ||
        catalog.some((c) => c.categoryKey === prev.categoryKey)
          ? prev.categoryKey
          : defaultCategoryKey;
      setActiveCategoryKey(validCat);

      const pool =
        validCat === ALL_SKILLS_CATEGORY_KEY
          ? allSkills
          : catalog.find((c) => c.categoryKey === validCat)?.skills ?? allSkills;
      const validSkill =
        prev.skillKey && pool.some((s) => s.skillKey === prev.skillKey)
          ? prev.skillKey
          : pool[0]?.skillKey ?? null;
      setSelectedSkillKey(validSkill);
      return;
    }

    if (willBeActive) {
      const matches = filterSkillsByQuery(allSkills, nextValue);
      const scoped =
        activeCategoryKey === ALL_SKILLS_CATEGORY_KEY
          ? matches
          : matches.filter((s) => s.categoryKey === activeCategoryKey);
      if (scoped.length === 0) {
        setSelectedSkillKey(null);
      } else if (!scoped.some((s) => s.skillKey === selectedSkillKey)) {
        setSelectedSkillKey(scoped[0].skillKey);
      }
    }
  };

  const handleClearSearch = (keepFocus = true) => {
    const prev = previousBrowseRef.current;
    const validCat =
      prev.categoryKey === ALL_SKILLS_CATEGORY_KEY ||
      catalog.some((c) => c.categoryKey === prev.categoryKey)
        ? prev.categoryKey
        : defaultCategoryKey;

    setSearchQuery('');
    setActiveCategoryKey(validCat);

    const pool =
      validCat === ALL_SKILLS_CATEGORY_KEY
        ? allSkills
        : catalog.find((c) => c.categoryKey === validCat)?.skills ?? allSkills;
    const validSkill =
      prev.skillKey && pool.some((s) => s.skillKey === prev.skillKey)
        ? prev.skillKey
        : pool[0]?.skillKey ?? null;
    setSelectedSkillKey(validSkill);

    if (keepFocus) {
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && searchQuery.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      handleClearSearch(true);
    }
  };

  const handleSelectCategory = (categoryKey: string) => {
    setActiveCategoryKey(categoryKey);
    const pool =
      categoryKey === ALL_SKILLS_CATEGORY_KEY
        ? matchedAcrossAll
        : matchedAcrossAll.filter((s) => s.categoryKey === categoryKey);

    if (pool.length === 0) {
      setSelectedSkillKey(null);
      return;
    }

    // Preserve selection if still visible; otherwise select first item in new category
    if (!pool.some((s) => s.skillKey === selectedSkillKey)) {
      setSelectedSkillKey(pool[0].skillKey);
    }

    if (!isSearchActive) {
      previousBrowseRef.current = {
        categoryKey,
        skillKey: pool.some((s) => s.skillKey === selectedSkillKey)
          ? selectedSkillKey
          : pool[0].skillKey,
      };
    }
  };

  const handleSkillRowClick = (
    skillKey: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (isWide) {
      setSelectedSkillKey(skillKey);
      return;
    }

    // Narrow disclosure layout: allow toggling collapse and preserve button anchor position
    pendingScrollAnchorRef.current = {
      button: e.currentTarget,
      beforeTop: e.currentTarget.getBoundingClientRect().top,
    };
    setSelectedSkillKey((prev) => (prev === skillKey ? null : skillKey));
  };

  const handleJumpToDetails = () => {
    detailRef.current?.focus();
  };

  const liveAnnouncement = useMemo(() => {
    if (visibleSkills.length === 0) {
      return isSearchActive
        ? `No skills found for ${searchQuery.trim()}.`
        : 'No skills found in this category.';
    }
    const noun = visibleSkills.length === 1 ? 'skill' : 'skills';
    if (isSearchActive) {
      return `${visibleSkills.length} matching ${noun} in ${activeCategoryName}.`;
    }
    return `Showing ${visibleSkills.length} ${noun} in ${activeCategoryName}.`;
  }, [visibleSkills.length, isSearchActive, searchQuery, activeCategoryName]);

  const renderDetailContent = (skill: ResolvedSkillEntry, wideMode: boolean) => {
    const groupedContexts = groupSupportingContexts(skill.contexts);
    const skillDetailHeadingId = `${detailRegionId}-title`;

    return (
      <div
        id={detailRegionId}
        ref={wideMode ? detailRef : undefined}
        role="region"
        aria-labelledby={skillDetailHeadingId}
        tabIndex={-1}
        style={
          wideMode && shouldStickDetail
            ? { top: `${stickyOffset}px` }
            : undefined
        }
        className={
          wideMode
            ? `bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_var(--border-color)] p-6 sm:p-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                shouldStickDetail ? 'sticky' : ''
              }`
            : 'bg-[var(--bg-card)] border-2 border-t-0 border-[var(--border-color)] p-4 sm:p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]'
        }
      >
        {/* Header: Skill Name, Category, Single Restrained Level */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border-color)]/30">
          <div className="min-w-0">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-text)] mb-1">
              {skill.categoryName}
            </div>
            <h3
              id={skillDetailHeadingId}
              className="font-display text-xl sm:text-2xl font-black tracking-tight text-[var(--text-main)] break-words"
            >
              {skill.name}
            </h3>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)] shrink-0">
            {skill.level}
          </span>
        </div>

        {/* Concise Grounded Summary */}
        <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[var(--text-main)] max-w-[68ch]">
          {skill.summary}
        </p>

        {/* Linked Projects Section (Only rendered when real exact-ID project links exist) */}
        {skill.projects.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[var(--border-color)]/25">
              <FolderGit2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-main)]">
                Projects
              </h4>
              <span className="text-xs font-mono font-semibold text-[var(--text-muted)] tabular-nums">
                ({skill.projects.length})
              </span>
            </div>

            <ul className="space-y-3">
              {skill.projects.map((entry) => (
                <li
                  key={entry.id}
                  className="bg-[var(--bg-surface)]/70 border border-[var(--border-color)]/50 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-bold text-sm sm:text-[15px] text-[var(--text-main)] leading-snug">
                        {entry.title}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {entry.categoryLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[var(--text-muted)] max-w-[60ch]">
                      {entry.explanation}
                    </p>
                  </div>

                  {onOpenProject && (
                    <button
                      type="button"
                      onClick={() => onOpenProject(entry.project)}
                      aria-label={`View project — ${entry.title}`}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 shrink-0 border-2 border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--accent-solid)] hover:text-white hover:border-[var(--border-color)] font-mono text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0px_var(--border-color)] transition-colors motion-reduce:transition-none cursor-pointer sm:self-center"
                    >
                      <span>View project</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Plain Supporting Context (Grouped Honestly — Zero Fake Buttons) */}
        {groupedContexts.length > 0 && (
          <div className="mt-6 space-y-5">
            {groupedContexts.map(({ group, items }) => {
              const Icon = getContextIcon(group);
              return (
                <div key={group}>
                  <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[var(--border-color)]/25">
                    <Icon className="w-4 h-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-main)]">
                      {group}
                    </h4>
                  </div>

                  <ul className="space-y-2.5">
                    {items.map((item) => (
                      <li
                        key={`${group}-${item.raw}`}
                        className="pl-3 border-l-2 border-[var(--accent)]/60 py-0.5"
                      >
                        <div className="text-sm font-semibold text-[var(--text-main)]">
                          {item.label}
                        </div>
                        {item.note && (
                          <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-[var(--text-muted)] max-w-[64ch]">
                            {item.note}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-labelledby={headingId}
      className="py-14 sm:py-24 border-t border-[var(--border-color)] bg-[var(--bg-canvas)] relative"
    >
      <div
        ref={containerRef}
        className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12"
      >
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2 border-[var(--border-color)] mb-7">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-mono font-semibold uppercase tracking-wider bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] mb-3">
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>02 — Skills in Practice</span>
            </div>
            <h2
              id={headingId}
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-[var(--text-main)]"
            >
              Skills
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)] font-medium max-w-[58ch]">
              Choose a skill to see where I’ve used it.
            </p>
          </div>

          {/* Search Skills Control with Reserved Clear Space */}
          <div className="w-full md:w-[340px] lg:w-[380px] shrink-0">
            <label
              htmlFor={searchInputId}
              className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-main)] mb-1.5"
            >
              Search skills
            </label>
            <div className="flex items-center bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[3px_3px_0px_var(--border-color)] focus-within:ring-2 focus-within:ring-[var(--accent)] focus-within:ring-offset-1 focus-within:ring-offset-[var(--bg-canvas)]">
              <span className="pl-3 pr-2 text-[var(--text-muted)] shrink-0" aria-hidden="true">
                <Search className="w-4 h-4" />
              </span>
              <input
                ref={searchInputRef}
                id={searchInputId}
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Python, CrewAI, or a project"
                autoComplete="off"
                spellCheck={false}
                aria-describedby={statusId}
                className="flex-1 min-w-0 h-11 bg-transparent text-sm font-mono text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {/* Reserved fixed slot so Clear control never shifts input or toolbar */}
              <div className="w-10 h-11 flex items-center justify-center shrink-0">
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleClearSearch(true)}
                    aria-label="Clear skills search"
                    className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-main)] hover:bg-[var(--bg-surface)] border border-transparent hover:border-[var(--border-color)] transition-colors motion-reduce:transition-none cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
            <div
              id={statusId}
              role="status"
              aria-live="polite"
              className="mt-2 text-xs font-mono text-[var(--text-muted)] min-h-[2rem] leading-4 tabular-nums"
            >
              {liveAnnouncement}
            </div>
          </div>
        </div>

        {/* Wrapping Category Filter Buttons (Stable Width Count Boxes, Zero Carousel) */}
        <div
          role="group"
          aria-label="Filter skills by category"
          className="flex flex-wrap gap-2 mb-8"
        >
          {[
            { key: ALL_SKILLS_CATEGORY_KEY, label: 'All skills' },
            ...catalog.map((cat) => ({ key: cat.categoryKey, label: cat.name })),
          ].map((item) => {
            const isActive = activeCategoryKey === item.key;
            const count = categoryCounts[item.key] ?? 0;
            const isZero = count === 0;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectCategory(item.key)}
                className={`inline-flex items-center gap-2 min-h-[44px] px-3 py-2 border-2 font-mono text-xs font-bold transition-colors motion-reduce:transition-none cursor-pointer text-left ${
                  isActive
                    ? 'bg-[var(--accent-solid)] text-white border-[var(--border-color)] shadow-[2px_2px_0px_var(--border-color)]'
                    : isZero
                    ? 'bg-[var(--bg-surface)]/45 text-[var(--text-muted)] border-[var(--border-color)]/35 hover:border-[var(--border-color)] hover:text-[var(--text-main)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)]/50 hover:border-[var(--border-color)]'
                }`}
              >
                <span className="leading-snug">{item.label}</span>
                <span
                  className={`inline-flex items-center justify-center min-w-[2.25rem] px-1.5 py-0.5 text-[11px] font-mono font-bold tabular-nums border ${
                    isActive
                      ? 'bg-black/20 text-white border-white/35'
                      : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-color)]/30'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Empty State (Hides Stale Evidence) */}
        {visibleSkills.length === 0 ? (
          <div className="bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_var(--border-color)] p-8 sm:p-10">
            <h3 className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-[var(--text-main)]">
              No skills found
            </h3>
            <p className="mt-2 text-sm text-[var(--text-muted)] max-w-[52ch]">
              {isSearchActive
                ? `Nothing matched “${searchQuery.trim()}” in ${activeCategoryName}.`
                : `No entries matched in ${activeCategoryName}.`}
            </p>
            <button
              type="button"
              onClick={() =>
                isSearchActive
                  ? handleClearSearch(true)
                  : handleSelectCategory(ALL_SKILLS_CATEGORY_KEY)
              }
              className="mt-5 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border-2 border-[var(--border-color)] bg-[var(--accent-solid)] text-white font-mono text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0px_var(--border-color)] hover:opacity-95 transition-opacity motion-reduce:transition-none cursor-pointer"
            >
              <span>{isSearchActive ? 'Clear search' : 'Show all skills'}</span>
            </button>
          </div>
        ) : isWide ? (
          /* Wide Container Layout (~40/60 Split, Single Detail Instance) */
          <div className="grid grid-cols-[minmax(280px,40%)_minmax(0,60%)] gap-6 items-start">
            <ul aria-label="Skills list" className="space-y-1.5">
              {visibleSkills.map((skill) => {
                const isSelected = effectiveSelectedSkill?.skillKey === skill.skillKey;
                return (
                  <li key={skill.skillKey} className="relative">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      aria-controls={isSelected ? detailRegionId : undefined}
                      onClick={(e) => handleSkillRowClick(skill.skillKey, e)}
                      className={`w-full min-h-[52px] px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors motion-reduce:transition-none cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--bg-card)] text-[var(--text-main)] border-2 border-[var(--border-color)] border-l-[6px] border-l-[var(--accent-solid)] shadow-[3px_3px_0px_var(--border-color)]'
                          : 'bg-[var(--bg-surface)]/55 text-[var(--text-main)] border border-[var(--border-color)]/35 hover:bg-[var(--bg-card)] hover:border-[var(--border-color)]'
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm sm:text-[15px] leading-snug break-words ${
                            isSelected ? 'font-extrabold' : 'font-semibold'
                          }`}
                        >
                          {skill.name}
                        </span>
                        {activeCategoryKey === ALL_SKILLS_CATEGORY_KEY && (
                          <span className="block text-[11px] font-mono text-[var(--text-muted)] mt-0.5 truncate">
                            {skill.categoryName}
                          </span>
                        )}
                      </span>

                      <span className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[11px] font-mono font-semibold uppercase tracking-wide ${
                            isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {skill.level}
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]/60'
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                    </button>

                    {isSelected && (
                      <button
                        type="button"
                        onClick={handleJumpToDetails}
                        className="sr-only focus:not-sr-only focus:absolute focus:right-2 focus:bottom-1 focus:z-10 inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--accent-solid)] text-white border border-[var(--border-color)] font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                      >
                        <span>Jump to details</span>
                        <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="min-w-0">
              {effectiveSelectedSkill && renderDetailContent(effectiveSelectedSkill, true)}
            </div>
          </div>
        ) : (
          /* Narrow Container Layout (Single-Column Disclosure, Single Detail Instance) */
          <ul aria-label="Skills list" className="space-y-2">
            {visibleSkills.map((skill) => {
              const isExpanded = effectiveSelectedSkill?.skillKey === skill.skillKey;
              return (
                <li key={skill.skillKey}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={isExpanded ? detailRegionId : undefined}
                    onClick={(e) => handleSkillRowClick(skill.skillKey, e)}
                    className={`w-full min-h-[52px] px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors motion-reduce:transition-none cursor-pointer ${
                      isExpanded
                        ? 'bg-[var(--bg-card)] text-[var(--text-main)] border-2 border-[var(--border-color)] border-l-[6px] border-l-[var(--accent-solid)]'
                        : 'bg-[var(--bg-surface)]/65 text-[var(--text-main)] border border-[var(--border-color)]/45 hover:bg-[var(--bg-card)] hover:border-[var(--border-color)]'
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-sm sm:text-[15px] leading-snug break-words ${
                          isExpanded ? 'font-extrabold' : 'font-semibold'
                        }`}
                      >
                        {skill.name}
                      </span>
                      {activeCategoryKey === ALL_SKILLS_CATEGORY_KEY && (
                        <span className="block text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                          {skill.categoryName}
                        </span>
                      )}
                    </span>

                    <span className="flex items-center gap-2 shrink-0">
                      {!isExpanded && (
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                          {skill.level}
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronDown
                          className="w-4 h-4 text-[var(--accent-text)] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronRight
                          className="w-4 h-4 text-[var(--text-muted)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </button>

                  {isExpanded && renderDetailContent(skill, false)}
                </li>
              );
            })}
          </ul>
        )}

        {/* Restrained Cross-Skill Summary Strip (Preserves Existing Synergy Context) */}
        <div className="mt-10 pt-6 border-t border-[var(--border-color)]/35 grid grid-cols-1 md:grid-cols-3 gap-6">
          {SKILL_SYNERGIES.map((syn) => (
            <div key={syn.domain} className="font-mono">
              <div className="text-[11px] font-bold text-[var(--text-main)] leading-snug">
                {syn.domain}{' '}
                <span className="text-[var(--accent-text)]" aria-hidden="true">
                  ↔
                </span>{' '}
                {syn.connectsWith}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {syn.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
