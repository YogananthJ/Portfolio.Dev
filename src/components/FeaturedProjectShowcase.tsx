import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Github,
  Maximize2,
  Minimize2,
  RotateCcw,
  Trophy,
  UtensilsCrossed,
  X,
  ZoomIn,
} from 'lucide-react';
import { ProjectItem } from '../types/portfolio';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { useLayout } from '../context/LayoutContext';
import {
  SAMPLE_RAG_CORPUS,
  getHighlightedSegments,
  rankRagChunks,
} from '../utils/pdfRagSearch';

export type FeaturedProjectId = 'vibeathon-restaurant' | 'pdf-rag';
export type FeaturedScreenId = 'menu' | 'operations' | 'copilot';
export type FeaturedPdfQueryId = 'hybrid' | 'context' | 'indexing';

interface FeaturedScreen {
  id: FeaturedScreenId;
  label: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

interface PdfSampleQuestion {
  id: FeaturedPdfQueryId;
  shortLabel: string;
  query: string;
}

const FEATURED_SCREENS: FeaturedScreen[] = [
  {
    id: 'menu',
    label: 'Menu',
    src: '/assets/projects/restaurant-nerve-center/menu-manager.webp',
    width: 1568,
    height: 838,
    alt: 'Menu Manager showing dishes, prices and availability switches.',
    caption: 'Staff can mark an item unavailable during service.',
  },
  {
    id: 'operations',
    label: 'Operations',
    src: '/assets/projects/restaurant-nerve-center/operations-dashboard.webp',
    width: 1574,
    height: 680,
    alt: 'Operations dashboard with seated tables, active orders and overdue tickets.',
    caption: 'The team can spot overdue tickets and check kitchen workload.',
  },
  {
    id: 'copilot',
    label: 'AI copilot',
    src: '/assets/projects/restaurant-nerve-center/ai-copilot.webp',
    width: 1572,
    height: 812,
    alt: 'Ops Copilot with suggested questions, top sellers and a shift brief control.',
    caption: 'Staff can ask about open orders or prepare a shift brief.',
  },
];

export const PDF_SAMPLE_QUESTIONS: PdfSampleQuestion[] = [
  {
    id: 'hybrid',
    shortLabel: 'Hybrid retrieval',
    query: 'How does hybrid retrieval combine BM25 and vector search?',
  },
  {
    id: 'context',
    shortLabel: 'Context limits',
    query: 'What is the context window and token limit of Claude 3.5 Sonnet?',
  },
  {
    id: 'indexing',
    shortLabel: 'ChromaDB & RRF',
    query: 'How are chunks stored in ChromaDB with Reciprocal Rank Fusion?',
  },
];

const RESTAURANT_STACK_LABELS = ['React', 'TypeScript', 'Supabase'];
const PDF_STACK_LABELS = ['Gradio', 'ChromaDB', 'Groq'];

interface FeaturedProjectShowcaseProps {
  restaurantProject: ProjectItem;
  pdfProject: ProjectItem;
  activeProjectId: FeaturedProjectId;
  onSelectProject: (id: FeaturedProjectId) => void;
  selectedScreenId: FeaturedScreenId;
  onSelectScreen: (id: FeaturedScreenId) => void;
  selectedPdfQueryId: FeaturedPdfQueryId;
  onSelectPdfQuery: (id: FeaturedPdfQueryId) => void;
  onOpenModal: (project: ProjectItem) => void;
}

interface RestaurantMediaPanelProps {
  project: ProjectItem;
  selectedScreenId: FeaturedScreenId;
  onSelectScreen: (id: FeaturedScreenId) => void;
  captionId: string;
  viewerTitleId: string;
}

const RestaurantMediaPanel: React.FC<RestaurantMediaPanelProps> = ({
  project,
  selectedScreenId,
  onSelectScreen,
  captionId,
  viewerTitleId,
}) => {
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryTokenByScreen, setRetryTokenByScreen] = useState<Record<string, number>>({});
  const [isViewerOpen, setIsViewerOpen] = useState<boolean>(false);
  const [viewerZoom, setViewerZoom] = useState<'fit' | 'actual'>('fit');
  const viewerDialogRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const activeScreenIdRef = useRef<FeaturedScreenId>(selectedScreenId);

