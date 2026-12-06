import { useEffect, useState } from 'react';

export type ChromaKeyColor = 'green' | 'magenta';

export interface KeyedSpriteResult {
  dataUrl: string;
  width: number;
  height: number;
}

const keyedCache = new Map<string, KeyedSpriteResult>();
const inFlightCache = new Map<string, Promise<KeyedSpriteResult>>();

function isExternalCrossOriginUrl(src: string): boolean {
  if (!/^https?:\/\//i.test(src)) return false;
  if (typeof window === 'undefined') return true;
  try {
    return new URL(src, window.location.href).origin !== window.location.origin;
  } catch {
    return false;
  }
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (isExternalCrossOriginUrl(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load sprite: ${src}`));
    img.src = src;
  });
}

async function loadImageResilient(src: string): Promise<HTMLImageElement> {
  try {
    return await loadHtmlImage(src);
  } catch {
    // Retry once via same-origin fetch -> ObjectURL in case of transient proxy/header hiccup
    const resp = await fetch(src, { credentials: 'same-origin' });
    if (!resp.ok) {
      throw new Error(`Failed to load sprite (${resp.status}): ${src}`);
    }
    const blob = await resp.blob();
    const objUrl = URL.createObjectURL(blob);
    try {
      return await loadHtmlImage(objUrl);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  }
}

/**
 * Strips solid pure chroma-key background (#00FF00 green OR #FF00FF magenta)
 * including interior gaps with smooth anti-aliased edge feathering and
 * spill suppression, then auto-crops to the tight opaque silhouette so feet
 * sit flush on the shared arena baseline.
 */
export function chromaKeySpriteImage(
  src: string,
  keyColor: ChromaKeyColor = 'green'
): Promise<KeyedSpriteResult> {
  const cacheKey = `${keyColor}::${src}`;
  const existing = keyedCache.get(cacheKey);
  if (existing) return Promise.resolve(existing);

  const pending = inFlightCache.get(cacheKey);
  if (pending) return pending;

  const promise = (async (): Promise<KeyedSpriteResult> => {
    try {
      const img = await loadImageResilient(src);
      const maxDim = 640;
      const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * ratio));
      const h = Math.max(1, Math.round(img.naturalHeight * ratio));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        return { dataUrl: src, width: w, height: h };
      }

      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          if (keyColor === 'magenta') {
            const minRB = r < b ? r : b;
            const magentaExcess = minRB - g;
            const rbDiff = Math.abs(r - b);

            if (minRB > 135 && magentaExcess > 58 && rbDiff < 80) {
              data[idx + 3] = 0;
            } else if (minRB > 76 && magentaExcess > 16 && rbDiff < 95) {
              const t = Math.min(1, Math.max(0, (magentaExcess - 16) / 42));
              const nextAlpha = Math.round(255 * (1 - t));
              data[idx + 3] = nextAlpha;
              // Despill magenta fringe along dark outlines
              const cap = Math.min(minRB, g + 8);
              data[idx] = Math.min(r, cap);
              data[idx + 2] = Math.min(b, cap);
              if (nextAlpha > 24) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            } else {
              if (magentaExcess > 12 && minRB > 84 && rbDiff < 70) {
                const cap = Math.min(minRB, g + 12);
                data[idx] = Math.min(r, cap);
                data[idx + 2] = Math.min(b, cap);
              }
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          } else {
            const maxRB = r > b ? r : b;
            const greenExcess = g - maxRB;

            if (g > 135 && greenExcess > 62) {
              data[idx + 3] = 0;
            } else if (g > 72 && greenExcess > 16) {
              const t = Math.min(1, Math.max(0, (greenExcess - 16) / 46));
              const nextAlpha = Math.round(255 * (1 - t));
              data[idx + 3] = nextAlpha;
              data[idx + 1] = Math.min(g, maxRB + 4);
              if (nextAlpha > 24) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            } else {
              if (greenExcess > 10 && g > 80) {
                data[idx + 1] = Math.min(g, maxRB + 10);
              }
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);

      if (maxX <= minX || maxY <= minY) {
        const fallback = { dataUrl: src, width: w, height: h };
        keyedCache.set(cacheKey, fallback);
        return fallback;
      }

      const pad = 4;
      const cropX = Math.max(0, minX - pad);
      const cropY = Math.max(0, minY - pad);
      const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
      const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

      const outCanvas = document.createElement('canvas');
      outCanvas.width = cropW;
      outCanvas.height = cropH;
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) {
        const fallback = { dataUrl: canvas.toDataURL('image/png'), width: w, height: h };
        keyedCache.set(cacheKey, fallback);
        return fallback;
      }

      outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
      const result: KeyedSpriteResult = {
        dataUrl: outCanvas.toDataURL('image/png'),
        width: cropW,
        height: cropH,
      };
      keyedCache.set(cacheKey, result);
      return result;
    } finally {
      inFlightCache.delete(cacheKey);
    }
  })();

  inFlightCache.set(cacheKey, promise);
  return promise;
}

export function useKeyedSprite(
  src?: string,
  keyColor?: ChromaKeyColor
): {
  result: KeyedSpriteResult | null;
  failed: boolean;
} {
  const cacheKey = src && keyColor ? `${keyColor}::${src}` : '';
  const [result, setResult] = useState<KeyedSpriteResult | null>(() =>
    cacheKey ? keyedCache.get(cacheKey) ?? null : null
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!src || !keyColor) {
      setResult(null);
      setFailed(false);
      return;
    }

    const cached = keyedCache.get(`${keyColor}::${src}`);
    if (cached) {
      setResult(cached);
      setFailed(false);
      return;
    }

    let cancelled = false;
    chromaKeySpriteImage(src, keyColor)
      .then((res) => {
        if (!cancelled) {
          setResult(res);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src, keyColor]);

  return { result, failed };
}
