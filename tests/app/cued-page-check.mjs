// node tests/app/cued-page-check.mjs [--window=<name>] [--seed=<n>]
// ONE EDGE CUE ON AN ELITE AT A TIME, ON THE BUILT PAGE, WITH THE SCENE'S SIDE AND THE APP'S SIDE BOTH REAL
// (row O920 of work/OWED.md: "The app's side is built ...; not seen with the scene's side"; the manager's
// BUILD-37, point 3 (c) and (f); src/contracts/level-scene.ts, `cuedBodies` and `setGuideArrows`;
// game-plan/GAME-PLAN-settings.md l.39, `offscreen_arrows`: "edge arrows for off-screen chests and elites").
// tests/ui/cued-bodies.test.ts holds the app's arrows under Node with a scene that is made up ("The scene here
// is made up: the level's own needs a browser"); tests/scenes/level/cued.test.ts holds the scene's list with no
// app. This holds the two together where a player meets them: the level's own scene names the elite whose
// coming it cues, and the app of the same page lays no arrow of its own on him while it does.
//
// THE RIDE: in the capture mode's own page of the game (scene=game), which steps only when asked, a ride of the
// door's own (window.showcase.startRun from a stored ride's start, kept alive by the rules' own switch of a
// test, RunStart.keptAlive, no steering, the first card taken at each hand), Guide arrows on, is ridden step by
// step to the first step an elite stands, and then watched, a picture a step, for WATCH steps or until no elite
// stands. At each watched step the page says, through its door `window.game.edgeCues()`, the bodies the scene
// cued as the app read them for the picture, and the names of the gold markers the app laid at the border.
//
// THE PROOF HOLDS WHEN:
//   1. the page has the door `edgeCues` (without it nothing below can be read: the check fails by this line);
//   2. an elite comes inside the check's patience;
//   3. THE SCENE'S SIDE IS SEEN: on some watched step the scene names an elite that stands;
//   4. everybody the scene names on a watched step is an elite that stands;
//   5. ONE CUE: on no watched step are there more arrows of the app for elites than elites that stand and are
//      not named by the scene (so an elite the scene names has none);
//   6. NEVER NONE: on every watched step every elite whose centre lies outside the view's rectangle is named by
//      the scene or has an arrow of the app (counted: the arrows are no fewer than those out of view and not named);
//   7. GUIDE ARROWS OFF, on the step the scene first names him, read at the SECOND drawing after the change
//      (see THE SECOND DRAWING): the scene is told off, names nobody, and the app lays no gold marker; on
//      again, read the same way: the scene is told on and names him again, and the app lays no arrow on him;
//   8. the page threw nothing.
// SAID AND HELD BY NO LINE: how many watched steps had the scene's cue, how many the app's arrow, how many none
// (an elite in view); and what the FIRST drawing after each change of the Guide arrows read.
//
// THE SECOND DRAWING (src/app/game.ts, draw: the picture is laid, `refresh`, and after it the scene is told the
// player's word, `tellArrows`; tests/app/page-check.mjs says the same of it: the scene "takes each word at the
// next drawing"). So the first drawing after a change is laid with what the scene said before it was told, and
// the scene has the word from the second. No step is made between the two: a player changes the word on the
// Settings, which is drawn before he rides on. The first drawing is printed and held by no line.
//
// PICKS of this check (its own, no number of the game):
// - PICK (game-plan/GAME-PLAN-settings.md l.39, `offscreen_arrows`, names no window): ONE window where none is
//   named, `wide`; another by --window. To undo: name each window of config in a loop.
// - PICK (game-plan/ENEMIES-behaviours.md l.676 to l.684, the elites' slots, name no ride to watch one on): the
//   ride is begun from the start of the stored ride REPLAY, kept alive, with the seed SEED, and the first
//   elite that comes is the one watched. To undo: another stored ride's name, another seed by --seed.
// Last line: `cued-page-check: PASS` or `cued-page-check: FAIL`; exit code 0 only on PASS.
// No number of the game is typed: the elite's forms and the marker's name are read from the app's own file
// (src/ui/edge-marker.ts), the view from the rules' state.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

