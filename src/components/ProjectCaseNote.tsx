import React, { useId, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import type { ProjectCaseNoteRecord } from '../data/projectCaseNotes';

interface ProjectCaseNoteProps {
  note: ProjectCaseNoteRecord;
}

export const ProjectCaseNote: React.FC<ProjectCaseNoteProps> = ({ note }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      data-project-case-note={note.id}
      className="@container border-t-2 border-[var(--border-color)] pt-5 sm:pt-6 space-y-4"
    >
      {/* Question + plain-language answer */}
      <div className="space-y-2.5 max-w-3xl">
        <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
          Engineering case study
        </div>

        <h3
          id={headingId}
          className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-main)] leading-tight"
        >
          {note.question}
        </h3>

        <p className="text-sm text-[var(--text-main)] leading-relaxed">
          {note.answer}
        </p>
      </div>

      {/* Two labeled evidence pairs in semantic reading order */}
      <dl className="grid grid-cols-1 @[560px]:grid-cols-2 gap-3 sm:gap-4">
        {note.evidence.map((item) => (
          <div
            key={item.term}
            className="min-w-0 p-3.5 sm:p-4 bg-[var(--bg-surface)] border border-[var(--border-color)]/45 rounded-xs space-y-1"
          >
            <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] break-words">
              {item.term}
            </dt>
            <dd className="text-sm text-[var(--text-main)] leading-relaxed break-words">
              {item.detail}
            </dd>
          </div>
        ))}
      </dl>

      {/* Plain provenance line when no public source URL exists */}
      {note.provenance && (
        <p
          data-case-note-provenance="true"
          className="font-mono text-[11px] text-[var(--text-muted)] leading-relaxed break-words"
        >
          {note.provenance}
        </p>
      )}

      {/* Single native expandable disclosure */}
      <details
        open={isOpen}
        onToggle={(e) => setIsOpen(e.currentTarget.open)}
        data-case-note-details="true"
        className="border border-[var(--border-color)]/50 bg-[var(--bg-surface)] rounded-xs"
      >
        <summary className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[44px] sm:min-h-[42px] font-mono text-xs font-bold text-[var(--text-main)] cursor-pointer select-none hover:bg-[var(--bg-card)]/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] list-none [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 break-words">{note.disclosureSummary}</span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 text-[var(--accent-text)] transition-transform duration-150 motion-reduce:transition-none ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </summary>

        <div className="px-3.5 sm:px-4 pb-4 pt-3 border-t border-[var(--border-color)]/25 space-y-3 text-xs sm:text-sm leading-relaxed text-[var(--text-muted)] bg-[var(--bg-card)]">
          <p className="text-[var(--text-main)] break-words">{note.caveat}</p>

          <p className="break-words">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)] mr-1.5">
              {note.proposedLabel}
            </span>
            <span>{note.proposedImprovement}</span>
          </p>

          {note.sourceLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 border-t border-[var(--border-color)]/20">
              {note.sourceLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-link-role="case_study_source"
                  className="inline-flex items-center gap-1.5 min-h-[38px] font-mono text-xs font-bold text-[var(--accent-text)] underline decoration-2 underline-offset-4 hover:text-[var(--text-main)] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-xs break-words max-w-full"
                >
                  <span className="min-w-0 break-words">{link.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      </details>
    </section>
  );
};
