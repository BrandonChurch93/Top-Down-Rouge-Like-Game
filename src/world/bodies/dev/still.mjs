// The stills, the strips and the clip of the painted bodies, from their dev page (dev/index.html).
//   node src/world/bodies/dev/still.mjs                the packs made of assets-src/ into out/work/bodies/pack/, then a run
//                                                      of the real rules ridden by the page's own rider to a second of the clock, in
//                                                      the four windows: a still with no painter, one with the painted bodies
//                                                      (PAINTED of src/world/bodies/index.ts) as the rules say them today
//                                                      (they move), one with the page's attack on them, one bare (no
//                                                      outline pair, for LR323's proof); and the strips of each body
//                                                      and of its elite alone at the window's size
//   --windows wide,ipad   only the windows named     --seed 2   another seed (1 where none is given)     --at 60   another second
//   --out out/work/x      another folder under out/ for what it writes
//   --packed              the packs under <out>/pack are of this tree already: the packer is not run again (a second run of one tree)
//   --row computer        the run in that cap row and not in the window's own (dev/rows.mjs: the wide window rides
//                         computer, the iPad ipad, both phones phone, as the game's own run does): a control
//   --probe 30,45,60      only says, for each second named, how many of each painted body stand in the view, which way
//                         they move and how many elites are in the view
//   --death 200            instead of the stills: ride to that second, then on to the first painted body that lies
//                          dying well inside the view, and take its three keys as they play in the level, the
//                          painter on, and the first of them with the painter off (death-<window>-<n>.png, DEATH.json)
//   --part body-x-elite    with --death: only a death of that part (an elite's: one still a key, at the key's middle)
//   --within 300           with --death: how many seconds past that second a death is waited for (90 where none is given)
//   --act 200              instead of the stills: ride to that second, then on to the first painted body that plays its
//                          attack card whole well inside the view, as the rules say it (Enemy.act): the tell, the
//                          strike and the recovery of each cut; then the same run again from its start (the rules are
//                          seeded) with a still at the middle and the last tick of each tell, the first tick and
//                          the middle of each strike and the middle of each recovery, the painter on, and the
//                          first of them with the painter off (act-<window>-<n>-<state>.png, ACT.json)
//   --join                 with --act: also the last tick of the strike and the first of the recovery (the join of two clips)
//   --cuts 2               with --act: how many cuts the card must play (1 where none is given; a pair's is 2)
//   --part, --within       with --act as with --death
//   --meet                 the page's rider rides towards an elite of a painted body once one lives, and stands still
//                          while it attacks (else he rides his slow round, and no elite of LA1.1 catches him); the run is
//                          then started with the contract's test switch keptAlive (RunStart, R11): he does not die
//                          and, while no painted elite lives and a fight's ring holds a giant or a boss, he rides at
//                          it, so that the fight is won and the level goes on to its later elites
//   --cross                as --meet, and with the elite of --part he stands through its tell, rides off along the
//                          line from it through its strike and stands through its recovery, so that a pair that is
//                          cut in twice finds him in range for its second cut (ENEMIES-behaviours.md l.141, l.147)
//   --rim <folder>         instead of the stills: each elite alone at the window's px a L, its rim as built and as the page
//                          lays it at --thin <gold px>,<dark px> (the lead's mail of Dec 4, 2026, 3:36 AM MT, 3), on the
//                          page's flat ground and on the floors of <folder>/floors.json (body-common/rim-proof.py
//                          makes them); the veteran's ring too; RIM.json says each strip
//   --ring                 with --rim: on the floors the veteran's ring as built beside the letter's (laid by the page), and
//                          where <folder>/floors.json names `<window>@zoom`, the veteran at the px a L of a ring's zoom
//   --floor                instead of the stills: the game's own window at the run's first tick, a window a file (FLOOR.json)
//   --floor painted        the same with the game's own painted floor named too (bodiesDev.floorOn: `paintFloors` of
//                          src/world/floors, as the app's install names it): floor-painted-<window>.png, FLOOR-PAINTED.json
//   --frozen 100           instead of the stills: the run from its start with the starter that chills (--starter, the
//                          Longbow where none is given), the page's rider kept alive (--meet: the meeting rider); ride to that second, then on to
//                          the first painted body the rules hold frozen well inside the view: a still with the painter on
//                          (the ice block) and one with it off (frozen-<window>-<on|off>.png); and the strips of each
//                          body alone: walking, frozen, frozen and hit, a hit under each word of `flashing`
//                          (strip-<window>-<short>-ice-<zoom>x.png), and each elite as a veteran with the ring as the
//                          window hands itself after BUILD-31 8 (a) and by the width alone (…-ring-<ruled|letter>-…);
//                          FROZEN.json
//   --play <folder>        instead of the stills: the body of --part alone at the window's px a L, a still a moment, as its
//                          painter plays its clips by the tick: the walk (one turn and its first key again), its first
//                          card whole (tell, strike, recovery, with the last two ticks of the tell and the first two of
//                          the strike), its death, a hit, its arrival and its idle; each on the page's flat ground with
//                          no shadow (for the measure of the body's own height above its feet) and on each floor of
//                          <folder>/floors.json (play-<window>-<clip>-<nn>-<ground>.png, PLAY.json)
//                          PLAY.json says of each still `headShiftL`: how far the painter laid a head of its own
//                          layer from its place in its key (null: the key drawn whole)
//   --every 3              with --play: a still every that many ticks (3 where none is given)
//   --level LA1.2          the stills, --probe, --act and --death in that level and not in the first ride's (a body the
//                          roster first sends later: the Ogre-Knight at Level 2)
//   --tell                 with --play: the card's stills stop at the release (a part with no key of the strike)
//   --cell 2.4             with --play: the least width of a still in L (a strike that reaches past the page's cell)
//   --clips walk,idle      with --play: only those of its clips (walk, card, death, hit, arrival, idle); all where none
//   --way down             with --play: the walk's and the burst's stills are of a body that goes that way (down, level or
//                          up: the item's `moveAngle` a quarter turn down the screen, none, a quarter turn up; src/world/bodies/big/way.ts);
//                          where none is given the item says no way, as a proof's still did before the way was told
//   --tick walk,burst      with --play: those clips are stilled at every tick; `burst` is the clip of a body that bursts (its walk at the burst gait's rate)
//                          is given. For a part whose other clips are not cut yet (an elite's first sheet of the walk)
//   --clip 5              also the frames of that many seconds at the wide window, Hook on (out/work/bodies/clip/)
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// Everything goes to out/work/bodies/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const STILL_KIND = 'png';
const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`bodies still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
const clipS = typeof a.clip === 'string' ? Number(a.clip) : 0;
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies';
/** --meet: the meeting rider, in a run started with the contract's test switch `keptAlive` (he rides into the swarm). */
const CROSS = a.cross !== undefined;
const MEET = a.meet !== undefined || CROSS;
const RIDER = CROSS ? 'cross' : MEET ? 'meet' : 'round';
/** --level LA1.2: another level than the first ride's (dev.ts, startRun: RunStart.level), where a body is first met later. */
const LEVEL = typeof a.level === 'string' ? a.level : null;
if (CROSS && typeof a.part !== 'string') throw new Error('--cross needs --part: the elite whose lane is crossed');
const PAGE = '/src/world/bodies/dev/index.html';
/** The ground of the strips: the page's own flat colour (proof.py takes it as the median of FX7-1's grass). */
const GROUND = typeof a.ground === 'string' ? parseInt(a.ground, 16) : 0x626e24;

// The packs: the sheets' packer (pipeline/art/pack.mjs, /root/sheets_builder's), told to write under out/work/.
const PACKER = 'pipeline/art/pack.mjs';
if (!existsSync(at(PACKER))) { console.error(`bodies still: ${PACKER} is not in this tree yet (it is on agent/world-sheets); the stills need the packs it makes`); process.exit(1); }
// --packed: the packs under <out>/pack are of this tree already (a run before this one made them): the packer is not run again
if (a.packed !== undefined && !existsSync(at(`${OUT}/pack/la1/pack.json`))) { console.error(`bodies still: --packed, and there is no pack under ${OUT}/pack`); process.exit(1); }
const packed = a.packed !== undefined ? { status: 0, stdout: `pack: --packed, the packs of ${OUT}/pack as they lie\n`, stderr: '' } : spawnSync(process.execPath, [at(PACKER), '--src', 'assets-src', '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(packed.stdout);
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
const deaths = [];
const acts = [];
const frozen = [];
const rims = [];
const plays = [];
const floorStills = [];
const floorOver = [];
const probes = [];
const save = (file, url) => { const bytes = pngBytes(url); writeFileSync(at(file), bytes); return createHash('sha256').update(bytes).digest('hex'); };

try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    // the cap row of the window, as the game's own run rides it (rows.mjs; O535, the lead's yes of Dec 3, 5:49 PM MT)
    // --row computer: the control, the run in another row than the window's own (which rides moved by the row alone)
    const row = typeof a.row === 'string' ? a.row : pageRowOf(name);
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the bodies page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const loaded = await page.evaluate(() => window.bodiesDev.load());
    await page.evaluate(([s, m, k, p, row, lv]) => { window.bodiesDev.ride(m, p); window.bodiesDev.startRun(row, s, k, null, lv); }, [seed, RIDER, MEET, CROSS ? a.part : null, row, LEVEL]);
    if (typeof a.probe === 'string') {
      // which second shows the crowd: the boars in the view at each second named, and nothing else
      for (const sec of a.probe.split(',').map(Number)) {
        const p = await page.evaluate(([x]) => window.bodiesDev.rideTo(x), [sec]);
        probes.push({ window: name, asked: sec, clockS: p.clockS, tick: p.tick, end: p.end, enemies: p.enemies, elitesInView: p.elitesInView.length, pxPerL: p.pxPerL, basePxPerL: p.basePxPerL, zoom: p.zoom });
        console.log(`bodies still: ${name}: ${p.clockS.toFixed(0)} s (${p.end}): bodies ${p.enemies}; ${Object.entries(p.painted).map(([id, n]) => `${id} ${n.all}, in the view ${n.inView}`).join('; ')}; of those in the view ${p.heading.right} move to the right and ${p.heading.left} to the left; elites in the view ${p.elitesInView.length}; ${p.pxPerL.toFixed(2)} px a L, zoom ${p.zoom.toFixed(3)}`);
      }
      await context.close();
      continue;
    }
    if (a.floor !== undefined) {
      // The level's own floor: the game's own window at the run's first tick, painter on (land 1's ground as
      // the scene draws it), for the proofs that set a body on the floor of the built level (FLOOR.json).
      const painted = a.floor === 'painted';
      const cam = await page.evaluate((on) => { if (on) window.bodiesDev.floorOn(); const got = window.bodiesDev.rideTo(0); window.bodiesDev.paint('on'); return got; }, painted);
      const url = await page.evaluate(() => window.bodiesDev.png(0));
      // the level's solids of that tick, in L and in px of this still (the outline's judge marks the places the rules forbid)
      const solids = await page.evaluate(() => window.bodiesDev.solids());
      const file = `${OUT}/floor-${painted ? 'painted-' : ''}${name}.${STILL_KIND}`;
      floorStills.push({ file, window: name, width, height, capRow: row, tick: cam.tick, enemies: cam.enemies, pxPerL: cam.pxPerL, basePxPerL: cam.basePxPerL, zoom: cam.zoom, solids: solids.solids, solidsTick: solids.tick, sha256: save(file, url) });
      // THE SAME TICK WITH THE PICTURE'S VIEW OVER A SOLID (the lead, Dec 6, 2026, 1:59 AM MT): of each class of solid the
      // level holds, the one nearest the rider, uncleared, with the view's middle on its middle. The rules' state is not
      // moved (bodiesDev.viewOver shows a copy). The outline's judge walks every body round the solids of these stills;
      // the cuts and the whole floor's sweep stay on the still above. Listed apart (`over`), so no reader of `stills` moves.
      if (painted) {
        const near = {};
        const open = solids.solids.filter((o) => !o.cleared);
        const from = (o) => Math.hypot(o.px.x - solids.rider.px, o.px.y - solids.rider.py);
        for (const o of open) if (near[o.class] === undefined || from(o) < from(near[o.class]) || (from(o) === from(near[o.class]) && o.id < near[o.class].id)) near[o.class] = o;
        for (const cls of Object.keys(near).sort()) {
          const set = await page.evaluate((id) => window.bodiesDev.viewOver(id), near[cls].id);
          const url2 = await page.evaluate(() => window.bodiesDev.png(0));
          const there = await page.evaluate(() => window.bodiesDev.solids());
          const file2 = `${OUT}/floor-painted-${name}-over-${cls}.${STILL_KIND}`;
          floorOver.push({ file: file2, window: name, width, height, capRow: row, tick: there.tick, of: file, over: set, rider: there.rider, enemies: cam.enemies, pxPerL: there.pxPerL, zoom: cam.zoom, solids: there.solids, solidsTick: there.tick, sha256: save(file2, url2) });
          console.log(`bodies still: ${name}: the same tick with the view over ${cls} ${set.id}, ${set.fromRiderL.toFixed(2)} L from the rider, ${there.solids.filter((o) => Math.abs(o.px.x - width / 2) < width / 2 && Math.abs(o.px.y - height / 2) < height / 2).length} solids with their middle in the still`);
        }
        await page.evaluate(() => window.bodiesDev.viewOver(null));
      }
      console.log(`bodies still: ${name}: the level's floor at tick ${cam.tick}, ${cam.enemies} bodies, ${solids.solids.length} solids of the rules, ${cam.pxPerL.toFixed(2)} px a L, zoom ${cam.zoom}`);
      if (errors.length) { failed = true; console.error(`bodies still: errors of the page at ${name}: ${errors.join(' | ')}`); }
      await context.close();
      continue;
    }
    if (typeof a.play === 'string') {
      // The body of --part alone, a still a moment, as its painter plays its clips by the tick: on the flat
      // ground with no shadow (the measure) and on the floors named by --play <folder>/floors.json (the sheet).
      if (typeof a.part !== 'string') throw new Error('--play needs --part: the body that is played');
      const every = typeof a.every === 'string' ? Number(a.every) : 3;
      if (!(every >= 1)) throw new Error('--every needs a count of ticks of 1 or more');
      const floors = JSON.parse(readFileSync(at(`${a.play}/floors.json`), 'utf8'))[name] ?? {};
      const cam = await page.evaluate(() => window.bodiesDev.rideTo(0));
      const b = (await page.evaluate(() => window.bodiesDev.bodies)).find((x) => x.part === a.part);
      if (!b) throw new Error(`--play: "${a.part}" is no painted body`);
      const win = { widthPx: width, heightPx: height, capRow: row };
      // --tick walk,burst: those clips are stilled at every tick (a gait judged tick by tick; `card` for an attack
      // with a key that stands under --every ticks: the Boar Raider's strike-3, row O421), the others every --every
      const byTick = typeof a.tick === 'string' ? a.tick.split(',') : [];
      const steps = (total, clip) => { const e = byTick.includes(clip) ? 1 : every; return Array.from({ length: Math.ceil(total / e) }, (_, i) => i * e); };
      // --way: the way the walking body goes (the item's moveAngle, in radians as its angle is: 0 to the right, a quarter turn down)
      const WAYS = { down: Math.PI / 2, level: 0, up: -Math.PI / 2 };
      if (typeof a.way === 'string' && !(a.way in WAYS)) throw new Error(`--way: "${a.way}" is no way of --play (${Object.keys(WAYS).join(', ')})`);
      const goes = typeof a.way === 'string' ? { way: WAYS[a.way] } : {};
      const card = b.hook.tell + b.hook.strike + b.hook.recovery;
      const snap = [b.hook.tell - 2, b.hook.tell - 1, b.hook.tell, b.hook.tell + 1];
      const CLIPS = {
        walk: [...steps(b.clips.move, 'walk'), b.clips.move].map((t) => ({ walk: t, ...goes })),
        // a body that bursts (the Camp Looter's Sprint): its walk's keys at the burst gait's rate, one turn and its first key again
        ...(b.clips.burst > 0 ? { burst: [...steps(b.clips.burst, 'burst'), b.clips.burst].map((t) => ({ burst: t, ...goes })) } : {}),
        // --tell: the card's stills stop at the release (a body whose part holds no key of the strike: the Siege
        // Sapper, whose body is gone at the blast; tests/world/bodies/keys.test.ts, BLAST_OWED)
        card: [...new Set(a.tell === true ? [...steps(b.hook.tell, 'card'), b.hook.tell - 2, b.hook.tell - 1] : [...steps(card, 'card'), ...snap])].sort((x, y) => x - y).map((t) => ({ hook: t })),
        death: [...steps(b.clips.death, 'death'), b.clips.death - 1].map((t) => ({ death: t })),
        hit: steps(b.clips.hit, 'hit').map((t) => ({ hit: t })),
        arrival: steps(b.clips.arrival, 'arrival').map((t) => ({ arrival: t })),
        idle: steps(b.clips.idle, 'idle').map((t) => ({ idle: t })),
      };
      const GROUNDS = [['flat', null], ...Object.keys(floors).map((f) => [f, f])];
      if (typeof a.clips === 'string') {
        const asked = a.clips.split(',');
        for (const c of asked) if (!(c in CLIPS)) throw new Error(`--clips: "${c}" is no clip of --play (${Object.keys(CLIPS).join(', ')})`);
        for (const c of Object.keys(CLIPS)) if (!asked.includes(c)) delete CLIPS[c];
      }
      for (const [clip, moments] of Object.entries(CLIPS)) {
        for (const [k, m] of moments.entries()) {
          for (const [ground, floor] of GROUNDS) {
            const more = { ...(floor ? { floor: `data:image/png;base64,${readFileSync(at(floors[floor].file)).toString('base64')}` } : { noShadow: true }), ...(typeof a.cell === 'string' ? { cellWL: Number(a.cell) } : {}) };
            const st = await page.evaluate(([mo, px, g, part, w, mr]) => window.bodiesDev.strip([mo], px, 1, g, 1, part, false, w, mr), [m, cam.pxPerL, GROUND, a.part, win, more]);
            // an elite whose head travels is laid as two layers of the one key (nohead-<key>, head-<key>; the head's
            // may be the next key's, where it travels to): the key of the moment is the body's
            const whole = (f) => f.replace(/\/(?:nohead|head)-/, '/');
            const layered = st.frames.length === 2 && /\/nohead-/.test(st.frames[0]) && /\/head-/.test(st.frames[1]);
            if (layered) st.frames = [whole(st.frames[0])];
            if (st.frames.length !== 1) { failed = true; console.error(`bodies still: ${name}: ${clip}, tick ${Object.values(m)[0]}, on ${ground}: the painter laid ${st.frames.length} keys, not one (${st.frames.join(', ')}; is the part in the pack the page reads, out/work/bodies/pack?)`); }
            const file = `${OUT}/play-${name}-${clip}-${String(k + 1).padStart(2, '0')}-${ground}.${STILL_KIND}`;
            plays.push({ file, window: name, width: st.width, height: st.height, capRow: row, body: b.id, part: b.part, clip, tick: Object.values(m)[0], key: st.frames[0] ?? null, ground: floor ? null : GROUND, floor, shadow: floor !== null, headShiftL: st.heads.length === 1 ? st.heads[0].shiftL : null, footPx: st.cell.footL * cam.pxPerL, cellL: st.cell, pxPerL: cam.pxPerL, basePxPerL: cam.basePxPerL, zoom: cam.zoom, sha256: save(file, st.url) });
          }
        }
      }
      console.log(`bodies still: ${name}: ${b.part} played, a still every ${every} ticks: ${Object.entries(CLIPS).map(([c, ms]) => `${c} ${ms.length}`).join(', ')}; on ${GROUNDS.map(([g]) => g).join(', ')}; ${cam.pxPerL.toFixed(2)} px a L, zoom ${cam.zoom}; card "${b.hook.card}": tell ${b.hook.tell}, strike ${b.hook.strike}, recovery ${b.hook.recovery} ticks`);
      if (errors.length) { failed = true; console.error(`bodies still: errors of the page at ${name}: ${errors.join(' | ')}`); }
      await context.close();
      continue;
    }
    if (typeof a.rim === 'string') {
      // The elite rim as built beside a rim of other widths (--thin gold,dark in device px), each elite alone at
      // this window's px a L, by the page's hand: the game's painter draws, the page's sink moves its lines
      // (dev.ts, Relay). On the page's flat ground and without the shadow for the measures (the built rim, the body bare, the gold
      // alone; the veteran's ring as built and by the letter's widths laid by the page, each with its dark line
      // hidden), and on the floors named by --rim <folder>/floors.json for the sheet.
      const floors = JSON.parse(readFileSync(at(`${a.rim}/floors.json`), 'utf8'));
      const [thinGold, thinDark] = String(a.thin ?? '').split(',').map(Number);
      if (!(thinGold >= 0) || !(thinDark >= 0)) throw new Error('--rim needs --thin <gold px>,<dark px>');
      const win = { widthPx: width, heightPx: height, capRow: row };
      const cam = await page.evaluate(() => window.bodiesDev.rideTo(0));
      const all = (await page.evaluate(() => window.bodiesDev.bodies)).filter((b) => b.elite);
      // the veteran's ring by the letter of LR202 (width over the phone's, rounded up), built nowhere since
      // BUILD-46, 12 (b): the page lays the ring's lines out to the letter's widths (dev.ts, letterRing)
      const letter = await page.evaluate((w) => window.bodiesDev.letterRing(w), width);
      const KINDS = [
        ['built', false, win, null], ['bare', false, win, ['off', 'off']], ['gold', false, win, ['in', 'own']],
        ['thin', false, win, [thinGold + thinDark, thinGold]], ['thin-gold', false, win, [thinGold, thinGold]],
        ['veteran', true, win, null], ['veteran-light', true, win, ['in', 'own', 'own', 'own']],
        ['veteran-letter', true, win, letter.relay], ['veteran-letter-light', true, win, letter.lightAlone],
      ];
      for (const { id, part } of all) {
        const short = part.replace(/^body-[a-z0-9]+-/, '');
        // `far`: the strip at the px a L of a zoom of the rules' camera other than this ride's (a fight's ring), the window's own px a L over it
        const one = async (kind, veteran, w, relay, floor, far = null) => {
          const set = far ? floors[`${name}@zoom`] : floors[name];
          const pxPerL = far ? cam.basePxPerL / far : cam.pxPerL;
          const more = { ...(relay ? { relay } : {}), ...(floor ? {} : { noShadow: true }), ...(floor ? { floor: `data:image/png;base64,${readFileSync(at(set[floor].file)).toString('base64')}` } : {}) };
          const st = await page.evaluate(([px, g, b, v, ww, m]) => window.bodiesDev.strip([{ idle: 0 }], px, 1, g, 1, b, v, ww, m), [pxPerL, GROUND, part, veteran, w, more]);
          const file = `${OUT}/rim-${name}-${short}-${far ? 'zoomed-' : ''}${floor ? `${floor}-` : ''}${kind}.${STILL_KIND}`;
          rims.push({ file, window: name, width: st.width, height: st.height, windowWidthPx: width, windowHeightPx: height, capRow: row, body: id, part, kind, floor: floor ?? null, ground: floor ? null : GROUND, relay, hands: w, moved: st.moved, frames: st.frames, pxPerL, basePxPerL: cam.basePxPerL, zoom: far ?? cam.zoom, zoomed: Boolean(far), sha256: save(file, st.url) });
        };
        for (const [kind, veteran, w, relay] of KINDS) await one(kind, veteran, w, relay, null);
        // on the floors: the rim as built beside the page's thin rim; with --ring, the veteran's ring as built beside the letter's
        const ON_FLOOR = a.ring !== undefined ? [['veteran', true, null], ['veteran-letter', true, letter.relay]] : [['built', false, null], ['thin', false, [thinGold + thinDark, thinGold]]];
        for (const floor of Object.keys(floors[name])) for (const [kind, veteran, relay] of ON_FLOOR) await one(kind, veteran, win, relay, floor);
        // with --ring, where the folder names this window's floors at a ring's zoom: the body at the px a L of the
        // most the rules' camera zooms out (the page's strip, not a still of a fight), for the measure and on the floors
        if (a.ring !== undefined && floors[`${name}@zoom`]) {
          const most = await page.evaluate(() => window.bodiesDev.mostZoom());
          for (const [kind, veteran, w, relay] of KINDS.filter(([k]) => !k.startsWith('thin') && !k.startsWith('veteran-letter'))) await one(kind, veteran, w, relay, null, most);
          for (const floor of Object.keys(floors[`${name}@zoom`])) await one('veteran', true, win, null, floor, most);
        }
      }
      console.log(`bodies still: ${name}: ${rims.filter((r) => r.window === name).length} strips of the rim at ${cam.pxPerL.toFixed(2)} px a L, zoom ${cam.zoom}`);
      if (errors.length) { failed = true; console.error(`bodies still: errors of the page at ${name}: ${errors.join(' | ')}`); }
      await context.close();
      continue;
    }
    if (typeof a.frozen === 'string') {
      // The ice block (BUILD-31, 8 (d)), the veteran ring by the screen (8 (a)) and the hit under `flashing`.
      // The run again from its start with the starter that chills (the Longbow: GAME-PLAN-systems.md l.147,
      // `Chill` from rank 1; at status_chill_stacks_to_freeze stacks the rules freeze the body, l.175), the
      // page's rider kept alive (his round, or with --meet towards an elite): the rules themselves freeze a
      // body, the page sets no flag in the level.
      const from = Number(a.frozen);
      const within = typeof a.within === 'string' ? Number(a.within) : 240;
      const only = typeof a.part === 'string' ? a.part : null;
      const starter = typeof a.starter === 'string' ? a.starter : 'longbow';
      // the cap row of the window (LR515: the judged windows' rows), which the page hands a strip's sink with the
      // width and the height; in the level the scene's own sink says height and row since T34's main (R77), and
      // the page hands nothing there (its run rides the window's row, and the level names no veteran)
      const capRow = row;
      const win = { widthPx: width, heightPx: height, capRow };
      await page.evaluate(([s, st, r, row]) => { window.bodiesDev.ride(r); window.bodiesDev.startRun(row, s, true, st); }, [seed, starter, MEET ? 'meet' : 'round', row]);
      await page.evaluate((sec) => { window.bodiesDev.rideTo(sec); window.bodiesDev.paint('on'); }, from);
      // a few ticks into its Freeze, so that the still is of ice that stands
      const INTO = 6;
      const found = await page.evaluate(([w, i, p]) => window.bodiesDev.rideToFrozen(w, i, p ?? undefined), [within, INTO, only]);
      if (!found) { failed = true; console.error(`bodies still: ${name}: the rules froze no painted body${only ? ` of ${only}` : ''} well inside the view within ${within} s of second ${from} (starter ${starter})`); }
      else {
        for (const mode of ['on', 'off']) {
          const shot = await page.evaluate(([m, id]) => { window.bodiesDev.paint('on'); window.bodiesDev.show(0); const at = window.bodiesDev.where(id); window.bodiesDev.paint(m); const url = window.bodiesDev.png(0); const laid = m === 'off' ? null : window.bodiesDev.laid(); window.bodiesDev.paint('on'); return { url, laid, at }; }, [mode, found.id]);
          const file = `${OUT}/frozen-${name}-${mode}.${STILL_KIND}`;
          frozen.push({ file, window: name, width, height, capRow, seed, starter, rider: MEET ? 'meet' : 'round', keptAlive: true, tick: found.tick, clockS: found.clockS, painter: mode, body: found.look, form: found.form, part: found.part, id: found.id, frozenUntilTick: found.until, frozenInView: found.frozenInView, at: shot.at, pxPerL: shot.at ? shot.at.pxPerL : null, basePxPerL: shot.at ? shot.at.basePxPerL : null, zoom: shot.at ? shot.at.zoom : null, laid: shot.laid, sha256: save(file, shot.url) });
        }
        console.log(`bodies still: ${name}: the rules hold ${found.part} (${found.form}, id ${found.id}) frozen at tick ${found.tick} (to tick ${found.until}); ${found.frozenInView} frozen in the view; ${found.pxPerL.toFixed(2)} px a L`);
      }
      // the strips, each body alone at this window's px a L: the body as it walks, frozen, frozen and hit, then
      // a hit under each word of `flashing` (on, reduced, off)
      const pxPerL = found ? found.pxPerL : (await page.evaluate(() => window.bodiesDev.rideTo(0))).pxPerL;
      const all = await page.evaluate(() => window.bodiesDev.bodies);
      for (const { id, part, elite, clips } of all) {
        const short = part.replace(/^body-[a-z0-9]+-/, '');
        const walk = clips.moveStarts.length > 1 ? clips.moveStarts[1] / 2 : clips.move / 2;
        const moments = [{ walk }, { walk, frozen: true }, { hit: 0, frozen: true }, { hit: 0 }, { hit: 0, flashing: 'reduced' }, { hit: 0, flashing: 'off' }];
        for (const zoom of [1, 4]) {
          const st = await page.evaluate(([m, px, z, g, b, w]) => window.bodiesDev.strip(m, px, z, g, 1, b, false, w), [moments, pxPerL, zoom, GROUND, part, win]);
          const file = `${OUT}/strip-${name}-${short}-ice-${zoom}x.${STILL_KIND}`;
          frozen.push({ file, window: name, body: id, part, elite, width: st.width, height: st.height, pxPerL, zoom, strip: 'ice', moments, frames: st.frames, shapes: st.shapes, sha256: save(file, st.url) });
        }
        if (!elite) continue;
        // the veteran ring: as built (the rim's own widths in every window: BUILD-46, 12 (b)), and by the
        // letter of LR202 (the width over the phone's, rounded up), which is built nowhere: laid by the page
        const vet = [{ walk }, { walk: walk + clips.move / 2 }];
        const letter = await page.evaluate((w) => window.bodiesDev.letterRing(w), width);
        for (const [label, relay] of [['ruled', null], ['letter', letter.relay]]) {
          for (const zoom of [1, 4]) {
            const st = await page.evaluate(([m, px, z, g, b, ww, more]) => window.bodiesDev.strip(m, px, z, g, 1, b, true, ww, more), [vet, pxPerL, zoom, GROUND, part, win, relay ? { relay } : {}]);
            const file = `${OUT}/strip-${name}-${short}-ring-${label}-${zoom}x.${STILL_KIND}`;
            frozen.push({ file, window: name, body: id, part, elite, veteran: true, hands: win, relay, letterPx: { light: letter.lightPx, dark: letter.darkPx }, moved: st.moved, width: st.width, height: st.height, pxPerL, zoom, strip: `ring-${label}`, moments: vet, frames: st.frames, sha256: save(file, st.url) });
          }
        }
      }
      if (errors.length) { failed = true; console.error(`bodies still: errors of the page at ${name}: ${errors.join(' | ')}`); }
      await context.close();
      continue;
    }
    if (typeof a.death === 'string') {
      const from = Number(a.death);
      await page.evaluate(([sec]) => { window.bodiesDev.rideTo(sec); window.bodiesDev.paint('on'); }, [from]);
      // the three keys of a death: a sixth, a half and five sixths of its clip
      const within = typeof a.within === 'string' ? Number(a.within) : 90;
      const only = typeof a.part === 'string' ? a.part : null;
      // the keys of the death waited for: three of a regular's, the count of its own of a part named
      const keys = only ? (await page.evaluate(() => window.bodiesDev.bodies)).find((b) => b.part === only)?.clips.deathStarts.length : 3;
      if (!keys) { failed = true; console.error(`bodies still: "${only}" is no painted part`); await context.close(); continue; }
      const first = await page.evaluate(([w, n, p]) => window.bodiesDev.rideToDeath(w, 1 / (2 * n), p ?? undefined), [within, keys, only]);
      if (!first) { failed = true; console.error(`bodies still: ${name}: no painted body${only ? ` of ${only}` : ''} died well inside the view within ${within} s of second ${from}`); await context.close(); continue; }
      const hz = Math.round(first.tick / first.clockS);
      const third = first.of / keys;
      for (let k = 0; k < keys; k++) {
        const tick = first.tick + Math.round(k * third);
        for (const mode of k === 0 ? ['off', 'on'] : ['on']) {
          const shot = await page.evaluate(([t, h, m, id]) => { window.bodiesDev.rideTo((t - 0.5) / h); window.bodiesDev.paint(m); window.bodiesDev.show(0); const url = window.bodiesDev.png(0); const laid = m === 'off' ? null : window.bodiesDev.laid(); window.bodiesDev.paint('on'); window.bodiesDev.show(0); return { url, laid, at: window.bodiesDev.where(id) }; }, [tick, hz, mode, first.id]);
          const file = `${OUT}/death-${name}-${k + 1}-${mode}.${STILL_KIND}`;
          deaths.push({ file, window: name, width, height, capRow: row, seed, tick, clockS: tick / hz, key: k + 1, painter: mode, body: first.look, form: first.form, part: first.part, id: first.id, deadAtTick: first.tick - first.into, clipTicks: first.of, at: shot.at, pxPerL: shot.at ? shot.at.pxPerL : null, basePxPerL: shot.at ? shot.at.basePxPerL : null, zoom: shot.at ? shot.at.zoom : null, livingNear: first.livingNear, laid: shot.laid, sha256: save(file, shot.url) });
        }
      }
      console.log(`bodies still: ${name}: a death of ${first.part} (${first.form}, id ${first.id}) from tick ${first.tick - first.into}, ${first.of} ticks long; stills at ticks ${Array.from({ length: keys }, (_, k) => k).map((k) => first.tick + Math.round(k * third)).join(', ')}; ${first.x.toFixed(2)}, ${first.y.toFixed(2)} L from the view's middle; ${first.pxPerL.toFixed(2)} px a L`);
      if (errors.length) { failed = true; console.error(`bodies still: errors of the page at ${name}: ${errors.join(' | ')}`); }
      await context.close();
      continue;
    }
    if (typeof a.act === 'string') {
      const from = Number(a.act);
      const within = typeof a.within === 'string' ? Number(a.within) : 90;
      const only = typeof a.part === 'string' ? a.part : null;
      const cuts = typeof a.cuts === 'string' ? Number(a.cuts) : 1;
      const start = await page.evaluate(([sec]) => { const got = window.bodiesDev.rideTo(sec); window.bodiesDev.paint('on'); return got; }, [from]);
      const hz = Math.round(start.tick / start.clockS);
      const rode = await page.evaluate(([w, n, p]) => window.bodiesDev.rideToAct(w, n, p ?? undefined), [within, cuts, only]);
      const found = rode.found;
      const onTheWay = `attacks of painted bodies that ended on the way, by part and cut: ${Object.entries(rode.seen).map(([k, n]) => `${k} x${n}`).join(', ') || 'none'}; of the kind asked, out of the frame ${rode.missed.outOfFrame}, not whole ${rode.missed.notWhole}`;
      if (!found) { failed = true; console.error(`bodies still: ${name}: no painted body${only ? ` of ${only}` : ''} played a card of ${cuts} cut${cuts > 1 ? 's' : ''} whole and well inside the view within ${within} s of second ${from} (the ride stood at tick ${rode.tick}${rode.end ? `, the run ended: ${rode.end}` : ''}); ${onTheWay}`); await context.close(); continue; }
      console.log(`bodies still: ${name}: ${found.part} (${found.form}, id ${found.id}) played "${found.card}": ${found.stages.map((g) => `${g.state} ${g.since} to ${g.until}`).join(', ')}; ${onTheWay}`);
      // the same run again from its start: the rules are seeded, so the same body plays the same card on the same ticks
      await page.evaluate(([s, k, row, lv]) => { window.bodiesDev.startRun(row, s, k, null, lv); window.bodiesDev.paint('on'); }, [seed, MEET, row, LEVEL]);
      const moments = found.stages.flatMap((g) => {
        const mid = Math.floor((g.since + g.until) / 2);
        const ticks = g.state === 'tell' ? [['middle', mid], ['last', g.until - 1]]
          : g.state === 'strike' ? [['first', g.since], ['middle', mid], ...(a.join ? [['last', g.until - 1]] : [])]
          : [...(a.join ? [['first', g.since]] : []), ['middle', mid]];
        return ticks.filter(([, t], i, all) => all.findIndex(([, u]) => u === t) === i).map(([at, tick]) => ({ ...g, at, tick }));
      });
      for (const [k, m] of moments.entries()) {
        for (const mode of k === 0 ? ['off', 'on'] : ['on']) {
          const shot = await page.evaluate(([t, h, mo, id]) => { const rode = window.bodiesDev.rideTo((t - 0.5) / h); window.bodiesDev.paint(mo); window.bodiesDev.show(0); const url = window.bodiesDev.png(0); window.bodiesDev.paint('on'); window.bodiesDev.show(0); return { url, tick: rode.tick, at: window.bodiesDev.where(id) }; }, [m.tick, hz, mode, found.id]);
          const file = `${OUT}/act-${name}-${String(k + 1).padStart(2, '0')}-cut${m.cut + 1}-${m.state}-${m.at}-${mode}.${STILL_KIND}`;
          if (shot.tick !== m.tick || !shot.at) { failed = true; console.error(`bodies still: ${name}: tick ${m.tick} was not shown (the run stood at ${shot.tick}; the body ${shot.at ? 'was' : 'was not'} handed to its painter)`); }
          // the scale is the view's at THIS still's tick (where), never the ride's start: the rules' camera zooms in a ring
          // the painter must be handed the state the rules were in, and lay a key of that state's clip
          const clip = { tell: 'windup', strike: 'strike', recover: 'recovery' }[m.state];
          if (mode === 'on' && shot.at && (shot.at.state !== m.state || !shot.at.key.startsWith(`${clip}-`))) { failed = true; console.error(`bodies still: ${name}: tick ${m.tick}: the rules say ${m.state}, the scene handed "${shot.at.state}", the painter laid "${shot.at.key}"`); }
          acts.push({ file, window: name, width, height, capRow: row, seed, tick: m.tick, clockS: m.tick / hz, painter: mode, body: found.look, form: found.form, part: found.part, id: found.id, card: found.card, cut: m.cut + 1, state: m.state, at: m.at, since: m.since, until: m.until, handed: shot.at, pxPerL: shot.at ? shot.at.pxPerL : null, basePxPerL: shot.at ? shot.at.basePxPerL : null, zoom: shot.at ? shot.at.zoom : null, sha256: save(file, shot.url) });
        }
      }
      if (errors.length) { failed = true; console.error(`bodies still: errors of the page at ${name}: ${errors.join(' | ')}`); }
      await context.close();
      continue;
    }
    const got = await page.evaluate(([sec]) => window.bodiesDev.rideTo(sec), [second]);
    if (got.end !== 'reached') { failed = true; console.error(`bodies still: ${name}: second ${second} was not reached (${got.end})`); }
    for (const mode of ['off', 'on', 'hook', 'bare']) {
      const shot = await page.evaluate(([m]) => {
        window.bodiesDev.paint(m);
        window.bodiesDev.asked();
        const counts = window.bodiesDev.show(0.5);
        const url = window.bodiesDev.png(0.5);
        return { url, counts, laid: m === 'off' ? null : window.bodiesDev.laid(), asked: Object.fromEntries(Object.entries(window.bodiesDev.asked()).map(([id, n]) => [id, n / 2])) };
      }, [mode]);
      const file = `${OUT}/level-${name}-${mode}.${STILL_KIND}`;
      const sha256 = save(file, shot.url);
      facts.push({ file, window: name, width, height, capRow: row, seed, clockS: got.clockS, tick: got.tick, bodies: got.enemies, boars: got.boars, boarsInView: got.boarsInView, painted: got.painted, standIns: shot.counts.standIns, pxPerL: got.pxPerL, basePxPerL: got.basePxPerL, zoom: got.zoom, painter: mode, parts: shot.counts.parts, pictures: shot.counts.pictures, boarsPainted: Object.values(shot.asked)[0], paintedAsked: shot.asked, heading: got.heading, elitesInView: got.elitesInView, laid: shot.laid, sha256 });
      console.log(`bodies still: ${file}  ${width}x${height}  ${got.clockS.toFixed(2)} s, bodies ${got.enemies}, in the view ${Object.entries(got.painted).map(([id, n]) => `${id} ${n.inView}`).join(', ')}; ${got.pxPerL.toFixed(2)} px a L; painter ${mode}: parts ${shot.counts.parts}, pictures ${shot.counts.pictures}, stand-ins flagged ${shot.counts.standIns}, painters asked ${Object.entries(shot.asked).map(([id, n]) => `${id} ${n}`).join(', ')}${shot.laid ? `; handed ${shot.laid.bodies} (${shot.laid.dead} dead, ${shot.laid.elites} elites): ${shot.laid.right} look right, ${shot.laid.left} left; of the living ${shot.laid.withHeading} look the way they move, ${shot.laid.against} against, ${shot.laid.still} stand; breaks of the ground's order ${shot.laid.orderBreaks}` : ''}`);
    }
    // The strips of each body alone, at this window's pixels a L: 100 percent and 400 percent.
    const bodies = await page.evaluate(() => window.bodiesDev.bodies);
    const mids = (starts, total) => starts.map((s, k) => (s + (k + 1 < starts.length ? starts[k + 1] : total)) / 2);
    const mid = (starts, total, from) => starts.map((s, k) => ({ hook: from + (s + (k + 1 < starts.length ? starts[k + 1] : total)) / 2 }));
    for (const { id, part, elite, hook, clips } of bodies) {
      const short = part.replace(/^body-[a-z0-9]+-/, '');
      const strips = {
        // each key of the attack at the middle of its time; then the last tick of the tell and the first of the strike (the snap)
        hook: [...mid(hook.keys.windup, hook.tell, 0), ...mid(hook.keys.strike, hook.strike, hook.tell), ...mid(hook.keys.recovery, hook.recovery, hook.tell + hook.strike)],
        snap: [{ hook: hook.tell - 2 }, { hook: hook.tell - 1 }, { hook: hook.tell }, { hook: hook.tell + 1 }],
        // every key of the walk at its middle: 4 of a regular, 6 of an elite
        walk: mids(clips.moveStarts, clips.move).map((t) => ({ walk: t })),
        // the death: each key at its middle; then, of an elite's last key, the rim half gone dark and the body half gone
        // each key at its middle; an elite's last key at five moments in the order of time (its rim goes dark
        // over the key's first half, the body goes over the second)
        death: [...clips.deathStarts.map((s, k) => ({ death: (s + (k + 1 < clips.deathStarts.length ? clips.deathStarts[k + 1] : clips.death)) / 2 })).slice(0, elite ? -1 : undefined), ...(elite ? [0, 1 / 6, 1 / 3, 1 / 2, 3 / 4].map((q) => ({ death: clips.deathStarts.at(-1) + (clips.death - clips.deathStarts.at(-1)) * q })) : [])],
        // every key of the idle, the arrival and the hit at its middle (the hit's first at its first tick, where the flash is), and three moments of the death
        rest: [...mids(clips.idleStarts, clips.idle).map((t) => ({ idle: t })), ...mids(clips.arrivalStarts, clips.arrival).map((t) => ({ arrival: t })), ...mids(clips.hitStarts, clips.hit).map((t, k) => ({ hit: k === 0 ? 0 : t })), { death: clips.death / 6 }, { death: clips.death / 2 }, { death: clips.death * 0.7 }],
      };
      // an elite's head on its own layer (the crest): the first key of the walk from its first tick to its
      // last and the second key's first tick; then the same of the tell's first key and of the strike's
      const through = (make, from, to) => [0, 1 / 4, 1 / 2, 3 / 4, 31 / 32].map((q) => make(from + (to - from) * q)).concat([make(to)]);
      if (elite) {
        strips.crest = [
          ...through((t) => ({ walk: t }), clips.moveStarts[0], clips.moveStarts[1]),
          ...through((t) => ({ hook: t }), hook.keys.windup[0], hook.keys.windup[1]),
          ...through((t) => ({ hook: hook.tell + t }), hook.keys.strike[0], hook.keys.strike[1]),
        ];
      }
      for (const [label, moments] of Object.entries(strips)) {
        // an elite's strips: 100 percent and 300 percent (the rim's own proof), a regular's 100 and 400
        for (const zoom of elite ? [1, 3] : [1, 4]) {
          const s = await page.evaluate(([m, px, z, g, b]) => window.bodiesDev.strip(m, px, z, g, 1, b), [moments, got.pxPerL, zoom, GROUND, part]);
          const file = `${OUT}/strip-${name}-${short}-${label}-${zoom}x.${STILL_KIND}`;
          const sha256 = save(file, s.url);
          facts.push({ file, window: name, body: id, part, elite, width: s.width, height: s.height, pxPerL: got.pxPerL, zoom, strip: label, moments, frames: s.frames, sha256 });
        }
      }
    }
    // the veteran ring (LR202; BUILD-46, 12 (b)) round each elite: the walk again, as a veteran, the ring's lines the rim's own widths in every window
    for (const { id, part, elite, clips } of bodies) {
      if (!elite) continue;
      const short = part.replace(/^body-[a-z0-9]+-/, '');
      const moments = mids(clips.moveStarts, clips.move).slice(0, 2).map((t) => ({ walk: t }));
      for (const zoom of [1, 3]) {
        const s = await page.evaluate(([m, px, z, g, b, w]) => window.bodiesDev.strip(m, px, z, g, 1, b, true, w), [moments, got.pxPerL, zoom, GROUND, part, width]);
        const file = `${OUT}/strip-${name}-${short}-veteran-${zoom}x.${STILL_KIND}`;
        facts.push({ file, window: name, body: id, part, elite, veteran: true, windowWidthPx: width, width: s.width, height: s.height, pxPerL: got.pxPerL, zoom, strip: 'veteran', moments, frames: s.frames, sha256: save(file, s.url) });
      }
    }
    console.log(`bodies still: ${name}: strips hook, snap, walk, death, rest at 1x and 4x (an elite's 3x) of ${bodies.map((b) => b.part).join(', ')}`);
    if (clipS > 0 && name === 'wide') {
      const dir = `${OUT}/clip`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      await page.evaluate(() => window.bodiesDev.paint('hook'));
      const hz = Math.round(got.tick / got.clockS);
      for (let i = 0; i < clipS * hz; i++) {
        const url = await page.evaluate(([sec]) => { window.bodiesDev.rideTo(sec); return window.bodiesDev.png(0); }, [second + (i + 1) / hz]);
        writeFileSync(at(`${dir}/${String(i).padStart(4, '0')}.${STILL_KIND}`), pngBytes(url));
      }
      facts.push({ clip: dir, window: name, width, height, frames: clipS * hz, perSecond: hz, fromClockS: second, painter: 'hook' });
      console.log(`bodies still: ${dir}: ${clipS * hz} frames, one a tick, from ${second} s, Hook on`);
    }
    await page.evaluate(() => window.bodiesDev.paint('off'));
    if (errors.length) { failed = true; console.error(`bodies still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    console.log(`bodies still: ${name}: installBodies named ${loaded.named}, packs entered ${loaded.entered.join(', ')}, made at ${loaded.pxPerL.toFixed(2)} px a L; requests to another site: ${outside.length}`);
    if (loaded.named < bodies.length || loaded.entered.length < 2) { failed = true; console.error(`bodies still: ${name}: the painter or a pack did not stand`); }
    if (outside.length) failed = true;
    await context.close();
  }
  const pack = JSON.parse(readFileSync(at(`${OUT}/pack/la1/pack.json`), 'utf8'));
  if (typeof a.probe === 'string') writeFileSync(at(`${OUT}/PROBE.json`), JSON.stringify({ browser: version, drawing, seed, rider: RIDER, keptAlive: MEET, seconds: probes }, null, 2) + '\n');
  else if (a.floor !== undefined) writeFileSync(at(`${OUT}/FLOOR${a.floor === 'painted' ? '-PAINTED' : ''}.json`), JSON.stringify({ browser: version, drawing, seed, painted: a.floor === 'painted', stills: floorStills, over: floorOver }, null, 2) + '\n');
  else if (typeof a.play === 'string') writeFileSync(at(`${OUT}/PLAY.json`), JSON.stringify({ browser: version, drawing, seed, part: a.part, way: typeof a.way === 'string' ? a.way : null, every: typeof a.every === 'string' ? Number(a.every) : 3, floors: `${a.play}/floors.json`, packPxPerL: pack.pxPerL, stills: plays }, null, 2) + '\n');
  else if (typeof a.rim === 'string') writeFileSync(at(`${OUT}/RIM.json`), JSON.stringify({ browser: version, drawing, thin: String(a.thin), floors: `${a.rim}/floors.json`, packPxPerL: pack.pxPerL, stills: rims }, null, 2) + '\n');
  else if (typeof a.frozen === 'string') writeFileSync(at(`${OUT}/FROZEN.json`), JSON.stringify({ browser: version, drawing, seed, from: Number(a.frozen), packPxPerL: pack.pxPerL, stills: frozen }, null, 2) + '\n');
  else if (typeof a.act === 'string') writeFileSync(at(`${OUT}/ACT.json`), JSON.stringify({ browser: version, drawing, seed, from: Number(a.act), rider: RIDER, keptAlive: MEET, packPxPerL: pack.pxPerL, stills: acts }, null, 2) + '\n');
  else if (typeof a.death === 'string') writeFileSync(at(`${OUT}/DEATH.json`), JSON.stringify({ browser: version, drawing, seed, from: Number(a.death), packPxPerL: pack.pxPerL, stills: deaths }, null, 2) + '\n');
  else if (typeof a.probe !== 'string') writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, seed, second, packPxPerL: pack.pxPerL, stills: facts }, null, 2) + '\n');
  console.log(`bodies still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