/** The time limit of this check, in the machine's milliseconds: it rides the real loop on a page (the lead's rule of Dec 4, 2026: at least 240,000 for a ride of the real loop). No number of the game. */
const LIMIT_MS = 480_000;
/** The stored ride whose start the ride is begun from, and the seed where none is named (the check's own, no number of the game). */
const REPLAY = 'la1-1-all-seed-0';
const SEED = 1;
/** The check's own patience (no number of the game): the steps it rides for a first elite before it gives up, and the steps it watches from his coming. */
// WATCH is short for the time's sake: a watched step is a drawing of the page, and 1,235 of them took the check
// to 456 s of its 480 s (MEASURED Dec 10, 2026, on the builder's machine); the coming cue stood 61 steps.
const FAR = 20_000;
const WATCH = 300;
const WINDOW = 'wide';
/** The app's own words, read from its file: the name its arrow to an elite begins with, and the forms of a body that is an elite. */
const MARKERS_FILE = ['src', 'ui', 'edge-marker.ts'];

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const name = arg('window') ?? WINDOW;
const seed = arg('seed') === null ? SEED : Number(arg('seed'));
const size = config().windows[name];
if (typeof size !== 'object' || size === null) { console.error(`cued-page-check: no window ${name}`); process.exit(1); }
const ride = JSON.parse(readFileSync(at('replays', `${REPLAY}.json`), 'utf8'));
const markersText = readFileSync(at(...MARKERS_FILE), 'utf8');
const ELITE_MARKER = /export const ELITE_MARKER = '([^']+)';/.exec(markersText)?.[1] ?? null;
const ELITE_FORMS = /const ELITE_FORMS: readonly string\[\] = \[([^\]]+)\];/.exec(markersText)?.[1].split(',').map((w) => w.trim().replace(/^'|'$/g, '')) ?? null;
if (ELITE_MARKER === null || ELITE_FORMS === null) { console.error(`cued-page-check: ${MARKERS_FILE.join('/')} names no ELITE_MARKER or no ELITE_FORMS as this check reads them`); process.exit(1); }

let failed = 0;
const say = (ok, words) => { if (!ok) failed += 1; console.log(`${ok ? 'PASS' : 'FAIL'}  ${words}`); };
const end = () => { console.log(`cued-page-check: ${failed === 0 ? 'PASS' : 'FAIL'}`); process.exit(failed === 0 ? 0 : 1); };

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
const faults = [];
const late = setTimeout(() => { say(false, `the check did not end inside its limit of ${LIMIT_MS} ms`); end(); }, LIMIT_MS);

