// What the helper commands `compare` and `measure` share: a picture's measures, and the reading of a
// picture's pixels in the headless browser (the repo holds no picture library and downloads none).
//
// The measures are of light and colour alone, each a plain number of the picture: they say how far a frame
// drifted from a picture in light and colour, never whether it is good (kit/07-QUALITY-BAR.md l.61).
// The constants below are the sRGB standard's and the WCAG contrast formula's, not numbers of the game.
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

/** A picture file as a data address, so a page with no server and no network can show it. */
export function dataUrl(file) {
  const type = MIME[extname(file).toLowerCase()];
  if (!type) throw new Error(`${file} is not a PNG, JPEG or WebP picture.`);
  return `data:${type};base64,${readFileSync(file).toString('base64')}`;
}

/**
 * The measures of a picture from its pixels (RGBA bytes, row by row). It stands alone, with no name from
 * outside, because the browser runs it as it is written here.
 *   luminance: mean, the 5th and 95th percentile, and the standard deviation (RMS contrast), each 0 to 1,
 *   of the relative luminance of the sRGB standard; colour: the mean of red, green and blue, 0 to 255;
 *   dark and light: the share of pixels under and over the tenth and the ninetieth part of the range.
 * @param {{ data: ArrayLike<number>, width: number, height: number }} picture
 */
export function measuresOf(picture) {
  const { data, width, height } = picture;
  const n = width * height;
  const lin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const table = new Float64Array(256);
  for (let i = 0; i < 256; i++) table[i] = lin(i);
  const bins = new Uint32Array(1001);
  let sum = 0; let sumSq = 0; let r = 0; let g = 0; let b = 0;
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    const y = 0.2126 * table[data[o]] + 0.7152 * table[data[o + 1]] + 0.0722 * table[data[o + 2]];
    sum += y; sumSq += y * y; r += data[o]; g += data[o + 1]; b += data[o + 2];
    bins[Math.min(1000, Math.round(y * 1000))]++;
  }
  const at = (share) => { let seen = 0; for (let i = 0; i <= 1000; i++) { seen += bins[i]; if (seen >= share * n) return i / 1000; } return 1; };
  let dark = 0; let light = 0;
  for (let i = 0; i <= 1000; i++) { if (i < 100) dark += bins[i]; if (i > 900) light += bins[i]; }
  const mean = n ? sum / n : 0;
  const round = (v, d = 4) => Math.round(v * 10 ** d) / 10 ** d;
  return {
    width, height,
    luminance: { mean: round(mean), p5: at(0.05), p95: at(0.95), deviation: round(Math.sqrt(Math.max(0, n ? sumSq / n - mean * mean : 0))) },
    colour: { red: round(n ? r / n : 0, 1), green: round(n ? g / n : 0, 1), blue: round(n ? b / n : 0, 1) },
    dark: round(n ? dark / n : 0), light: round(n ? light / n : 0),
  };
}

/** The contrast of two relative luminances as WCAG counts it: 1 (none) to 21 (black on white). */
export function contrastRatio(a, b) {
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/** A frame's measures less a picture's, field by field: how far the frame drifted, with its sign. */
export function drift(frame, picture) {
  const d = (a, b, digits = 4) => Math.round((a - b) * 10 ** digits) / 10 ** digits;
  return {
    luminance: { mean: d(frame.luminance.mean, picture.luminance.mean), p5: d(frame.luminance.p5, picture.luminance.p5), p95: d(frame.luminance.p95, picture.luminance.p95), deviation: d(frame.luminance.deviation, picture.luminance.deviation) },
    colour: { red: d(frame.colour.red, picture.colour.red, 1), green: d(frame.colour.green, picture.colour.green, 1), blue: d(frame.colour.blue, picture.colour.blue, 1) },
    dark: d(frame.dark, picture.dark), light: d(frame.light, picture.light),
  };
}

/** The measures of a picture file, read in a page of the headless browser. */
export async function measureFile(page, file) {
  const url = dataUrl(file);
  return page.evaluate(async ({ url, fn }) => {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    // eslint-disable-next-line no-new-func
    return new Function(`return (${fn})`)()({ data: pixels.data, width: canvas.width, height: canvas.height });
  }, { url, fn: measuresOf.toString() });
}

/** The picture a command is asked to hold a frame against: an approved key of the config, or a file. */
export function pictureFor(cfg, a) {
  if (typeof a.key === 'string') {
    const key = (cfg.keys ?? []).find((k) => k.key === a.key);
    if (!key) throw new Error(`There is no approved key "${a.key}" in config/showcase.json (keys). The keys are: ${(cfg.keys ?? []).map((k) => k.key).join(', ')}.`);
    return { file: key.file, what: `the approved picture ${key.key} (${key.what})`, key: key.key };
  }
  if (typeof a.picture === 'string') return { file: a.picture, what: `the picture ${a.picture}`, key: null };
  return null;
}
