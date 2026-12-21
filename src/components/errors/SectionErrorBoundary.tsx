import React, { ReactNode, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { ErrorBoundary } from './ErrorBoundary';
import {
  SectionRetryKeyContext,
  isDynamicImportError,
} from '../../utils/lazyWithRetry';

interface SectionErrorBoundaryProps {
  sectionName: string;
  sectionId?: string;
  children: ReactNode;
}

export const SectionErrorBoundary: React.FC<SectionErrorBoundaryProps> = ({
  sectionName,
  sectionId,
  children,
}) => {
  const [retryCount, setRetryCount] = useState(0);

  return (
    <SectionRetryKeyContext.Provider value={retryCount}>
      <ErrorBoundary
        key={retryCount}
        fallbackRender={(reset, error) => {
          const isModuleFetchFailure = isDynamicImportError(error);

          const handleAction = () => {
            if (isModuleFetchFailure) {
              window.location.reload();
              return;
            }
            reset();
            setRetryCount((prev) => prev + 1);
          };

          return (
            <section
              id={sectionId}
              aria-label={`${sectionName} recovery`}
              className="py-12 border-t border-[var(--border-color)] bg-[var(--bg-canvas)] scroll-mt-14 sm:scroll-mt-16"
            >
              <div className="max-w-3xl mx-auto px-4">
                <div
                  role="alert"
                  className="p-5 sm:p-6 bg-[var(--bg-card)] border-2 border-[var(--border-color)] font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 shrink-0">
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[var(--text-main)] uppercase tracking-wider">
                        {sectionName} temporarily unavailable
                      </div>
                      <p className="text-[var(--text-muted)] mt-1 leading-relaxed">
                        {isModuleFetchFailure
                          ? 'This section could not finish loading. Reload the page to restore it. The rest of the portfolio remains active.'
                          : 'This section encountered an unexpected display error. The rest of the portfolio remains active.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleAction}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border border-[var(--border-color)] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isModuleFetchFailure ? 'Reload Page' : 'Retry Section'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          );
        }}
      >
        {children}
      </ErrorBoundary>
    </SectionRetryKeyContext.Provider>
  );
};
