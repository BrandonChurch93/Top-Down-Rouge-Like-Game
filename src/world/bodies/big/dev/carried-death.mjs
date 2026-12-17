// THE SKULL-BANNER WARCHIEF KILLED WITH THE STANDARD IN HIS HANDS, key by key (the row O1729 of work/OWED.md;
// ../standard.ts, standardFrozen; ../carried.ts, layCarried, THE FREEZE): what the game's two painters lay, his
// and his standard's, from the last tick he lives to the end of his fall, the two alone on the strips' flat ground.
//   node src/world/bodies/big/dev/carried-death.mjs --card "<name>" --facts out/work/giants/part/FACTS-part.json
//   --card "<name>"   the card that holds the standard, by the name the page's moments say it (`<name>, tell 1`);
//                     without it the names are printed
//   --facts <file>    a FACTS file of part-ride.mjs: the pixels a L are its window's width over the width of the
//                     rules' view in its first row of the fight (what that window draws a L while he fights)
//   --zoom 2          each pixel that many times (2 where none is given)
//   --out out/work/giants/carried-death   another folder under out/ for what it writes
//   --bare            his dead item as a scene before the head 441f48b3 lays it: no word of his last state
//                     (without it: `diedIn`, the card and the state's two ticks, as that head's layDead lays them)
// A ROW A KEY of the card's tell and strike that is painted with the standard in his fist (../carried.ts, FIST).
// Its cells: (1) alive in that key, the part's item saying 'held'; (2) the tick he dies, the hit told on it
// (his item carries the flash); (3) the last tick of the hitstop, no flash; then each key of his fall at the
// middle of its time and the fade at its middle (the page's own moments of his death, moved to the tick he
// died). In every cell the part's own line is handed its item first and he after it, as the scene lists them
// (dev.ts, StripMoment.part), the dead part still saying 'held' (src/scenes/level/model.ts, layDead), and his
// dead item saying the word of the state the row's key is of (`diedIn`), with its card and its two ticks.
// NO CLAIM OF WHAT THE GAME SHOWS AT PLAY: no scene, no rules, no camera (the scene zooms on a boss's death),
// no floor, no knight. It plays no replay. It writes carried-death.png and FACTS-carried-death.json (what the
// sink was handed, cell by cell, and where). No number of the game is typed.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { standingPacks } from './standing.mjs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/carried-death';
const CARD = typeof a.card === 'string' ? a.card : '';
const ZOOM = a.zoom !== undefined ? Number(a.zoom) : 2;
const BARE = Boolean(a.bare);
const PAGE = '/src/world/bodies/big/dev/index.html';
/** The ground of the strips, as still.mjs has it. */
const GROUND = 0x626e24;
/** The word of a part its boss holds (src/contracts/world.ts, WorldItem.stand; src/sim/boss/warlord.ts, sayStand). */
const HELD = 'held';
const PART = 'body-la1-skull-banner-warchief';
const look = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts[PART]?.look;
if (!look) throw new Error(`keys.json holds no part ${PART}`);
const facts = typeof a.facts === 'string' ? JSON.parse(readFileSync(at(a.facts), 'utf8')) : null;
const PX = facts ? cfg.windows[facts.window].width / facts.rows[0].view.w : NaN;

