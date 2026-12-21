import React from 'react';
import { Github, ArrowUpRight, ArrowRight, Lock } from 'lucide-react';
import { ProjectItem } from '../types/portfolio';
import { extractGitHubRepoSlug } from '../utils/projectInsights';
import { useLayout } from '../context/LayoutContext';
import { ProjectPreviewFrame } from './ProjectPreviewFrame';

export interface ProjectCardProps {
  project: ProjectItem;
  onOpenModal: (project: ProjectItem) => void;
  index: number;
  variant?: 'standard' | 'wide';
  layout?: 'grid' | 'bento' | 'list';
}

function isTelegramUrl(url?: string): boolean {
  if (!url) return false;
  return /^https?:\/\/(?:t\.me|telegram\.me)\//i.test(url.trim());
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onOpenModal,
  index,
  variant = 'standard',
  layout = 'grid',
}) => {
  const { density } = useLayout();
  const formattedIndex = String(index + 1).padStart(2, '0');
  const isWide = variant === 'wide' && layout === 'bento';
  const isList = layout === 'list';
  const hasRepoSlug = Boolean(extractGitHubRepoSlug(project.githubUrl));
  const isTelegram = isTelegramUrl(project.demoUrl);
  const demoLabel = isTelegram ? 'Telegram Bot' : 'Live Demo';
  const demoAriaLabel = isTelegram
    ? `Open Telegram bot for ${project.title}`
    : `Open live demo for ${project.title}`;

  const gridPadClass =
    density === 'compact'
      ? 'p-4 gap-3'
      : density === 'spacious'
        ? 'p-6 sm:p-7 gap-4'
        : 'p-5 gap-3.5';

  const listPadClass =
    density === 'compact'
      ? 'p-3.5 sm:p-4 gap-x-4 gap-y-2.5'
      : density === 'spacious'
        ? 'p-5 sm:p-6 gap-x-6 gap-y-4'
        : 'p-4 sm:p-5 gap-x-5 gap-y-3';

  const footerSpaceClass =
    density === 'compact' ? 'pt-3' : density === 'spacious' ? 'pt-4' : 'pt-3.5';

  const techLimit = isWide ? 6 : isList ? 5 : 4;
  const visibleTags = project.tags.slice(0, techLimit);
  const visibleTagsLine = visibleTags.join(' · ');
  const remainingTagCount = Math.max(0, project.tags.length - visibleTags.length);

  const hasDemo = Boolean(project.demoUrl);
  const hasPrivateBadge = !hasRepoSlug && project.isPrivateRepo === true;
  const isDetailsOnly = !hasDemo && !hasRepoSlug && !hasPrivateBadge;
  const footerVariant = isDetailsOnly
    ? 'details-only'
    : hasDemo && (hasRepoSlug || hasPrivateBadge)
      ? 'three-actions'
      : hasDemo
        ? 'details-and-demo'
        : hasRepoSlug
          ? 'details-and-source'
          : 'details-and-private';

  const renderMetadata = () => (
    <div
      data-card-meta="true"
      className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-[11px] @[340px]:text-xs font-mono uppercase tracking-normal @[340px]:tracking-wider text-[var(--text-muted)] tabular-nums leading-snug min-w-0 shrink-0"
    >
      <span className="text-[var(--accent-text)] font-bold mr-0.5 @[340px]:mr-1">{formattedIndex}</span>
      <span>{project.categoryLabel}</span>
      <span className="opacity-50" aria-hidden="true">
        ·
      </span>
      <span>{project.year}</span>
    </div>
  );

  const renderActions = () => (
    <div
      data-card-footer="true"
      data-footer-variant={footerVariant}
      className={`flex flex-wrap items-center ${
        isDetailsOnly ? 'justify-center' : 'justify-between'
      } gap-2 border-t border-[var(--border-color)] ${footerSpaceClass}`}
    >
      <button
        type="button"
        onClick={() => onOpenModal(project)}
        aria-label={`View details for ${project.title}`}
        className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 bg-[var(--bg-surface)] hover:bg-[var(--accent-solid)] text-[var(--text-main)] hover:text-white border-2 border-[var(--border-color)] font-mono text-[13px] font-bold transition-colors duration-150 motion-reduce:transition-none active:scale-[0.98] motion-reduce:active:scale-100 rounded-xs cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
          isDetailsOnly ? 'w-full' : 'shrink-0'
        }`}
      >
        <span>Details</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </button>

      {!isDetailsOnly && (
        <div className="flex flex-wrap items-center gap-2">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-project-id={project.id}
              data-link-role="project_demo"
              aria-label={demoAriaLabel}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] font-mono text-[13px] font-bold transition-colors duration-150 motion-reduce:transition-none active:scale-[0.98] motion-reduce:active:scale-100 rounded-xs whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>{demoLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          )}

          {hasRepoSlug ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-project-id={project.id}
              data-link-role="project_repo"
              aria-label={`View source code for ${project.title} on GitHub`}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 bg-[var(--bg-surface)] border-2 border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] font-mono text-[13px] font-bold transition-colors duration-150 motion-reduce:transition-none active:scale-[0.98] motion-reduce:active:scale-100 rounded-xs whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Source</span>
            </a>
          ) : (
            hasPrivateBadge && (
              <span
                data-private-repo-badge="true"
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-muted)] text-xs font-mono rounded-xs shrink-0"
              >
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Private Repository</span>
              </span>
            )
          )}
        </div>
      )}
    </div>
  );

  const cardShellClass =
    '@container project-card-item group flex flex-col h-full bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_0px_var(--border-color)] rounded-xs transition-[border-color,box-shadow,transform] duration-150 hover:border-[var(--accent)] hover:shadow-[6px_6px_0px_0px_var(--accent)] motion-safe:hover:-translate-x-[1px] motion-safe:hover:-translate-y-[1px] motion-reduce:transition-none focus-within:border-[var(--accent)]';

  if (isList) {
    return (
      <article
        data-project-card={project.id}
        data-layout-mode="list"
        className={cardShellClass}
      >
        <div
          className={`grid grid-cols-1 @[560px]:grid-cols-[12rem_minmax(0,1fr)] @[760px]:grid-cols-[13.5rem_minmax(0,1fr)] items-start ${listPadClass}`}
        >
          <div className="min-w-0 @[560px]:col-start-2 @[560px]:row-start-1">
            {renderMetadata()}
          </div>

          <div className="w-full @[560px]:col-start-1 @[560px]:row-start-1 @[560px]:row-span-3">
            <ProjectPreviewFrame
              project={project}
              index={index}
              mode="thumbnail"
            />
          </div>

          <div className="min-w-0 @[560px]:col-start-2 @[560px]:row-start-2 space-y-2">
            <h3 className="text-lg sm:text-xl font-bold text-[var(--text-main)] leading-snug">
              <button
                type="button"
                onClick={() => onOpenModal(project)}
                aria-label={`View details for ${project.title}`}
                className="text-left text-[var(--text-main)] group-hover:text-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs whitespace-normal break-words"
              >
                {project.title}
              </button>
            </h3>

            <p className="text-sm @[520px]:text-[15px] text-[var(--text-muted)] leading-relaxed">
              {project.tagline}
            </p>

            {visibleTagsLine && (
              <p
                data-card-tags="true"
                className="text-xs @[440px]:text-[13px] font-mono text-[var(--text-muted)] leading-relaxed break-words"
              >
                <span>{visibleTagsLine}</span>
                {remainingTagCount > 0 && (
                  <span
                    data-extra-tags={remainingTagCount}
                    className="inline-block ml-1.5 font-semibold text-[var(--text-main)] whitespace-nowrap"
                  >
                    +{remainingTagCount} more
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="min-w-0 @[560px]:col-start-2 @[560px]:row-start-3 mt-1">
            {renderActions()}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      data-project-card={project.id}
      data-layout-mode={layout}
      className={cardShellClass}
    >
      <div className={`flex-1 flex flex-col ${gridPadClass}`}>
        {renderMetadata()}

        <ProjectPreviewFrame
          project={project}
          index={index}
          mode="frame"
          wide={isWide}
        />

        <div className="flex-1 flex flex-col justify-between gap-3">
          <div>
            <h3
              className={`font-bold text-[var(--text-main)] leading-snug ${
                isWide ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
              }`}
            >
              <button
                type="button"
                onClick={() => onOpenModal(project)}
                aria-label={`View details for ${project.title}`}
                className="text-left text-[var(--text-main)] group-hover:text-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs whitespace-normal break-words"
              >
                {project.title}
              </button>
            </h3>

            <p
              className={`text-sm @[520px]:text-[15px] text-[var(--text-muted)] leading-relaxed mt-1.5 ${
                isWide ? 'max-w-2xl' : ''
              }`}
            >
              {project.tagline}
            </p>
          </div>

          {visibleTagsLine && (
            <p
              data-card-tags="true"
              className="text-xs @[440px]:text-[13px] font-mono text-[var(--text-muted)] leading-relaxed break-words"
            >
              <span>{visibleTagsLine}</span>
              {remainingTagCount > 0 && (
                <span
                  data-extra-tags={remainingTagCount}
                  className="inline-block ml-1.5 font-semibold text-[var(--text-main)] whitespace-nowrap"
                >
                  +{remainingTagCount} more
                </span>
              )}
            </p>
          )}
        </div>

        <div className="mt-auto">{renderActions()}</div>
      </div>
    </article>
  );
};

