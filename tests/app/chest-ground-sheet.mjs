// THE SHEET OF THE CHEST'S GROUND (kit/addenda/045-the-chests-show-on-a-darker-ground.md, rule 6: "with one
// sheet through the door: today beside the new ground, in the four windows, at the chest landing, at a peak and
// at the summary").
//
//   node tests/app/chest-ground-sheet.mjs --stills <folder> [--dist <a built site>] [--replay <name or file>] [--seed <n>]
//       the stills of one built site: in each of the four windows a ride of the door's own is ridden to its
//       first chest (window.showcase.startRun from the stored ride's start, kept alive, the first card taken at
//       each hand), and the game's own picture is taken through the page's true door for stills
//       (window.showcase.gamePng) at the last step of the show's first part (the chest has struck and settled;
//       PICK, named where it is taken), at the first step of the show's peak and at the
//       first step of the summary that follows it. Each still is written as <folder>/<window>--<moment>.png
//       with one record, <folder>/stills.json.
//   node tests/app/chest-ground-sheet.mjs --today <folder> --new <folder> --out <file.png>
//       the sheet: for each window and moment the still of `today` beside the still of `new`. THE SHEET IS LAID
//       ONLY IF THE STILLS DIFFER, pair by pair (the lead's rule of the sheets: "every sheet setting two states
//       side by side is made by a script that PROVES the stills differ"): each pair is of one size, of one step
//       of one ride, and its two files are not the same bytes; at the landing and at the summary the mean light
//       of `new` is under `today`'s as well (the ground is darker). At the peak the new page draws the show's
//       own lights over the ground, so the mean light there is written and not judged. The record beside the
//       sheet (<file.png>.json) names each still, its sha256, its mean light of 255 and the step it was taken at.
//
// It judges no number of the game and types none: what the ground's strength is, the test holds
// (tests/app/chest-ground.test.ts). Exit code 0 only when the stills were taken, or the sheet was laid.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ensureBuilt, launch, pngBytes, record, serveDist } from '../../tools/browser.mjs';
import { args, at, config } from '../../tools/lib.mjs';
import { decodePng, sha256 } from '../../tools/lib/png.mjs';
import { writePicture, writeRecord } from '../../tools/lib/picture-files.mjs';
import { laySheet } from '../../tools/sheet.mjs';

/** The four windows, by the config's names. */
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
/** The three moments of the sheet, by the addendum's words. */
const MOMENTS = ['lands', 'peak', 'summary'];
/** The moments at which the show's own lights stand over the ground: there the mean light is written, not judged. */
const LIT = ['peak'];
/** The stored ride played where none is named: level 1 of land 1, the rider who fights. */
const REPLAY = 'la1-1-all-seed-0';
const CHEST = 'chest';
/** The word every moment of the chest's summary carries in its name (src/ui/binders/chest.ts, summaryMoment). */
const SUMMARY = 'summary';
/** The script's own patience (no number of the game): the steps asked at once on the way to the chest, and the steps of a show it will walk before it gives up. */
const CHUNK = 600;
/** The loops of the way to the chest it will make before it gives up, and the seed of the ride where none is named (a seed of this script's, no number of the game). */
const FAR = 4000;
const SEED = 1;
const SHOW_FAR = 2000;
/** A part's last step, counted from nothing, stands this far under its length. */
const LAST = 1;
/** The sheet's own cell, in px (a layout of this sheet, not of the game). */
const CELL = { w: 300, h: 300 };
const STILLS = 'stills.json';

const a = args();
const fail = (words) => { console.error(`chest-ground-sheet: ${words}`); process.exit(1); };

/** The mean light of a picture, of 255: the mean of its red, green and blue. */
function meanLight(picture) {
  let sum = 0;
  const d = picture.data;
  for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
  return sum / ((d.length / 4) * 3);
}

