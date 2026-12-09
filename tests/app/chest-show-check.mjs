// node tests/app/chest-show-check.mjs [--window=<name>] [--seed=<n>] [--stills=<folder>]
// THE TREASURE SHOW ON THE BUILT PAGE (kit/addenda/030; the lead's ruling of Dec 6, 2026, 10:49 PM MT: "YES, wire
// it"; game-plan/GAME-PLAN-settings.md l.98, Reduce Motion's row of the Chest reveal). tests/app/chest-show-paint
// .test.ts holds what the three guests are filled with, tests/ui/paint-move.test.ts what the painter moves and
// tests/app/chest-calm-fade.test.ts the fade as composed, each under Node; this holds that the BUILT PAGE draws
// them. In the capture mode's own page of the game (scene=game), which steps only when asked, a ride of the
// door's own (window.showcase.startRun from the stored ride's start, kept alive by the rules' own switch of a
// test, RunStart.keptAlive, no steering, the first card taken at each hand) is ridden to its first chest twice:
// with nothing set, and with Reduce Motion on. Each step of the show is read through the page's own door
// `window.game.chestShow()` and the app's word `ui.chestShow`; stills are taken through the page's true door for
// stills (window.showcase.gamePng).
// The proof holds when:
//   1. MOVING: on the step the chest lands a look is drawn and the three guests stand in the picture, straight
//      on the painter's root, in their order (under, mid, over);
//   2. on some step of the show each of the three lights holds triangles, coins fly, and the painter is told a move;
//   3. the app's word carries the step inside the moment on every step of the show, and it counts on by one
//      inside a moment;
//   4. the moment named `peak` is met, and its first picture holds a light (the capture builder's judged still
//      `chestOpening` is that picture);
//   5. after the show no look is drawn and none of the three guests is in the picture;
//   6. CALM: the show is the one moment `calm`; from its second step the fade is told, its share growing step by
//      step, and no control is given while it is told;
//   7. each still of the fade differs from the one before it, and the still on the step the frame ends is, byte
//      for byte, the still of the decision the rules hold after it; where the dimmed field between the screen's
//      pieces still moves of its own, every pixel in which the two differ is one in which the field's own two
//      pictures (the screens not drawn) differ, and none lies where the field stands still;
//   8. the decision then gives its controls;
//   9. the page threw nothing.
// Last line: `chest-show: PASS` or `chest-show: FAIL`; exit code 0 only on PASS.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, pngBytes, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { decodePng } from '../../tools/lib/png.mjs';

/** The stored ride whose start the ride is begun from, and the seed where none is named (the check's own, no number of the game). */
const REPLAY = 'la1-1-all-seed-0';
const SEED = 1;
/** The check's own patience (no number of the game): the steps asked at once on the way to the chest, the loops of that way and the steps of a show it will walk before it gives up. */
const CHUNK = 600;
const FAR = 4000;
const SHOW_FAR = 2000;
const WINDOW = 'wide';
const CHEST = 'chest';
const LAYERS = ['under', 'mid', 'over'];

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const name = arg('window') ?? WINDOW;
const seed = arg('seed') === null ? SEED : Number(arg('seed'));
const stills = arg('stills');
if (stills !== null) mkdirSync(stills, { recursive: true });
const size = config().windows[name];
if (typeof size !== 'object' || size === null) { console.error(`chest-show: no window ${name}`); process.exit(1); }
const ride = JSON.parse(readFileSync(at('replays', `${REPLAY}.json`), 'utf8'));

let failed = 0;
const say = (ok, words) => { if (!ok) failed += 1; console.log(`${ok ? 'PASS' : 'FAIL'}  ${words}`); };
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
const faults = [];

