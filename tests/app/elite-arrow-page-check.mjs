// node tests/app/elite-arrow-page-check.mjs [--window=<name>] [--seed=<n>] [--refuse]
// THE BUILT PAGE'S MARKER FOR AN ELITE OFF THE WINDOW IS THE KIT'S PICTURE, NOT THE STAND-IN (the seam of the
// keeper's row O2375; the app builder's YES of Dec 10, 2026, 6:47 AM MT: "a test that the built page's marker
// for an elite off the window names the kit's picture icon.guide_arrow.elite and not the stand-in").
//
// THE PLAN'S AND THE LEAD'S LINES:
//   game-plan/ENEMIES-elites.md l.18: "a gold edge arrow ... never danger crimson".
//   game-plan/LEAD-RULINGS.md l.96, LR70: "The elite's edge arrow is the same gold".
//   game-plan/GAME-PLAN-settings.md l.39, `offscreen_arrows`: "edge arrows for off-screen chests and elites".
//   The lead's order sa22 (1) of Dec 9, 2026, 3:17 PM MT, the look sample's line hud.160: "the elites marker is
//     that gold arrow alone, no box, dimmer than a threat chevron" (as src/ui/edge-marker.ts quotes it).
//
// THE SEAM: tests/ui/elite-arrow.test.ts holds the marker under Node, where the test itself answers the
// question "does the kit hold the picture" (`cut`) and composes with the register read from the tree. On the
// page the question is the page's own (src/app/game.ts, `cut`: the register as it was built into the site), the
// picture is a file the page asks the built site for, and a picture that does not come "stays its stand-in"
// (src/ui/paint.ts, `Kit.faults`). Where the page's answer is no, src/ui/edge-marker.ts `eliteLook` lays THE
// STAND-IN: the boss's marker's backing and arrow at the composer's dim. tests/app/cued-page-check.mjs reads
// the markers' names alone, and the name is the same for the picture and for the stand-in.
//
// THE ROAD: as tests/app/cued-page-check.mjs rides (the capture mode's own page, scene=game, a ride from a
// stored ride's start, kept alive, no steering, the first card at each hand, Guide arrows on) to the first step
// the scene names an elite that stands. In that ride the app lays no arrow of its own while the watch lasts (the
// scene cues his coming, and then he is in view: MEASURED Dec 10, 2026, 7:10:58 to 7:13:44 AM MT, cued-page-
// check on wide, seed 1: "the scene's cue on 61, the app's arrow on 0, neither on 218" of 279 watched steps).
// The one drawing on which the page lays ITS OWN marker on him is the first after the Guide arrows are turned
// off and on again (cued-page-check's THE SECOND DRAWING: the scene takes the word at the next drawing, so the
// first is laid before the scene names him again; it prints that drawing and holds it by no line). That
// drawing is read here: no step is made, the elite stands off the window, and the marker is the page's.
//
// THE PROOF HOLDS WHEN:
//   1. THE BUILT SITE HOLDS THE PICTURE: the register of the built site has the row of the piece and the row's
//      file stands in the built site;
//   2. the page has the doors read here (`edgeCues`, `drawn`, `standIns`);
//   3. an elite comes inside the check's patience and the scene names him inside the watch;
//   4. THE APP'S MARKER IS LAID: on the first drawing after the Guide arrows are on again the page lays at
//      least one marker of an elite (without it nothing below can be read: the check fails by this line);
//   5. THE KIT'S PICTURE, NOT THE STAND-IN: on that drawing the pieces of the kit's part the page composed are
//      as many as its markers of elites, and each is drawn at all (the gold arrow's form holds the part once;
//      the stand-in holds it not at all);
//   6. THE PICTURE CAME: the page asked the built site for the row's file, every answer was good, and no
//      stand-in of the page's own list names the file;
//   7. the page threw nothing.
// SAID AND HELD BY NO LINE: the strength each piece is drawn at and its place down the canvas.
//
// THE CONTROL (--refuse): the built site's answer for the row's file is refused on the way to the page. The
// check must then FAIL by line 6 and by no other: it shows that line 6 reads the page and not the tree.
// Line 5 has no control by a word of this check: it fails only on a page built with a register that lacks the
// row (the builder built one so, once, and wrote what it read in his mail; nothing of it is kept).
//
// THE VIEW: the ride is ridden at the view the page begins with (src/data/settings.json `field_zoom_start`);
// nothing here names a size of the view, and the check is the same at each (the builder ran it at both).
//
// PICKS of this check (its own, no number of the game):
// - PICK (game-plan/GAME-PLAN-settings.md l.39 names no window): ONE window where none is named, `wide`;
//   another by --window. To undo: name each window of config in a loop.
// - PICK (game-plan/ENEMIES-behaviours.md l.676 to l.684, the elites' slots, name no ride to watch one on): the
//   ride of cued-page-check (the stored ride REPLAY's start, kept alive, the seed SEED), and the first elite
//   the scene names. To undo: another stored ride's name, another seed by --seed.
// - PICK (the plan names no moment at which the app's own arrow must be read): the first drawing after the
//   Guide arrows are turned off and on again, for the reason under THE ROAD. A ride in which an elite stands
//   off the window uncued by the scene would be the plainer road; none is known to this check.
// Last line: `elite-arrow-page-check: PASS` or `elite-arrow-page-check: FAIL`; exit code 0 only on PASS.
// No number of the game is typed: the marker's name, the piece's name and the elite's forms are read from the
// app's own file (src/ui/edge-marker.ts), the register's place from src/ui/kit-register.ts, the row's file
// from the built register.
import { existsSync, readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

/** The time limit of this check, in the machine's milliseconds: it rides the real loop on a page (the lead's rule of Dec 4, 2026: at least 240,000 for a ride of the real loop). No number of the game. */
const LIMIT_MS = 480_000;
/** The stored ride whose start the ride is begun from, and the seed where none is named (the check's own, as cued-page-check's). */
const REPLAY = 'la1-1-all-seed-0';
const SEED = 1;
/** The check's own patience (no number of the game): the steps it rides for a first elite, and the steps it watches for the scene to name him. */
const FAR = 20_000;
const WATCH = 300;
const WINDOW = 'wide';
/** The app's own words, read from its files. */
const MARKERS_FILE = ['src', 'ui', 'edge-marker.ts'];
const REGISTER_SOURCE = ['src', 'ui', 'kit-register.ts'];
/** The folder of the tree the built site is copied from, and the built site's (vite's own names; the register's place is read under the first). */
const PUBLIC = 'public/';
const BUILT = 'dist';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const name = arg('window') ?? WINDOW;
const seed = arg('seed') === null ? SEED : Number(arg('seed'));
const refuse = process.argv.includes('--refuse');
const size = config().windows[name];
if (typeof size !== 'object' || size === null) { console.error(`elite-arrow-page-check: no window ${name}`); process.exit(1); }
const ride = JSON.parse(readFileSync(at('replays', `${REPLAY}.json`), 'utf8'));
const markersText = readFileSync(at(...MARKERS_FILE), 'utf8');
const ELITE_MARKER = /export const ELITE_MARKER = '([^']+)';/.exec(markersText)?.[1] ?? null;
const ELITE_PIECE = /export const ELITE_PIECE = '([^']+)';/.exec(markersText)?.[1] ?? null;
const ELITE_FORMS = /const ELITE_FORMS: readonly string\[\] = \[([^\]]+)\];/.exec(markersText)?.[1].split(',').map((w) => w.trim().replace(/^'|'$/g, '')) ?? null;
if (ELITE_MARKER === null || ELITE_PIECE === null || ELITE_FORMS === null) { console.error(`elite-arrow-page-check: ${MARKERS_FILE.join('/')} names no ELITE_MARKER, no ELITE_PIECE or no ELITE_FORMS as this check reads them`); process.exit(1); }
const REGISTER_FILE = /export const REGISTER_FILE = '([^']+)';/.exec(readFileSync(at(...REGISTER_SOURCE), 'utf8'))?.[1] ?? null;
if (REGISTER_FILE === null || !REGISTER_FILE.startsWith(PUBLIC)) { console.error(`elite-arrow-page-check: ${REGISTER_SOURCE.join('/')} names no REGISTER_FILE under ${PUBLIC} as this check reads it`); process.exit(1); }

