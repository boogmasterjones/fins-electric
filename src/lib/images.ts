import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

export type ImageInfo = { src: string; webp: string | null; webpSmall: string | null; webpTiny: string | null; width: number; height: number };

const cache = new Map<string, Promise<ImageInfo | null>>();
const PUBLIC_DIR = join(process.cwd(), 'public');
const nonEmpty = (p: string) => existsSync(join(PUBLIC_DIR, p)) && statSync(join(PUBLIC_DIR, p)).size > 0;

// Resolves a /images/... path to its real dimensions and its WebP siblings (full, 800w and 400w, made by scripts/optimize-images.mjs).
export function imageInfo(src: string | undefined): Promise<ImageInfo | null> {
  if (!src) return Promise.resolve(null);
  if (!cache.has(src)) {
    cache.set(
      src,
      (async () => {
        const file = join(PUBLIC_DIR, src);
        if (!existsSync(file)) return null;
        const meta = await sharp(file).metadata();
        const webpPath = src.replace(/\.(jpe?g|png)$/i, '.webp');
        const smallPath = src.replace(/\.(jpe?g|png)$/i, '-800w.webp');
        const tinyPath = src.replace(/\.(jpe?g|png)$/i, '-400w.webp');
        const hasWebp = webpPath !== src && nonEmpty(webpPath);
        return { src, webp: hasWebp ? webpPath : null, webpSmall: hasWebp && nonEmpty(smallPath) ? smallPath : null, webpTiny: hasWebp && nonEmpty(tinyPath) ? tinyPath : null, width: meta.width ?? 1200, height: meta.height ?? 800 };
      })(),
    );
  }
  return cache.get(src)!;
}

/** The WebP srcset for a photo: the 400 px and 800 px copies plus the full file, with their real widths. */
export function webpSrcset(info: ImageInfo): string | undefined {
  if (!info.webp) return undefined;
  return [info.webpTiny && `${info.webpTiny} 400w`, info.webpSmall && `${info.webpSmall} 800w`, `${info.webp} ${info.width}w`].filter(Boolean).join(', ');
}