/** One ride to its first chest, then its show step by step: what the page says on each step, and the stills asked for. */
async function showOf(calm) {
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  page.on('pageerror', (e) => faults.push(`${calm ? 'calm' : 'moving'}: ${String(e.message ?? e).slice(0, 300)}`));
  try {
    await page.goto(`${site.url}?${new URLSearchParams({ mode: 'capture', window: name, scene: 'game' })}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.game));
    await page.evaluate(() => window.showcase.ready);
    const met = await page.evaluate(async ([start, seed, capRow, chunk, far, calm]) => {
      const g = window.game;
      g.core.store.setSetting('reduce_motion', calm ? 'on' : 'off');
      window.showcase.startRun({ ...start, keptAlive: true }, seed, capRow);
      for (let n = 0; n < far; n++) {
        const now = window.showcase.clock();
        if (now === null || now.ended) return { thrown: 'the ride ended', now };
        if (now.overlay === 'chest') return { now };
        if (now.overlay === null) { window.showcase.advanceUntil(chunk); continue; }
        await g.draw();
        const card = g.controls().find((c) => c.enabled && c.id.startsWith('card:'));
        if (card === undefined) return { thrown: 'a reward stands open with no card to take', now, screen: g.screen() };
        g.pressControl(card.id);
        window.showcase.advance(1);
      }
      return { thrown: 'no chest came', now: window.showcase.clock() };
    }, [ride.start, seed, ride.capRow, CHUNK, FAR, calm]);
    if (met.thrown !== undefined) throw new Error(`${met.thrown} (${JSON.stringify(met).slice(0, 300)})`);
    const read = () => page.evaluate(async () => {
      const g = window.game;
      await g.draw();
      const word = g.core.ui().chestShow ?? null;
      const fade = g.core.fading();
      const overlay = g.state()?.run.overlay ?? null;
      return { step: window.showcase.clock().step, screen: g.screen(), stage: overlay === null ? null : overlay.stage ?? null, part: word === null ? null : word.part, at: word === null ? null : word.step ?? null, of: word === null ? null : word.steps ?? null, fade: fade === null ? null : fade.share, controls: g.controls().length, show: g.chestShow() };
    });
    const still = async (label) => {
      const bytes = pngBytes(await page.evaluate(() => window.showcase.gamePng()));
      if (stills !== null) writeFileSync(join(stills, `${name}-${calm ? 'calm' : 'moving'}-${label}.png`), bytes);
      return bytes;
    };
    // The field's own picture of the same step, the screens not drawn (the door's own switch, `interface`): asked
    // after the still, so the still is the first picture of its step as before.
    const fieldAlone = async () => pngBytes(await page.evaluate(() => window.showcase.gamePng({ interface: false })));
    const rows = [];
    let now = await read();
    for (let n = 0; n < SHOW_FAR; n++) {
      // Stills: every step of the calm show; of the moving one, the first picture of each moment.
      const first = rows.length === 0 || rows[rows.length - 1].part !== now.part;
      const bytes = calm || first ? await still(calm ? String(n).padStart(3, '0') : `${String(n).padStart(3, '0')}-${now.part ?? 'after'}`) : null;
      const row = { ...now, still: bytes === null ? null : sha(bytes), bytes: calm ? bytes : null, field: calm ? await fieldAlone() : null };
      rows.push(row);
      if (now.part === null && now.stage !== 'reveal') break;
      if (now.screen.id !== CHEST) break;
      await page.evaluate(() => window.showcase.advance(1));
      now = await read();
    }
    return rows;
  } finally {
    await context.close();
  }
}

try {
  // MOVING.
  const moving = await showOf(false);
  const shown = moving.filter((r) => r.part !== null);
  const landed = moving[0];
  const seats = landed === undefined ? [] : LAYERS.map((layer) => landed.show.seats[layer]);
  say(landed !== undefined && landed.part !== null && landed.show.shown && seats.every((s) => s >= 0) && seats.every((s, i) => i === 0 || s > seats[i - 1]), `1. on the step the chest lands (step ${landed?.step}, part ${landed?.part}) a look is drawn and the three guests stand on the painter's root in their order: seats ${JSON.stringify(landed?.show.seats)}`);
  const most = (pick) => Math.max(0, ...shown.map(pick));
  const peaks = { back: most((r) => r.show.lights.back), front: most((r) => r.show.lights.front), top: most((r) => r.show.lights.top), coins: most((r) => r.show.coins), moves: most((r) => r.show.moves) };
  say(Object.values(peaks).every((n) => n > 0), `2. on some step of the show each light holds triangles, coins fly and the painter is told a move: the most on a step ${JSON.stringify(peaks)}, over ${shown.length} steps`);
  const counted = shown.every((r, i) => typeof r.at === 'number' && typeof r.of === 'number' && r.at < r.of && (i === 0 || shown[i - 1].part !== r.part || r.at === 0 || r.at === shown[i - 1].at + 1));
  const parts = shown.filter((r, i) => i === 0 || shown[i - 1].part !== r.part || r.at === 0).map((r) => `${r.part}:${r.of}`);
  say(counted, `3. the app's word carries the step inside the moment on every step, counting on by one: the moments ${parts.join(' ')}`);
  const peak = shown.find((r) => r.part === 'peak');
  say(peak !== undefined && peak.at === 0 && peak.show.shown && peak.show.lights.back + peak.show.lights.front + peak.show.lights.top > 0, `4. the moment named peak is met and its first picture holds a light: ${peak === undefined ? 'no peak' : `step ${peak.step}, ${JSON.stringify(peak.screen)}, lights ${JSON.stringify(peak.show.lights)}, still ${String(peak.still).slice(0, 12)}`}`);
  const after = moving[moving.length - 1];
  say(after !== undefined && after.part === null && !after.show.shown && LAYERS.every((layer) => after.show.seats[layer] === -1) && after.controls > 0, `5. after the show (step ${after?.step}, ${JSON.stringify(after?.screen)}) no look is drawn, none of the three guests is in the picture, and the decision gives ${after?.controls} controls`);

  // CALM.
  const calm = await showOf(true);
  const frame = calm.filter((r) => r.part !== null);
  const length = frame[0]?.of ?? 0;
  const told = frame.filter((r) => r.fade !== null);
  const grows = told.every((r, i) => r.fade > 0 && r.fade <= 1 && (i === 0 || r.fade >= told[i - 1].fade)) && told.slice(0, Math.max(0, length - 1)).every((r, i, list) => i === 0 || r.fade > list[i - 1].fade);
  say(frame.length > 0 && frame.every((r) => r.part === 'calm') && frame[0].fade === null && frame.slice(1).every((r) => r.fade !== null) && grows && told.every((r) => r.controls === 0), `6. the show is the one moment calm (${length} steps by the app's word, ${frame.length} until the rules take the skip); the fade is told from its second step, growing (${told.slice(0, 3).map((r) => r.fade.toFixed(3)).join(', ')} ... ${told.length > 0 ? told[told.length - 1].fade.toFixed(3) : ''}), and no control is given while it is told`);
  const decision = calm[calm.length - 1];
  const ends = frame[length];
  const differ = frame.slice(1, length + 1).every((r, i) => r.still !== frame[i].still);
  // Where the dimmed field shows between the screen's pieces it may still move of its own (a thing of the field
  // going out over a few pictures): such a pixel is the field's, none of the fade's. So where the two stills are
  // not the same bytes, every pixel in which they differ must be one in which the field's own two pictures (the
  // screens not drawn) differ; one pixel that differs where the field stands still is the fade's and fails.
  const landing = { same: ends !== undefined && decision !== undefined && ends.still === decision.still, other: 0, fields: 0, stray: 0 };
  if (!landing.same && ends !== undefined && decision !== undefined) {
    const [e, d, ef, df] = [ends.bytes, decision.bytes, ends.field, decision.field].map((bytes) => decodePng(bytes));
    const one = [d, ef, df].every((p) => p.width === e.width && p.height === e.height);
    const differs = (a, b, at) => a.data[at] !== b.data[at] || a.data[at + 1] !== b.data[at + 1] || a.data[at + 2] !== b.data[at + 2] || a.data[at + 3] !== b.data[at + 3];
    if (!one) landing.stray = -1;
    else for (let at = 0; at < e.data.length; at += 4) {
      const moved = differs(ef, df, at);
      if (moved) landing.fields += 1;
      if (differs(e, d, at)) { landing.other += 1; if (!moved) landing.stray += 1; }
    }
  }
  const lands = landing.same || (landing.stray === 0 && landing.other > 0);
  const landsAs = landing.same ? `is the decision's own, byte for byte (${String(decision?.still).slice(0, 12)}, ` : `differs from the decision's own (${String(decision?.still).slice(0, 12)}) in ${landing.other} pixels, each one a pixel in which the field's own picture moved between the two steps (${landing.fields} such), ${landing.stray} where the field stood still (`;
  say(decision !== undefined && decision.part === null && ends !== undefined && differ && lands, `7. each still of the fade differs from the one before it (${Math.min(length, frame.length - 1)} steps), and the still on the step the frame ends (${String(ends?.still).slice(0, 12)}) ${landsAs}step ${decision?.step}, ${JSON.stringify(decision?.screen)})`);
  say(decision !== undefined && decision.part === null && decision.controls > 0 && !decision.show.shown, `8. the decision gives its controls: ${decision?.controls}, and no look is drawn`);
  say(faults.length === 0, `9. the page threw nothing${faults.length === 0 ? '' : `: ${faults.join(' | ')}`}`);
} catch (e) {
  say(false, `the check itself failed: ${String(e.message ?? e).split('\n')[0]}`);
} finally {
  await browser.close();
  await site.close();
}
console.log(`chest-show: ${failed === 0 ? 'PASS' : 'FAIL'} (${name}, seed ${seed})`);
process.exit(failed === 0 ? 0 : 1);