let failed = 0;
const say = (ok, words) => { if (!ok) failed += 1; console.log(`${ok ? 'PASS' : 'FAIL'}  ${words}`); };
const end = () => { console.log(`elite-arrow-page-check: ${failed === 0 ? 'PASS' : 'FAIL'}`); process.exit(failed === 0 ? 0 : 1); };

ensureBuilt();
// The register as the site was built with it, and the row's file beside it (the row names its file from the folder over the register's own).
const builtRegister = REGISTER_FILE.slice(PUBLIC.length).split('/');
const registerAt = at(BUILT, ...builtRegister);
const row = existsSync(registerAt) ? JSON.parse(readFileSync(registerAt, 'utf8')).parts?.[ELITE_PIECE] ?? null : null;
const rowFile = typeof row?.file === 'string' ? row.file : null;
const fileAt = rowFile === null ? null : at(BUILT, ...builtRegister.slice(0, -2), ...rowFile.split('/'));
const fileStands = fileAt !== null && existsSync(fileAt);
say(fileStands, `${name}: 1. the built site holds the picture: ${builtRegister.join('/')} of ${BUILT}/ ${row === null ? `has no row ${ELITE_PIECE}` : `has the row ${ELITE_PIECE}, its file ${rowFile}${fileStands ? ' stands in the built site' : ' is not in the built site'}`}`);

