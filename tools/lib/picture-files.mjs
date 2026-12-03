// What the helper commands crops, sheet, seq and pack share: reading a picture file to its pixels, writing a
// picture with its record beside it, and reading a size or a box from the command line.
//
// A PNG is read here with no browser (tools/lib/png.mjs). A JPEG or a WebP (the approved contact sheets are
// JPEGs) is read by the headless browser the other helpers use, with no network, and only when one is asked for.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, relative } from 'node:path';
import { at, mt, ROOT } from '../lib.mjs';
import { decodePng, encodePng, isPng, pixelsSha256, sha256 } from './png.mjs';

/** A file's path as the record names it: from the repo's root when it lies in the repo, else as given. */
export function named(file) {
  const rel = relative(ROOT, at(file));
  return rel.startsWith('..') ? file : rel.split('\\').join('/');
}

/** A file's name with no folder and no ending, with only letters, digits, dots, dashes and underscores. */
export const stem = (file) => basename(file, extname(file)).replace(/[^A-Za-z0-9._-]+/g, '-');

/** Every value of a flag that may be given more than once (`--box a --box b`). */
export function many(argv, flag) {
  const out = [];
  for (let i = 0; i < argv.length; i += 1) if (argv[i] === `--${flag}` && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out.push(argv[i + 1]);
  return out;
}

/** `1920x1080` as { w, h }; null when the words are not a size. */
export function sizeOf(words) {
  const m = /^(\d+)x(\d+)$/.exec(String(words));
  return m && Number(m[1]) > 0 && Number(m[2]) > 0 ? { w: Number(m[1]), h: Number(m[2]) } : null;
}

/** `x,y,w,h` as a box; null when the words are not four whole numbers. */
export function boxOf(words) {
  const m = /^(\d+),(\d+),(\d+),(\d+)$/.exec(String(words));
  return m ? { x: Number(m[1]), y: Number(m[2]), w: Number(m[3]), h: Number(m[4]) } : null;
}

/** The words of a box, as a file name and a record carry them. */
export const boxWords = (b) => `${b.x},${b.y},${b.w},${b.h}`;

/**
 * Reads picture files to their pixels. One browser is started for all of them, and only when a file is not a PNG.
 * @param {string[]} files
 * @returns {Promise<{ file: string, sha256: string, bytes: number, format: string, width: number, height: number, data: Uint8Array, pixels: string }[]>}
 */
export async function readPictures(files) {
  const out = [];
  let browser = null;
  let page = null;
  let toBytes = null;
  try {
    for (const file of files) {
      if (!existsSync(at(file))) throw new Error(`there is no file ${file}`);
      const bytes = readFileSync(at(file));
      let picture;
      let format = 'png';
      if (isPng(bytes)) picture = decodePng(bytes);
      else {
        const { dataUrl } = await import('./pictures.mjs');
        const url = dataUrl(at(file));
        format = extname(file).slice(1).toLowerCase();
        if (page === null) {
          const { launch, pngBytes } = await import('../browser.mjs');
          browser = (await launch()).browser;
          const context = await browser.newContext({ viewport: { width: 320, height: 240 }, deviceScaleFactor: 1 });
          await context.route('**/*', (route) => (route.request().url().startsWith('data:') || route.request().url() === 'about:blank' ? route.continue() : route.abort()));
          page = await context.newPage();
          toBytes = pngBytes;
        }
        // The browser draws the picture at its own size and gives it back as a PNG, which is then read as any other.
        const png = await page.evaluate(async (src) => {
          const image = new Image();
          image.src = src;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          canvas.getContext('2d').drawImage(image, 0, 0);
          return canvas.toDataURL('image/png');
        }, url);
        picture = decodePng(toBytes(png));
      }
      out.push({ file: named(file), sha256: sha256(bytes), bytes: bytes.length, format, ...picture, pixels: pixelsSha256(picture) });
    }
  } finally {
    if (browser) await browser.close();
  }
  return out;
}

/** Writes a picture as a PNG; gives the file's sha256 and size. */
export function writePicture(file, picture) {
  const bytes = encodePng(picture);
  mkdirSync(dirname(at(file)), { recursive: true });
  writeFileSync(at(file), bytes);
  return { file: named(file), sha256: sha256(bytes), bytes: bytes.length, width: picture.width, height: picture.height };
}

/**
 * Writes the record of an output beside it (kit/05-ARCHITECTURE.md, the helper commands: "Each output carries
 * a record"). The code and machine come from tools/browser.mjs's record(), the same every helper writes.
 */
export async function writeRecord(file, what) {
  const { record } = await import('../browser.mjs');
  mkdirSync(dirname(at(file)), { recursive: true });
  writeFileSync(at(file), JSON.stringify(record({ made: mt(), ...what }), null, 2) + '\n');
  return named(file);
}

/** What a record says of a picture that was read: its path, hash, format and size, never its pixels. */
export const sourceOf = (p) => ({ file: p.file, sha256: p.sha256, bytes: p.bytes, format: p.format, width: p.width, height: p.height });