async function takeStills(folder) {
  const dist = typeof a.dist === 'string' ? resolve(a.dist) : at('dist');
  if (typeof a.dist !== 'string') ensureBuilt();
  const replay = typeof a.replay === 'string' ? a.replay : REPLAY;
  const ride = JSON.parse(readFileSync(existsSync(replay) ? replay : at('replays', `${replay}.json`), 'utf8'));
  const seed = typeof a.seed === 'string' ? Number(a.seed) : SEED;
  const windows = config().windows;
  mkdirSync(folder, { recursive: true });
  const site = await serveDist(dist);
  const { browser, version, drawing } = await launch({});
  const taken = [];
  try {
    for (const name of WINDOWS) {
      const { width, height } = windows[name];
      // The game's own page of the capture mode (scene=game), in the window by its name.
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
      await page.goto(`${site.url}?${new URLSearchParams({ mode: 'capture', window: name, scene: 'game' })}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.showcase && window.game));
      await page.evaluate(() => window.showcase.ready);
      const p = { page, faults, close: () => context.close() };
      try {
        // To the first chest: a ride of the door's own (window.showcase.startRun) from the stored ride's start,
        // kept alive (RunStart.keptAlive, the rules' own switch of a test), with no steering; at each hand the
        // first card is taken, as a finger would (window.game.pressControl). A stored ride cannot serve: its
        // rider skips the show at the first step the rules take a press, so it never comes to a peak.
        const met = await p.page.evaluate(async ([start, seed, capRow, chunk, far]) => {
          const g = window.game;
          window.showcase.startRun({ ...start, keptAlive: true }, seed, capRow);
          for (let n = 0; n < far; n++) {
            const now = window.showcase.clock();
            if (now === null || now.ended) return { thrown: 'the ride ended', now };
            if (now.overlay === 'chest') return { now, hands: n };
            if (now.overlay === null) { window.showcase.advanceUntil(chunk); continue; }
            await g.draw();
            const card = g.controls().find((c) => c.enabled && c.id.startsWith('card:'));
            if (card === undefined) return { thrown: 'a reward stands open with no card to take', now, screen: g.screen() };
            g.pressControl(card.id);
            window.showcase.advance(1);
          }
          return { thrown: 'no chest came', now: window.showcase.clock() };
        }, [ride.start, seed, ride.capRow, CHUNK, FAR]);
        if (met.thrown !== undefined) fail(`${name}: ${met.thrown} (${JSON.stringify(met).slice(0, 300)})`);
        const read = () => p.page.evaluate(() => {
          const g = window.game;
          const show = g.core.ui().chestShow ?? null;
          return { step: window.showcase.clock().step, screen: window.showcase.screen(), part: show === null ? null : show.part, showStep: show === null ? null : show.step ?? null, showSteps: show === null ? null : show.steps ?? null, overlay: window.showcase.clock().overlay };
        });
        const still = async (moment) => {
          const at = await read();
          const bytes = pngBytes(await p.page.evaluate(() => window.showcase.gamePng()));
          const path = join(folder, `${name}--${moment}.png`);
          writeFileSync(path, bytes);
          const picture = decodePng(bytes);
          taken.push({ window: name, moment, file: path, sha256: sha256(bytes), bytes: bytes.length, width: picture.width, height: picture.height, meanLight: meanLight(picture), ...at });
          console.log(`chest-ground-sheet: ${name} ${moment}: step ${at.step}, ${JSON.stringify(at.screen)}, the show's part ${at.part}; ${path}`);
        };
        // The landing: the chest's screen stands, and the show's first part is ridden to its last step. There the
        // chest has struck and has settled (src/ui/chest-show-look.ts, the part `lands`: "it falls in from above,
        // strikes, squashes and settles"); on the part's first step it is not yet in the picture.
        // PICK (kit/addenda/045-the-chests-show-on-a-darker-ground.md, rule 6, names "the chest landing" and no
        // step of it; the lead's YES of Dec 7, 2026, 6:33 PM MT: "the first step after the strike has settled"):
        // the last step of the part, by the app's own word of the show (ui.chestShow: step, steps), the same step
        // of the same ride on both sides of the sheet, named in the record.
        let now = await read();
        if (now.screen.id !== CHEST || now.part === null) fail(`${name}: a chest is open and no show stands (${JSON.stringify(now)})`);
        const landing = now.part;
        if (typeof now.showStep !== 'number' || typeof now.showSteps !== 'number') fail(`${name}: the app's word of the show names no step of its part (${JSON.stringify(now)}): this site is older than the word`);
        for (let n = 0; now.showStep < now.showSteps - LAST; n++) {
          if (n > SHOW_FAR || now.overlay !== CHEST || now.part !== landing) fail(`${name}: the show's first part came to no last step (${JSON.stringify(now)})`);
          await p.page.evaluate(() => window.showcase.advance(1));
          now = await read();
        }
        await still('lands');
        // The peak: the first step the app's word of the show says so.
        for (let n = 0; now.part !== 'peak'; n++) {
          if (n > SHOW_FAR || now.overlay !== CHEST || now.part === null) fail(`${name}: the show came to no peak (${JSON.stringify(now)})`);
          await p.page.evaluate(() => window.showcase.advance(1));
          now = await read();
        }
        await still('peak');
        // The decision after it: the first step no show stands over the chest's screen.
        for (let n = 0; now.part !== null; n++) {
          if (n > SHOW_FAR || now.overlay !== CHEST) fail(`${name}: the show came to no decision (${JSON.stringify(now)})`);
          await p.page.evaluate(() => window.showcase.advance(1));
          now = await read();
        }
        if (now.screen.id !== CHEST || !String(now.screen.moment).includes(SUMMARY)) fail(`${name}: the first chest of the ride of seed ${seed} comes to ${JSON.stringify(now.screen)}, not to its summary: name another seed (--seed)`);
        await still('summary');
        if (p.faults.length > 0) fail(`${name}: the page threw: ${p.faults.join(' | ')}`);
      } finally {
        await p.close();
      }
    }
  } finally {
    await browser.close();
    await site.close();
  }
  writeFileSync(join(folder, STILLS), `${JSON.stringify({ ...record({ command: 'chest-ground-sheet --stills', browser: version, drawing, replay, seed, dist }), stills: taken }, null, 2)}\n`);
  console.log(`chest-ground-sheet: ${taken.length} stills in ${folder}`);
}

