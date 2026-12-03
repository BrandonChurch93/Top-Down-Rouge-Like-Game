// npm run measure (kit/05-ARCHITECTURE.md, the helper commands: "Measures"; kit/07-QUALITY-BAR.md l.61, "A judged
// view beside its approved picture: drift in design, light and composition before a critic sees it", and
// l.62, "Label contrast and the smallest text").
//
//   node tools/measure.mjs --frame <picture>                           the measures of a frame
//   node tools/measure.mjs --frame <picture> --key <approved key>      and beside an approved picture, with the drift
//   node tools/measure.mjs --frame <picture> --picture <picture>       and beside any picture
//   node tools/measure.mjs --labels                                    label contrast and the smallest text
//
// Output: lines on the console and out/work/measure/<name>.json. The measures of a picture are of light and
// colour (tools/lib/pictures.mjs): mean, 5th and 95th percentile and deviation of the luminance, the mean
// colour, the share of dark and of light pixels. They are printed, never judged: the command sets no limit
// (Brandon stated none) and exits 0 when it measured.
//
// NOT BUILT, said by the command itself with exit code 1: --labels. Label contrast and the smallest text need,
// for each composed screen in each window, the labels the build drew (each label's box, its text size in CSS
// px, its colour and the colour under it); the build gives no such list yet.
// PICK (kit/07-QUALITY-BAR.md l.62, which names LR307 and LR515 and no way to read a label from the build): the
// list is the screens' to give, as `window.showcase.labels()` in `capture` mode ([{ key, box, sizePx, colour,
// under }]); until it is there this option measures nothing and says so.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { args, at, config, mt } from './lib.mjs';
import { launch, record } from './browser.mjs';
import { drift, measureFile, pictureFor } from './lib/pictures.mjs';

/** A picture's measures as one line. */
export function line(m) {
  return `${m.width} x ${m.height}; luminance mean ${m.luminance.mean}, 5th ${m.luminance.p5}, 95th ${m.luminance.p95}, deviation ${m.luminance.deviation}; mean colour ${m.colour.red}, ${m.colour.green}, ${m.colour.blue}; dark ${m.dark}, light ${m.light}`;
}
/** A drift as one line, each number with its sign. */
export function driftLine(d) {
  const s = (v) => `${v > 0 ? '+' : ''}${v}`;
  return `luminance mean ${s(d.luminance.mean)}, 5th ${s(d.luminance.p5)}, 95th ${s(d.luminance.p95)}, deviation ${s(d.luminance.deviation)}; mean colour ${s(d.colour.red)}, ${s(d.colour.green)}, ${s(d.colour.blue)}; dark ${s(d.dark)}, light ${s(d.light)}`;
}

async function main() {
  const a = args();
  const cfg = config();
  if (a.labels) {
    console.error('measure: NOT BUILT. Label contrast and the smallest text: the build gives no list of the labels it drew (window.showcase.labels() in capture mode; kit/07-QUALITY-BAR.md l.62). Owner: the screens.');
    return 1;
  }
  if (typeof a.frame !== 'string') { console.error('measure: name the frame: --frame <picture> (and --key <approved key> or --picture <picture> to hold it against one), or --labels.'); return 1; }
  let picture;
  try { picture = pictureFor(cfg, a); } catch (e) { console.error(`measure: ${e.message}`); return 1; }
  for (const f of [a.frame, ...(picture ? [picture.file] : [])]) if (!existsSync(at(f))) { console.error(`measure: there is no file ${f}.`); return 1; }
  const { browser, version } = await launch();
  try {
    const context = await browser.newContext();
    await context.route('**/*', (route) => (route.request().url().startsWith('data:') || route.request().url() === 'about:blank' ? route.continue() : route.abort()));
    const page = await context.newPage();
    const frame = await measureFile(page, at(a.frame));
    const held = picture ? await measureFile(page, at(picture.file)) : null;
    const d = held ? drift(frame, held) : null;
    console.log(`measure: the frame ${a.frame}: ${line(frame)}`);
    if (held && d) {
      console.log(`measure: ${picture.what}: ${line(held)}`);
      console.log(`measure: the frame less the picture: ${driftLine(d)}`);
    }
    const out = `out/work/measure/${basename(a.frame, extname(a.frame)).replace(/[^A-Za-z0-9._-]+/g, '-')}${picture ? `__${picture.key ?? basename(picture.file, extname(picture.file)).replace(/[^A-Za-z0-9._-]+/g, '-')}` : ''}.json`;
    mkdirSync(at('out/work/measure'), { recursive: true });
    writeFileSync(at(out), JSON.stringify(record({ made: mt(), frame: { file: a.frame, measures: frame }, picture: picture && { file: picture.file, key: picture.key, measures: held }, drift: d, labels: 'not built', browser: version }), null, 2) + '\n');
    console.log(`measure: record ${out}. Label contrast and the smallest text: not built (--labels says why).`);
    return 0;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && at(process.argv[1]) === at('tools/measure.mjs')) main().then((c) => process.exit(c), (e) => { console.error(`measure: ${e.message ?? e}`); process.exit(1); });
