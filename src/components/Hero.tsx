import React, { useEffect, useRef, useState, memo } from 'react';
import {
  ArrowDown,
  ArrowDownRight,
  BadgeCheck,
  FileText,
  Github,
  Linkedin,
  Terminal,
  Sparkles,
  Copy,
  Check,
  Trophy,
} from 'lucide-react';
import { PERSONAL_INFO, ANTHROPIC_COURSE_COUNT } from '../data/portfolioData';
import { DigitalVisitingCard } from './DigitalVisitingCard';
import { HeroSignature } from './hero/HeroSignature';
import { ParticleNetworkCanvas } from './common/ParticleNetworkCanvas';
import { soundFX } from '../utils/soundEffects';

interface HeroProps {
  onOpenTerminal: () => void;
  onExploreWork?: () => void;
  onOpenResume?: () => void;
}

const HeroLiveClock = memo(function HeroLiveClock() {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      if (document.hidden) return;
      const now = new Date();
      try {
        const timeStr = now.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });
        setCurrentTime(`${timeStr} IST`);
      } catch {
        setCurrentTime(now.toLocaleTimeString());
      }
    };

    updateTime();
    const interval = window.setInterval(updateTime, 1000);
    const handleVisibility = () => {
      if (!document.hidden) updateTime();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <span className="font-semibold text-[var(--text-main)] tabular-nums">
      {currentTime || 'India Standard Time'}
    </span>
  );
});

