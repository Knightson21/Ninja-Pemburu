/**
 * Silent non-blocking asset preloader using browser idle time + Image.decode().
 * Pre-decodes the unified HD WebP village panorama and battle arena backdrops
 * into GPU texture memory so opening the map or entering combat has zero stutter.
 */

import { ASSET_IMAGES } from './catalog';

const decodedUrls = new Set<string>();

function scheduleIdle(task: () => void, fallbackDelayMs = 180): void {
  if (typeof window === 'undefined') return;
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(task, { timeout: 1500 });
  } else {
    window.setTimeout(task, fallbackDelayMs);
  }
}

export function preloadImageToGpu(url: string, priority: 'high' | 'low' = 'low'): Promise<void> {
  if (typeof window === 'undefined' || !url || decodedUrls.has(url)) {
    return Promise.resolve();
  }
  decodedUrls.add(url);

  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    if ('fetchPriority' in img) {
      (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = priority;
    }
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => resolve())
          .catch(() => resolve());
      } else {
        resolve();
      }
    };
    img.onerror = () => {
      decodedUrls.delete(url);
      resolve();
    };
    img.src = url;
  });
}

let corePrewarmStarted = false;

/**
 * Starts non-blocking GPU pre-decoding of the unified village WebP immediately
 * and queues battle arena backdrops during browser idle slices.
 */
export function prewarmCoreGameAssets(): void {
  if (corePrewarmStarted || typeof window === 'undefined') return;
  corePrewarmStarted = true;

  // High-priority decode for the active unified village map
  void preloadImageToGpu(ASSET_IMAGES.village, 'high');

  // Low-priority idle decode for battle arena backdrops so entering combat is instant
  scheduleIdle(() => {
    void preloadImageToGpu(ASSET_IMAGES.forest, 'low');
    scheduleIdle(() => {
      void preloadImageToGpu(ASSET_IMAGES.arena, 'low');
      scheduleIdle(() => {
        void preloadImageToGpu(ASSET_IMAGES.volcano, 'low');
      }, 240);
    }, 240);
  }, 320);
}
