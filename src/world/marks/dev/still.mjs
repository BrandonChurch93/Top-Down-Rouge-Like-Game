// The proof stills and clips of the marks (Q6), from the game's own page with the painters registered.
//   node src/world/marks/dev/still.mjs --replay <file> --steps 5850,7400 [--window wide|ipad|phoneUpright|phoneSideways|all]
//        [--clip <seconds>] [--stand-ins | --painted | --bare | --plan-look | --crimson-edge | --swept | --word <w> | --hole <look> | --line <show>] [--edges off|whole|no-sectors] [--interface off] [--out <dir>]
// The page is the game's page (index.html), served by the pinned Vite from the source. Since T29 the app
// itself calls the world's door at boot (kit/REQUESTS.md R8): it names the marks' painters and loads the packs.
//   --painted      nothing is put there: the game's own page, the marks on the painted floor with the
//                  field's painted numbers and health marks (public/assets/ must hold the packs: Q1's).
//   (no word)      the packs are held back (below): the marks on the stand-in ground, beside stand-in bodies.
//   --stand-ins    the packs are held back and install-standins.ts takes the marks' rows back after the boot:
//                  the scene's own stand-ins, the pair to hold a mark against.
//   --bare         install-bare.ts names painters that lay nothing after the boot: the painted floor with
//                  no mark at all, the floor of the contrast screen (screen.py).
//   --plan-look    install-plan.ts: the painted floor and the marks as the plan words them.
//   --crimson-edge install-crimson.ts: the look in use with the approved picture's crimson outer edge.
//   --swept        install-swept.ts: the game's own page, every lane painted as the footprint `boltLine`.
//   --word <w>     install-word.ts: the game's own page, every mark of the look `neutral` painted as the
//                  neutral family <w> (spark, aura, spot, bracket, or an aura that says which it is: aura.howl,
//                  aura.toll, aura.sun, aura.chime), with [--size <L>] its radius, [--box
//                  <long>x<thick>] [--turn <deg>] a box in its place, [--as solid] the tan, [--t <share>],
//                  [--shift <dx>x<dy>] the mark that far (L) from its place.
//   --line <show>  install-line.ts: the game's own page with the game's own pale line (the second item of a
//                  danger mark, R123) shown the page's way: off (no line), whole (as if nobody made the
//                  mark), box (the maker's box as the view says it, in the page's green), bare (no line and
//                  none of the maker's pictures). With --painted beside none: the picture as built is --painted.
//   --hole <look>  install-hole.ts: the game's own page, every hazard whose look begins with <look> painted as
//                  the plan's holed mark (R81): [--ring <inner>x<outer>] a ring of those radii (L) about its
//                  place, [--gap <deg>] half the arc of its gap at [--bearing <deg>], [--strip <from>x<to>] the
//                  strip's two ends in L from the middle along [--way <deg>], [--t <share>]; [--whole] the
//                  same mark with no hole.
//   --edges <how>  beside any of the above: the listing of a mark's two edge lines above the weapons' looks
//                  (paint.ts, edgesOf) is another in the page's memory alone, no file is written: off (it lays
//                  nothing: the ground's own lines alone), whole (the lines whole, cut by no box), no-sectors
//                  (as built less the true sectors laid on a round shape's own corners; edge-fade.ts,
//                  onCorners; what the mark's own cut lays whole of a line stays). A picture
//                  as built less the picture `off` is what the listing paints that the ground's line does not
//                  (row O2523 of work/OWED.md was read so). The source is turned by its own words: where they
//                  are not found the tool stops and says so.
// A pack is held back by answering its pack.json with no JSON: the loader of src/world/sheets/load.ts takes
// that as "no pack lies there", the door answers false and the scene draws its stand-ins; no file is asked
// for that is not there, so the page logs nothing. The packs are the list of src/world/sheets/packs.json.
// The replay is played by the capture's own tool (tools/views.mjs, writeWindow): each still is the page at a
// step of the replay, its state held against the rules played headless. A replay of another data set is
// refused there as everywhere. The files go to out/work/marks-paint/ (git ignores it) unless --out names a place.
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';
import { windowNames, windowsAsked } from '../../../../tools/lib/game-page.mjs';
import { isRefusal, openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';
import { headlessHashes, writeWindow } from '../../../../tools/views.mjs';

const a = args();
const cfg = config();
if (typeof a.replay !== 'string' || typeof a.steps !== 'string') {
  console.error('marks still: --replay <file> --steps <n,n,...> are needed');
  process.exit(1);
}
const steps = String(a.steps).split(',').map(Number);
const named = a.window === undefined ? [windowNames(cfg)[0]] : String(a.window).split(',');
const asked = named.includes('all') ? windowNames(cfg) : named;
const clip = a.clip === undefined ? null : Number(a.clip);
if (a.edges !== undefined && !['off', 'whole', 'no-sectors'].includes(String(a.edges))) {
  console.error('marks still: --edges off|whole|no-sectors');
  process.exit(1);
}
const out = typeof a.out === 'string' ? a.out : 'out/work/marks-paint';
const standIns = a['stand-ins'] !== undefined;
const painted = a.painted !== undefined;
const bare = a.bare !== undefined;
const planLook = a['plan-look'] !== undefined;
const crimson = a['crimson-edge'] !== undefined;
const swept = a.swept !== undefined;
const word = typeof a.word === 'string' ? a.word : null;
/** What --word asks of install-word.ts: the words of the command line, written on the page before that file. */
const wordAsk = word === null ? {} : Object.fromEntries(['word', 'size', 'box', 'turn', 'as', 't', 'shift'].filter((k) => typeof a[k] === 'string').map((k) => [k, String(a[k])]));
/** --rim pale|whole: the cure's sheet alone (dev/install-rim.ts): each danger mark's rim laid again over the bodies. */
const rimLine = typeof a.rim === 'string' ? a.rim : null;
/** --rim-show nomaker|box|bare: beside --rim (dev/install-rim.ts): the line as if nobody made the mark, the maker's box, the picture bare of the maker. */
const rimShow = rimLine !== null && typeof a['rim-show'] === 'string' ? a['rim-show'] : null;
/** --line off|whole|box|bare: the game's own page with the game's own pale line shown the page's way (dev/install-line.ts): for the strip once the scene lists the second item (R123). */
const lineShow = typeof a.line === 'string' ? a.line : null;
const hole = typeof a.hole === 'string' ? a.hole : null;
/** What --hole asks of install-hole.ts, written on the page before that file. */
const holeAsk = hole === null ? {} : { look: hole, ...Object.fromEntries(['ring', 'gap', 'bearing', 'strip', 'way', 't'].filter((k) => typeof a[k] === 'string').map((k) => [k, String(a[k])])), ...(a.whole !== undefined ? { whole: 'yes' } : {}) };
const DEV = '/src/world/marks/dev';
/** The module put before the app's, or none. */
const put = standIns ? `${DEV}/install-standins.ts` : bare ? `${DEV}/install-bare.ts` : planLook ? `${DEV}/install-plan.ts` : crimson ? `${DEV}/install-crimson.ts` : swept ? `${DEV}/install-swept.ts` : rimLine !== null ? `${DEV}/install-rim.ts` : lineShow !== null ? `${DEV}/install-line.ts` : hole !== null ? `${DEV}/install-hole.ts` : word !== null ? `${DEV}/install-word.ts` : null;
/** The packs are held back where the ground is to be the stand-in: no word, and --stand-ins. */
const held = !(painted || bare || planLook || crimson || swept || word !== null || hole !== null || rimLine !== null || lineShow !== null);
const PACKS = JSON.parse(readFileSync(at('src/world/sheets/packs.json'), 'utf8')).packs;
const look = standIns ? '-standins' : bare ? '-bare' : planLook ? '-planlook' : crimson ? '-crimson' : swept ? '-swept' : rimLine !== null ? `-rim-${rimLine}${rimShow === null ? '' : `-${rimShow}`}` : lineShow !== null ? `-line-${lineShow}` : hole !== null ? `-hole-${a.whole !== undefined ? 'whole' : 'cut'}${typeof a.t === 'string' ? `-t-${a.t}` : ''}` : word !== null ? `-${Object.entries(wordAsk).map(([k, v]) => `${k}-${v}`).join('-')}` : painted ? '-painted' : '';

const rules = await openRules();
let code = 1;
try {
  let found = readReplay(a.replay);
  found = { path: relative(at('.'), found.path), replay: found.replay };
  try {
    rules.sim.refuseReplay(found.replay, rules.data);
  } catch (e) {
    console.error(`marks still: FAIL  ${a.replay}: ${isRefusal(e) ? `REFUSED (${e.name}): ` : ''}${e.message}`);
    process.exit(1);
  }
  const hz = rules.data.stepHz;
  const server = await createServer({
    configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
    cacheDir: at(a.edges === undefined ? 'out/work/marks-paint/.vite' : `out/work/marks-paint/.vite-edges-${a.edges}`),
    plugins: [{
      // --edges: the source as the page reads it, turned before it is built (`pre`: the words are the source's).
      name: 'marks-dev-edges', enforce: 'pre',
      transform(code, id) {
        if (a.edges === undefined) return null;
        const file = id.split('?')[0];
        const turn = (from, to) => {
          if (!code.includes(from)) throw new Error(`marks still: --edges ${a.edges}: the words to turn are not in ${file}`);
          return { code: code.replace(from, to), map: null };
        };
        if (file.endsWith('/src/world/marks/paint.ts')) {
          const head = 'function edgesOf(it: WorldItem, sink: WorldSink): void {\n';
          const tail = 'edgesLess(it, sink, read, EDGE_FADE.steps);\n}';
          if (a.edges === 'off') return turn(head, `${head}  if (sink) return;\n`);
          if (a.edges === 'whole') return turn(tail, 'edgesLess(it, sink, [], EDGE_FADE.steps);\n}');
        }
        if (file.endsWith('/src/world/marks/edge-fade.ts') && a.edges === 'no-sectors') {
          const add = "            if (!dry) to.add('sector', of.x, of.y, of.sx, of.sy, c.from + at * c.step + (m * c.step) / 2,";
          return turn(add, add.replace('if (!dry) to.add', 'if (0) to.add'));
        }
        return null;
      },
    }, {
      name: 'marks-dev-page',
      configureServer(dev) {
        if (!held) return;
        dev.middlewares.use((req, res, next) => {
          const path = (req.url ?? '').split('?')[0];
          if (!PACKS.some((pack) => path.endsWith(`/assets/${pack}/pack.json`))) { next(); return; }
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/plain');
          res.end('held back by the marks\' dev page: no pack lies here');
        });
      },
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => (put === null ? html : html.replace('<script type="module" src="/src/app/main.ts">',
          `${word === null ? '' : `<script>window.marksWord = ${JSON.stringify(wordAsk)};</script>\n    `}${hole === null ? '' : `<script>window.marksHole = ${JSON.stringify(holeAsk)};</script>\n    `}${lineShow === null ? '' : `<script>window.marksLine = ${JSON.stringify(lineShow)};</script>\n    `}${rimLine === null ? '' : `<script>window.marksRim = ${JSON.stringify(rimLine)};${rimShow === null ? '' : ` window.marksRimShow = ${JSON.stringify(rimShow)};`}</script>\n    `}<script type="module" src="${put}"></script>\n    <script type="module" src="/src/app/main.ts">`)),
      },
    }],
  });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const launched = await launch({ gpu: Boolean(a.gpu) });
  const headless = headlessHashes(rules);
  const results = [];
  try {
    for (const window of windowsAsked(asked, cfg)) {
      const common = { replay: found, anyWindow: true, diagnostic: 'none', interface: a.interface !== 'off' };
      const jobs = [];
      for (const step of steps) {
        const stem = `marks-s${step}-${window.name}${look}${a.interface === 'off' ? '-plain' : ''}`;
        if (clip === null) jobs.push({ ...common, file: `${stem}.png`, entry: { name: `${stem}.png`, kind: 'still', view: { tick: step, clock: 'step', window: window.name } } });
        else jobs.push({ ...common, file: `${stem}-${clip}s.mp4`, entry: { name: `${stem}-${clip}s.mp4`, kind: 'clip', view: { tick: step, clock: 'step', window: window.name, lengthSeconds: clip } } });
      }
      results.push(...await writeWindow(launched.browser, base, window, jobs, hz, hz, out, false, headless));
    }
  } finally {
    await launched.browser.close();
    await server.close();
  }
  for (const r of results) {
    if (r.fault) console.log(`marks still: FAIL  ${r.name} (${r.window}): ${r.fault}`);
    else console.log(`marks still: ${r.kind} ${r.file}: ${r.width} x ${r.height}, sha256 ${r.sha256.slice(0, 12)}; step ${r.step ?? `${r.firstStep} to ${r.lastStep}`}, ${r.stateEqual === 'headless' ? `state ${r.stateHash} equal to the rules played headless` : `${r.checkpointsMet ?? '?'} checkpoints met`}`);
  }
  code = results.length > 0 && results.every((r) => !r.fault) ? 0 : 1;
} finally {
  await rules.close();
}
process.exit(code);
