import React, { useEffect, useRef, useState } from 'react';
import { useLayout } from '../context/LayoutContext';
import { PROJECTS } from '../data/portfolioData';
import { ProjectSimulator } from './ProjectSimulator';
import { ProjectPreviewFrame } from './ProjectPreviewFrame';
import {
  ArrowLeft,
  ArrowRight,
  Github,
  Play,
  Search,
  ArrowUpRight,
  Maximize2,
  Cpu,
  Lock,
} from 'lucide-react';

import { ProjectItem } from '../types/portfolio';
import { extractGitHubRepoSlug } from '../utils/projectInsights';
import { BackToTop } from './common/BackToTop';
import { QuickActionsMenu } from './common/QuickActionsMenu';

interface SplitScreenWorkspaceProps {
  onOpenModal: (project: ProjectItem) => void;
  onOpenTerminal?: () => void;
  onNavigateSection?: (sectionId: string) => void;
  openQuickActionsSignal?: boolean;
  onQuickActionsSignalHandled?: () => void;
  hideToolbarUtilities?: boolean;
}

function isTelegramUrl(url?: string): boolean {
  if (!url) return false;
  return /^https?:\/\/(?:t\.me|telegram\.me)\//i.test(url.trim());
}

export const SplitScreenWorkspace: React.FC<SplitScreenWorkspaceProps> = ({
  onOpenModal,
  onOpenTerminal,
  onNavigateSection,
  openQuickActionsSignal = false,
  onQuickActionsSignalHandled,
  hideToolbarUtilities = false,
}) => {
  const {
    splitRatio,
    setSplitRatio,
    setLayoutMode,
    activeSimulatorId,
    setActiveSimulatorId,
  } = useLayout();

  const [search, setSearch] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const rightPaneRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    rightPaneRef.current?.scrollTo({ top: 0 });
  }, [activeSimulatorId]);

  const selectedProject = PROJECTS.find((p) => p.id === activeSimulatorId) || PROJECTS[0];

  const filteredProjects = PROJECTS.filter((p) => {
    const matchesCat = activeCategory === 'all' || p.category === activeCategory || p.projectKind === activeCategory;
    const matchesQuery = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesQuery;
  });

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] sm:min-h-[calc(100dvh-4rem)] lg:h-[calc(100dvh-4rem)] lg:overflow-hidden bg-[var(--bg-canvas)] flex flex-col font-sans">
      <h1 className="sr-only">Yogananth J — AI/ML Engineer &amp; Full-Stack Developer Split Workbench</h1>
      {/* Top Workspace Header */}
      <div className="relative bg-[var(--bg-surface)] text-[var(--text-main)] px-3 sm:px-6 py-2.5 sm:py-3 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2 sm:gap-4 font-mono text-xs">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => setLayoutMode('standard')}
            type="button"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] bg-[var(--accent)] text-white transition-opacity hover:opacity-90 font-bold uppercase cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden min-[380px]:inline">Return to Portfolio</span>
            <span className="min-[380px]:hidden">Return</span>
          </button>
          <span className="text-[var(--text-muted)] hidden sm:inline" aria-hidden="true">/</span>
          <span className="font-bold text-[var(--text-main)] uppercase hidden md:inline truncate">Dual-Pane Developer Workbench</span>
        </div>

        {/* Toolbar Utilities & Split Ratio Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <BackToTop variant="toolbar" hidden={hideToolbarUtilities} />

          <QuickActionsMenu
            variant="toolbar"
            hidden={hideToolbarUtilities}
            onOpenTerminal={onOpenTerminal}
            onNavigateSection={onNavigateSection}
            openSignal={openQuickActionsSignal}
            onOpenSignalHandled={onQuickActionsSignalHandled}
          />

          <div className="flex items-center gap-2">
            <span className="text-[var(--text-muted)] text-[11px] hidden xl:inline">Split Ratio:</span>
            <div className="flex items-center gap-1 bg-[var(--bg-card)] p-1 border border-[var(--border-color)]">
              {[40, 50, 60].map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setSplitRatio(ratio)}
                  type="button"
                  aria-pressed={splitRatio === ratio}
                  className={`px-1.5 sm:px-2 py-0.5 text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                    splitRatio === ratio
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {ratio}% / {100 - ratio}%
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Dual-Pane Body */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Pane: Project Explorer */}
        <div
          data-split-scroll="true"
          className="min-w-0 overflow-y-auto border-b lg:border-b-0 lg:border-r border-[var(--border-color)] bg-[var(--bg-surface)] flex flex-col w-full lg:w-[var(--split-left)]"
          style={{ '--split-left': `${splitRatio}%` } as React.CSSProperties}
        >
          {/* Explorer Header */}
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-card)] space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold uppercase text-[var(--text-main)]">
                Projects Directory
              </h2>
              <span className="text-xs text-[var(--accent)] font-bold">
                {filteredProjects.length} {filteredProjects.length === 1 ? 'Project' : 'Projects'}
              </span>
            </div>

            {/* Quick Search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search systems in workbench"
                placeholder="Search systems..."
                className="w-full pl-8 pr-3 py-1.5 text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {/* Project List */}
          <div className="p-3 space-y-3">
            {filteredProjects.length === 0 ? (
              <div className="p-4 bg-[var(--bg-card)] border-2 border-[var(--border-color)] rounded-xs text-center font-mono text-xs space-y-2">
                <p className="font-bold text-[var(--text-main)]">No matching projects found.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setActiveCategory('all');
                  }}
                  className="px-3 py-1.5 min-h-[36px] bg-[var(--accent)] text-white font-bold uppercase text-[11px] rounded-xs cursor-pointer"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              filteredProjects.map((p, idx) => {
                const isSelected = p.id === selectedProject.id;
                const formattedIdx = String(idx + 1).padStart(2, '0');
                const hasRepoSlug = Boolean(extractGitHubRepoSlug(p.githubUrl));
                const isTelegram = isTelegramUrl(p.demoUrl);
                const demoLabel = isTelegram ? 'Telegram Bot' : 'Live Demo';

                return (
                  <article
                    key={p.id}
                    data-split-project-card={p.id}
                    className={`@container p-3.5 bg-[var(--bg-card)] border-2 rounded-xs transition-colors duration-150 ${
                      isSelected
                        ? 'border-[var(--accent)] shadow-[4px_4px_0px_0px_var(--accent)]'
                        : 'border-[var(--border-color)] shadow-[3px_3px_0px_0px_var(--border-color)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] tabular-nums leading-snug mb-2">
                      <span>
                        <span className="text-[var(--accent-text)] font-bold mr-1.5">{formattedIdx}</span>
                        <span>{p.categoryLabel}</span>
                        <span className="mx-1 opacity-50" aria-hidden="true">·</span>
                        <span>{p.year}</span>
                      </span>
                      <span className="text-[11px] font-bold text-[var(--text-main)]">
                        {p.metrics[0].label}: {p.metrics[0].value}
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <ProjectPreviewFrame
                        project={p}
                        index={idx}
                        mode="compact"
                        className="hidden @[300px]:block mt-0.5"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm sm:text-base font-bold text-[var(--text-main)] leading-snug">
                          <button
                            type="button"
                            onClick={() => setActiveSimulatorId(p.id)}
                            aria-pressed={isSelected}
                            aria-label={`Select ${p.title} in workbench`}
                            className="text-left hover:text-[var(--accent-text)] transition-colors cursor-pointer whitespace-normal break-words focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs"
                          >
                            {p.title}
                          </button>
                        </h3>
                        <p className="text-xs leading-relaxed text-[var(--text-muted)] mt-1">
                          {p.tagline}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs font-mono text-[var(--text-muted)] mt-2 break-words leading-relaxed">
                      <span>{p.tags.slice(0, 4).join(' · ')}</span>
                      {p.tags.length > 4 && (
                        <span className="inline-block ml-1.5 font-semibold text-[var(--text-main)] whitespace-nowrap">
                          +{p.tags.length - 4} more
                        </span>
                      )}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono pt-2.5 mt-2.5 border-t border-[var(--border-color)]">
                      <button
                        type="button"
                        onClick={() => setActiveSimulatorId(p.id)}
                        aria-pressed={isSelected}
                        aria-label={`${p.simulatorConfig.hasSimulator ? 'Active AI Lab' : 'System Overview'} — ${isSelected ? 'currently inspecting' : 'inspect'} ${p.title} in workbench`}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1 border font-bold text-xs rounded-xs cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[var(--accent-solid)] text-white border-[var(--border-color)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)]'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                        <span>{p.simulatorConfig.hasSimulator ? 'Active AI Lab' : 'System Overview'}</span>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() => onOpenModal(p)}
                          type="button"
                          aria-label={`View details for ${p.title}`}
                          className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1 bg-[var(--bg-surface)] hover:bg-[var(--accent-solid)] text-[var(--text-main)] hover:text-white border border-[var(--border-color)] font-bold text-xs rounded-xs cursor-pointer transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Details</span>
                          <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </button>

                        {p.demoUrl && (
                          <a
                            href={p.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-project-id={p.id}
                            data-link-role="project_demo"
                            aria-label={isTelegram ? `Open Telegram bot for ${p.title}` : `Open live demo for ${p.title}`}
                            className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border border-[var(--border-color)] font-bold text-xs rounded-xs transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>{demoLabel}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        )}

                        {hasRepoSlug ? (
                          <a
                            href={p.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-project-id={p.id}
                            data-link-role="project_repo"
                            aria-label={`View source code for ${p.title} on GitHub`}
                            className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1 bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] font-bold text-xs rounded-xs transition-colors whitespace-nowrap shrink-0"
                          >
                            <Github className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>Source</span>
                          </a>
                        ) : (
                          p.isPrivateRepo === true && (
                            <span className="inline-flex items-center gap-1 min-h-[38px] px-2 py-1 bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-muted)] text-[11px] rounded-xs shrink-0">
                              <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Private Repository</span>
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Live Model Simulator & Telemetry */}
        <div
          ref={rightPaneRef}
          data-split-scroll="true"
          className="min-w-0 flex-1 overflow-y-auto bg-[var(--bg-canvas)] p-4 sm:p-6 lg:p-8 flex flex-col justify-between w-full lg:w-[var(--split-right)]"
          style={{ '--split-right': `${100 - splitRatio}%` } as React.CSSProperties}
        >
          <div className="min-w-0">
            {/* Active Model Title Strip */}
            <div className="p-4 bg-[var(--bg-surface)] text-[var(--text-main)] border-2 border-[var(--border-color)] flex flex-wrap items-center justify-between gap-4 mb-6 font-mono text-xs">
              <div className="min-w-0">
                <span className="text-[10px] text-[var(--accent)] font-bold uppercase tracking-widest block">
                  Active Sandbox &amp; Neural Evaluation
                </span>
                <h2 className="text-xl font-bold uppercase text-[var(--text-main)] mt-0.5 break-words">
                  {selectedProject.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedProject.demoUrl && (
                  <a
                    href={selectedProject.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-project-id={selectedProject.id}
                    data-link-role="project_demo"
                    aria-label={
                      isTelegramUrl(selectedProject.demoUrl)
                        ? `Open Telegram bot for ${selectedProject.title}`
                        : `Open live demo for ${selectedProject.title}`
                    }
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white border border-[var(--border-color)] font-bold uppercase text-[11px] rounded-xs whitespace-nowrap shrink-0"
                  >
                    <span>{isTelegramUrl(selectedProject.demoUrl) ? 'Telegram Bot' : 'Live Demo'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
                {extractGitHubRepoSlug(selectedProject.githubUrl) ? (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-project-id={selectedProject.id}
                    data-link-role="project_repo"
                    aria-label={`View source code for ${selectedProject.title} on GitHub`}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] text-[var(--text-main)] hover:text-[var(--accent)] transition-colors font-bold uppercase text-[11px] rounded-xs whitespace-nowrap shrink-0"
                  >
                    <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Source</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  selectedProject.isPrivateRepo === true && (
                    <span className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)] font-bold uppercase text-[11px] rounded-xs shrink-0">
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Private Repository</span>
                    </span>
                  )
                )}

                <button
                  onClick={() => onOpenModal(selectedProject)}
                  type="button"
                  aria-label={`View details for ${selectedProject.title}`}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] text-[var(--text-main)] hover:text-[var(--accent)] transition-colors font-bold uppercase text-[11px] rounded-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Details</span>
                </button>
              </div>
            </div>

            {/* Embedded Live Project Simulator or System Architecture Card */}
            {selectedProject.simulatorConfig.hasSimulator ? (
              <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-4 sm:p-6 mb-6">
                <ProjectSimulator project={selectedProject} />
              </div>
            ) : (
              <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-6 mb-6 space-y-4 font-mono text-xs">
                <div className="flex items-center gap-2 text-[var(--accent)] font-bold">
                  <Cpu className="w-4 h-4" />
                  <span>Production Full-Stack &amp; Coursework Specification</span>
                </div>
                <p className="text-[var(--text-muted)] text-sm leading-relaxed">
                  {selectedProject.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-[var(--bg-surface)] border border-[var(--border-color)]">
                  {selectedProject.metrics.map((m, i) => (
                    <div key={i}>
                      <span className="text-[10px] text-[var(--text-muted)] uppercase block">{m.label}</span>
                      <span className="text-base font-bold text-[var(--accent)]">{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Technical Highlights & Architecture Accordion */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-5">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-2">
                System Engineering &amp; Methodology
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed font-mono mb-4">
                {selectedProject.architectureOverview}
              </p>

              <div className="pt-3 border-t border-[var(--border-color)] flex flex-wrap items-center gap-1.5 font-mono text-xs">
                <span className="text-[var(--text-muted)] font-bold uppercase text-[10px]">Stack:</span>
                {selectedProject.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-muted)] text-[11px]">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