const server = await createServer({
  configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/big/dev/index.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const { width, height } = cfg.windows.wide;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.bigDev), null, { timeout: 120000 });
  await page.evaluate(([u, standing]) => window.bigDev.load(u, [], standing), ['/assets/', standingPacks(at('public/assets'))]);
  await page.evaluate(([id]) => window.bigDev.pick(id), [look]);
  const all = await page.evaluate(() => window.bigDev.moments());
  const fist = Object.keys((await server.ssrLoadModule('/src/world/bodies/big/carried.ts')).FIST);
  // the keys of the card that hold the standard: the page's moments of its tell and strike, drawn once to read the key each names
  const of = all.filter((m) => CARD !== '' && (m.label.startsWith(`${CARD}, tell `) || m.label.startsWith(`${CARD}, strike `)));
  // his death as the page's moments say it: every key at the middle of its time, then the fade, from the tick `deadAt`
  const death = all.filter((m) => m.at.deadAt !== undefined);
  if (of.length === 0 || death.length < 3 || !(PX > 0)) {
    console.log(`carried death: name the card and a FACTS file of part-ride.mjs. The page's moments: ${all.map((m) => m.label).join('; ')}`);
    failed = true;
  } else {
    const named = await page.evaluate(([m, px, g, n]) => window.bigDev.strip(m, px, 1, g, n), [of, PX, GROUND, of.length]);
    const keyOf = (cell) => String(cell.find((name) => name.startsWith(`${PART}/`) && !name.includes('/edge-'))).slice(PART.length + 1);
    const held = of.filter((_, k) => fist.includes(keyOf(named.cells[k])));
    if (held.length === 0) throw new Error(`No key of "${CARD}" is painted with the standard in his fist (../carried.ts, FIST): ${named.cells.map(keyOf).join(', ')}`);
    // the ticks of his death, off the page's own moments: a key lasts the step between two of them, the hitstop is what stands before the first
    const from = death[0].at.deadAt, every = death[1].now - death[0].now, hitstop = Math.round(death[0].now - from - every / 2);
    if (!(hitstop >= 1)) throw new Error(`The page's moments of his death say no hitstop (${hitstop})`);
    const list = held.flatMap((m) => {
      const lived = Math.floor(m.now), died = lived + 1;
      // held since the page's own first tick of a card (the tick its moments count from)
      const part = { stand: { how: HELD, since: from }, deadAt: died };
      // the word of his last state, as the scene's head lays it on the dead item of a fight's body (the moment's own state, card and ticks)
      const said = BARE || m.at.state === undefined ? {} : { diedIn: m.at.state, card: m.at.card, stateSince: m.at.stateSince, until: m.at.until };
      const dead = { deadAt: died, hitAt: died, ...said };
      return [
        { ...m, now: lived, part: { stand: part.stand }, label: `${m.label}: ALIVE, the tick before` },
        { at: dead, now: died, flash: true, part, label: `${m.label}: the tick he dies, the hit told` },
        { at: dead, now: died + hitstop - 1, part, label: `${m.label}: the hitstop's last tick` },
        ...death.map((d) => ({ at: dead, now: died + (d.now - from), part, label: `${m.label}: ${d.label}` })),
      ];
    });
    const perRow = list.length / held.length;
    const s = await page.evaluate(([m, px, z, g, n]) => window.bigDev.strip(m, px, z, g, n), [list, PX, ZOOM, GROUND, perRow]);
    const bytes = pngBytes(s.url);
    writeFileSync(at(`${OUT}/carried-death.png`), bytes);
    writeFileSync(at(`${OUT}/FACTS-carried-death.json`), JSON.stringify({ browser: version, drawing, pack: 'public/assets', body: look, part: PART, card: CARD, word: BARE ? 'none' : 'diedIn', facts: a.facts, window: facts.window, pxPerL: PX, zoom: ZOOM, hitstop, width: s.width, height: s.height, cellW: s.cellW, cellH: s.cellH, perRow, labels: list.map((m) => m.label), now: list.map((m) => m.now), cells: s.cells, places: s.places, sha256: createHash('sha256').update(bytes).digest('hex') }, null, 1) + '\n');
    console.log(`carried death: ${OUT}/carried-death.png  ${s.width}x${s.height}  ${look}, ${CARD}; ${held.length} keys that hold it by ${perRow} cells; hitstop ${hitstop} ticks; ${PX} px a L`);
    for (let i = 0; i < list.length; i++) console.log(`  ${list[i].label}: ${s.cells[i].join(' | ')}`);
  }
  if (errors.length > 0) { failed = true; console.error(`carried death: the page said: ${errors.join(' | ')}`); }
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
