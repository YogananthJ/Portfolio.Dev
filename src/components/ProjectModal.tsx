import React, { Suspense, useEffect, useRef, useState } from 'react';
import { X, Github, ArrowUpRight, CheckCircle2, ExternalLink, Info, Cpu, Binary, GitBranch, Layers, ArrowRight, Link2, Check, AlertTriangle, RotateCcw } from 'lucide-react';
import { ProjectItem } from '../types/portfolio';
import { ProjectInsightsPanel } from './ProjectInsightsPanel';
import { ErrorBoundary } from './errors/ErrorBoundary';
import {
  SectionRetryKeyContext,
  createRetryableLazy,
  isDynamicImportError,
} from '../utils/lazyWithRetry';

const ProjectSimulator = createRetryableLazy(() =>
  import('./ProjectSimulator').then((m) => ({ default: m.ProjectSimulator }))
);
import { RestaurantCaseStudy } from './RestaurantCaseStudy';
import { PdfRagCaseStudy } from './PdfRagCaseStudy';
import { WildfireCaseStudy } from './WildfireCaseStudy';
import { CareerPilotCaseStudy } from './CareerPilotCaseStudy';
import { CognitiveCaseStudy } from './CognitiveCaseStudy';
import { ProjectCaseNote } from './ProjectCaseNote';
import { getProjectCaseNote } from '../data/projectCaseNotes';
import { extractGitHubRepoSlug } from '../utils/projectInsights';
import { soundFX } from '../utils/soundEffects';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [activeTraceStep, setActiveTraceStep] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [simRetryKey, setSimRetryKey] = useState<number>(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useDialogA11y(Boolean(project), dialogRef, onClose);

  useEffect(() => {
    if (project) {
      document.body.style.overflow = 'hidden';
      setActiveTraceStep(0);
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [project]);

  const handleCopyLink = async () => {
    if (!project) return;
    soundFX.playClick(750);

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const projectUrl = `${origin}${pathname}?project=${encodeURIComponent(project.id)}`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(projectUrl);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = projectUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (err) {
      console.error('Failed to copy project URL:', err);
    }
  };

  if (!project) return null;

  const hasDedicatedCaseStudy =
    project.id === 'vibeathon-restaurant' ||
    project.id === 'pdf-rag' ||
    project.id === 'wildfire-detection' ||
    project.id === 'careerpilot-ai' ||
    project.id === 'cognitive-ai';

  const caseNote = hasDedicatedCaseStudy ? undefined : getProjectCaseNote(project.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-4xl bg-[var(--bg-card)] border-2 border-[var(--border-color)] shadow-2xl my-auto overflow-hidden motion-overlay-enter focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between gap-2 px-3.5 sm:px-6 py-3 sm:py-4 bg-[var(--bg-surface)] text-[var(--text-main)] border-b border-[var(--border-color)]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3 min-w-0 flex-1">
            <span className="max-w-full px-2 sm:px-2.5 py-0.5 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider leading-tight break-words bg-[var(--accent)] text-white">
              {project.categoryLabel}
            </span>
            <span className="hidden sm:inline text-[var(--text-muted)] font-mono text-xs" aria-hidden="true">/</span>
            <span className="hidden sm:inline text-[var(--text-muted)] font-mono text-xs uppercase truncate">{project.projectKind}</span>
            <span className="inline-flex items-center gap-2 sm:gap-3 shrink-0 font-mono text-xs text-[var(--text-muted)]">
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span>{project.year}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={handleCopyLink}
              type="button"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] text-xs font-mono transition-all duration-150 active:scale-[0.97] rounded-xs border cursor-pointer ${
                copied
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/40'
                  : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--accent)]'
              }`}
              title={copied ? 'Unique project link copied to clipboard!' : 'Copy unique project link'}
              aria-label={copied ? 'Unique project link copied to clipboard' : 'Copy unique project link'}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span className="hidden sm:inline">Copy Link</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              type="button"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent)] transition-all duration-150 active:scale-95 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-8 max-h-[82vh] overflow-y-auto space-y-6">
          {/* Title & Tagline */}
          <div>
            <h2 id="modal-title" className="text-2xl sm:text-3xl lg:text-4xl font-black text-[var(--text-main)] leading-tight mb-2 uppercase">
              {project.title}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] font-medium">
              {project.tagline}
            </p>
          </div>

          {/* Metrics Strip with Context */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[var(--bg-surface)] border border-[var(--border-color)] font-mono">
            {project.metrics.map((m, i) => (
              <div key={i} className="text-left">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">{m.label}</div>
                <div className="text-xl font-bold text-[var(--accent)] tabular-nums mt-0.5">{m.value}</div>
                {m.context && (
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{m.context}</div>
                )}
              </div>
            ))}
          </div>

          {/* Restaurant Nerve Center Engineering Case Study (lazy-mounted inside existing modal) */}
          {project.id === 'vibeathon-restaurant' && (
            <RestaurantCaseStudy key={project.id} />
          )}

          {/* PDF RAG Engineering Case Study (lazy-mounted inside existing modal) */}
          {project.id === 'pdf-rag' && (
            <PdfRagCaseStudy key={project.id} />
          )}

          {/* Wildfire Detection Engineering Case Study (lazy-mounted inside existing modal) */}
          {project.id === 'wildfire-detection' && (
            <WildfireCaseStudy key={project.id} />
          )}

          {/* CareerPilot Engineering Case Study (lazy-mounted inside existing modal) */}
          {project.id === 'careerpilot-ai' && (
            <CareerPilotCaseStudy key={project.id} />
          )}

          {/* Cognitive-Aware AI Engineering Case Study (lazy-mounted inside existing modal) */}
          {project.id === 'cognitive-ai' && (
            <CognitiveCaseStudy key={project.id} />
          )}

          {/* Shared compact engineering case note for the five remaining projects */}
          {caseNote && (
            <ProjectCaseNote key={project.id} note={caseNote} />
          )}

          {/* Detailed Description & Architecture */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-2">
              System Architecture &amp; Methodology
            </h3>
            {!hasDedicatedCaseStudy && !caseNote && (
              <p className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed mb-4">
                {project.description}
              </p>
            )}
            <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-mono text-[var(--text-muted)] leading-relaxed">
              <strong className="text-[var(--text-main)] font-bold block mb-1">Architecture Overview:</strong>
              {project.architectureOverview}
            </div>
            {project.methodologyNote && (
              <div className="mt-2 p-3 bg-amber-50 border border-amber-700/35 text-amber-900 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-300 text-xs font-mono">
                <strong>Evaluation &amp; Methodology Note:</strong> {project.methodologyNote}
              </div>
            )}
          </div>

          {/* Compact Project Insights (Verified Metrics + Conditional D3 Bar Chart) */}
          <ProjectInsightsPanel project={project} />

          {/* Interactive Lifecycle Execution Trace */}
          <div className="border-t border-[var(--border-color)] pt-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Binary className="w-4 h-4 text-[var(--accent)]" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-main)]">
                  Lifecycle Execution Trace
                </h3>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse motion-reduce:animate-none"></span>
                Deterministic State Trace
              </span>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border-color)] p-4 font-mono text-xs space-y-4">
              {/* Stepper Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { step: 1, title: '01. Ingestion', sub: 'Input Payload' },
                  { step: 2, title: '02. Middleware', sub: 'Validation & RBAC' },
                  { step: 3, title: '03. Core Engine', sub: 'Model Inference' },
                  { step: 4, title: '04. Sink & State', sub: 'Response & Storage' },
                ].map((s, idx) => (
                  <button
                    key={s.step}
                    onClick={() => {
                      soundFX.playClick(500 + idx * 80);
                      setActiveTraceStep(idx);
                    }}
                    type="button"
                    aria-pressed={activeTraceStep === idx}
                    className={`p-2.5 text-left border transition-colors duration-150 cursor-pointer rounded-xs ${
                      activeTraceStep === idx
                        ? 'bg-[var(--accent-solid)] text-white border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)]'
                        : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent-solid)]'
                    }`}
                  >
                    <div className="font-bold text-[11px] truncate">{s.title}</div>
                    <div className={`text-[9px] truncate ${activeTraceStep === idx ? 'text-white/90' : 'text-[var(--text-muted)]'}`}>
                      {s.sub}
                    </div>
                  </button>
                ))}
              </div>

              {/* Step Detail Card */}
              <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xs space-y-2">
                {(() => {
                  const hasVerifiedTrace = [
                    'vibeathon-restaurant',
                    'pdf-rag',
                    'cognitive-ai',
                    'careerpilot-ai',
                    'resume-parser',
                    'wildfire-detection',
                    'loan-approval',
                    'food-calorie',
                    'event-platform',
                    'supply-chain',
                  ].includes(project.id);

                  if (activeTraceStep === 0) {
                    return (
                      <>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[var(--accent-text)]">PHASE 1: INGESTION PROTOCOL</span>
                          {!hasVerifiedTrace && <span className="text-[var(--text-muted)]">Input Stage</span>}
                        </div>
                        <p className="text-[11px] text-[var(--text-main)] leading-relaxed">
                          {project.id === 'vibeathon-restaurant'
                            ? 'Guest scans a table QR link (/t/$token) to browse menu availability and dietary options, while authenticated staff access dining table and kitchen routes.'
                            : project.id === 'pdf-rag'
                              ? 'Uploads PDF documents inside the Gradio interface, extracts page-indexed text with PyMuPDF, and computes a SHA-256 session fingerprint for the ephemeral index.'
                            : project.id === 'cognitive-ai'
                              ? 'Captures the user text input and prompt version selection in Streamlit while tracking session confidence history.'
                              : project.id === 'careerpilot-ai'
                                ? 'Receives incoming user messages from Telegram (@CareerPilotAgent2026_bot) or Discord via Caspian SDK listeners (or the companion app.py CLI).'
                                : project.id === 'resume-parser'
                                  ? 'Supplies a target {resume_path} input to the Parse Resume task in CrewAI Studio Version 1 (Sequential process, no automated triggers configured).'
                                  : project.id === 'wildfire-detection'
                                    ? 'Captures an image/* or video/* multipart file from the FireShield form (templates/index.html) submitted to POST /upload, rejecting missing files with HTTP 400 JSON.'
                                    : project.id === 'loan-approval'
                                      ? 'Loads the structured loan dataset containing 614 records across 13 original attributes with Loan_Status as the binary target.'
                                      : project.id === 'food-calorie'
                                        ? 'Indexes the Food-101 directory structure across 101 food categories (90,900 training images and 10,100 validation images).'
                                        : project.id === 'event-platform'
                                          ? 'Renders Next.js 14 event discovery, category search, and detail routes with user/organizer authentication managed by Clerk.'
                                          : project.id === 'supply-chain'
                                            ? 'Loads the DataCo Smart Supply Chain dataset containing historical order sales, shipping status, late delivery indicators, product categories, and regions.'
                                            : 'Accepts validated project input and prepares it for downstream processing.'}
                        </p>
                        <div className="text-[10px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-color)]/25 flex justify-between">
                          <span>
                            {project.id === 'vibeathon-restaurant'
                              ? 'Routes: /t/$token & /tables'
                              : project.id === 'pdf-rag'
                                ? 'Interface: Gradio PDF Upload · PyMuPDF'
                              : project.id === 'cognitive-ai'
                                ? 'Interface: Streamlit UI Input'
                                : project.id === 'careerpilot-ai'
                                  ? 'Channels: Telegram & Discord (Caspian SDK)'
                                  : project.id === 'resume-parser'
                                    ? 'Input: {resume_path} (Triggers: None)'
                                    : project.id === 'wildfire-detection'
                                      ? 'Endpoint: Flask POST /upload'
                                      : project.id === 'loan-approval'
                                        ? 'Source: 614 Records · 13 Features'
                                        : project.id === 'food-calorie'
                                          ? 'Source: Food-101 (101 Categories)'
                                          : project.id === 'event-platform'
                                            ? 'Frontend: Next.js 14 App Router'
                                            : project.id === 'supply-chain'
                                              ? 'Source: DataCo Supply Chain Dataset'
                                              : 'Input: Project Source Data'}
                          </span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">Status: Validated</span>
                        </div>
                      </>
                    );
                  }

                  if (activeTraceStep === 1) {
                    return (
                      <>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[var(--accent-text)]">PHASE 2: MIDDLEWARE &amp; CONTEXT EXPANSION</span>
                          {!hasVerifiedTrace && <span className="text-[var(--text-muted)]">Context Stage</span>}
                        </div>
                        <p className="text-[11px] text-[var(--text-main)] leading-relaxed">
                          {project.id === 'vibeathon-restaurant'
                            ? 'Persists orders and order line items in Supabase PostgreSQL and broadcasts row-level updates through Supabase Realtime postgres_changes channels.'
                            : project.id === 'pdf-rag'
                              ? 'Runs parallel ChromaDB cosine vector search and BM25 lexical scoring over the ephemeral session index, then merges candidates via Reciprocal Rank Fusion and optional cross-encoder reranking.'
                              : project.id === 'cognitive-ai'
                                ? 'Classifies emotion with pretrained DistilRoBERTa, checks hesitation keywords ("maybe", "i guess", "not sure", "probably"), overrides neutral to uncertain when needed, and formats the Advice/Reasoning/Question prompt.'
                                : project.id === 'careerpilot-ai'
                                  ? 'Queues both channels in one shared @cx.on_message handler, sends a thinking acknowledgement, and posts user_message with Bearer auth to CrewAI /kickoff.'
                                  : project.id === 'resume-parser'
                                    ? 'Invokes CrewAI FileReadTool ("Read a file\'s content") from the single Resume Parser agent (Delegation disabled) to load raw text from {resume_path}.'
                                    : project.id === 'wildfire-detection'
                                      ? 'Inspects file.mimetype in app.py to route image/* uploads to the external /upload_image endpoint or video/* uploads to /upload_video, returning HTTP 400 JSON for unsupported types.'
                                      : project.id === 'loan-approval'
                                        ? 'Applies missing-value handling, TotalIncome summation and log transforms, categorical encoding, an 80/20 split (random_state=0), and StandardScaler (noting notebook preprocessing caveats separately).'
                                        : project.id === 'food-calorie'
                                          ? 'Resizes dish images to 224×224 RGB and normalizes pixel values (1./255) via Keras ImageDataGenerator (validation_split=0.1, batch_size=100).'
                                          : project.id === 'event-platform'
                                            ? 'Enforces Clerk session validation and routes registration payloads through POST /api/events/[id]/register with Mongoose schema checks.'
                                            : project.id === 'supply-chain'
                                              ? 'Models table relationships, profit margins, and shipping-status fields inside GLOBAL SUPPLY CHAIN_DA.pbix for cross-filtered visual slicing.'
                                              : 'Prepares context, transforms, and validation checks before core execution.'}
                        </p>
                        <div className="text-[10px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-color)]/25 flex justify-between">
                          <span>Stack: {project.tags.slice(0, 2).join(' · ')}</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">Security: Verified</span>
                        </div>
                      </>
                    );
                  }

                  if (activeTraceStep === 2) {
                    return (
                      <>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[var(--accent-text)]">PHASE 3: CORE COMPUTATIONAL INFERENCE</span>
                          {!hasVerifiedTrace && <span className="text-[var(--text-muted)]">Execution Stage</span>}
                        </div>
                        <p className="text-[11px] text-[var(--text-main)] leading-relaxed">
                          {project.id === 'vibeathon-restaurant'
                            ? 'Synchronizes live Kitchen Display (/kds) order stages (placed → preparing → ready → served) while TanStack server functions (ai-ops / autopilot) analyze floor snapshots to propose actions.'
                            : project.id === 'pdf-rag'
                              ? 'Passes fused top-K chunks into a configurable Groq LLM prompt instructed to ground answers in retrieved passages and include [Page N] citations.'
                            : project.id === 'cognitive-ai'
                              ? 'Runs pretrained google/flan-t5-base sequence-to-sequence generation (max_new_tokens=150, temperature=0.7, top_p=0.9), applying Advice/Reasoning/Question fallback formatting if needed.'
                              : project.id === 'careerpilot-ai'
                                ? 'Polls CrewAI /status/{kickoff_id} every 2 seconds (up to 30 iterations) until SUCCESS, returning result.raw or handling failures and timeouts cleanly.'
                                : project.id === 'resume-parser'
                                  ? 'Executes 1 Sequential workflow task (Parse Resume) via 1 Resume Parser agent powered by openai/gpt-4o-mini (Delegation disabled) to extract candidate sections.'
                                  : project.id === 'wildfire-detection'
                                    ? 'Dispatches the multipart media stream to the external inference service (180s timeout), extracting JSON "result" and optional Base64 "annotated_image" while catching HTTP/timeout exceptions.'
                                    : project.id === 'loan-approval'
                                      ? 'Evaluates alternative classifiers independently on the split (Random Forest, Decision Tree, AdaBoost, Bagging, Gradient Boosting, KNN, Ridge Classifier, plus XGBClassifier fitting code).'
                                      : project.id === 'food-calorie'
                                        ? 'Configures an InceptionV3 transfer-learning head (101 Softmax classes) and evaluates a loaded Keras H5 model checkpoint against the 10,100-image validation subset.'
                                        : project.id === 'event-platform'
                                          ? 'Creates direct MongoDB Booking documents for free events, or creates server-side Stripe Checkout sessions returning checkout URLs for paid registrations.'
                                          : project.id === 'supply-chain'
                                            ? 'Aggregates descriptive metrics across total sales, department/product revenue, late delivery rates, shipping status distributions, and regional profitability.'
                                            : 'Executes core model or workflow logic against project inputs.'}
                        </p>
                        <div className="text-[10px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-color)]/25 flex justify-between">
                          <span>Engine: {project.tags.slice(0, 3).join(' + ')}</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                            {hasVerifiedTrace ? 'Pipeline: Verified' : 'Stage Documented'}
                          </span>
                        </div>
                      </>
                    );
                  }

                  return (
                    <>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[var(--accent-text)]">PHASE 4: DISPATCH &amp; STATE PERSISTENCE</span>
                        {!hasVerifiedTrace && <span className="text-[var(--text-muted)]">Output Stage</span>}
                      </div>
                      <p className="text-[11px] text-[var(--text-main)] leading-relaxed">
                        {project.id === 'vibeathon-restaurant'
                          ? 'Requires explicit staff approval before committing AI-recommended operational changes alongside table status, menu, coupon, and itemized billing updates.'
                          : project.id === 'pdf-rag'
                            ? 'Renders grounded answers with [Page N] source citations, Retrieval Intelligence diagnostics, and source chunk inspection directly inside the Gradio workspace.'
                          : project.id === 'cognitive-ai'
                            ? 'Evaluates Advice/Reasoning/Question section presence via rule-based scoring (0.0–1.0) and renders the response, cognitive JSON, confidence chart, and prompt in Streamlit.'
                            : project.id === 'careerpilot-ai'
                              ? 'Splits result.raw into 1,900-character chunks (staying under Discord\'s 2,000-char limit) and posts each chunk via thread.post() back to the originating channel.'
                              : project.id === 'resume-parser'
                                ? 'Organizes extracted candidate details across 9 expected output fields: name, email, phone, skills (technical & soft), education, experience, certifications, projects, and achievements.'
                                : project.id === 'wildfire-detection'
                                  ? 'Renders safe-result or fire-result styling with optional Base64 annotated image in templates/index.html and loops static/fire_alarm.mp3 with a manual Stop Alarm control on Fire/Smoke results.'
                                  : project.id === 'loan-approval'
                                    ? 'Logs comparative accuracy across the explored models as historical academic notebook results while noting preprocessing and synthetic-cell limitations separately.'
                                    : project.id === 'food-calorie'
                                      ? 'Records 78.02% validation accuracy (1.0761 loss) on the loaded checkpoint and retrieves an approximate calorie-per-gram note by predicted class index.'
                                      : project.id === 'event-platform'
                                        ? 'Verifies Stripe webhook signatures in /api/stripe/webhook, checks duplicate payment IDs, and commits paid bookings in a Mongoose database transaction.'
                                        : project.id === 'supply-chain'
                                          ? 'Presents 3 coordinated Power BI dashboard pages (and the exported GLOBAL SUPPLY CHAIN_DA.pdf report) for exploratory business intelligence review.'
                                          : 'Renders structured output to the user interface.'}
                      </p>
                      <div className="text-[10px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-color)]/25 flex justify-between">
                        <span>
                          {project.id === 'vibeathon-restaurant'
                            ? 'Delivery: KDS & Staff-Approved Billing'
                            : project.id === 'pdf-rag'
                              ? 'Delivery: Gradio Citations & Diagnostics'
                            : project.id === 'cognitive-ai'
                              ? 'Delivery: Streamlit Session State'
                              : project.id === 'careerpilot-ai'
                                ? 'Delivery: 1,900-Char Thread Post'
                                : project.id === 'resume-parser'
                                  ? 'Output: 9 Output Fields (Expected JSON)'
                                  : project.id === 'wildfire-detection'
                                    ? 'Delivery: Annotated Frame + Audio Alert'
                                    : project.id === 'loan-approval'
                                      ? 'Output: Historical Accuracy Comparison'
                                      : project.id === 'food-calorie'
                                        ? 'Output: Food Class + Calorie Reference'
                                        : project.id === 'event-platform'
                                          ? 'Delivery: MongoDB + Stripe Webhook'
                                          : project.id === 'supply-chain'
                                            ? 'Output: 3-Page Power BI Report'
                                            : 'Delivery: Client Output'}
                        </span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">Status: 200 OK</span>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Interactive Project Simulator Section (Only if project has AI simulator) */}
          {project.simulatorConfig.hasSimulator && (
            <div id="modal-simulator" className="border-t border-[var(--border-color)] pt-6">
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="w-4 h-4 text-[var(--accent)]" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-main)]">
                  Interactive Model Simulator
                </h3>
              </div>
              <div className="bg-[var(--bg-surface)] border border-[var(--border-color)] p-4">
                <SectionRetryKeyContext.Provider value={simRetryKey}>
                  <ErrorBoundary
                    key={`${project.id}-${simRetryKey}`}
                    fallbackRender={(reset, error) => {
                      const isModuleFetchFailure = isDynamicImportError(error);

                      const handleRecover = () => {
                        if (isModuleFetchFailure) {
                          window.location.reload();
                          return;
                        }
                        reset();
                        setSimRetryKey((prev) => prev + 1);
                      };

                      return (
                        <div
                          role="alert"
                          className="py-4 px-3 bg-[var(--bg-card)] border-2 border-[var(--border-color)] font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="p-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 shrink-0">
                              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-[var(--text-main)] uppercase tracking-wider">
                                Interactive simulator unavailable
                              </div>
                              <p className="text-[var(--text-muted)] mt-1 leading-relaxed">
                                {isModuleFetchFailure
                                  ? 'The interactive simulator could not finish loading. The project case study above remains usable. Reload the page to restore the simulator (unsaved contact form text will be cleared).'
                                  : 'The interactive simulator encountered a display error. The project case study above remains usable.'}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleRecover}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border border-[var(--border-color)] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                          >
                            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{isModuleFetchFailure ? 'Reload Page' : 'Retry Simulator'}</span>
                          </button>
                        </div>
                      );
                    }}
                  >
                    <Suspense
                      fallback={
                        <div className="py-6 text-center font-mono text-xs text-[var(--text-muted)]">
                          Loading interactive simulator…
                        </div>
                      }
                    >
                      <ProjectSimulator project={project} />
                    </Suspense>
                  </ErrorBoundary>
                </SectionRetryKeyContext.Provider>
              </div>
            </div>
          )}

          {/* Key Achievements */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-3">
              Technical Key Achievements
            </h3>
            <ul className="space-y-2">
              {project.highlights.map((highlight, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-main)] leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech stack tags */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Technologies &amp; Libraries
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {project.tags.map((t) => (
                <span key={t} className="px-2.5 py-1 text-xs font-mono bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-color)]">
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-6 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {extractGitHubRepoSlug(project.githubUrl) && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-project-id={project.id}
                  data-link-role="project_repo"
                  className="flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-white bg-[var(--accent)] hover:opacity-90 transition-opacity"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Source Code</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}

              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-project-id={project.id}
                  data-link-role="project_demo"
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-main)] bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--accent)] transition-colors"
                >
                  <span>Open Live Demo</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <button
                onClick={handleCopyLink}
                type="button"
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-all border cursor-pointer ${
                  copied
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/40'
                    : 'text-[var(--text-main)] bg-[var(--bg-surface)] border-[var(--border-color)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                }`}
                title={copied ? 'Unique project link copied to clipboard!' : 'Copy unique project link to clipboard'}
                aria-label={copied ? 'Unique project link copied to clipboard' : 'Copy unique project link to clipboard'}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            <button
              onClick={onClose}
              type="button"
              className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            >
              Close Window [Esc]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