  const activeScreen =
    FEATURED_SCREENS.find((s) => s.id === selectedScreenId) ?? FEATURED_SCREENS[0];

  const retryCount = retryTokenByScreen[activeScreen.id] ?? 0;
  const activeSrc =
    retryCount > 0 ? `${activeScreen.src}?retry=${retryCount}` : activeScreen.src;

  useEffect(() => {
    activeScreenIdRef.current = selectedScreenId;
    const imgEl = imgRef.current;
    if (
      imgEl &&
      imgEl.complete &&
      imgEl.naturalWidth > 0 &&
      imgEl.currentSrc.includes(activeScreen.src)
    ) {
      setImageStatus('loaded');
    } else {
      setImageStatus('loading');
    }
  }, [selectedScreenId, activeScreen.src, retryCount]);

  useEffect(() => {
    if (!isViewerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isViewerOpen]);

  const handleCloseViewer = () => {
    setIsViewerOpen(false);
    setViewerZoom('fit');
  };

  useDialogA11y(isViewerOpen, viewerDialogRef, handleCloseViewer);

  const handleRetryImage = () => {
    setImageStatus('loading');
    setRetryTokenByScreen((prev) => ({
      ...prev,
      [activeScreen.id]: (prev[activeScreen.id] ?? 0) + 1,
    }));
  };

  return (
    <div className="min-w-0 flex flex-col gap-2.5">
      {/* Top label + Enlarge control outside the image */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <span className="text-[var(--text-muted)] uppercase tracking-wider font-semibold">
          Product screenshots · Demo data
        </span>
        <button
          type="button"
          onClick={() => {
            setViewerZoom('fit');
            setIsViewerOpen(true);
          }}
          disabled={imageStatus !== 'loaded'}
          aria-label={`Enlarge screenshot — ${activeScreen.label}`}
          className="inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[32px] px-2.5 py-1 bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] disabled:opacity-50 disabled:cursor-not-allowed font-mono text-[11px] font-bold rounded-xs transition-colors duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <Maximize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Enlarge screenshot</span>
        </button>
      </div>

      {/* Stable dark media frame matching product UI background (#080E14) */}
      <div className="relative w-full h-[200px] min-[420px]:h-[235px] sm:h-[280px] @[920px]:h-[296px] @[1200px]:h-[304px] bg-[#080E14] border-2 border-[var(--border-color)] rounded-xs overflow-hidden flex items-center justify-center">
        {imageStatus === 'error' ? (
          <div
            role="alert"
            className="p-4 text-center flex flex-col items-center justify-center gap-2.5 max-w-sm"
          >
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" aria-hidden="true" />
            <p className="text-xs font-mono text-zinc-200 leading-relaxed">
              Could not load the {activeScreen.label} screenshot.
            </p>
            <button
              type="button"
              onClick={handleRetryImage}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border border-white/25 font-mono text-xs font-bold rounded-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Retry image</span>
            </button>
          </div>
        ) : (
          <>
            {imageStatus === 'loading' && (
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center bg-[#080E14] text-zinc-400 font-mono text-xs"
              >
                Loading {activeScreen.label} preview...
              </div>
            )}
            <img
              ref={imgRef}
              key={`${activeScreen.id}-${retryCount}`}
              src={activeSrc}
              width={activeScreen.width}
              height={activeScreen.height}
              alt={activeScreen.alt}
              aria-describedby={captionId}
              loading="lazy"
              decoding="async"
              onLoad={() => {
                if (activeScreenIdRef.current === activeScreen.id) {
                  setImageStatus('loaded');
                }
              }}
              onError={() => {
                if (activeScreenIdRef.current === activeScreen.id) {
                  setImageStatus('error');
                }
              }}
              className={`w-full h-full object-contain transition-opacity duration-150 motion-reduce:transition-none ${
                imageStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        )}
      </div>

      {/* Selector buttons & caption strictly outside the image */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
        <div
          role="group"
          aria-label="Product screenshot view"
          className="inline-flex flex-wrap items-center gap-1.5"
        >
          {FEATURED_SCREENS.map((screen) => {
            const isActive = screen.id === activeScreen.id;
            return (
              <button
                key={screen.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectScreen(screen.id)}
                className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 py-1 font-mono text-xs font-bold border-2 rounded-xs transition-colors duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  isActive
                    ? 'bg-[var(--text-main)] text-[var(--bg-card)] border-[var(--border-color)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-color)]/45 hover:text-[var(--text-main)] hover:border-[var(--border-color)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-none shrink-0 ${
                    isActive
                      ? 'bg-[var(--accent)]'
                      : 'bg-transparent border border-current opacity-50'
                  }`}
                />
                <span>{screen.label}</span>
              </button>
            );
          })}
        </div>

        <p
          id={captionId}
          className="text-xs font-mono text-[var(--text-muted)] leading-snug sm:text-right min-w-0"
        >
          {activeScreen.caption}
        </p>
      </div>

      {/* Accessible Fullscreen / Enlarged Screenshot Viewer */}
      {isViewerOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-2.5 sm:p-5 bg-black/85 backdrop-blur-xs"
          onClick={handleCloseViewer}
          data-screenshot-viewer-overlay="true"
        >
          <div
            ref={viewerDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={viewerTitleId}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl max-h-[94dvh] flex flex-col bg-[#080E14] border-2 border-zinc-600 shadow-[6px_6px_0px_0px_#000000] rounded-xs overflow-hidden focus:outline-none"
          >
            {/* Viewer Top Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-[#0F1720] border-b border-zinc-700 shrink-0 font-mono text-xs">
              <div className="min-w-0 flex items-center gap-2">
                <span id={viewerTitleId} className="font-bold text-white truncate">
                  {project.title} — {activeScreen.label}
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] uppercase bg-zinc-800 border border-zinc-600 text-zinc-300 rounded-xs shrink-0">
                  Demo data
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setViewerZoom((z) => (z === 'fit' ? 'actual' : 'fit'))
                  }
                  aria-pressed={viewerZoom === 'actual'}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 sm:px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-600 text-xs font-bold rounded-xs cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {viewerZoom === 'fit' ? (
                    <>
                      <ZoomIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Actual size</span>
                    </>
                  ) : (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Fit to screen</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCloseViewer}
                  aria-label="Close screenshot viewer"
                  className="inline-flex items-center justify-center gap-1 min-h-[38px] min-w-[38px] px-2.5 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border border-white/25 text-xs font-bold rounded-xs cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden min-[380px]:inline">Close</span>
                </button>
              </div>
            </div>

            {/* Scrollable Viewer Canvas */}
            <div
              data-viewer-scroll-area="true"
              className={`flex-1 min-h-0 bg-[#080E14] ${
                viewerZoom === 'actual'
                  ? 'overflow-auto p-3 sm:p-4'
                  : 'overflow-auto flex items-center justify-center p-2.5 sm:p-4'
              }`}
            >
              <img
                src={activeSrc}
                width={activeScreen.width}
                height={activeScreen.height}
                alt={activeScreen.alt}
                className={
                  viewerZoom === 'actual'
                    ? 'max-w-none w-auto h-auto block border border-zinc-800'
                    : 'max-w-full max-h-[calc(94dvh-132px)] w-auto h-auto object-contain block'
                }
              />
            </div>

            {/* Viewer Caption Footer */}
            <div className="px-3 sm:px-4 py-2 bg-[#0F1720] border-t border-zinc-700 shrink-0 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-zinc-300">
              <span>{activeScreen.caption}</span>
              <span className="text-zinc-400 tabular-nums">
                {viewerZoom === 'actual'
                  ? 'Scroll to inspect full resolution'
                  : `${activeScreen.width} × ${activeScreen.height} px`}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface PdfRagPassagePanelProps {
  selectedQueryId: FeaturedPdfQueryId;
  onSelectQuery: (id: FeaturedPdfQueryId) => void;
}

const PdfRagPassagePanel: React.FC<PdfRagPassagePanelProps> = ({
  selectedQueryId,
  onSelectQuery,
}) => {
  const activeQuestion =
    PDF_SAMPLE_QUESTIONS.find((q) => q.id === selectedQueryId) ??
    PDF_SAMPLE_QUESTIONS[0];

  const topResult = useMemo(() => {
    const ranked = rankRagChunks(activeQuestion.query, 1, SAMPLE_RAG_CORPUS);
    return ranked[0] ?? null;
  }, [activeQuestion.query]);

  const highlightedSegments = useMemo(() => {
    if (!topResult) return [];
    return getHighlightedSegments(topResult.chunk.excerpt, topResult.matchedTerms);
  }, [topResult]);

  const statusAnnouncement = topResult
    ? `Matched ${topResult.chunk.id}, ${topResult.matchedTerms.length} of ${topResult.totalTokens} terms in full entry.`
    : 'No matching sample passage found.';

  return (
    <div
      className="min-w-0 flex flex-col justify-between gap-3 p-3.5 sm:p-4 @[920px]:min-h-[372px] @[1200px]:min-h-[380px] bg-[var(--bg-surface)] border-2 border-[var(--border-color)] rounded-xs"
      data-pdf-rag-panel="true"
    >
      {/* Polite status announces only the changed match summary */}
      <div role="status" aria-live="polite" className="sr-only">
        {statusAnnouncement}
      </div>

      {/* Editorial header & honest local-demo disclosure */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-[var(--border-color)]/30 pb-2">
        <span className="font-display text-sm sm:text-[15px] font-bold tracking-tight text-[var(--text-main)]">
          Find a passage
        </span>
        <span className="font-mono text-[10px] sm:text-[11px] text-[var(--text-muted)] font-semibold">
          Local demo · Keyword search over {SAMPLE_RAG_CORPUS.length} sample passages
        </span>
      </div>

      {/* Explicit selectable sample questions (distinct from top project tabs) */}
      <div
        role="group"
        aria-label="Sample PDF questions"
        className="flex flex-col gap-1.5"
      >
        {PDF_SAMPLE_QUESTIONS.map((item) => {
          const isActive = item.id === activeQuestion.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectQuery(item.id)}
              className={`w-full text-left flex items-start gap-2.5 min-h-[42px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 font-mono text-[11px] sm:text-xs leading-snug border rounded-xs transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                isActive
                  ? 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-main)] font-bold shadow-[2px_2px_0px_0px_var(--border-color)]'
                  : 'bg-transparent border-[var(--border-color)]/30 text-[var(--text-muted)] hover:border-[var(--border-color)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]/60'
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-1 w-2 h-2 shrink-0 rounded-none ${
                  isActive
                    ? 'bg-[var(--accent-solid)]'
                    : 'bg-transparent border border-current opacity-55'
                }`}
              />
              <span className="min-w-0 break-words">{item.query}</span>
            </button>
          );
        })}
      </div>

      {/* Quiet paper-like verbatim excerpt */}
      {topResult ? (
        <div
          className="p-3 sm:p-3.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs space-y-2"
          data-pdf-rag-result={topResult.chunk.id}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] sm:text-[11px] border-b border-[var(--border-color)]/20 pb-1.5">
            <span className="font-bold text-[var(--accent-text)] tracking-wide">
              {topResult.chunk.id}
            </span>
            <span className="text-[var(--text-muted)] tabular-nums">
              {topResult.matchedTerms.length}/{topResult.totalTokens} terms in full entry
            </span>
          </div>

          <p className="text-[13px] sm:text-sm leading-relaxed text-[var(--text-main)] font-sans break-words">
            {highlightedSegments.map((seg, idx) =>
              seg.matched ? (
                <mark
                  key={`${topResult.chunk.id}-${idx}`}
                  className="bg-[var(--accent-soft)] text-[var(--text-main)] border-b-2 border-[var(--accent-solid)] px-0.5 font-semibold rounded-[1px]"
                >
                  {seg.text}
                </mark>
              ) : (
                <React.Fragment key={`${topResult.chunk.id}-${idx}`}>
                  {seg.text}
                </React.Fragment>
              )
            )}
          </p>
        </div>
      ) : (
        <div
          className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs font-mono text-xs text-[var(--text-muted)]"
          data-pdf-rag-empty="true"
        >
          No matching passage found in the sample corpus for this question.
        </div>
      )}

      {/* Honest one-line distinction from the deployed hybrid RAG app */}
      <p className="font-mono text-[11px] text-[var(--text-muted)] leading-snug">
        The full app also searches by meaning using Sentence Transformers, in-memory ChromaDB, BM25, and Groq.
      </p>
    </div>
  );
};

export const FeaturedProjectShowcase: React.FC<FeaturedProjectShowcaseProps> = ({
  restaurantProject,
  pdfProject,
  activeProjectId,
  onSelectProject,
  selectedScreenId,
  onSelectScreen,
  selectedPdfQueryId,
  onSelectPdfQuery,
  onOpenModal,
}) => {
  const { density } = useLayout();
  const baseId = useId();
  const isRestaurant = activeProjectId === 'vibeathon-restaurant';
  const activeProject = isRestaurant ? restaurantProject : pdfProject;

  const stackLabels = useMemo(() => {
    const preferred = isRestaurant ? RESTAURANT_STACK_LABELS : PDF_STACK_LABELS;
    return preferred.filter((label) => activeProject.tags.includes(label)).slice(0, 3);
  }, [isRestaurant, activeProject.tags]);

  const restaurantAwardLabel = restaurantProject.metrics[0]?.value
    ? `Vibeathon 6.0 · ${restaurantProject.metrics[0].value.replace('Finalist', 'Solo Finalist')}`
    : 'Vibeathon 6.0 · Top 60 Solo Finalist';

  const padClass =
    density === 'compact'
      ? 'p-3.5 sm:p-4'
      : density === 'spacious'
        ? 'p-4 sm:p-5'
        : 'p-3.5 sm:p-4';

  const headingId = `${baseId}-featured-heading`;
  const captionId = `${baseId}-featured-caption`;
  const viewerTitleId = `${baseId}-viewer-title`;

  const selectorItems: { id: FeaturedProjectId; label: string; Icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }> }[] = [
    { id: 'vibeathon-restaurant', label: 'Restaurant', Icon: UtensilsCrossed },
    { id: 'pdf-rag', label: 'PDF RAG', Icon: FileText },
  ];

  return (
    <div
      className="@container mb-7"
      aria-labelledby={headingId}
      data-featured-project={activeProject.id}
    >
      {/* Announce only the active project title on switch */}
      <div aria-live="polite" className="sr-only">
        {activeProject.title}
      </div>

      <div
        className={`bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_0px_var(--border-color)] rounded-xs ${padClass}`}
      >
        {/* Integrated compact two-project selector bar */}
        <div className="flex flex-col @[640px]:flex-row @[640px]:items-center justify-between gap-2 pb-2.5 mb-3.5 border-b border-[var(--border-color)]/25">
          <div
            role="group"
            aria-label="Featured project"
            className="inline-flex flex-wrap items-center gap-1.5"
          >
            {selectorItems.map(({ id, label, Icon }) => {
              const isActive = activeProjectId === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectProject(id)}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide border-2 rounded-xs transition-colors duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    isActive
                      ? 'bg-[var(--text-main)] text-[var(--bg-card)] border-[var(--border-color)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-color)]/45 hover:text-[var(--text-main)] hover:border-[var(--border-color)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 shrink-0 ${
                      isActive
                        ? 'bg-[var(--accent)]'
                        : 'bg-transparent border border-current opacity-50'
                    }`}
                  />
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden={true} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col min-[520px]:flex-row min-[520px]:flex-wrap min-[520px]:items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] uppercase tracking-wider">
            <span className="font-bold text-[var(--accent-text)]">Featured Project</span>
            <span
              className="hidden min-[520px]:inline text-[var(--text-muted)] opacity-50"
              aria-hidden="true"
            >
              /
            </span>
            {isRestaurant ? (
              <span className="inline-flex items-center gap-1 text-[var(--text-muted)] font-semibold">
                <Trophy className="w-3 h-3 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span>{restaurantAwardLabel}</span>
              </span>
            ) : (
              <span className="text-[var(--text-muted)] font-semibold">
                Document AI
              </span>
            )}
          </div>
        </div>

        {/* Single 38/62 editorial grid; only active project mounts */}
        <div className="grid grid-cols-1 @[920px]:grid-cols-[minmax(0,38%)_minmax(0,62%)] gap-5 @[920px]:gap-7 items-center">
          {/* Copy Column (~38% on wide containers) */}
          <div className="min-w-0 flex flex-col justify-center gap-3">
            <h3
              id={headingId}
              className="font-display text-[21px] min-[420px]:text-2xl sm:text-[28px] @[1200px]:text-[32px] leading-[1.08] tracking-tight text-[var(--text-main)]"
            >
              {activeProject.title}
            </h3>

            <p className="text-sm @[1200px]:text-[15px] text-[var(--text-muted)] leading-relaxed max-w-[44ch]">
              {isRestaurant
                ? 'Guests order by QR code. Staff track tickets, update the menu and review AI suggestions from one workspace.'
                : 'Ask a question about a PDF and trace the answer back to its pages. The app combines keyword and vector search to find relevant passages.'}
            </p>

            {stackLabels.length > 0 && (
              <ul
                aria-label="Core stack"
                className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]"
              >
                {stackLabels.map((tech) => (
                  <li
                    key={tech}
                    className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-main)] font-semibold rounded-xs"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenModal(activeProject)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] font-mono text-xs sm:text-[13px] font-bold transition-colors duration-150 motion-reduce:transition-none active:scale-[0.98] motion-reduce:active:scale-100 rounded-xs cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span>View project</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>

              <a
                href={activeProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-project-id={activeProject.id}
                data-link-role="project_repo"
                aria-label={`Source code for ${activeProject.title} on GitHub (opens in a new tab)`}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 bg-[var(--bg-surface)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-text)] text-[var(--text-main)] border-2 border-[var(--border-color)] font-mono text-xs sm:text-[13px] font-bold transition-colors duration-150 motion-reduce:transition-none active:scale-[0.98] motion-reduce:active:scale-100 rounded-xs whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Source code</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column (~62%): active interactive panel ONLY */}
          {isRestaurant ? (
            <RestaurantMediaPanel
              key="restaurant-media"
              project={restaurantProject}
              selectedScreenId={selectedScreenId}
              onSelectScreen={onSelectScreen}
              captionId={captionId}
              viewerTitleId={viewerTitleId}
            />
          ) : (
            <PdfRagPassagePanel
              key="pdf-rag-passage"
              selectedQueryId={selectedPdfQueryId}
              onSelectQuery={onSelectPdfQuery}
            />
          )}
        </div>
      </div>
    </div>
  );
};
