// npm run review: builds the review page as plain static HTML into out/work/review/site/
// (index.html and its files, every path relative, no outside address, no script, no font from
// another site), from the source in review/ (template.html, page.css).
//
// Sections, in the order of kit/05-ARCHITECTURE.md (the review page): the game to play; the newest
// status; the play reviews and their state; the units, each with its fixed stills beside its
// approved pictures; the automated riders' numbers beside the model's; what is still a stand-in;
// the films. The look is the game's own: the parts of the interface kit (references/kit/parts/,
// cut by the measures of kit_parts_measured.json), the game's typefaces (src/data/ui/styles.json,
// fonts) and the game's own words for its controls (src/data/text.json).
//
//   npm run review                 builds the page and takes its two stills (the config's upright phone and
//                                  its wide screen, each opened by points at the device's own scale)
//   npm run review -- --no-stills  builds the page only
//
// It needs references/kit/parts/ and references/approved/ in the clone (review/README.md). In a
// clone without them it stops with one line that names the git sparse-checkout line, and writes nothing.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { args, at, config, mt, unitsTable } from './lib.mjs';
import { launch, record, serveDist } from './browser.mjs';
import { imageSize, walk } from './hostcheck.mjs';
import { section } from './status-lib.mjs';
import { openScaler } from './status-pictures.mjs';
import { windowsAsked } from './lib/game-page.mjs';
import { frameWindow } from './playproof.mjs';
import {
  KIT_MEASURES, KIT_PARTS, SECTION_ORDER, STILL_WINDOWS, fillTemplate, filmsSection, fitBox, foldersNotHeld, fontCss, href, kitRule, markdownTable, navHtml, neededFolders,
  picturesOfUnit, playSection, refusal, reviewStates, reviewsSection, ridersSection, sectionsHtml, sliceOf, slug, standInsSection, statusSection, stillWindows, unitsSection, viewOfFile, withoutAddresses,
} from './review-lib.mjs';

const say = (s) => console.log(`review: ${s}`);
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const rel = (p) => relative(at('.'), p).split(sep).join('/');

/**
 * A tracked file's bytes: from the working tree, else from the commit of HEAD (a sparse clone leaves research/
 * out), and from no other: row O2899, the ref origin/main is an OLD main in a seat that fetches main by its
 * full sha (tests/tools/old-main-ref.test.ts).
 */
function tracked(path) {
  if (existsSync(at(path))) return { bytes: readFileSync(at(path)), from: 'the working tree' };
  const ref = 'HEAD';
  const r = spawnSync('git', ['cat-file', 'blob', `${ref}:${path}`], { cwd: at('.'), maxBuffer: 2 ** 28 });
  if (r.status === 0 && r.stdout.length) return { bytes: r.stdout, from: `git, ${ref}` };
  return null;
}

// The kit pieces of the page: class, part id, piece, and how large it is drawn (CSS px: a plate's
// height, a hollow frame's band). These sizes are the page's own layout, not numbers of the game.
const KIT = [
  { cls: '.kit-strip-gold', part: 'section.strip', piece: 'gold', shown: 46 },
  { cls: '.kit-button-gold', part: 'button.gold', piece: 'normal', shown: 58 },
  { cls: '.kit-button-iron', part: 'button.iron', piece: 'normal', shown: 40 },
  { cls: '.kit-pill', part: 'pill.dark', piece: 'pill', shown: 28 },
  { cls: '.kit-frame', part: 'plate.row', piece: 'row', shown: 14 },
];
const KIT_WHOLE = [
  { name: 'crest', part: 'panel.crest', piece: 'crest' },
  { name: 'seal', part: 'seal', piece: 'seal' },
  { name: 'divider', part: 'divider', piece: 'divider' },
  { name: 'floor-iron', part: 'floor.iron', piece: 'floor', opaque: true },
  { name: 'floor-parchment', part: 'floor.parchment', piece: 'floor', opaque: true },
];
const KIT_COPY = 0.5; // the scale of the page's copies of the kit pieces
const FAMILY = { display: 'Vollkorn', text: 'Noto Sans' };