try {
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  page.on('pageerror', (e) => faults.push(String(e.message ?? e).slice(0, 300)));
  await page.goto(`${site.url}?${new URLSearchParams({ mode: 'capture', window: name, scene: 'game' })}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.game));
  await page.evaluate(() => window.showcase.ready);
  const door = await page.evaluate(() => typeof window.game.edgeCues === 'function');
  say(door, `${name}: 1. the page has the door window.game.edgeCues${door ? '' : ' (no door edgeCues: nothing of the scene\'s cue or the app\'s arrows can be read on this page)'}`);
  if (door) {
    const seen = await page.evaluate(async ([start, seed, capRow, far, watch, forms, marker]) => {
      const g = window.game;
      const show = window.showcase;
      g.setGuideArrows(true);
      show.startRun({ ...start, keptAlive: true }, seed, capRow);
      const elites = () => (g.state()?.enemies ?? []).filter((e) => !e.gone && forms.includes(e.form));
      /** One step of the ride: a hand that stands open is answered by its first card; false where the ride cannot go on. */
      const stepOn = async () => {
        const now = show.clock();
        if (now === null || now.ended) return 'the ride ended';
        if (now.overlay !== null) {
          await g.draw();
          const card = g.controls().find((c) => c.enabled && c.id.startsWith('card:'));
          if (card === undefined) return `${now.overlay} stands open with no card to take`;
          g.pressControl(card.id);
        }
        show.advance(1);
        return null;
      };
      let rode = 0;
      for (; rode < far && elites().length === 0; rode++) {
        const stuck = await stepOn();
        if (stuck !== null) return { thrown: stuck, clock: show.clock() };
      }
      if (elites().length === 0) return { thrown: `no elite came in ${far} steps`, clock: show.clock() };
      const came = show.clock();
      const rows = [];
      let off = null;
      for (let n = 0; n < watch && elites().length > 0; n++) {
        if (n > 0) {
          const stuck = await stepOn();
          if (stuck !== null) return { thrown: stuck, clock: show.clock(), came, rows: rows.length };
        }
        const now = show.clock();
        if (now === null || now.ended) break;
        if (now.overlay !== null) continue;
        await g.draw();
        const state = g.state();
        const view = state.view;
        const half = 2;
        const stand = elites().map((e) => ({ id: e.id, form: e.form, out: Math.abs(e.pos.x - view.x) > view.w / half || Math.abs(e.pos.y - view.y) > view.h / half }));
        const cues = g.edgeCues();
        const arrows = cues.markers.filter((m) => m.startsWith(marker));
        rows.push({ step: now.step, screen: g.screen().id, stand, cued: cues.cued, arrows });
        // GUIDE ARROWS OFF, once, on the step the scene first names an elite that stands; then on again.
        if (off === null && cues.cued.some((id) => stand.some((e) => e.id === id))) {
          const read = () => { const c = g.edgeCues(); return { told: g.world().guideArrows, cued: c.cued, markers: c.markers, arrows: c.markers.filter((m) => m.startsWith(marker)).length }; };
          g.setGuideArrows(false);
          await g.draw();
          const darkFirst = read();
          await g.draw();
          const dark = read();
          g.setGuideArrows(true);
          await g.draw();
          const litFirst = read();
          await g.draw();
          off = { step: now.step, named: cues.cued, stand: stand.length, dark, lit: read(), first: { dark: darkFirst, lit: litFirst } };
        }
      }
      return { came, rode, rows, off, left: show.clock() };
    }, [ride.start, seed, ride.capRow, FAR, WATCH, ELITE_FORMS, ELITE_MARKER]);

    say(seen.thrown === undefined, `${name}: 2. an elite comes inside ${FAR} steps and the ride goes on through the watch${seen.thrown === undefined ? `: he stands from step ${seen.came.step} (tick ${seen.came.tick}); ${seen.rows.length} steps watched, to step ${seen.left?.step ?? 'none'}` : `: ${seen.thrown} (${JSON.stringify(seen).slice(0, 300)})`}`);
    if (seen.thrown === undefined) {
      const rows = seen.rows;
      const named = (row) => row.cued.filter((id) => row.stand.some((e) => e.id === id));
      const withCue = rows.filter((row) => named(row).length > 0);
      const withArrow = rows.filter((row) => row.arrows.length > 0);
      const withNone = rows.filter((row) => named(row).length === 0 && row.arrows.length === 0);
      const brief = (row) => JSON.stringify({ step: row.step, screen: row.screen, stand: row.stand, cued: row.cued, arrows: row.arrows });
      console.log(`MEASURE  ${name}, seed ${seed}: ${rows.length} watched steps (${rows[0]?.step ?? 'none'} to ${rows.at(-1)?.step ?? 'none'}); the scene's cue on ${withCue.length}${withCue.length > 0 ? ` (steps ${withCue[0].step} to ${withCue.at(-1).step})` : ''}, the app's arrow on ${withArrow.length}${withArrow.length > 0 ? ` (steps ${withArrow[0].step} to ${withArrow.at(-1).step})` : ''}, neither on ${withNone.length}; elites that stood: ${[...new Set(rows.flatMap((row) => row.stand.map((e) => `${e.id} (${e.form})`)))].join(', ')}`);
      say(withCue.length > 0, `${name}: 3. the scene's side is seen: on ${withCue.length} of ${rows.length} watched steps the level's own scene names an elite that stands`);
      const strangers = rows.filter((row) => named(row).length !== row.cued.length);
      say(strangers.length === 0, `${name}: 4. everybody the scene names is an elite that stands${strangers.length === 0 ? '' : `: not so on ${strangers.length} steps, the first ${brief(strangers[0])}`}`);
      const twice = rows.filter((row) => row.arrows.length > row.stand.length - named(row).length);
      say(twice.length === 0, `${name}: 5. one cue: on no watched step more arrows of the app than elites the scene does not name${twice.length === 0 ? '' : `: not so on ${twice.length} steps, the first ${brief(twice[0])}`}`);
      const bare = rows.filter((row) => row.arrows.length < row.stand.filter((e) => e.out && !row.cued.includes(e.id)).length);
      say(bare.length === 0, `${name}: 6. never none: every elite out of the view is named by the scene or has an arrow of the app${bare.length === 0 ? '' : `: not so on ${bare.length} steps, the first ${brief(bare[0])}`}`);
      const off = seen.off;
      const offHolds = off !== null && off.dark.told === false && off.dark.cued.length === 0 && off.dark.markers.length === 0
        && off.lit.told === true && off.named.every((id) => off.lit.cued.includes(id)) && off.lit.arrows <= off.stand - off.named.length;
      say(offHolds, `${name}: 7. Guide arrows off on the step the scene first names him, at the second drawing after the change: told off, nobody named, no gold marker; on again: told on, named again, no arrow of the app on him: ${JSON.stringify(off === null ? null : { step: off.step, named: off.named, stand: off.stand, dark: off.dark, lit: off.lit })}`);
      if (off !== null) console.log(`SAID  ${name}: the first drawing after each change, laid before the scene is told, held by no line: ${JSON.stringify(off.first)}`);
    }
  }
  say(faults.length === 0, `${name}: 8. the page threw nothing${faults.length === 0 ? '' : `: ${faults.join(' | ')}`}`);
  await context.close();
} catch (e) {
  say(false, `the check threw: ${String(e?.message ?? e).slice(0, 400)}`);
} finally {
  clearTimeout(late);
  await browser.close();
  await site.close();
}
end();