export const Hero: React.FC<HeroProps> = ({
  onOpenTerminal,
  onExploreWork,
  onOpenResume,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const nameWrapRef = useRef<HTMLDivElement | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleExploreProjectsClick = () => {
    soundFX.playClick();
    if (onExploreWork) {
      onExploreWork();
      return;
    }
    const projectsEl = document.getElementById('projects');
    if (projectsEl) {
      projectsEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleViewResumeClick = () => {
    soundFX.playClick();
    if (onOpenResume) {
      onOpenResume();
    }
  };

  return (
    <section
      id="overview"
      className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden bg-[var(--bg-canvas)] pt-4 sm:pt-6 pb-10 sm:pb-12 select-none"
    >
      {/* Dynamic Self-Reorganizing Interactive Particle Network */}
      <ParticleNetworkCanvas />

      {/* Top Telemetry Bar (Level 01) */}
      <div className="@container max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 z-10">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] sm:text-xs font-mono border-b border-[var(--border-color)] pb-2.5 sm:pb-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 sm:gap-2 font-bold text-[var(--accent-text)] shrink-0">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-ping motion-reduce:animate-none" aria-hidden="true"></span>
              ENGINEERING RADAR
            </span>
            <span className="text-[var(--text-muted)]/50 hidden @[620px]:inline" aria-hidden="true">/</span>
            <span className="text-[var(--text-muted)] text-[10.5px] @[480px]:text-xs leading-snug">
              AI Applications &amp; Full-Stack Development
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 text-[11px] sm:text-xs text-[var(--text-muted)] font-mono shrink-0">
            <span className="hidden min-[420px]:inline">{PERSONAL_INFO.location}</span>
            <span className="text-[var(--text-muted)]/50 hidden min-[420px]:inline" aria-hidden="true">/</span>
            <HeroLiveClock />
          </div>
        </div>
      </div>

      {/* Center Hero Stage */}
      <div className="@container max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-5 sm:py-8 lg:py-10 z-10 flex-1 flex flex-col justify-center">
        {/* Monolithic Display Headline + Positioning + Primary Actions + Cartoon Visiting Card */}
        <div className="relative mb-6 sm:mb-8 lg:mb-10">
          <div className="grid grid-cols-1 @[920px]:grid-cols-12 gap-7 @[640px]:gap-8 @[1200px]:gap-10 @[1400px]:gap-12 items-center">
            {/* Left Column: Levels 02–06 */}
            <div className="@[920px]:col-span-7 min-w-0">
              {/* Level 02 — Primary Name */}
              <div ref={nameWrapRef} className="relative inline-block max-w-full">
                <h1 className="font-display text-[34px] min-[375px]:text-[40px] @[520px]:text-5xl @[680px]:text-6xl @[920px]:text-[64px] @[1120px]:text-[78px] @[1340px]:text-[92px] leading-[0.94] tracking-tight uppercase text-[var(--text-main)] drop-shadow-sm select-text">
                  Yogananth J
                </h1>
                <HeroSignature hostRef={nameWrapRef} />
              </div>

              {/* Level 03 — Professional Title */}
              <p className="mt-3 @[640px]:mt-4 font-sans text-lg @[480px]:text-xl @[920px]:text-[22px] @[1200px]:text-2xl font-bold tracking-tight text-[var(--text-main)] leading-snug select-text flex flex-col @[520px]:flex-row @[520px]:flex-wrap @[520px]:items-baseline gap-y-0.5">
                <span>AI Application Developer</span>
                <span className="hidden @[520px]:inline text-[var(--accent)] font-black mx-2" aria-hidden="true">·</span>
                <span>Prompt Engineer</span>
              </p>

              {/* Level 04 — Value Proposition */}
              <p className="mt-2.5 @[640px]:mt-3.5 font-sans text-[15px] @[640px]:text-base @[1120px]:text-[17px] text-[var(--text-muted)] leading-[1.6] max-w-[52ch] select-text">
                I build intelligent applications with AI agents, language models and computer vision.
              </p>

              {/* Level 05 — Achievements & Credentials Row */}
              <ul
                aria-label="Credentials and achievements"
                className="mt-4 @[640px]:mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs @[640px]:text-[13px] font-mono font-semibold text-[var(--text-muted)] select-text"
              >
                <li className="inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span className="text-[var(--text-main)]">Vibeathon 6.0 Top 60 Finalist</span>
                </li>
                <li className="text-[var(--accent)] font-bold hidden @[580px]:inline" aria-hidden="true">
                  ·
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span className="text-[var(--text-main)]">
                    {ANTHROPIC_COURSE_COUNT} Anthropic {ANTHROPIC_COURSE_COUNT === 1 ? 'course' : 'courses'} completed
                  </span>
                </li>
              </ul>

              {/* Level 06 — Primary & Secondary Action Buttons */}
              <div className="mt-5 @[640px]:mt-7 flex flex-col @[420px]:flex-row @[420px]:flex-wrap items-stretch @[420px]:items-center gap-3 @[640px]:gap-4">
                <button
                  type="button"
                  onClick={handleExploreProjectsClick}
                  className="hero-cta-explore group w-full @[420px]:w-auto min-h-[48px] px-6 py-3 inline-flex items-center justify-center gap-2.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] rounded-xs shadow-[4px_4px_0px_0px_var(--border-color)] hover:shadow-[6px_6px_0px_0px_var(--border-color)] hover:-translate-x-[2px] hover:-translate-y-[2px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_var(--border-color)] font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider transition-[transform,box-shadow,background-color] duration-[140ms] active:duration-[95ms] ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] motion-reduce:transition-none motion-reduce:duration-0 motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0"
                >
                  <span>Explore Projects</span>
                  <ArrowDownRight
                    className="hero-cta-arrow w-4 h-4 shrink-0"
                    aria-hidden="true"
                  />
                </button>

                {onOpenResume && (
                  <button
                    type="button"
                    onClick={handleViewResumeClick}
                    className="group w-full @[420px]:w-auto min-h-[48px] px-6 py-3 inline-flex items-center justify-center gap-2.5 bg-[var(--bg-card)] text-[var(--text-main)] border-2 border-[var(--border-color)] rounded-xs shadow-[4px_4px_0px_0px_var(--border-color)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-[6px_6px_0px_0px_var(--accent)] hover:-translate-x-[2px] hover:-translate-y-[2px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_var(--border-color)] font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider transition-[transform,box-shadow,border-color,color] duration-[140ms] active:duration-[95ms] ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] motion-reduce:transition-none motion-reduce:duration-0 motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0"
                  >
                    <FileText
                      className="w-4 h-4 shrink-0 text-[var(--accent)] transition-transform duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:duration-0 motion-reduce:group-hover:translate-none"
                      aria-hidden="true"
                    />
                    <span>View Resume</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Cartoon Digital Visiting Card with Flip Interaction */}
            <div className="@[920px]:col-span-5 relative flex items-center justify-center @[920px]:justify-end z-20 w-full">
              <DigitalVisitingCard />
            </div>
          </div>
        </div>

        {/* About Me & Direct Touchpoints */}
        <div
          id="about"
          className="@container mt-2 sm:mt-4 bg-[var(--bg-card)] border-2 border-[var(--border-color)] p-5 @[640px]:p-7 @[1024px]:p-8 shadow-sm rounded-xs relative select-text"
        >
          <div className="max-w-[66ch]">
            <h2 className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-3.5 @[640px]:mb-4 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <span>ABOUT ME</span>
            </h2>

            <div className="space-y-3.5">
              <p className="text-[15px] @[640px]:text-base @[1024px]:text-[17px] text-[var(--text-main)] leading-[1.65] font-normal">
                I&apos;m Yogananth, a developer focused on{' '}
                <strong className="font-semibold text-[var(--text-main)]">AI applications</strong> and{' '}
                <strong className="font-semibold text-[var(--text-main)]">full-stack development</strong>.
                I build intelligent tools using large language models,{' '}
                <strong className="font-semibold text-[var(--text-main)]">AI agents</strong> and{' '}
                <strong className="font-semibold text-[var(--text-main)]">computer vision</strong>, and
                bring them to life through interactive web applications.
              </p>

              <p className="text-sm @[640px]:text-[15px] text-[var(--text-muted)] leading-[1.65] font-normal">
                My interests include{' '}
                <strong className="font-semibold text-[var(--text-main)]">prompt engineering</strong>,
                retrieval-augmented generation (RAG) and intelligent automation. I&apos;m currently
                looking for opportunities to apply these skills, collaborate with experienced teams and
                solve real-world problems.
              </p>
            </div>
          </div>

          {/* Social and Direct Email Touchpoints */}
          <div className="mt-5 @[640px]:mt-6 pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors duration-150"
              >
                <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <a
                href={PERSONAL_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors duration-150"
              >
                <Linkedin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
              <button
                onClick={onOpenTerminal}
                type="button"
                className="sm:hidden inline-flex items-center gap-1.5 py-1 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span>CLI</span>
              </button>
            </div>

            <button
              onClick={handleCopyEmail}
              type="button"
              aria-label={
                copiedEmail
                  ? 'Email copied to clipboard'
                  : `Copy email address ${PERSONAL_INFO.email}`
              }
              className="inline-flex items-center gap-1.5 py-1 max-w-full text-left text-[var(--text-main)] hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer active:scale-[0.98]"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                  <span className="text-emerald-500 font-bold">Email Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span className="break-all @[400px]:break-normal">{PERSONAL_INFO.email}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scroll Explorer Indicator */}
        <div className="mt-8 sm:mt-10 flex flex-col items-center justify-center text-center font-mono text-[11px] text-[var(--text-muted)]">
          <span className="tracking-widest uppercase mb-1">
            EXPLORE 10 ENGINEERED SYSTEMS
          </span>
          <ArrowDown className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};
