import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  X,
  Printer,
  Download,
  Copy,
  Check,
  ExternalLink,
  Mail,
  Linkedin,
  Github,
  Award,
  Terminal,
  FileText,
  Sparkles,
  MapPin,
  Calendar,
  CheckCircle2,
  Code2,
  Cpu,
  Layers,
} from 'lucide-react';
import { PERSONAL_INFO, PROJECTS, CERTIFICATIONS, EDUCATION } from '../data/portfolioData';
import {
  formatCredentialCountSummary,
  getCredentialClassificationLabel,
  getCredentialEvidenceLabel,
  getCredentialIssuerLinkAriaLabel,
  getSafeCredentialIssuerUrl,
} from '../utils/credentials';
import { soundFX } from '../utils/soundEffects';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { trackResumeDownload } from '../utils/ga4';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const dialogRef = React.useRef<HTMLDivElement | null>(null);

  useDialogA11y(isOpen, dialogRef, onClose);

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePrint = () => {
    soundFX.playClick();
    trackResumeDownload('pdf_print', 'resume_modal');
    window.print();
  };

  const generateATSPlainText = () => {
    return `YOGANANTH J
AI Application Developer | Prompt Engineer | Full-Stack Developer
Email: ${PERSONAL_INFO.email} | Location: ${PERSONAL_INFO.location}
GitHub: ${PERSONAL_INFO.github} | LinkedIn: ${PERSONAL_INFO.linkedin}
Portfolio: https://iam-mjyogananth.pages.dev

------------------------------------------------------------
PROFESSIONAL SUMMARY
------------------------------------------------------------
AI Application Developer and Prompt Engineer building practical LLM applications, CrewAI automation workflows, Retrieval-Augmented Generation (RAG) pipelines, and full-stack web apps (React 19, TypeScript, Next.js 14, Python, Flask). Academic and personal portfolio highlights include Top 60 Solo Finalist at Vibeathon 6.0, 2 Anthropic course completions (Claude 101, Claude Code 101), and the owner-reported MongoDB Associate Developer certification. No prior commercial industry employment.

------------------------------------------------------------
COURSES & CERTIFICATION (${formatCredentialCountSummary(CERTIFICATIONS)})
------------------------------------------------------------
${CERTIFICATIONS.map(
  (cert) =>
    `* ${cert.title} — ${cert.issuer} (${getCredentialClassificationLabel(cert.kind)}, ${getCredentialEvidenceLabel(cert.kind)})\n  ${cert.skillsLearned.join(', ')}.`
).join('\n')}

------------------------------------------------------------
TECHNICAL SKILLS & COMPETENCIES
------------------------------------------------------------
* AI & Agentic Systems: CrewAI, ChromaDB, BM25, Sentence Transformers, Groq, OpenAI APIs, DistilRoBERTa, FLAN-T5, Caspian SDK, Prompt Engineering.
* Programming Languages: Python, TypeScript, JavaScript, SQL, HTML5, CSS3.
* Full-Stack Web Development: React 19, Vite, Next.js 14, TanStack Router, Flask, Node.js, Express, Tailwind CSS, Clerk, Stripe Checkout, REST APIs.
* Databases & Cloud: PostgreSQL, Supabase, MongoDB Atlas, Firebase Firestore.
* Tooling & Analytics: Power BI, Git, GitHub, GitHub Actions, Linux/Bash, VS Code, Playwright.

------------------------------------------------------------
PORTFOLIO PROJECTS & ENGINEERING BUILDS
------------------------------------------------------------
1. Restaurant Nerve Center (Vibeathon 6.0 — Top 60 Solo Finalist)
   * Real-time restaurant operations platform connecting QR table ordering (/t/$token), Kitchen Display queues (Supabase postgres_changes), table management, and billing built in 48 hours.
   * Integrates AI-assisted operational queries and shift recommendations requiring explicit staff approval (prototyped with Lovable and LLM tooling).
   * Tech Stack: React, TypeScript, TanStack Router, Supabase, Tailwind CSS.

2. Cognitive-Aware Conversational AI (Streamlit App)
   * Combines pretrained DistilRoBERTa emotion classification with keyword hesitation detection and confidence adjustment to condition FLAN-T5 structured Advice/Reasoning/Question prompting and rule-based format scoring.
   * App URL: https://cognitive-core-ai.streamlit.app/ | Repo: https://github.com/YogananthJ/Cognitive-Aware-AI-Chatbot
   * Tech Stack: Python, Streamlit, Transformers, PyTorch, DistilRoBERTa, FLAN-T5.

3. CareerPilot AI Agent (Telegram & Discord via Caspian SDK)
   * Multi-channel career advisor connecting Telegram (@CareerPilotAgent2026_bot) and Discord via Caspian SDK to a hosted CrewAI REST workflow (/kickoff and /status polling) with 1,900-char chunked delivery and CLI runner.
   * Telegram Bot: https://t.me/CareerPilotAgent2026_bot | Repo: https://github.com/YogananthJ/Careerpilot-Caspian
   * Tech Stack: Python, CrewAI, Caspian SDK, Telegram, Discord, REST APIs.

4. PDF RAG Intelligent Assistant
   * Developed a PDF question-answering application using Gradio, Sentence Transformers, and in-memory ChromaDB.
   * Implemented hybrid retrieval with BM25, Reciprocal Rank Fusion, and optional cross-encoder reranking, with configurable Groq-based answer generation.
   * Tech Stack: Python, Gradio, ChromaDB, BM25, Sentence Transformers, Groq, PyMuPDF.

5. CrewAI Resume Parser
   * Configured a single-agent resume parsing workflow in CrewAI Studio using GPT-4o mini and FileReadTool, outputting structured JSON covering 9 candidate information fields.
   * Tech Stack: CrewAI Studio, GPT-4o mini, OpenAI, FileReadTool, JSON, AI Automation.

6. Wildfire and Smoke Detection (Academic Computer Vision & Web App)
   * Built a Flask web app validating image and video uploads, routing payloads by MIME type to external inference endpoints, and rendering annotated visuals with conditional audio alarms.
   * Explored CNN binary classification (EfficientNetB0, MobileNetV2, ResNet50, DenseNet121) and YOLOv8 fire/smoke detection in separate academic research.
   * Tech Stack: Python, Flask, Computer Vision, YOLOv8 (Research), REST APIs.

7. Loan Approval Prediction (Machine Learning Coursework)
   * Compared machine learning classifiers using 614 loan application records, incorporating income-based feature engineering, categorical encoding, and ensemble learning experiments.
   * Tech Stack: Python, Scikit-learn, Pandas, NumPy, XGBoost, Ensemble Learning.

8. Food Recognition and Calorie Estimation (Computer Vision Coursework)
   * Explored InceptionV3 transfer learning for Food-101 image classification and evaluated a saved Keras checkpoint across 101 food categories (78.02% recorded validation accuracy on 10,100 images).
   * Integrated category-based approximate calorie reference lookup.
   * Tech Stack: Python, TensorFlow, Keras, InceptionV3, Food-101, Transfer Learning.

9. Full-Stack Event Management Platform
   * Next.js 14 and MongoDB event discovery platform featuring Clerk authentication, organizer management routes, free bookings, and Stripe Checkout with verified webhook signature confirmation.
   * Tech Stack: Next.js, React, TypeScript, MongoDB, Mongoose, Clerk, Stripe, Tailwind CSS.

10. Global Supply Chain Analytics (Power BI)
   * 3-page descriptive Power BI dashboard (.pbix and .pdf export) analyzing DataCo global supply chain sales trends, late delivery rates, shipping status, and category profitability.
   * Tech Stack: Power BI, Data Analytics, Data Visualization, Business Intelligence.

------------------------------------------------------------
ACADEMIC EDUCATION
------------------------------------------------------------
${EDUCATION.map((e) => `* ${e.qualification} — ${e.institution} (${e.period}) | ${e.result}`).join('\n')}
`;
  };

  const handleDownloadATS = () => {
    soundFX.playClick();
    trackResumeDownload('ats_txt', 'resume_modal');
    const text = generateATSPlainText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Yogananth_J_AI_Engineer_Resume_${new Date().getFullYear()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    soundFX.playClick();
    try {
      await navigator.clipboard.writeText(generateATSPlainText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      data-resume-print-overlay="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        data-resume-print-dialog="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-modal-title"
        tabIndex={-1}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.18,
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-[#0F0F11] border border-white/20 rounded-xs shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col font-sans focus:outline-none"
      >
          {/* Modal Top Control Bar */}
          <div className="print:hidden flex items-center justify-between gap-2 px-3 sm:px-5 py-3 bg-[#18181B] border-b border-white/10 shrink-0 font-mono text-xs">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <FileText className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <span className="font-bold text-white uppercase tracking-wider truncate">
                YOGANANTH J // RESUME
              </span>
              <span className="hidden md:inline-block shrink-0 text-[10px] px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold rounded-xs">
                2026 DOSSIER
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={handleCopy}
                type="button"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 rounded-xs transition-all duration-150 active:scale-[0.97] cursor-pointer"
                title="Copy ATS plaintext to clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>

              <button
                onClick={handleDownloadATS}
                type="button"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[38px] bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 rounded-xs transition-all duration-150 active:scale-[0.97] cursor-pointer"
                title="Download ATS plaintext resume (.txt)"
              >
                <Download className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="hidden min-[380px]:inline">ATS Text</span>
                <span className="min-[380px]:hidden">ATS</span>
              </button>

              <button
                onClick={handlePrint}
                type="button"
                className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 min-h-[38px] bg-[var(--accent)] hover:opacity-90 text-white font-bold rounded-xs transition-all duration-150 active:scale-[0.97] cursor-pointer shadow-sm"
                title="Print or save as PDF"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden min-[380px]:inline">Print / PDF</span>
                <span className="min-[380px]:hidden">PDF</span>
              </button>

              <button
                onClick={() => {
                  soundFX.playClick();
                  onClose();
                }}
                type="button"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 rounded-xs transition-all duration-150 active:scale-95 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Printable Resume Container */}
          <div className="overflow-y-auto p-6 sm:p-10 print:p-2 space-y-8 print:space-y-4 bg-[#0D0D10] text-zinc-200" id="resume-dossier-printable">
            {/* 1. Header & Identity */}
            <header className="border-b border-white/15 pb-6 print:pb-4">
              <div className="flex flex-col sm:flex-row print:flex-row sm:items-start print:items-start justify-between gap-4">
                <div>
                  <h2 id="resume-modal-title" className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white font-display">
                    YOGANANTH J
                  </h2>
                  <p className="text-sm sm:text-base font-bold text-[var(--accent)] font-mono mt-1">
                    AI Application Developer · Prompt Engineer · Full-Stack Developer
                  </p>
                  <p className="text-xs text-zinc-400 mt-2 max-w-2xl leading-relaxed">
                    Building practical LLM applications, CrewAI automation workflows, Retrieval-Augmented Generation (RAG) pipelines, and React/Next.js/Flask web platforms. Portfolio reflects coursework, hackathons, and independent builds.
                  </p>
                </div>

                <div className="space-y-1.5 font-mono text-xs sm:text-right print:text-right shrink-0 text-zinc-300">
                  <div className="flex items-center sm:justify-end gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <a href={`mailto:${PERSONAL_INFO.email}`} className="hover:text-white underline">
                      {PERSONAL_INFO.email}
                    </a>
                  </div>
                  <div className="flex items-center sm:justify-end gap-1.5">
                    <Github className="w-3.5 h-3.5 text-emerald-400" />
                    <a href={PERSONAL_INFO.github} target="_blank" rel="noopener noreferrer" className="hover:text-white underline">
                      github.com/YogananthJ
                    </a>
                  </div>
                  <div className="flex items-center sm:justify-end gap-1.5">
                    <Linkedin className="w-3.5 h-3.5 text-sky-400" />
                    <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white underline">
                      linkedin.com/in/yogananth-j
                    </a>
                  </div>
                  <div className="flex items-center sm:justify-end gap-1.5 text-zinc-400">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span>{PERSONAL_INFO.location}</span>
                  </div>
                </div>
              </div>
            </header>

            {/* 2. Industry Certifications */}
            <section className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2 border-b border-white/10 pb-1">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Courses &amp; Certification</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-3 print:gap-2.5 font-mono text-xs">
                {CERTIFICATIONS.map((cert) => {
                  const safeUrl = getSafeCredentialIssuerUrl(cert.credentialUrl);
                  return (
                    <div key={cert.id} className="resume-print-card p-3 print:p-2.5 bg-[#16161A] border border-white/10 rounded-xs flex flex-col justify-between space-y-1.5 print:space-y-1">
                      <div className="space-y-1 print:space-y-0.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-white text-xs">{cert.title}</span>
                        </div>
                        <div className="text-[11px] text-[var(--accent)] font-semibold">
                          {cert.issuer} · {getCredentialClassificationLabel(cert.kind)}
                        </div>
                        <p className="text-[10.5px] print:text-[10px] text-zinc-400 leading-snug">{cert.description}</p>
                      </div>
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[9.5px] print:text-[9px] border-t border-white/5">
                        <span className="text-zinc-300">
                          {getCredentialEvidenceLabel(cert.kind)}
                        </span>
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={getCredentialIssuerLinkAriaLabel(cert)}
                            className="text-emerald-400 hover:underline font-bold inline-flex items-center gap-0.5 whitespace-nowrap shrink-0 print:text-zinc-300"
                          >
                            <span>{cert.credentialUrlLabel || 'Visit issuer'}</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. Core Technical Skills */}
            <section className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2 border-b border-white/10 pb-1">
                <Cpu className="w-4 h-4 text-sky-400" />
                <span>Technical Skills Matrix</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 print:grid-cols-2 gap-3 print:gap-2.5 text-xs font-mono">
                <div className="resume-print-card p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1">
                  <div className="text-sky-300 font-bold uppercase text-[11px]">AI, RAG &amp; Automation</div>
                  <p className="text-zinc-300 text-[11px] leading-relaxed">
                    CrewAI, ChromaDB, BM25, Sentence Transformers, Groq, OpenAI APIs, DistilRoBERTa, FLAN-T5, Caspian SDK, Prompt Engineering
                  </p>
                </div>

                <div className="resume-print-card p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1">
                  <div className="text-emerald-300 font-bold uppercase text-[11px]">Languages</div>
                  <p className="text-zinc-300 text-[11px] leading-relaxed">
                    Python (Scientific &amp; ML), TypeScript, JavaScript, SQL, HTML5, CSS3/Tailwind
                  </p>
                </div>

                <div className="resume-print-card p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1">
                  <div className="text-purple-300 font-bold uppercase text-[11px]">Full-Stack &amp; Web</div>
                  <p className="text-zinc-300 text-[11px] leading-relaxed">
                    React 19, Next.js 14, TanStack Router, Flask, Node.js, Clerk Auth, Stripe Checkout
                  </p>
                </div>

                <div className="resume-print-card p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1">
                  <div className="text-amber-300 font-bold uppercase text-[11px]">Data &amp; Tooling</div>
                  <p className="text-zinc-300 text-[11px] leading-relaxed">
                    PostgreSQL, Supabase, MongoDB Atlas, Firebase Firestore, Power BI, Git, GitHub Actions, Playwright
                  </p>
                </div>
              </div>
            </section>

            {/* 4. Flagship Projects & Engineering Builds */}
            <section className="space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center justify-between border-b border-white/10 pb-1">
                <span className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span>Featured Engineering Builds &amp; Demonstrators</span>
                </span>
                <span className="text-[10px] text-zinc-400">{PROJECTS.length} Portfolio Projects</span>
              </h3>

              <div className="space-y-3.5 print:space-y-2.5">
                {/* Project 1: Vibeathon */}
                <div className="resume-print-card p-4 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-2 print:space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="font-bold text-white text-sm flex items-center gap-2">
                      <span>Restaurant Nerve Center</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-amber-500/15 text-amber-400 border border-amber-500/30 font-mono uppercase">
                        Vibeathon 6.0 Solo Finalist
                      </span>
                    </div>
                    <span className="font-mono text-xs text-emerald-400 font-bold">
                      Placement: Top 60 Finalist (48h Sprint)
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Real-time restaurant operations platform connecting QR guest ordering (/t/$token), Kitchen Display queues via Supabase postgres_changes, table management, and billing, with AI operational recommendations gated behind explicit staff approval.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-zinc-400 pt-1">
                    <span className="text-white/60">Tech:</span>
                    <span>React · TypeScript · TanStack Router · Supabase · Tailwind CSS (Prototyped w/ Lovable &amp; LLMs)</span>
                  </div>
                </div>

                {/* Project 2: Cognitive-Aware Conversational AI */}
                <div className="resume-print-card p-4 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-2 print:space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="font-bold text-white text-sm flex items-center gap-2">
                      <span>Cognitive-Aware Conversational AI</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono uppercase">
                        Streamlit App
                      </span>
                    </div>
                    <a
                      href="https://cognitive-core-ai.streamlit.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-sky-400 hover:underline flex items-center gap-1"
                    >
                      <span>cognitive-core-ai.streamlit.app</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Emotion- and hesitation-aware Streamlit assistant combining pretrained DistilRoBERTa classification, lexical hesitation confidence adjustment, and FLAN-T5 structured Advice/Reasoning/Question prompting with rule-based format scoring.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-zinc-400 pt-1">
                    <span className="text-white/60">Tech:</span>
                    <span>Python · Streamlit · Transformers · PyTorch · DistilRoBERTa · FLAN-T5</span>
                  </div>
                </div>

                {/* Project 3: CareerPilot AI Agent */}
                <div className="resume-print-card p-4 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-2 print:space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="font-bold text-white text-sm flex items-center gap-2">
                      <span>CareerPilot AI Agent</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-purple-500/15 text-purple-400 border border-purple-500/30 font-mono uppercase">
                        Telegram &amp; Discord
                      </span>
                    </div>
                    <a
                      href="https://t.me/CareerPilotAgent2026_bot"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-sky-400 hover:underline flex items-center gap-1"
                    >
                      <span>@CareerPilotAgent2026_bot</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Multi-channel career mentoring integration uniting Telegram and Discord via Caspian SDK to kickoff and poll a hosted CrewAI REST workflow (/kickoff &amp; /status), delivering 1,900-char chunked replies back to the originating thread.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-zinc-400 pt-1">
                    <span className="text-white/60">Tech:</span>
                    <span>Python · CrewAI · Caspian SDK · Telegram · Discord · REST APIs</span>
                  </div>
                </div>

                {/* Project 4: Hybrid PDF RAG & CrewAI Parser */}
                <div className="resume-print-card grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-3 print:gap-2.5 text-xs">
                  <div className="p-3.5 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1.5">
                    <div className="font-bold text-white text-xs">PDF RAG Intelligent Assistant</div>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      Developed a PDF question-answering application using Gradio, Sentence Transformers and ChromaDB. Implemented hybrid retrieval with BM25, Reciprocal Rank Fusion and optional cross-encoder reranking, with Groq-based answer generation.
                    </p>
                    <div className="text-[10px] font-mono text-zinc-400">Gradio · ChromaDB · BM25 · Sentence Transformers · Groq · PyMuPDF</div>
                  </div>

                  <div className="p-3.5 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1.5">
                    <div className="font-bold text-white text-xs">CrewAI Resume Parser</div>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      Configured a single-agent resume parsing workflow in CrewAI Studio using GPT-4o mini and FileReadTool, with structured JSON output covering 9 candidate information fields.
                    </p>
                    <div className="text-[10px] font-mono text-zinc-400">CrewAI Studio · GPT-4o mini · OpenAI · FileReadTool · JSON</div>
                  </div>
                </div>

                {/* Project 5: Academic Deep Learning & ML */}
                <div className="resume-print-card grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-3 print:gap-2.5 text-xs">
                  <div className="p-3.5 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white text-xs">Wildfire and Smoke Detection</span>
                      <span className="font-mono text-[10px] text-emerald-400 font-bold shrink-0">Web &amp; Research</span>
                    </div>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      Flask app routing image/video uploads to external inference endpoints with annotated output and conditional audio alarms, alongside academic CNN and YOLOv8 research.
                    </p>
                    <div className="text-[10px] font-mono text-zinc-400">Python · Flask · Computer Vision · REST APIs · YOLOv8 (Research)</div>
                  </div>

                  <div className="p-3.5 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white text-xs">Loan Approval Prediction</span>
                      <span className="font-mono text-[10px] text-emerald-400 font-bold shrink-0">614 Records · ML</span>
                    </div>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      Compared machine learning classifiers using 614 loan application records, incorporating income-based feature engineering, categorical encoding, and ensemble learning experiments.
                    </p>
                    <div className="text-[10px] font-mono text-zinc-400">Python · Scikit-learn · Pandas · NumPy · XGBoost · Ensemble Learning</div>
                  </div>
                </div>

                {/* Project 6: Computer Vision — Food-101 */}
                <div className="resume-print-card p-3.5 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white text-xs">Food Recognition and Calorie Estimation</span>
                    <span className="font-mono text-[10px] text-emerald-400 font-bold shrink-0">78.02% Val Acc (101 Classes)</span>
                  </div>
                  <p className="text-zinc-300 text-[11px] leading-relaxed">
                    Explored InceptionV3 transfer learning for Food-101 image classification and evaluated a saved Keras checkpoint across 101 food categories (10,100 validation images). Integrated category-based approximate calorie reference lookup.
                  </p>
                  <div className="text-[10px] font-mono text-zinc-400">Python · TensorFlow · Keras · InceptionV3 · Food-101 · Transfer Learning</div>
                </div>

                {/* Project 7: Full-Stack Event Platform & Supply Chain BI */}
                <div className="resume-print-card grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-3 print:gap-2.5 text-xs">
                  <div className="p-3.5 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white text-xs">Full-Stack Event Management Platform</span>
                      <span className="font-mono text-[10px] text-sky-400 font-bold shrink-0">Next.js 14</span>
                    </div>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      Event discovery, organizer controls, and free/paid registrations powered by Clerk authentication, MongoDB/Mongoose bookings, and Stripe Checkout + verified webhook handling.
                    </p>
                    <div className="text-[10px] font-mono text-zinc-400">Next.js · React · TypeScript · MongoDB · Clerk · Stripe</div>
                  </div>

                  <div className="p-3.5 print:p-3 bg-[#16161A] border border-white/10 rounded-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white text-xs">Global Supply Chain Analytics</span>
                      <span className="font-mono text-[10px] text-cyan-400 font-bold shrink-0">3-Page Power BI</span>
                    </div>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      Descriptive Power BI report (.pbix &amp; exported .pdf) exploring DataCo global supply chain sales trends, late delivery rates, shipping status, and category profitability.
                    </p>
                    <div className="text-[10px] font-mono text-zinc-400">Power BI · Data Analytics · Data Visualization · BI</div>
                  </div>
                </div>
              </div>
            </section>

            {/* 5. Academic Education & Career Status */}
            <section className="resume-print-card space-y-2.5 border-t border-white/10 pt-4 font-mono text-xs">
              <div className="flex flex-col sm:flex-row print:flex-row sm:items-start print:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="text-[10px] uppercase text-zinc-400">Academic Education</div>
                  {EDUCATION.map((entry) => (
                    <div key={entry.period} className="text-[11px] leading-snug">
                      <span className="font-bold text-white">{entry.qualification}</span>
                      <span className="text-zinc-400"> — {entry.institution} ({entry.period}) · </span>
                      <span className="text-emerald-400 font-semibold">{entry.result}</span>
                    </div>
                  ))}
                </div>
                <div className="sm:text-right print:text-right shrink-0">
                  <div className="text-[10px] uppercase text-emerald-400 font-bold">Candidate Status</div>
                  <div className="text-white font-bold">{PERSONAL_INFO.availability}</div>
                  <div className="text-[10px] text-zinc-400">Ready for 2026 Roles</div>
                </div>
              </div>
            </section>

            {/* 6. Footer Disclaimer & Verification Note */}
            <footer className="pt-4 border-t border-white/10 text-[10px] font-mono text-zinc-400 flex flex-col sm:flex-row print:flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Strictly authentic: Coursework, personal builds, and verified hackathons. Zero commercial misrepresentation.</span>
              </div>
              <div className="text-zinc-500">
                Generated: {new Date().toLocaleDateString()} · Yogananth J Official Portfolio
              </div>
            </footer>
          </div>
      </motion.div>
    </div>
  );
};
