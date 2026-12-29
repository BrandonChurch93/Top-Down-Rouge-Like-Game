import type { Family } from './window-rule';

// For each family: convert public/assets/ui/kit/art.title.$family.webp -strip
// -resize 288x288 -quality 65 src/ui/title-preview/$family.webp
// The shared wordmark: convert public/assets/ui/kit/art.title.lettering.computer.webp
// -strip -resize 384x -quality 80 src/ui/title-preview/lettering.webp
// Inline even above Vite's normal size limit. Only decode the opening family.
const paintings = import.meta.glob<string>('./title-preview/*.webp', {
  eager: true, query: '?inline', import: 'default',
});

export function titlePreview(family: Family | 'lettering'): Blob {
  const data = paintings[`./title-preview/${family}.webp`]!;
  const pixels = atob(data.slice(data.indexOf(',') + 1));
  return new Blob([Uint8Array.from(pixels, byte => byte.charCodeAt(0))], { type: 'image/webp' });
}
