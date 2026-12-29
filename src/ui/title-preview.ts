import type { Family } from './window-rule';

// For each family: convert public/assets/ui/kit/art.title.$family.webp -strip
// -resize 288x288 -quality 65 src/ui/title-preview/$family.webp
// The shared wordmark: convert public/assets/ui/kit/art.title.lettering.computer.webp
// -strip -resize 384x -quality 80 src/ui/title-preview/lettering.webp
// Rider: ffmpeg -i public/assets/ui/kit/art.title.rider.webp -vf scale=224:-2:flags=lanczos,format=yuva420p
// -c:v libwebp -quality 70 -compression_level 6 src/ui/title-preview/rider.webp
// Chest: convert public/assets/ui/kit/chest.front.closed.webp -strip
// -resize 320x -quality 80 src/ui/title-preview/chest.webp
// Inline even above Vite's normal size limit. Only decode the opening family.
const paintings = import.meta.glob<string>('./title-preview/*.webp', {
  eager: true, query: '?inline', import: 'default',
});

export function titlePreview(family: Family | 'lettering' | 'rider' | 'chest'): Blob {
  const data = paintings[`./title-preview/${family}.webp`]!;
  const pixels = atob(data.slice(data.indexOf(',') + 1));
  return new Blob([Uint8Array.from(pixels, byte => byte.charCodeAt(0))], { type: 'image/webp' });
}
