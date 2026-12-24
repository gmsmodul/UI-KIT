import { lazy, type ComponentType } from 'react';

const CHUNK_RELOAD_KEY = 'uikit_chunk_reload_ts';
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

function isDynamicImportError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message || '';
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    msg.includes('ChunkLoadError')
  );
}

function attemptSingleChunkReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const lastTs = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
    const now = Date.now();
    if (now - lastTs > CHUNK_RELOAD_COOLDOWN_MS) {
      window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {
    // Ignore storage access errors in private contexts
  }
  return false;
}

function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch (firstErr) {
      if (isDynamicImportError(firstErr)) {
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        try {
          return await importer();
        } catch (secondErr) {
          if (isDynamicImportError(secondErr) && attemptSingleChunkReload()) {
            // Keep suspense pending while the page reloads fresh assets
            return new Promise<{ default: T }>(() => {});
          }
          throw secondErr;
        }
      }
      throw firstErr;
    }
  });
}

const loaders = {
  utilities: () => import('./UtilitiesUiKit').then((m) => ({ default: m.UtilitiesUiKit })),
  datadisplay: () => import('./DataDisplayUiKit').then((m) => ({ default: m.DataDisplayUiKit })),
  dataentry: () => import('./DataEntryUiKit').then((m) => ({ default: m.DataEntryUiKit })),
  feedback: () => import('./FeedbackUiKit').then((m) => ({ default: m.FeedbackUiKit })),
  tables: () => import('./TableUiKit').then((m) => ({ default: m.TableUiKit })),
  other: () => import('./OtherMultimediaUiKit').then((m) => ({ default: m.OtherMultimediaUiKit })),
  authstate: () => import('./AuthStateUiKit').then((m) => ({ default: m.AuthStateUiKit })),
  mobilekit: () => import('./MobileUiKit').then((m) => ({ default: m.MobileUiKit })),
};

export const LazyUtilitiesUiKit = lazyWithRetry(loaders.utilities);
export const LazyDataDisplayUiKit = lazyWithRetry(loaders.datadisplay);
export const LazyDataEntryUiKit = lazyWithRetry(loaders.dataentry);
export const LazyFeedbackUiKit = lazyWithRetry(loaders.feedback);
export const LazyTableUiKit = lazyWithRetry(loaders.tables);
export const LazyOtherMultimediaUiKit = lazyWithRetry(loaders.other);
export const LazyAuthStateUiKit = lazyWithRetry(loaders.authstate);
export const LazyMobileUiKit = lazyWithRetry(loaders.mobilekit);

const preloadedKeys = new Set<string>();

function resolveLoaderKey(categoryId: string): keyof typeof loaders {
  if (['charts', 'maps', 'navigation', 'behavioral', 'layout'].includes(categoryId)) {
    return 'other';
  }
  if (categoryId in loaders) {
    return categoryId as keyof typeof loaders;
  }
  return 'utilities';
}

function safePreload(key: keyof typeof loaders): void {
  if (preloadedKeys.has(key)) return;
  preloadedKeys.add(key);
  loaders[key]().catch(() => {
    // Allow future retry if preload failed due to a transient build/network hiccup
    preloadedKeys.delete(key);
  });
}

export function preloadCategoryModule(categoryId: string): void {
  const key = resolveLoaderKey(categoryId);
  safePreload(key);
}

const ORDERED_CATEGORY_IDS = [
  'utilities',
  'datadisplay',
  'dataentry',
  'feedback',
  'tables',
  'charts',
  'maps',
  'navigation',
  'behavioral',
  'layout',
  'authstate',
  'mobilekit',
];

export function preloadAdjacentCategories(activeCategoryId: string): void {
  preloadCategoryModule(activeCategoryId);
  const idx = ORDERED_CATEGORY_IDS.indexOf(activeCategoryId);
  if (idx > 0) preloadCategoryModule(ORDERED_CATEGORY_IDS[idx - 1]);
  if (idx >= 0 && idx < ORDERED_CATEGORY_IDS.length - 1) {
    preloadCategoryModule(ORDERED_CATEGORY_IDS[idx + 1]);
  }
}

let idlePreloadScheduled = false;

export function scheduleIdleUiKitPreload(): void {
  if (typeof window === 'undefined' || idlePreloadScheduled) return;
  idlePreloadScheduled = true;

  const preloadAll = () => {
    (Object.keys(loaders) as (keyof typeof loaders)[]).forEach((key, idx) => {
      window.setTimeout(() => {
        safePreload(key);
      }, idx * 140);
    });
  };

  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(preloadAll, { timeout: 1200 });
  } else {
    window.setTimeout(preloadAll, 450);
  }
}
