#!/usr/bin/env node
// THE WORDS RULE ON THE LOOKS A STORED RIDE SHOWS (the lead's rule of Dec 7, 2026: "every word judged on a container
// stands with the middle of its capitals body within 2 px of the middle of the painted face of its container").
//
// WHY: tests/ui/words-middle-page-check.mjs opens a look through the door of the game's page; with no ride on hand a
// screen of a ride (the HUD, a boss's bar, the choice of a change, a chest, Pause, the Revive) opens in its FIXED look
// alone, the file's own sample, which no player meets. This check judges such a screen AS A RIDE SHOWS IT: one stored
// ride (judged/, replays/) is replayed in two pages of the built game, step for step and draw for draw: one page draws
// its words, the other draws none from its first frame on. Wherever the ride shows a look it has not shown before (a
// screen and a moment, and the kinds of things laid) and the look has stood for one jump, the two pictures are taken
// and the words are measured and judged by the same measure and the same judge as the page check's
// (tests/ui/words-middle-inpage.js, tests/ui/words-middle.mjs).
//
//   node tests/ui/words-middle-ride-check.mjs --window=wide --ride=judged/<file>.json
//     [--text=100] [--jump=5] [--stood=2] [--every=120] [--most=48] [--each=4] [--from=0] [--to=<step>] [--keep=<file.jsonl>] [--rows=<file.json>] [--crops=<folder>] [--stills=<folder>]
//
// The numbers here are the check's own (steps between two readings, how many looks a ride and a screen may give): none
// of the game's. It ends 1 where a word judged stands off, a look could not be measured or the ride showed no look.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { SEAM } from '../../tools/playproof.mjs';
import { OFF, judge } from './words-middle.mjs';

const arg = (name, otherwise) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? otherwise;
const WINDOW = arg('window', null);
const RIDE = arg('ride', null);
const TEXT = arg('text', null);
const ROWS = arg('rows', null);
const CROPS = arg('crops', null);
const KEEP = arg('keep', null);
/** `--stills=<folder>`: the picture of each look taken, with its words, as the ride shows it. */
const STILLS = arg('stills', null);
/** The steps between two readings of what the ride shows; the looks one ride may give, and one screen of it; how many readings lie between two pictures of a screen that stays, and how many a screen has stood when its look is taken; the first and the last step read. */
const JUMP = Number(arg('jump', '5'));
const MOST = Number(arg('most', '48'));
const EACH = Number(arg('each', '4'));
const EVERY = Number(arg('every', '120'));
const STOOD = Number(arg('stood', '2'));
const FROM = Number(arg('from', '0'));
const TO = arg('to', null);
/** `--trace=yes`: every change of the screen and every picture is said, with its step. */
const TRACE = arg('trace', 'no') === 'yes';
/** The margin of a crop about a container, in px. */
const CROP_MARGIN = 12;
/** The browser's own window (the page draws the judged window whole on its canvas, whatever this is). */
const VIEW = { width: 1280, height: 720 };

