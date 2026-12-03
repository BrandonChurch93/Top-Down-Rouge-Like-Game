// npm run compare (kit/05-ARCHITECTURE.md, the helper commands: "frame beside approved picture";
// kit/07-QUALITY-BAR.md l.61; kit/03-METHOD.md l.139 and l.153; kit/09-QA-GAUNTLET.md, V2: "one image for each key").
//
//   node tools/compare.mjs --frame <picture> --key <approved key>     a frame beside an approved picture of `keys`
//   node tools/compare.mjs --frame <picture> --picture <picture>      a frame beside any picture (a composed screen
//                                                                    of research/round7/compose/gallery/, a land painting)
//   --out <file.png>   another place for the comparison image
//
// The frame is a picture a command made (npm run still, the walk, the play proof). Output: one PNG with the
// two side by side at the same height, each under its name and size, in out/work/compare/, and beside it a
// record with both files' hashes and the measures of each and their difference (tools/lib/pictures.mjs).
// The command judges nothing and has no pass or fail of its own: exit 0 when the image was made.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname } from 'node:path';
import { args, at, config, mt } from './lib.mjs';
import { launch, record } from './browser.mjs';
import { dataUrl, drift, measureFile, pictureFor } from './lib/pictures.mjs';

/** The name of a comparison image: the picture's key or name, then the frame's name. */
export function compareName(frame, picture) {
  const stem = (f) => basename(f, extname(f)).replace(/[^A-Za-z0-9._-]+/g, '-');
  return `${picture.key ?? stem(picture.file)}__${stem(frame)}.png`;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** The page that holds the two pictures side by side. No address in it but the pictures' own data. */
export function comparePage(left, right) {
  const cell = (p) => `<figure><img src="${p.url}"><figcaption>${esc(p.caption)}</figcaption></figure>`;
  return `<!doctype html><meta charset="utf-8"><style>
    html,body{margin:0;background:#111;color:#eee;font:20px/1.3 system-ui,sans-serif}
    main{display:flex;gap:16px;padding:16px;align-items:flex-start;width:max-content}
    figure{margin:0} img{display:block;height:900px;width:auto} figcaption{padding:8px 0;max-width:1600px}
  </style><main>${cell(left)}${cell(right)}</main>`;
}

async function main() {
  const a = args();
  const cfg = config();
  if (typeof a.frame !== 'string') { console.error('compare: name the frame: --frame <picture>, and --key <approved key> or --picture <picture>.'); return 1; }
  let picture;
  try { picture = pictureFor(cfg, a); } catch (e) { console.error(`compare: ${e.message}`); return 1; }
  if (!picture) { console.error('compare: name what the frame is held against: --key <approved key> or --picture <picture>.'); return 1; }
  for (const f of [a.frame, picture.file]) if (!existsSync(at(f))) { console.error(`compare: there is no file ${f}${f === picture.file && picture.key ? ' (this clone did not check the approved pictures out)' : ''}.`); return 1; }
  const out = typeof a.out === 'string' ? a.out : `out/work/compare/${compareName(a.frame, picture)}`;
  const { browser, version } = await launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 1 });
    await context.route('**/*', (route) => (route.request().url().startsWith('data:') || route.request().url() === 'about:blank' ? route.continue() : route.abort()));
    const page = await context.newPage();
    const frame = await measureFile(page, at(a.frame));
    const held = await measureFile(page, at(picture.file));
    await page.setContent(comparePage(
      { url: dataUrl(at(a.frame)), caption: `the frame: ${a.frame}, ${frame.width} x ${frame.height}` },
      { url: dataUrl(at(picture.file)), caption: `${picture.what}: ${picture.file}, ${held.width} x ${held.height}` },
    ), { waitUntil: 'load' });
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    const bytes = await page.locator('main').screenshot({ type: 'png' });
    mkdirSync(dirname(at(out)), { recursive: true });
    writeFileSync(at(out), bytes);
    const sha = (f) => createHash('sha256').update(readFileSync(at(f))).digest('hex');
    writeFileSync(at(`${out}.json`), JSON.stringify(record({
      made: mt(), frame: { file: a.frame, sha256: sha(a.frame), measures: frame }, picture: { file: picture.file, key: picture.key, sha256: sha(picture.file), measures: held },
      drift: drift(frame, held), sha256: createHash('sha256').update(bytes).digest('hex'), browser: version,
    }), null, 2) + '\n');
    console.log(`compare: ${out} made: ${a.frame} (${frame.width} x ${frame.height}) beside ${picture.what} (${held.width} x ${held.height}); record ${out}.json`);
    return 0;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && at(process.argv[1]) === at('tools/compare.mjs')) main().then((c) => process.exit(c), (e) => { console.error(`compare: ${e.message ?? e}`); process.exit(1); });