async function main() {
  const a = args();
  const cfg = config();
  // Before anything is removed or written: does this clone hold what the page is built from?
  // The agents' common sparse clone leaves references/ out but for one file.
  const notHeld = foldersNotHeld(neededFolders(cfg), (f) => existsSync(at(f)));
  if (notHeld.length) {
    const git = (key) => spawnSync('git', ['config', '--get', key], { cwd: at('.'), encoding: 'utf8' }).stdout?.trim() === 'true';
    console.error(`review: ${refusal(notHeld, { sparse: git('core.sparseCheckout'), cone: git('core.sparseCheckoutCone') })}`);
    process.exit(1);
  }
  const work = at(cfg.paths.work, 'review');
  const site = join(work, 'site');
  rmSync(site, { recursive: true, force: true });
  for (const d of ['kit', 'fonts', 'pictures']) mkdirSync(join(site, d), { recursive: true });
  const notes = [];
  const put = (name, bytes) => { writeFileSync(join(site, name), bytes); return href(name); };

  const scaler = await openScaler();
  /** A copy of a picture that fits a box, as webp or jpeg, written into pictures/. */
  const copy = async (bytes, name, maxW, maxH, as = 'webp', quality = 0.8) => {
    const size = imageSize(bytes);
    if (!size) return null;
    const fit = fitBox(size.width, size.height, maxW, maxH);
    const out = await scaler.scale(bytes, size.type, fit.width, fit.height, as, quality);
    return { src: put(`pictures/${name}.${as === 'jpeg' ? 'jpg' : as}`, out), ...fit };
  };
  /** A picture of the page: a small copy to show and a larger one behind it. */
  const picture = async (bytes, name, caption, alt = caption) => {
    const small = await copy(bytes, `${name}-small`, 420, 420, 'webp', 0.75);
    if (!small) return null;
    const large = await copy(bytes, name, 1024, 1024, 'webp', 0.8); // a reviewer reads a picture of 1024 px a side (kit/PROGRESS.md, The machines)
    return { ...small, large: large.src, caption, alt };
  };

  // The kit.
  const styles = JSON.parse(readFileSync(at('src/data/ui/styles.json'), 'utf8'));
  const measured = JSON.parse(readFileSync(at(KIT_MEASURES), 'utf8')).parts;
  const kitFile = async (part, piece, opaque = false) => {
    const m = measured[part]?.[piece];
    if (!m) throw new Error(`the kit has no measure for ${part}, ${piece}`);
    const bytes = readFileSync(at(KIT_PARTS, m.file));
    const size = imageSize(bytes);
    const out = await scaler.scale(bytes, size.type, Math.round(size.width * KIT_COPY), Math.round(size.height * KIT_COPY), 'webp', opaque ? 0.7 : 0.9);
    put(`kit/${m.file}`, out);
    return { m, size, file: `./kit/${m.file}` };
  };
  const rules = [];
  for (const k of KIT) {
    const f = await kitFile(k.part, k.piece);
    rules.push(kitRule(k.cls, f.file, sliceOf(f.m), KIT_COPY, k.shown));
  }
  const whole = {};
  for (const k of KIT_WHOLE) whole[k.name] = await kitFile(k.part, k.piece, k.opaque);

  // The typefaces.
  const fonts = [];
  for (const [role, f] of Object.entries(styles.fonts)) {
    const name = basename(f.file);
    const got = tracked(`research/round7/compose/${f.file}`); // src/data/provenance/ui.json: styles.json is research/round7/compose/styles.json
    if (got) {
      put(`fonts/${name}`, got.bytes);
      // PICK (rule 9 of the build: a built site names no outside address): the licence text of a typeface (SIL Open
      // Font License 1.1) names two addresses, so it is not copied beside the font. Each font file carries its
      // copyright and its licence in its own name fields, which the licence allows; the page names the licence
      // and where its text is in the repo.
    }
    fonts.push({ role, family: FAMILY[role] ?? role, href: `./fonts/${name}`, weights: f.weights, present: Boolean(got), from: got?.from ?? null, bytes: got?.bytes.length ?? 0 });
  }
  const standInFace = fonts.some((f) => !f.present);
  const colours = `:root { --gold: ${styles.hl_color}; --light: ${styles.icon_colors.light}; --dark: ${styles.icon_colors.dark}; --focus: ${styles.focus_ring.gold}; --ink: ${styles.treatments.cream.base}; --danger: ${styles.treatments.danger.color}; --floor-iron: url("${whole['floor-iron'].file}"); --floor-parchment: url("${whole['floor-parchment'].file}"); --seal: url("${whole.seal.file}"); }`;
  put('kit.css', `/* Written by tools/review.mjs: the game's typefaces, its colours (src/data/ui/styles.json) and its kit pieces (references/kit/parts/). */\n${fontCss(fonts)}\n${colours}\n${rules.join('\n')}\n`);
  put('page.css', readFileSync(at(cfg.paths.review, 'page.css')));

  // 1. The game to play.
  const live = cfg.hosting.liveAddress;
  const play = playSection({ liveAddress: live, buttonText: cfg.export.liveButtonText });

  // 2. The newest status: the newest draft of npm run status, else the progress file.
  const progress = readFileSync(at(cfg.paths.progress), 'utf8');
  const statusDir = at(cfg.paths.work, 'status');
  const drafts = existsSync(statusDir) ? readdirSync(statusDir).filter((n) => existsSync(join(statusDir, n, 'STATUS.txt'))).sort() : [];
  let status;
  if (drafts.length) {
    const dir = join(statusDir, drafts[drafts.length - 1]);
    const pictures = [];
    let files = [];
    try { files = JSON.parse(readFileSync(join(dir, 'status.json'), 'utf8')).files ?? []; } catch { /* a draft without a record */ }
    for (const f of files) {
      if (!existsSync(join(dir, f.name))) continue;
      const p = await picture(readFileSync(join(dir, f.name)), `status-${slug(f.name)}`, f.name);
      if (p) pictures.push(p);
    }
    status = { source: `${rel(dir)}/STATUS.txt (a draft of npm run status; the lead writes the status that is sent)`, raw: readFileSync(join(dir, 'STATUS.txt'), 'utf8'), pictures };
  } else {
    status = { source: `${cfg.paths.progress}, Status`, raw: section(progress, 'Status') ?? '', pictures: [] };
  }
  const clean = withoutAddresses(status.raw, [live]);
  if (clean.removed) notes.push(`${clean.removed} address(es) were left out of the status text`);
  const statusHtml = statusSection({ source: status.source, text: clean.text.trim(), pictures: status.pictures });

  // 3. The play reviews.
  const reviews = reviewStates(progress, cfg.reviews.stops);

  // 4. The units.
  const table = unitsTable();
  const sheets = [];
  for (const [i, path] of cfg.paths.contactSheet.entries()) {
    if (!existsSync(at(path))) { notes.push(`${path} is not in this clone`); continue; }
    const p = await picture(readFileSync(at(path)), `contact-sheet-${i + 1}`, `Contact sheet ${i + 1} of ${cfg.paths.contactSheet.length}`);
    if (p) sheets.push(p);
  }
  const units = [];
  let stillsFound = 0;
  let approvedShown = 0;
  for (const [id, u] of Object.entries(cfg.units)) {
    // PICK (kit/05-ARCHITECTURE.md, the review page; kit/07-QUALITY-BAR.md l.97): no file says where a unit's
    // fixed stills are kept. They are looked for under out/<unit id>/, a file per view, told by viewOfFile.
    const found = {};
    const dir = at(cfg.paths.out, id);
    if (existsSync(dir)) {
      for (const file of walk(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))) {
        let rec = null;
        if (existsSync(`${file}.json`)) { try { rec = JSON.parse(readFileSync(`${file}.json`, 'utf8')); } catch { /* not a record */ } }
        const view = viewOfFile(basename(file), rec);
        if (!view || found[view]) continue;
        const p = await picture(readFileSync(file), `unit-${id}-${view}`, rel(file));
        if (p) { found[view] = p; stillsFound += 1; }
      }
    }
    const pictures = [];
    for (const k of picturesOfUnit(u, cfg.keys)) {
      if (!existsSync(at(k.file))) { notes.push(`${k.key}: its file is not in this clone`); continue; }
      const p = await picture(readFileSync(at(k.file)), `approved-${slug(k.key)}`, `${k.key}: ${k.what}`);
      if (p) { pictures.push(p); approvedShown += 1; }
    }
    units.push({ id, name: u.name, covers: u.covers, builtInPhase: u.builtInPhase, picturesPhrase: u.pictures, views: u.views, found, pictures, row: table.find((r) => r.unit === id) ?? null });
  }

  // 5. The riders' table. PICK (work/PHASE-1-MAP.md, 5.4: the table is `printed and committed`, where is not
  // said): it is looked for as a text file under out/bots/ or bots/ that holds the table's header.
  let riders = null;
  for (const dir of [at(cfg.paths.out, 'bots'), at(cfg.paths.bots)]) {
    if (riders || !existsSync(dir)) continue;
    const files = walk(dir).filter((f) => /\.(md|txt)$/i.test(f)).sort((x, y) => statSync(y).mtimeMs - statSync(x).mtimeMs);
    for (const f of files) {
      const t = markdownTable(readFileSync(f, 'utf8'), 'Target row');
      if (t) { riders = { ...t, source: rel(f) }; break; }
    }
  }

  // 6. What is still a stand-in.
  let parts = null;
  let standInStill = null;
  if (existsSync(at(cfg.paths.parts))) {
    const raw = JSON.parse(readFileSync(at(cfg.paths.parts), 'utf8'));
    // PICK (kit/05-ARCHITECTURE.md, Placeholders): the file does not exist yet, so its shape is read loosely:
    // a list of parts, or an object of parts by id, each with a `state`.
    const list = Array.isArray(raw) ? raw : Array.isArray(raw.parts) ? raw.parts : Object.entries(raw.parts ?? raw).map(([pid, v]) => ({ id: pid, ...(typeof v === 'object' && v ? v : { state: String(v) }) }));
    const rows = list.filter((p) => p && typeof p === 'object').map((p) => ({ id: String(p.id ?? p.name ?? '?'), state: String(p.state ?? '?') }));
    const standIns = rows.filter((p) => /stand-?in/i.test(p.state));
    parts = { total: rows.length, standIns: standIns.length, rows: standIns };
  } else {
    const dir = at(cfg.paths.work, 'stills');
    const files = existsSync(dir) ? readdirSync(dir).filter((n) => /standins.*\.png$/i.test(n)).map((n) => join(dir, n)).sort((x, y) => statSync(y).mtimeMs - statSync(x).mtimeMs) : [];
    if (files.length) standInStill = await picture(readFileSync(files[0]), 'stand-ins-view', rel(files[0]));
  }

  // 7. The films.
  const films = [];
  const deliver = at(cfg.paths.deliver);
  if (existsSync(deliver)) for (const f of walk(deliver).filter((n) => /\.(mp4|webm|mov)$/i.test(n))) films.push({ name: basename(f), src: rel(f) });
  // A film is not copied into the page (it may be large): it is named only, without a link.
  const filmsHtml = films.length ? `<ul class="slots">${films.map((f) => `<li>${f.name.replace(/[<>&]/g, '')} (${f.src.replace(/[<>&]/g, '')})</li>`).join('')}</ul>` : filmsSection([]);

  await scaler.close();

  const html = {
    play, status: statusHtml, reviews: reviewsSection(reviews),
    units: unitsSection({ units, sheets, windows: cfg.windows }),
    riders: ridersSection(riders), 'stand-ins': standInsSection({ parts, still: standInStill, partsPath: cfg.paths.parts }), films: filmsHtml,
  };
  const sections = SECTION_ORDER.map((s) => ({ ...s, html: html[s.id], cls: s.id === 'play' ? 'play' : '' }));
  const text = JSON.parse(readFileSync(at('src/data/text.json'), 'utf8')).strings;
  const made = mt();
  const crest = whole.crest.size;
  const page = fillTemplate(readFileSync(at(cfg.paths.review, 'template.html'), 'utf8'), {
    pageTitle: `${cfg.name} - Review page`,
    logo: text['menu.title.logo'],
    sub: `The review page, built ${made}`,
    fontNote: standInFace ? '<p class="standin-note">Stand-in typeface: a font file of the game was not found, so this page is set in a serif of your device.</p>' : '',
    nav: navHtml(sections),
    sections: sectionsHtml(sections),
    back: text['menu.common.back'],
    foot: `Built by npm run review at commit ${record().commit?.slice(0, 7) ?? 'unknown'}. Everything on this page is a file beside it; it loads nothing from another site.${fonts.some((f) => f.present) ? ` Typefaces: ${fonts.filter((f) => f.present).map((f) => f.family).join(' and ')}, under the SIL Open Font License 1.1; each font file carries its copyright and licence, and the licence texts are in the repo under research/round7/compose/fonts/.` : ''}`,
    crestWidth: String(crest.width), crestHeight: String(crest.height),
  });
  put('index.html', page);

  const files = walk(site);
  const bytes = files.reduce((n, f) => n + statSync(f).size, 0);
  say(`${rel(site)}/index.html: ${files.length} files, ${bytes} bytes (${(bytes / 2 ** 20).toFixed(2)} MiB)`);
  say(`the game to play: ${live ? live : 'no live address yet'}`);
  say(`the newest status: ${status.source}; ${status.pictures.length} pictures`);
  say(`the play reviews: ${reviews.map((r) => `${r.number} ${r.state}`).join('; ')}`);
  say(`the units: ${units.length}; fixed stills found ${stillsFound} of ${units.reduce((n, u) => n + Object.keys(u.views ?? {}).length, 0)} views; approved pictures shown ${approvedShown}; contact sheets ${sheets.length}`);
  say(`the riders: ${riders ? riders.source : 'not run yet'}`);
  say(`stand-ins: ${parts ? `${parts.standIns} of ${parts.total} parts` : standInStill ? 'the still of the stand-ins view' : 'nothing to show yet'}`);
  say(`the films: ${films.length ? films.length : 'none yet'}`);
  for (const f of fonts) say(`typeface ${f.family}: ${f.present ? `${f.href} (${f.bytes} bytes, from ${f.from})` : 'NOT FOUND, the page falls back to a serif stack and says so'}`);
  for (const n of notes) say(`note: ${n}`);

  // The two stills that prove the page on a phone held upright and on a wide screen: the game's own two
  // windows, each opened by points at the device's own scale (row O3655, stillWindows of tools/review-lib.mjs).
  const stills = [];
  let stillsBrowser = null;
  if (!a['no-stills']) {
    const { browser, version } = await launch();
    const server = await serveDist(site);
    for (const still of stillWindows(windowsAsked(STILL_WINDOWS), frameWindow)) {
      const context = await browser.newContext({ viewport: still.viewport, deviceScaleFactor: still.deviceScaleFactor, colorScheme: 'dark' });
      const outside = [];
      await context.route('**/*', (route) => (route.request().url().startsWith(server.url) ? route.continue() : (outside.push(route.request().url()), route.abort())));
      const p = await context.newPage();
      const failed = [];
      p.on('response', (r) => { if (r.status() >= 400) failed.push(r.url().slice(server.url.length)); });
      await p.goto(server.url, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      const read = await p.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
        faces: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')),
        h1: getComputedStyle(document.querySelector('h1')).fontFamily,
      }));
      // Every picture is loaded before a still is taken (the page loads them lazily, as a phone should).
      const broken = await p.evaluate(async () => {
        const imgs = [...document.images];
        for (const i of imgs) i.loading = 'eager';
        await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((ok) => { i.onload = ok; i.onerror = ok; }))));
        return imgs.filter((i) => i.naturalWidth === 0).map((i) => i.getAttribute('src'));
      });
      failed.push(...broken);
      const name = `${still.name}.png`;
      writeFileSync(join(work, name), await p.screenshot({ type: 'png' }));
      // One more still per section, as the window shows it when its link is followed.
      mkdirSync(join(work, 'sections'), { recursive: true });
      for (const sec of SECTION_ORDER) {
        await p.evaluate((id) => { document.documentElement.style.scrollBehavior = 'auto'; document.getElementById(id).scrollIntoView(); }, sec.id);
        writeFileSync(join(work, 'sections', `${still.name}-${sec.id}.jpg`), await p.screenshot({ type: 'jpeg', quality: 80 }));
      }
      const fits = read.scrollWidth <= still.viewport.width;
      stills.push({ name, window: still.window, width: still.widthPx, height: still.heightPx, points: still.viewport, deviceScale: still.deviceScaleFactor, pageHeight: read.height, scrollWidth: read.scrollWidth, fits, facesLoaded: [...new Set(read.faces)], outside, failed, sha256: sha256(readFileSync(join(work, name))) });
      say(`still ${rel(join(work, name))}: page ${read.scrollWidth} points wide in a window of ${still.viewport.width} points at a scale of ${still.deviceScaleFactor} (${fits ? 'no sideways scroll' : 'SIDEWAYS SCROLL'}), ${read.height} points tall; typefaces loaded: ${[...new Set(read.faces)].join(', ') || 'none'}; requests refused ${outside.length}; files not found ${failed.length}`);
      await context.close();
    }
    await server.close();
    await browser.close();
    stillsBrowser = version;
  }

  writeFileSync(join(work, 'review.json'), `${JSON.stringify({
    made, record: record(), site: rel(site), files: files.length, bytes,
    liveAddress: live, status: status.source, reviews: reviews.map((r) => ({ id: r.id, state: r.state })),
    units: units.map((u) => ({ id: u.id, state: u.row?.state ?? null, stills: Object.keys(u.found), approved: u.pictures.length })),
    riders: riders?.source ?? null, parts: parts ? { total: parts.total, standIns: parts.standIns } : null, films: films.map((f) => f.src),
    fonts: fonts.map(({ family, present, from, bytes: b }) => ({ family, present, from, bytes: b })), standInTypeface: standInFace, notes, stills, stillsBrowser,
  }, null, 2)}\n`);
  const bad = stills.filter((s) => !s.fits || s.outside.length || s.failed.length);
  if (bad.length) { console.error(`review: NOT PASSED: ${bad.map((s) => `${s.name}: ${!s.fits ? 'sideways scroll; ' : ''}${s.outside.length} outside requests; ${s.failed.length} files not found`).join(' | ')}`); process.exit(1); }
  say(`done. Check it: npm run hostcheck -- --dir ${rel(site)}`);
}

main().catch((e) => { console.error(`review: ${e.message ?? e}`); process.exit(1); });