async function laySheetOf(today, next, out) {
  const read = (folder) => {
    const path = join(folder, STILLS);
    if (!existsSync(path)) fail(`${folder} holds no ${STILLS}: take its stills first (--stills)`);
    return JSON.parse(readFileSync(path, 'utf8'));
  };
  const was = read(today), now = read(next);
  const pictures = [], pairs = [];
  let same = 0;
  for (const name of WINDOWS) for (const moment of MOMENTS) {
    const find = (list) => list.stills.find((s) => s.window === name && s.moment === moment) ?? fail(`no still of ${name} at ${moment}`);
    const before = find(was), after = find(now);
    const b = readFileSync(before.file), n = readFileSync(after.file);
    const pb = decodePng(b), pn = decodePng(n);
    const lightB = meanLight(pb), lightN = meanLight(pn);
    // THE PROOF: one size, one step of one ride, other bytes; and the new picture darker where the show lays no
    // light of its own over the ground (the landing, the summary). At the peak the new page draws the show's
    // lights, which today's does not: the two figures are written and not judged.
    const judged = !LIT.includes(moment);
    const differ = sha256(b) !== sha256(n) && pb.width === pn.width && pb.height === pn.height && before.step === after.step && (!judged || lightN < lightB);
    if (!differ) same += 1;
    console.log(`chest-ground-sheet: ${differ ? 'PASS' : 'FAIL'}  ${name} ${moment}: step ${before.step} and ${after.step}; mean light ${lightB.toFixed(1)} today, ${lightN.toFixed(1)} new${judged ? '' : ' (the show\'s lights stand: not judged)'}; ${sha256(b).slice(0, 12)} and ${sha256(n).slice(0, 12)}`);
    pictures.push({ ...pb, label: `${name} ${moment} today` }, { ...pn, label: `${name} ${moment} new` });
    pairs.push({ window: name, moment, differ, lightJudged: judged, today: { file: before.file, sha256: sha256(b), step: before.step, meanLight: lightB, part: before.part, showStep: before.showStep ?? null, showSteps: before.showSteps ?? null, screen: before.screen }, new: { file: after.file, sha256: sha256(n), step: after.step, meanLight: lightN, part: after.part, showStep: after.showStep ?? null, showSteps: after.showSteps ?? null, screen: after.screen } });
  }
  if (same > 0) fail(`${same} pair${same === 1 ? '' : 's'} of stills do not differ as the ground asks: no sheet is laid`);
  // Each window a row of its own: its three moments, today then new.
  const laid = laySheet(pictures, { cols: MOMENTS.length * 2, cell: CELL, names: 'file' });
  const written = writePicture(out, laid.sheet);
  const rec = await writeRecord(`${out}.json`, { command: 'chest-ground-sheet', sheet: written, cols: laid.cols, rows: laid.rows, cell: CELL, today: { commit: was.commit, dirty: was.dirty, replay: was.replay }, new: { commit: now.commit, dirty: now.dirty, replay: now.replay }, pairs });
  console.log(`chest-ground-sheet: ${written.file}  ${written.width} x ${written.height}, ${pairs.length} pairs, every pair differs; record ${rec}`);
}

if (typeof a.stills === 'string') await takeStills(resolve(a.stills));
else if (typeof a.today === 'string' && typeof a.new === 'string' && typeof a.out === 'string') await laySheetOf(resolve(a.today), resolve(a.new), a.out);
else fail('name --stills <folder>, or --today <folder> --new <folder> --out <file.png>');