const site = await serveDist();
const { browser } = await launch({});
const faults = [];
const late = setTimeout(() => { say(false, `the check did not end inside its limit of ${LIMIT_MS} ms`); end(); }, LIMIT_MS);

try {
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  page.on('pageerror', (e) => faults.push(String(e.message ?? e).slice(0, 300)));
  // The page's asks for the row's file, each with its answer (a refused one has none).
  const asks = [];
  const isFile = (url) => rowFile !== null && new URL(url).pathname.endsWith(`/${rowFile}`);
  page.on('response', (r) => { if (isFile(r.url())) asks.push(r.status()); });
  page.on('requestfailed', (r) => { if (isFile(r.url())) asks.push('refused'); });
  if (refuse && rowFile !== null) await page.route((url) => isFile(String(url)), (route) => route.abort());
  await page.goto(`${site.url}?${new URLSearchParams({ mode: 'capture', window: name, scene: 'game' })}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.game));
  await page.evaluate(() => window.showcase.ready);
  const doors = await page.evaluate(() => ['edgeCues', 'drawn', 'standIns'].filter((door) => typeof window.game[door] !== 'function'));
  say(doors.length === 0, `${name}: 2. the page has the doors window.game.edgeCues, drawn and standIns${doors.length === 0 ? '' : ` (it lacks ${doors.join(', ')}: nothing of the marker can be read on this page)`}`);
  if (doors.length === 0) {
    const seen = await page.evaluate(async ([start, seed, capRow, far, watch, forms, marker, piece]) => {
      const g = window.game;
      const show = window.showcase;
      g.setGuideArrows(true);
      show.startRun({ ...start, keptAlive: true }, seed, capRow);
      const elites = () => (g.state()?.enemies ?? []).filter((e) => !e.gone && forms.includes(e.form));
      /** One step of the ride: a hand that stands open is answered by its first card; a word where the ride cannot go on. */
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
      const read = () => {
        const cues = g.edgeCues();
        const state = g.state();
        const view = state.view;
        const half = 2;
        return {
          told: g.world().guideArrows,
          cued: cues.cued,
          markers: cues.markers,
          arrows: cues.markers.filter((m) => m.startsWith(marker)),
          pieces: g.drawn(piece),
          stand: elites().map((e) => ({ id: e.id, form: e.form, out: Math.abs(e.pos.x - view.x) > view.w / half || Math.abs(e.pos.y - view.y) > view.h / half })),
        };
      };
      for (let n = 0; n < watch && elites().length > 0; n++) {
        if (n > 0) {
          const stuck = await stepOn();
          if (stuck !== null) return { thrown: stuck, clock: show.clock(), came };
        }
        const now = show.clock();
        if (now === null || now.ended) break;
        if (now.overlay !== null) continue;
        await g.draw();
        const before = read();
        if (!before.cued.some((id) => before.stand.some((e) => e.id === id))) continue;
        // The scene names an elite that stands: the Guide arrows off (two drawings: the scene has the word from
        // the second), then on, and the FIRST drawing after it is the page's own marker on him.
        g.setGuideArrows(false);
        await g.draw();
        await g.draw();
        const dark = read();
        g.setGuideArrows(true);
        await g.draw();
        const first = read();
        await g.draw();
        const second = read();
        return { came, rode, step: now.step, screen: g.screen().id, before, dark, first, second, kit: g.standIns().screens };
      }
      return { thrown: `the scene named no elite that stands in ${watch} watched steps`, clock: show.clock(), came };
    }, [ride.start, seed, ride.capRow, FAR, WATCH, ELITE_FORMS, ELITE_MARKER, ELITE_PIECE]);

    say(seen.thrown === undefined, `${name}: 3. an elite comes inside ${FAR} steps and the scene names him inside ${WATCH} watched steps${seen.thrown === undefined ? `: he stands from step ${seen.came.step}, named at step ${seen.step} (${JSON.stringify(seen.before.stand)})` : `: ${seen.thrown} (${JSON.stringify(seen.clock)})`}`);
    if (seen.thrown === undefined) {
      const first = seen.first;
      say(first.arrows.length > 0, `${name}: 4. the app's marker is laid: on the first drawing after the Guide arrows are on again (step ${seen.step}, ${seen.screen}) the page lays ${first.arrows.length} marker${first.arrows.length === 1 ? '' : 's'} of an elite (${JSON.stringify(first.arrows)}; the scene names ${JSON.stringify(first.cued)}, told ${first.told})${first.arrows.length > 0 ? '' : ': the road of this check is gone, nothing of the marker can be read'}`);
      if (first.arrows.length > 0) {
        const drawnAtAll = first.pieces.filter((p) => p.alpha > 0);
        say(first.pieces.length === first.arrows.length && drawnAtAll.length === first.pieces.length, `${name}: 5. the kit's picture, not the stand-in: the page composed ${first.pieces.length} piece${first.pieces.length === 1 ? '' : 's'} of ${ELITE_PIECE} for its ${first.arrows.length} marker${first.arrows.length === 1 ? '' : 's'} of an elite, ${drawnAtAll.length} drawn at all${first.pieces.length === 0 ? ' (the marker is the stand-in: the page answers that the kit holds no such picture, or was given no height of the chest\'s marker)' : ''}`);
        console.log(`SAID  ${name}: the pieces as composed, held by no line: ${JSON.stringify(first.pieces)}; with the Guide arrows off ${seen.dark.pieces.length} piece(s) and ${seen.dark.markers.length} marker(s); on the second drawing after on ${seen.second.pieces.length} piece(s), ${seen.second.arrows.length} marker(s) of an elite, the scene names ${JSON.stringify(seen.second.cued)}`);
      }
      const named = rowFile === null ? [] : seen.kit.filter((r) => JSON.stringify(r).includes(rowFile));
      const good = asks.filter((a) => typeof a === 'number' && a >= 200 && a < 300);
      say(asks.length > 0 && good.length === asks.length && named.length === 0, `${name}: 6. the picture came: the page asked the built site for ${rowFile ?? 'the row\'s file (the register names none)'} ${asks.length} time${asks.length === 1 ? '' : 's'} (${asks.join(', ') || 'never'}); ${named.length === 0 ? 'no stand-in of the page\'s list names the file' : `the page's list of stand-ins names it: ${named.map((r) => r.id).join(', ')}`}${refuse ? ' [THE CONTROL: the file was refused on the way; this line must fail]' : ''}`);
    }
  }
  say(faults.length === 0, `${name}: 7. the page threw nothing${faults.length === 0 ? '' : `: ${faults.join(' | ')}`}`);
  await context.close();
} catch (e) {
  say(false, `the check threw: ${String(e?.message ?? e).slice(0, 400)}`);
} finally {
  clearTimeout(late);
  await browser.close();
  await site.close();
}
end();