const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object').map(([name]) => name);
if (WINDOW === null || !windows.includes(WINDOW) || RIDE === null || ![JUMP, MOST, EACH, EVERY, STOOD, FROM].every((n) => Number.isInteger(n) && n >= 0) || JUMP === 0 || EVERY === 0 || STOOD === 0) {
  console.error(`words-middle-ride: name one window of ${windows.join(', ')} with --window= and a stored ride with --ride=; --jump, --stood, --every, --most, --each and --from are whole numbers.`);
  process.exit(2);
}
const register = JSON.parse(readFileSync(at('public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).parts;
const edges = JSON.parse(readFileSync(at('src', 'ui', 'part-edges.json'), 'utf8')).parts;
const faces = JSON.parse(readFileSync(at('src', 'ui', 'face-ink.json'), 'utf8')).weights;
const frames = JSON.parse(readFileSync(at('src', 'ui', 'frame-faces.json'), 'utf8')).parts;
const groups = JSON.parse(readFileSync(at('src', 'ui', 'tail-plates.json'), 'utf8')).groups;
const together = JSON.parse(readFileSync(at('tests', 'ui', 'words-middle-groups.json'), 'utf8')).groups;
const ride = JSON.parse(readFileSync(RIDE, 'utf8'));
const last = TO === null ? ride.steps : Math.min(Number(TO), ride.steps);

ensureBuilt();
const site = await serveDist();
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`words-middle-ride: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
if (CROPS !== null) mkdirSync(CROPS, { recursive: true });
if (STILLS !== null) mkdirSync(STILLS, { recursive: true });
if (KEEP !== null) writeFileSync(KEEP, '');

const { browser } = await launch({});
/** A page of the game with the measure in it and the ride loaded; `noWords`: it draws no word from its first frame on. */
const open = async (noWords) => {
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
  await context.addInitScript(readFileSync(at('tests', 'ui', 'words-middle-inpage.js'), 'utf8'));
  if (noWords) await context.addInitScript(() => { globalThis.__noWords = true; });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  await page.goto(`${site.url}${SEAM.url(WINDOW)}`);
  await page.evaluate(async () => { await window.showcase.ready; });
  if (TEXT !== null) await page.evaluate((pct) => { window.game.setTextSize(pct); }, Number(TEXT));
  await page.evaluate((file) => window.showcase.loadReplay(file), ride);
  return { page, errors };
};
const withWords = await open(false);
const without = await open(true);
/** One reading: the ride taken to `step`; the screen that stands; and, where it is DRAWN, the kinds of things laid. Both pages draw at the same readings. */
const read = (page, step, drawn) => page.evaluate(async ([to, draw]) => {
  const now = window.showcase.toTick(to);
  const scr = window.game.screen();
  if (!draw) return { step: now.step, id: scr.id, moment: scr.moment, parts: null };
  await window.game.draw();
  const parts = [...new Set(globalThis.__composed.items.map((it) => (it.kind === 'text' ? '' : it.piece?.part ?? it.kind)))].filter((p) => p !== '').sort();
  return { step: now.step, id: scr.id, moment: scr.moment, parts: parts.join(' ') };
}, [step, drawn]);

const seen = new Set();
const laid = new Set();
const given = {};
const kept = [];
let before = null;
/** How many readings the screen that stands has stood since the one that first showed it. */
let since = 0;
let draws = 0;
let looks = 0;
let readings = 0;
let judgedDown = 0;
let judgedAcross = 0;
const kinds = new Set();
const dim = {};
const offDown = [];
const offAcross = [];
const unread = [];
const screens = new Set();
/** The steps read: JUMP apart, and the ride's last. THE END OF A RIDE: its last step takes it on to the screen of its end (Victory, Defeat, the Revive: src/capture/game-interface.ts `toTick`); no step follows, so that screen is read once and its look is taken as it stands there. */
const stops = [];
for (let step = Math.max(FROM, JUMP); step <= last; step += JUMP) stops.push(step);
if (TO === null && stops[stops.length - 1] !== last) stops.push(last);
let reached = FROM;
for (const step of stops) {
  if (looks >= MOST) break;
  const end = TO === null && step === last;
  // A PICTURE IS MADE ONLY WHERE A LOOK MAY BE TAKEN (a draw of the whole window costs far more than the steps between two readings): at the STOOD-th
  // reading after the one that first showed a screen or a moment (a look is taken if it stands there still: the judged rides pick a card in under a
  // second, so the readings lie close), and at every EVERY-th reading besides, for what comes and goes on a screen that stays (a boss's bar on the HUD).
  readings += 1;
  const drawn = end || since === STOOD - 1 || readings % EVERY === 0;
  const [a, b] = await Promise.all([read(withWords.page, step, drawn), read(without.page, step, drawn)]);
  const name = `${a.id}/${a.moment ?? ''}`;
  const changed = before !== name;
  since = changed ? 0 : since + 1;
  const settled = end || !changed;
  reached = a.step;
  before = name;
  if (TRACE && (changed || drawn)) console.log(`  step ${a.step}: ${name}${changed ? ' (new)' : ''}${drawn ? `, drawn${settled ? '' : ', not stood'}: ${a.parts.split(' ').length} kinds laid` : ''}`);
  if (!drawn) continue;
  draws += 1;
  const key = `${name} ${a.parts}`;
  // A look is taken of a screen that stands still: a new screen or moment up to EACH times by the kinds of things it lays, and past that only where it
  // lays a kind of thing no look of the ride has laid yet (a boss's bar that comes late into a HUD already taken EACH times).
  const fresh = a.parts.split(' ').some((part) => !laid.has(part));
  if (seen.has(key) || !settled || ((given[name] ?? 0) >= EACH && !fresh)) continue;
  seen.add(key);
  for (const part of a.parts.split(' ')) laid.add(part);
  given[name] = (given[name] ?? 0) + 1;
  const title = `${WINDOW}: ${name} as the ride shows it at step ${a.step}`;
  if (b.id !== a.id || b.moment !== a.moment || b.parts !== a.parts) { say(false, `${title}: the page that draws no word shows ${b.id}/${b.moment ?? ''}`); continue; }
  const A = await withWords.page.evaluate(() => globalThis.__lookNow());
  if (STILLS !== null) writeFileSync(`${STILLS}/${WINDOW}--${a.step}--${a.id}--${a.moment ?? 'none'}.png`, Buffer.from(A.png.split(',')[1], 'base64'));
  const got = await without.page.evaluate(([png, sig]) => globalThis.__measureGiven(png, sig), [A.png, JSON.stringify(A.items)]);
  if (got.fault !== undefined) { say(false, `${title}: not measured: ${got.fault}`); continue; }
  if (!got.same) { say(false, `${title}: the look with its words and the look without were not composed alike`); continue; }
  looks += 1;
  screens.add(a.id);
  if (KEEP !== null) appendFileSync(KEEP, `${JSON.stringify({ window: WINDOW, screen: a.id, moment: a.moment, live: true, step: a.step, ...got })}\n`);
  const { rows, dim: aside, unread: left } = judge(got, register, edges, faces, groups[a.id] ?? [], together.filter((row) => row.screen === a.id), frames);
  for (const word of left) unread.push({ look: title, text: word.text });
  for (const [why, n] of Object.entries(aside)) dim[why] = (dim[why] ?? 0) + n;
  for (const row of rows) {
    kept.push({ window: WINDOW, screen: a.id, moment: a.moment, live: true, step: a.step, ...row });
    const crop = async (tail) => {
      if (CROPS === null) return;
      const url = await without.page.evaluate(([x, y, w, h]) => globalThis.__cropLast(x, y, w, h), [row.box[0] - CROP_MARGIN, row.box[1] - CROP_MARGIN, row.box[2] + CROP_MARGIN * 2, row.box[3] + CROP_MARGIN * 2]);
      writeFileSync(`${CROPS}/${WINDOW}--${a.id}--${a.moment ?? 'none'}--${a.step}--${row.part}--${row.text.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 40)}${tail}.png`, Buffer.from(url.split(',')[1], 'base64'));
    };
    if (row.judgedAcross) {
      judgedAcross += 1;
      if (row.offAcross) { offAcross.push(`${title}: "${row.text}" on ${row.part} stands ${row.across} px off across`); await crop('--across'); }
    }
    if (!row.judged) continue;
    judgedDown += 1;
    kinds.add(row.part);
    if (row.off) { offDown.push(`${title}: "${row.text}" on ${row.part} stands ${row.down} px ${row.down > 0 ? 'low' : 'high'}`); await crop(''); }
  }
}
const errors = [...withWords.errors, ...without.errors];
say(errors.length === 0, `${WINDOW}: the two pages of the ride ${RIDE} ran with no error of the page${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
say(looks > 0, `${WINDOW}: ${looks} looks of ${screens.size} screens measured as the ride shows them (${[...screens].sort().join(', ')}), by ${readings} readings ${JUMP} steps apart and ${draws} pictures to step ${reached} of ${ride.steps}${TEXT === null ? '' : `, at Text ${TEXT} percent`}`);
say(offDown.length === 0, `${WINDOW}: ${judgedDown} words judged on ${kinds.size} kinds of container; ${offDown.length} stand more than ${OFF} px off the middle of the face, by the body of their capitals`);
for (const line of offDown) console.log(`  ${line}`);
say(offAcross.length === 0, `${WINDOW}: ACROSS: ${judgedAcross} words judged; ${offAcross.length} stand more than ${OFF} px off across`);
for (const line of offAcross) console.log(`  ${line}`);
console.log(`words-middle-ride: ${WINDOW}: set aside, by reason: ${Object.entries(dim).sort((p, q) => q[1] - p[1]).map(([why, n]) => `${n} ${why}`).join('; ') || 'none'}`);
console.log(`words-middle-ride: ${WINDOW}: ${unread.length} words stand unread${unread.length ? `: ${unread.slice(0, 12).map((u) => `"${u.text}" (${u.look})`).join('; ')}` : ''}`);
if (ROWS !== null) writeFileSync(ROWS, JSON.stringify(kept));
await browser.close();
await site.close?.();
process.exit(bad === 0 ? 0 : 1);
