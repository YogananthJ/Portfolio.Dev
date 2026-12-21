import React, {
  ComponentType,
  LazyExoticComponent,
  createContext,
  lazy,
  useContext,
} from 'react';

const DYNAMIC_IMPORT_ERROR_PATTERN =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk \d+ failed/i;

export const SectionRetryKeyContext = createContext<number>(0);

export function isDynamicImportError(error: unknown): boolean {
  if (!error) return false;
  const message =
    error instanceof Error
      ? `${error.name}: ${error.message}`
      : String(error);
  return DYNAMIC_IMPORT_ERROR_PATTERN.test(message);
}

/**
 * Retries transient dynamic import failures (e.g., dev-server restarts or brief
 * proxy hiccups) with a short exponential backoff before surfacing the error.
 */
export async function retryDynamicImport<T>(
  loader: () => Promise<T>,
  retries = 2,
  baseDelayMs = 250
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await loader();
    } catch (error) {
      lastError = error;
      if (attempt >= retries || !isDynamicImportError(error)) {
        throw error;
      }
      await new Promise((resolve) =>
        setTimeout(resolve, baseDelayMs * (attempt + 1))
      );
    }
  }

  throw lastError;
}

/**
 * Wrapper around React.lazy that retries transient module-fetch failures.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
  retries = 2
): LazyExoticComponent<T> {
  return lazy(() => retryDynamicImport(loader, retries));
}

/**
 * Creates a lazy component backed by a module-level LazyExoticComponent cache
 * keyed by SectionRetryKeyContext. Keeping the reference at module scope prevents
 * Suspense from recreating the lazy wrapper mid-load, while incrementing the
 * boundary's retry key forces a fresh React.lazy instance after an error.
 */
export function createRetryableLazy<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
  retries = 2
): React.FC<React.ComponentProps<T>> {
  let cachedRetryKey = 0;
  let cachedLazy: LazyExoticComponent<T> = lazy(() =>
    retryDynamicImport(loader, retries)
  );

  const RetryableLazyComponent: React.FC<React.ComponentProps<T>> = (props) => {
    const retryKey = useContext(SectionRetryKeyContext);
    if (retryKey !== cachedRetryKey) {
      cachedRetryKey = retryKey;
      cachedLazy = lazy(() => retryDynamicImport(loader, retries));
    }
    const LazyComponent = cachedLazy;
    return <LazyComponent {...props} />;
  };
  return RetryableLazyComponent;
}
