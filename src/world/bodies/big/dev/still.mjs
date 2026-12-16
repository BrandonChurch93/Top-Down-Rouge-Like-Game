// The stills, the strips and the clip of the big painted bodies, from their dev page (dev/index.html): the game
// itself playing a committed replay, with the painted bodies named and their packs entered.
//   node src/world/bodies/big/dev/still.mjs --fight 0     the packs made of assets-src/ into <out>/pack/, then the
//                                      replay played to the fight named (0 the first, the giant's; 1 the last
//                                      boss's) at the wide window: a still with the stand-in, one with the painted
//                                      body as the scene's item says it today, one as the rules say it (the page
//                                      hands the painter the fight's state), at the moment asked; and the strips of
//                                      the body alone, every key, at the window's size and enlarged
//   --replay la1-1-none-seed-0      the replay under replays/ (this one where none is given), or the path of
//                                   a replay file ending .json (a ride of bots/run.mjs under out/)
//   --moment tell:hook:0.5          the moment of the stills: the first time the fight stands in that phase with
//                                      that attack, and how far through it (a share from 0 to 1)
//   --nth 1                         the second time the fight stands so (0, the first, where none is given)
//   --nth seen                      the first time the fight stands so with the whole body inside every window
//                                      drawn (the wide alone where none is named) and under the screen's top strip with the boss's
//                                      bar (src/ui/hud-top.ts, hudTopShareOf), reckoned once, from the rules' view
//                                      and each window's pixels, as the stills are; where there is none, the time it is
//                                      inside the most windows, and the windows it misses are said
//   --windows wide,ipad             the windows named, in place of the wide alone. A committed replay is a ride
//                                      of the wide window's shape: drawn in another window it is that ride's
//                                      view cut to the window (MEASURED Dec 3, 2026: the upright phone shows 7.31 L
//                                      across of it, where a ride begun there shows 12.23), so such a still is
//                                      scratch under out/ and never proof of what that window shows (the lead's
//                                      ruling of Dec 3, 2026, 5:21 PM MT: the capture agent's rides show the others)
//   --probe 20                      only says the fight's phases, tick by tick, for that many seconds from the warning
//   --keys whole                    no still: the fight played from its warning to the step no fight stands (`--keys 30`:
//                                      that many seconds), every step drawn and no picture kept, and for each step what
//                                      the rules said and the key the body's code named for the item its painter was
//                                      handed (dev.ts, painted), written to <out>/KEYS-fight<n>-<window>.json; read by keys-seen.py
//                                      (each step also says where the rules place the body, x and y in L: which way it
//                                      walks is read there with no picture made. MEASURED Dec 10, 2026: a --clip of 50 s
//                                      held 5.7 GB in the page at its 692nd frame on this machine and was stopped; keep a
//                                      clip to a few seconds and find its steps here first)
//   --clip 5 --lead 1               also the frames of that many seconds at the wide window, from `lead` seconds
//                                      before the moment's phase began, the rules telling the body (<out>/clip/)
//   --clip-box 640x460:320:330      the clip's frames are written cut to a box of that size round the body (its feet
//                                      that many px from the box's left and top), cut in the page from the game's
//                                      own pixels: a clip of whole frames of the wide window is 5 MB a frame, and
//                                      two of 240 frames filled the disk on Dec 5, 2026
//   --reduce-motion on              the game drawn with Reduce Motion on: the browser says the device asks for it and the
//                                      game's option at `auto` reads that (the clip's facts say what the game then held: `calm`)
//   --interface off                 the clip's frames are the field alone, the interface over it not drawn (the
//                                      game's own call: src/capture/game-interface.ts, gamePng, `interface`)
//   --elite enemy_la1_ironclad_captain   in place of a fight: the named elite of that id, from the step the
//                                      first one stands in the level; the moment is its state of the rules, its
//                                      card's name and the share (`--moment tell:Heavy Cleave:0.9`; `move::0` the
//                                      step it is first there, its arrival)
//   --elite-next on                 with --elite and --after: where NONE of that id stands in the level at the first
//                                      tick asked (the first has left the level or died), the tool waits for the next
//                                      of that id to stand and draws from there (the lowest id that lives, as ever);
//                                      each line and each row of the facts names the enemy drawn. Without it such a
//                                      first tick ends the run ("the fight is over before the tick ...")
//   --beside id:dx:dy,id:dx:dy      further big bodies drawn beside the fight's body in its stills, each by its own
//                                      painter through the scene's sink, `dx`, `dy` L from the fight's body, standing in
//                                      their rest (`--beside-state` another state): bodies the rules do not place there
//                                      a named elite beside takes `id:dx:dy:state:card:share`: `rest`, `move`, or `tell`,
//                                      `strike`, `recover` of the card at that place among his cards, held at that share
//   --wall on                       under the painter told by the rules, a LYING part of a boss is handed two words
//                                      more by the page (dev.ts, wall): the side away from the rider and how far the
//                                      ring's wall stands on that side. No rules and no scene write them on this tree:
//                                      such a picture shows the painter at the wall and is no claim at play
//   --into pounce:2:10:10               also an attack's RECOVERY AND THE OPENING the loop plays after it (dev.ts, into): as built, and by the
//                                      page's two trials of which keys the recovery shows (so many kept; no code of the game draws them),
//                                      a cell every so many ticks, so many cells a row: into-<way>-<window>-1x.png
//   --as-before on                  a body that names a recovery into its opening (big.ts, BigClips.openInto) is drawn by the page WITH NO COUNT
//                                      NAMED, as the painter drew it before (dev.ts, before): the stills, the strips and the clip of BEFORE, for a
//                                      sheet or a film of before beside after from one tree; the facts say `asBefore`
//                                      (and a pose laid away from its aim, big.ts, BigPose.away, is drawn on the item's own side as before:
//                                      O1840, fox.ts; the clip's facts say for each frame the item's `facing` and the `side` it was drawn to)
//   --into-all 4:la1+la6                also, of EVERY giant the page holds whose pack is entered (of the lands named alone; all where none is),
//                                      its ADDED ATTACK'S RECOVERY INTO THE OPENING KEY BY KEY, AS BUILT (dev.ts, giants, intoKeys): a cell a key of
//                                      the recovery, so many of the opening, one of the walk: <out>/into-all/<look>-<window>-1x.png (into-all-sheet.py)
//   --fall open:0.33:13 --tints death-2=ffe3ca   also the body's FALL TICK BY TICK (killed in its opening, or `standing`),
//                                      a strip each at 1x: as built, and by the page's own three trials of an ease
//                                      through that share of a key's time (dev.ts, fall: cross, over, tint; no code of
//                                      the game draws them), so many cells a row; `--tints` the tint trial's colour by key;
//                                      `--through 626e24` each strip on that second ground too (fall-sheet.py measures by the two what of the ground shows through)
//   --closing 0.5:3:14               also a giant KILLED AS ITS OPENING CLOSES (dev.ts, closing; big.ts, blowOf), the blow at that share of the
//                                      closing keys' time, so many ticks alive before it, so many cells a row: closing-before-<window>-1x.png (the
//                                      dead item as the scene lays it under this tree) and closing-now-<window>-1x.png (as the contract builder's
//                                      clause has it laid). No rules and no scene: the painter told those words, no claim at play (closing-sheet.py)
//   --blow tell:pounce:0.5,strike:pounce:0.5   also the body KILLED INSIDE A CARD (dev.ts, blow; big.ts, blowMoment), the blow at that share of
//                                      the card's tell, strike or recovery: blow-<n>-before-<window>-1x.png (the dead item as the scene lays it
//                                      under this tree) and blow-<n>-now-<window>-1x.png (as the contract builder's head has it laid), for each
//                                      death named. No rules and no scene: the painter told those words, no claim at play (blow-sheet.py)
//   --out out/work/x                another folder under out/ for what it writes
//   --pack committed                no pack is made of assets-src/: the page enters the packs the tree holds
//                                      (public/assets/, the sheets' painter's, as the game itself enters them)
//   --pack kept                     no pack is made: the one this tool made before in <out>/pack/ is entered again
//                                      (a second moment of one body; the tool does not see whether assets-src/ moved since)
//   --src out/work/x/src            the packs are made of that folder in place of assets-src/ (a folder under out/
//                                      that holds the parts of assets-src/ and further parts not in the tree: a
//                                      FIRST LOOK of a body no key is cut of, as a part of one frame)
//   --packs la4                     further packs the page enters beside the bodies' own (a pack of `--src`). A
//                                      look of such a pack that no code names is drawn beside by `--beside id:dx:dy:look`:
//                                      by the plain painter the game's door stands for a packed look (src/world/index.ts,
//                                      `stand`; src/world/sheets/pack.ts, `lookPainter`), one frame, no rim, no shadow
//   --after 0,9,16,29               in place of the one moment's stills and the strips: a still of each of these
//                                      ticks of the rules after the first tick of the moment's phase (`--moment
//                                      recovery:M1:0 --nth 2`: the third recovery of the attack `--probe` names M1,
//                                      on whose first tick the rules begin the Crank Wind's window), the painter told by
//                                      the scene's item alone (`item`: the game as it is) and by the rules (`rules`:
//                                      the page hands the item the rules' aim and the Crank Wind's count, dev.ts,
//                                      spinFromRules); the facts say the count handed and the fight's word at each
//   --past-end on                   with --after: a tick after the fight has left the rules is drawn too (a boss that is
//                                      not the level's last leaves the rules' fight at its kill), the game as it is alone
//                                      (`item`), its place the last the fight said, the view the rules' own (dev.ts, where),
//                                      and the dead item's own words as the scene handed them last (dev.ts, painted)
// The page is served by the pinned Vite from the source, with the repo's own config and no build: nothing here
// is in dist/. The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs
// has it. Everything goes to out/work/giants/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../../tools/browser.mjs';
import { openTs } from '../../../../../tools/load-ts.mjs';
import { standingPacks } from './standing.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
/** The window a committed replay is a ride of (bots/command.ts rides it alone). */
const RIDDEN = 'wide';
const names = typeof a.windows === 'string' ? a.windows.split(',') : [RIDDEN];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`big still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants';
const PAGE = '/src/world/bodies/big/dev/index.html';
const REPLAY = typeof a.replay === 'string' ? a.replay : 'la1-1-none-seed-0';
const FIGHT = typeof a.fight === 'string' ? Number(a.fight) : 0;
const SEEN = a.nth === 'seen';
let NTH = typeof a.nth === 'string' && !SEEN ? Number(a.nth) : 0;
/** `--nth seen`: at most this many times of the moment are looked at. */
const SEEN_MOST = 8;
/** `--nth seen`: the room a body takes about its feet, in its drawn lengths: to each side, above (a raised club), below. */
const SEEN_BOX = { side: 0.75, up: 1.5, down: 0.25 };
/**
 * `--nth seen`: where the knight stands over a body, in the body's drawn lengths: his feet this far to a side of
 * the body's at most and from the body's feet to this far below them (who stands lower is drawn later, over the other).
 */
const SEEN_RIDER = { side: 0.75, below: 1 };
/** Whether the knight stands over the body, by the rules' places. */
const coveredOf = (f, L) => !!f.rider && Math.abs(f.rider.x - f.body.x) <= SEEN_RIDER.side * L && f.rider.y - f.body.y >= 0 && f.rider.y - f.body.y <= SEEN_RIDER.below * L;
/**
 * Whether a body of drawn length `L` standing at the rules' place stands whole inside a window, the view cut to
 * the window as the game cuts it, and under the screen's top strip (`top`: the share of the window's height it covers).
 */
function insideOf(f, L, width, height, top) {
  const pxPerL = Math.max(width / f.view.w, height / f.view.h);
  const halfW = width / pxPerL / 2, halfH = height / pxPerL / 2;
  const dx = f.body.x - f.view.x, dy = f.body.y - f.view.y;
  return dx - SEEN_BOX.side * L >= -halfW && dx + SEEN_BOX.side * L <= halfW && dy - SEEN_BOX.up * L >= -halfH + top * 2 * halfH && dy + SEEN_BOX.down * L <= halfH;
}
/** The share of each window's height the screen's top strip covers, the boss's bar with it, by the app's own function at the first Text size. */
const TOP = Object.fromEntries(ALL.map((n) => [n, 0]));
if (SEEN) {
  const ts = await openTs();
  try {
    const hudTop = await ts.load('src/ui/hud-top.ts'), rule = await ts.load('src/ui/window-rule.ts');
    for (const n of ALL) TOP[n] = hudTop.hudTopShareOf(rule.referenceWindow(n, { width: cfg.windows[n].width, height: cfg.windows[n].height }), rule.textScales()[0] * 100);
  } finally { await ts.close(); }
}
let picked = !SEEN;
let seenSaid = null;
const [M_PHASE, M_ATTACK, M_SHARE] = (typeof a.moment === 'string' ? a.moment : 'tell:hook:0.5').split(':');
const clipS = typeof a.clip === 'string' ? Number(a.clip) : 0;
const leadS = typeof a.lead === 'string' ? Number(a.lead) : 1;
/** `--clip-box 640x460:320:330`: the clip's frames are written cut to a box of that many px, the body's feet that far from its left and its top. */
// --interface off: the clip's frames are drawn without the interface over the field (the game's own call, gamePng)
const clipFace = a.interface !== 'off';
// `--hold off`: the page hands the painter no word of a hold (dev.ts, hold): a held body as it was drawn before
// the ruling of Dec 6, 2026 ("A HELD GIANT HOLDS HIS KEY"), for a sheet of before beside after.
const HOLD = a.hold !== 'off';
// `--wall on`: the page hands a lying part the wall's two words (dev.ts, wall)
const WALL = a.wall === 'on';
const clipBox = typeof a['clip-box'] === 'string' ? (([size, left, above]) => { const [w, h] = size.split('x').map(Number); return { w, h, left: Number(left), above: Number(above) }; })(a['clip-box'].split(':')) : null;
if (clipBox && !(clipBox.w > 0 && clipBox.h > 0 && clipBox.left >= 0 && clipBox.above >= 0)) { console.error(`big still: --clip-box takes WxH:left:above in px, not "${a['clip-box']}"`); process.exit(1); }
const probeS = typeof a.probe === 'string' ? Number(a.probe) : 0;
/** `--after 0,9,16`: the ticks after the moment's first at which a still is made, in place of the one moment's. */
const AFTER = typeof a.after === 'string' ? a.after.split(',').map(Number) : null;
/** `--past-end on`: with --after, a tick after the fight has left the rules is drawn too, the game as it is alone. */
const PAST_END = a['past-end'] === 'on';
if (AFTER && !AFTER.every((k, i) => Number.isInteger(k) && k >= 0 && (i === 0 || k > AFTER[i - 1]))) { console.error(`big still: --after takes ticks from 0 in rising order, not "${a.after}"`); process.exit(1); }
/** `--keys whole` or `--keys 30`: no still; every step of the fight (or that many seconds of it) from its warning, with the key the body's code named. */
const keysS = a.keys === 'whole' ? -1 : typeof a.keys === 'string' ? Number(a.keys) : 0;
const ELITE = typeof a.elite === 'string' ? a.elite : '';
/** `--elite-next on`: with --elite and --after, a first tick asked at which none of that id stands waits for the next of that id. */
const ELITE_NEXT = a['elite-next'] === 'on';
if (ELITE_NEXT && !(ELITE && AFTER)) { console.error('big still: --elite-next on goes with --elite and --after'); process.exit(1); }
/** `--beside`: the bodies drawn beside the fight's body, with where and in which state. */
const BESIDE = typeof a.beside === 'string' ? a.beside.split(',').map((b) => { const [look, dx, dy, state, card, share] = b.split(':'); return { look, dx: Number(dx), dy: Number(dy ?? 0), state: state || (typeof a['beside-state'] === 'string' ? a['beside-state'] : 'rest'), card: Number(card ?? 0), share: Number(share ?? 0) }; }) : [];
/** The page's call that says the body's moment: the fight's, or the picked elite's in the same words. */
const SAYS = ELITE ? 'elite' : 'fight';
/** The name of what this run writes: the fight's number, or the elite's moment. */
// --reduce-motion on: the browser says the device asks for reduced motion, which the game's `reduce_motion` at `auto` reads before its first frame (src/app/game.ts)
const CALM = a['reduce-motion'] === 'on';
/** --as-before on: every body the page shows is drawn with no recovery into its opening named (dev.ts, before). */
const AS_BEFORE = a['as-before'] === 'on';
const TAG = ELITE ? `elite-${M_PHASE}` : `fight${FIGHT}`;
/** The ground of the strips: the page's own flat colour (the median of FX7-1's grass, as /root/bodies_builder's strips have it). */
const GROUND = typeof a.ground === 'string' ? parseInt(a.ground, 16) : 0x626e24;
/** The page's own: figures in one row of a strip. */
const PER_ROW = 8;
/** The page's own: the L of clear ground more under each row of a fall's strip, so that no shadow of a row lies in the cells of the next (fall-sheet.py cuts them one by one; its cells are of whole pixels, so that two ticks of one key are the same pixels and a change from tick to tick can be measured). */
const FALL_ROOM = 0.5;
/** --fall: the body's fall tick by tick too (dev.ts, fall), killed in its opening or standing, an ease through that share of a key's time, the tints of the 'tint' trial by key. */
const FALL = typeof a.fall === 'string' ? (() => {
  const [where, share, row] = a.fall.split(':');
  if (where !== 'open' && where !== 'standing') throw new Error('still: --fall open:<share of a key\'s time>[:<cells a row>] or standing:...');
  const tints = Object.fromEntries((typeof a.tints === 'string' ? a.tints.split(',') : []).map((t) => { const [k, hex] = t.split('='); return [k, parseInt(hex, 16)]; }));
  return { open: where === 'open', share: Number(share ?? 0.33), perRow: Number(row ?? 13), tints, through: typeof a.through === 'string' ? parseInt(a.through, 16) : null };
})() : null;

/** --closing <share of the closing keys' time past at the blow>[:<ticks alive before the blow>[:<cells a row>]]: a giant killed as its opening closes (dev.ts, closing), the dead item as the scene lays it under this tree and as the contract builder's clause has it laid, a strip each at 1x. */
const CLOSING = typeof a.closing === 'string' ? (() => {
  const [gone, lead, row] = a.closing.split(':');
  if (!(Number(gone) > 0 && Number(gone) < 1)) throw new Error('still: --closing <share of the closing keys\' time past at the blow, between 0 and 1>[:<ticks alive before the blow>[:<cells a row>]]');
  return { gone: Number(gone), lead: Number(lead ?? 3), perRow: Number(row ?? 14) };
})() : null;

/** --blow <state>:<card>:<share>[,<state>:<card>:<share>...]: the body killed inside a card (dev.ts, blow), the dead item as the scene lays it under this tree and as the contract builder's head has it laid, a strip each at 1x for each death named. */
const BLOW = typeof a.blow === 'string' ? a.blow.split(',').map((one) => {
  const [state, card, share] = one.split(':');
  if (!['tell', 'strike', 'recovery'].includes(state) || !card || !(Number(share) > 0 && Number(share) < 1)) throw new Error('still: --blow <tell|strike|recovery>:<card>:<share of it past at the blow, between 0 and 1>[,...]');
  return { state, card, share: Number(share) };
}) : null;
/** The page's own: the ticks alive before the blow and the cells a row of a strip of --blow. */
const BLOW_LEAD = 1, BLOW_ROW = 14;

/** --into <attack>:<keys kept>[:<a cell every so many ticks>[:<cells a row>]]: the attack's recovery and the opening the loop plays after it too (dev.ts, into), as built and by the page's two trials, a strip each at 1x. */
const INTO = typeof a.into === 'string' ? (() => {
  const [card, kept, every, row] = a.into.split(':');
  if (!card || !(Number(kept) >= 1)) throw new Error('still: --into <attack>:<keys of its recovery kept>[:<a cell every so many ticks>[:<cells a row>]]');
  return { card, kept: Number(kept), every: Number(every ?? 10), perRow: Number(row ?? 10) };
})() : null;

/** --into-all <moments of the opening>[:<lands, split by +>]: of EVERY giant the page holds whose pack is entered (of those lands alone where named), its added attack's recovery into the opening key by key, as built (dev.ts, giants, intoKeys), a strip each at 1x under <out>/into-all/. */
const INTO_ALL = typeof a['into-all'] === 'string' ? (() => {
  const [open, lands] = a['into-all'].split(':');
  if (!(Number(open) >= 1)) throw new Error('still: --into-all <moments of the opening>[:<lands, split by +>]');
  return { open: Number(open), lands: lands ? lands.split('+') : null };
})() : null;

/** The packs the page enters: made here of assets-src/, or the committed ones of public/assets/ (`--pack committed`). */
const COMMITTED = a.pack === 'committed';
const PACK_URL = COMMITTED ? '/assets/' : `/${OUT}/pack/`;
const PACK_DIR = COMMITTED ? 'public/assets' : `${OUT}/pack`;
/** `--src`: the folder the packs are made of; `--packs`: further packs the page enters. */
const SRC = typeof a.src === 'string' ? a.src : 'assets-src';
const MORE = typeof a.packs === 'string' ? a.packs.split(',').filter(Boolean) : [];
const PACKER = 'pipeline/art/pack.mjs';
const KEPT = a.pack === 'kept';
if (KEPT && !existsSync(at(`${OUT}/pack/la1/pack.json`))) { console.error(`big still: --pack kept: no pack stands in ${OUT}/pack`); process.exit(1); }
const packed = COMMITTED ? { status: 0, stdout: 'pack: the committed packs of public/assets/ are entered; none is made\n', stderr: '' } : KEPT ? { status: 0, stdout: `pack: the pack made before in ${OUT}/pack is entered again; none is made\n`, stderr: '' } : spawnSync(process.execPath, [at(PACKER), '--src', SRC, '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(packed.stdout);
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

/** A name of replays/, or a path of a replay file of this tree (a ride recorded here, under out/). */
const REPLAY_FILE = REPLAY.endsWith('.json') ? REPLAY : `replays/${REPLAY}.json`;
const file = JSON.parse(readFileSync(at(REPLAY_FILE), 'utf8'));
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
const facts = [];
const save = (name, url) => { const bytes = pngBytes(url); writeFileSync(at(name), bytes); return createHash('sha256').update(bytes).digest('hex'); };

/** Step the replay until the test holds, at most `most` steps; answers what the rules say of the fight then. */
async function until(page, most, test) {
  return page.evaluate(([n, src, says]) => {
    const ok = new Function('f', `return (${src})(f)`);
    for (let i = 0; i < n; i++) {
      const f = window.bigDev[says]();
      if (ok(f)) return { ...f, step: window.showcase.run().step };
      window.showcase.advance(1);
    }
    return null;
  }, [most, test.toString(), SAYS]);
}

try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, ...(CALM ? { reducedMotion: 'reduce' } : {}) });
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
    await page.waitForFunction(() => Boolean(window.bigDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the big bodies page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    // the packs that stand in the folder the page is given: a land the packer passes by has none, and the page names it
    const loaded = await page.evaluate(([b, more, standing]) => window.bigDev.load(b, more, standing), [PACK_URL, MORE, standingPacks(at(PACK_DIR))]);
    if (!HOLD) console.log(`big still: ${name}: the hold's word is NOT handed to the painter (--hold off): ${await page.evaluate(() => window.bigDev.hold(false))}`);
    if (WALL) console.log(`big still: ${name}: the wall's words (fall, room) ARE HANDED to a lying part by the page (--wall on), no claim at play: ${await page.evaluate(() => window.bigDev.wall(true))}`);
    if (loaded.absent.length) console.log(`big still: packs of big bodies that do not stand in ${PACK_DIR} and are not entered: ${loaded.absent.join(', ')}`);
    const info = await page.evaluate(([f]) => window.showcase.loadReplay(f), [file]);
    // the fight asked: step to its warning (a fight stands, its number is the one asked)
    let seen = -1;
    let warning = null;
    if (AS_BEFORE) await page.evaluate(() => window.bigDev.before(true));
    if (ELITE) await page.evaluate(([id]) => window.bigDev.pick(id), [ELITE]);
    for (let k = 0; k <= (ELITE ? 0 : FIGHT); k++) {
      if (k > 0) await until(page, info.steps, (f) => f === null);
      warning = await until(page, info.steps, (f) => f !== null);
      if (warning === null) break;
      seen = k;
    }
    if (warning === null || seen !== (ELITE ? 0 : FIGHT)) { failed = true; console.error(`big still: ${name}: the replay ${REPLAY} holds no fight ${FIGHT}`); await context.close(); continue; }
    const hz = Math.round((await page.evaluate(() => window.showcase.run())).tick / ((await page.evaluate(() => window.showcase.clock())).tick / 60) / 60) || 60;
    console.log(ELITE ? `big still: ${name}: the first ${ELITE} stands in the level at step ${warning.step}, tick ${warning.tick} (on screen from tick ${warning.onScreenTick})` : `big still: ${name}: fight ${FIGHT}: the warning stands at step ${warning.step}, tick ${warning.tick}, to tick ${warning.warningUntil}`);
    if (probeS > 0) {
      const lines = await page.evaluate(([n, says]) => {
        const out = []; let last = '';
        for (let i = 0; i < n; i++) {
          const f = window.bigDev[says]();
          const now = f === null ? 'no fight' : `${f.stage} ${f.phase} ${f.attack} loop ${f.loop} step ${f.step}${f.open ? ' open' : ''}`;
          if (now !== last) { out.push(`step ${window.showcase.run().step} tick ${f ? f.tick : '-'}: ${now}${f && f.body ? ` (until ${f.until}; body ${f.body.id} ${f.body.form} at ${f.body.x.toFixed(2)}, ${f.body.y.toFixed(2)}, radius ${f.body.radius}, health ${f.body.health}; the window's middle at ${f.view.x.toFixed(2)}, ${f.view.y.toFixed(2)}, ${f.view.w.toFixed(2)} by ${f.view.h.toFixed(2)})` : ''}`); last = now; }
          window.showcase.advance(1);
        }
        return out;
      }, [Math.round(probeS * 60), SAYS]);
      for (const l of lines) console.log(`  ${l}`);
      await context.close();
      continue;
    }
    if (keysS !== 0) {
      // --keys: every step of the fight from its warning, drawn (no picture kept) so that the painter is handed its item, and the key the body's code named in it
      // (with the word and the speed its code was told, and whether the item said `stunned`: a Freeze or a stun holds it)
      // and where the rules place the body in that step (x, y in L; null while the fight has no body): which way it walks, read with no picture made
      // and the middle of the view (vx, vy in L): whether the body is on the screen in that step
      // the fight's body is picked as the stills pick it (from the first step it stands), its painter told by the rules, and the ride goes to the warning's step again
      const stands = await until(page, info.steps, (f) => f !== null && !!f.body);
      if (stands === null) { failed = true; console.error(`big still: ${name}: fight ${FIGHT} of ${REPLAY} never has a body`); await context.close(); continue; }
      await page.evaluate(([id, s]) => { window.bigDev.pick(id); window.bigDev.says('rules'); window.showcase.toTick(s); }, [stands.body.id, warning.step]);
      const rows = [], most = keysS > 0 ? Math.round(keysS * 60) : info.steps;
      let over = false, last = false;
      while (!over && rows.length < most) {
        const part = await page.evaluate(async ([n, says]) => {
          const out = [];
          for (let i = 0; i < n; i++) {
            // the ride's last step: a fight that stands to the ride's end (the level's last) ends there
            const was = window.showcase.run().step;
            window.showcase.advance(1);
            if (window.showcase.run().step === was) return { out, over: true, last: true };
            const f = window.bigDev[says]();
            if (f === null) return { out, over: true };
            await window.showcase.renderGame({ alpha: 1, interface: false });
            const l = window.bigDev.painted();
            out.push({ step: window.showcase.run().step, says: `${f.stage} ${f.phase} ${f.attack}`.trim(), key: l && l.key ? (l.over ? `${l.key} + ${l.over}` : l.key) : null, now: l ? l.now : null, hitAt: l ? l.hitAt : null, word: l ? l.word : null, speed: l ? l.speed : null, stunned: l ? l.stunned : null, x: f.body ? f.body.x : null, y: f.body ? f.body.y : null, vx: f.view ? f.view.x : null, vy: f.view ? f.view.y : null });
          }
          return { out, over: false };
        }, [Math.min(600, most - rows.length), SAYS]);
        rows.push(...part.out);
        over = part.over;
        if (part.last) last = true;
      }
      writeFileSync(at(`${OUT}/KEYS-${TAG}-${name}.json`), JSON.stringify({ browser: version, drawing, replay: REPLAY, pack: PACK_DIR, fight: FIGHT, window: name, warningStep: warning.step, steps: rows.length, toTheFightsEnd: over && !last, toTheRidesLastStep: last, rows }));
      console.log(`big still: ${name}: fight ${FIGHT}: ${rows.length} steps from the warning${last ? ', to the last step of the ride' : over ? ', to the step no fight stands' : ''}; the key named in each: ${OUT}/KEYS-${TAG}-${name}.json`);
      await context.close();
      continue;
    }
    // the moment asked: the first tick of the phase, then on by its share
    const inPhase = `f !== null && f.stage === 'fight' && f.phase === '${M_PHASE}' && (('${M_ATTACK}' === '') || f.attack === '${M_ATTACK}')`;
    if (!picked) {
      // --nth seen: look at the first times the fight stands so, in this page, then go back to the fight's first step
      picked = true;
      if (!(ELITE && M_PHASE === 'move')) {
        const rows = [];
        for (let k = 0; k < SEEN_MOST; k++) {
          if (k > 0) await until(page, info.steps, new Function('f', `return !(${inPhase})`));
          const b = await until(page, info.steps, new Function('f', `return ${inPhase}`));
          if (b === null || !b.body) break;
          const part = (await page.evaluate(([id]) => window.bigDev.pick(id), [b.body.id])).part;
          const L = JSON.parse(readFileSync(at(`${SRC}/${part}/part.json`), 'utf8')).size.L;
          const g = await until(page, info.steps, new Function('f', `return f === null || f.tick >= ${b.tick + Math.floor((b.until - b.tick) * Number(M_SHARE ?? 0.5))}`));
          if (g === null || !g.body) break;
          const misses = names.filter((n) => !insideOf(g, L, cfg.windows[n].width, cfg.windows[n].height, TOP[n]));
          const covered = coveredOf(g, L);
          rows.push({ nth: k, step: g.step, tick: g.tick, attack: g.attack, misses, covered });
          console.log(`big still: seen: time ${k} of ${M_PHASE} ${M_ATTACK || `(${g.attack})`}: step ${g.step}, tick ${g.tick}, the body ${(g.body.x - g.view.x).toFixed(2)}, ${(g.body.y - g.view.y).toFixed(2)} L from the view's middle: ${misses.length === 0 ? 'inside all windows' : `not whole inside ${misses.join(', ')}`}${g.rider ? `; the knight ${(g.rider.x - g.body.x).toFixed(2)}, ${(g.rider.y - g.body.y).toFixed(2)} L from its feet${covered ? ', over it' : ''}` : ''}`);
          if (misses.length === 0 && !covered) break;
        }
        if (rows.length === 0) { failed = true; console.error(`big still: seen: the fight never stands in ${M_PHASE} ${M_ATTACK}`); await context.close(); continue; }
        // the fewest windows missed; among those, one the knight does not stand over; among those, the first
        const worth = (r) => r.misses.length * 2 + (r.covered ? 1 : 0);
        const best = rows.reduce((p, r) => (worth(r) < worth(p) ? r : p));
        NTH = best.nth;
        seenSaid = { nth: best.nth, misses: best.misses, covered: best.covered, looked: rows };
        console.log(`big still: seen: time ${NTH} is taken${best.misses.length ? `; the body is not whole inside ${best.misses.join(', ')} at any of the ${rows.length} times looked at` : ''}${best.covered ? '; the knight stands over it at each of them that is as good' : ''}`);
        await page.evaluate(([s]) => window.showcase.toTick(s), [warning.step]);
      }
    }
    // the Nth time the fight stands so (--nth, from 0): past each earlier one first
    let begun = null;
    for (let k = 0; k <= NTH; k++) {
      if (k > 0) await until(page, info.steps, new Function('f', `return !(${inPhase})`));
      begun = await until(page, info.steps, new Function('f', `return ${inPhase}`));
      if (begun === null) break;
    }
    if (begun === null) { failed = true; console.error(`big still: ${name}: the fight never stands in ${M_PHASE} ${M_ATTACK} a ${NTH + 1}. time`); await context.close(); continue; }
    // the page shows the body of this fight from here on (the giant's fight, the boss's)
    const giant = await page.evaluate(([id]) => window.bigDev.pick(id), [begun.body.id]);
    // on by the share asked, counted in ticks of the rules: a step in which the rules stand still (a panel is open) is no tick
    // (an elite that walks has no tick its state ends: the share is then of the arrival's grace, from the tick it came on screen)
    const span = ELITE && M_PHASE === 'move' ? giant.clips.arrival.ticks : begun.until - begun.tick;
    // (it is first in the level off screen: the arrival is counted from the tick the rules say it came on screen)
    if (ELITE && M_PHASE === 'move' && begun.onScreenTick < 0) begun = (await until(page, info.steps, (f) => f === null || f.onScreenTick >= 0)) ?? begun;
    const from0 = ELITE && M_PHASE === 'move' && begun.onScreenTick >= 0 ? Math.max(begun.tick, begun.onScreenTick) : begun.tick;
    const on = from0 + Math.floor(span * Number(M_SHARE ?? 0.5));
    if (AFTER) {
      // a still a tick asked, the game as it is (`item`) and the painter told by the rules (`rules`), the same step
      let asked = 0, last = null;
      for (const k of AFTER) {
        // (--elite-next on: before the first still, a time none of that id stands in the level is waited through)
        const g = await until(page, info.steps, new Function('f', ELITE_NEXT && last === null ? `return f !== null && f.tick >= ${from0 + k}` : `return f === null || f.tick >= ${from0 + k}`));
        if ((g === null || g.view === undefined) && PAST_END && last !== null) {
          // `--past-end on`: no fight stands (a boss that is not the level's last leaves the rules' fight at its kill):
          // the game as it is alone (`item`), at the rules' tick asked, the body's place the last the fight said
          const w = await page.evaluate(([n, tick]) => {
            for (let i = 0; i < n; i++) { const now = window.bigDev.where(); if (now === null) return null; if (now.tick >= tick) return { ...now, step: window.showcase.run().step }; window.showcase.advance(1); }
            return null;
          }, [info.steps, from0 + k]);
          if (w === null) { failed = true; console.error(`big still: ${name}: the ride is over before the tick ${k} after the moment`); break; }
          const shot = await page.evaluate(async () => { window.bigDev.says('item'); const url = await window.showcase.gamePng({ alpha: 1 }); return { url, painted: window.bigDev.painted() }; });
          const out = `${OUT}/${TAG}-${name}-after${String(k).padStart(3, '0')}-item.png`;
          const sha256 = save(out, shot.url);
          facts.push({ file: out, window: name, width, height, replay: REPLAY, after: k, step: w.step, tick: w.tick, fight: FIGHT, ...(ELITE ? { enemy: last.enemyId } : {}), phase: null, attack: null, until: null, body: last.body, view: w.view, pxPerL: Math.max(width / w.view.w, height / w.view.h), painter: 'item', pastEnd: true, lastOfFight: { tick: last.tick, phase: last.phase, attack: last.attack }, handed: shot.painted ? { id: shot.painted.id, now: shot.painted.now, deadAt: shot.painted.deadAt, diedIn: shot.painted.diedIn, stand: shot.painted.stand, flags: shot.painted.flags } : null, spin: null, key: null, word: null, speed: null, sha256 });
          console.log(`big still: ${out}  ${width}x${height}  step ${w.step}, tick ${w.tick} (${w.tick - from0} after): no fight stands (the last it said: tick ${last.tick}, ${last.phase} ${last.attack}); painter item; the item its painter was handed last: ${shot.painted ? JSON.stringify({ now: shot.painted.now, deadAt: shot.painted.deadAt, diedIn: shot.painted.diedIn, stand: shot.painted.stand }) : 'none'}`);
          asked += 1;
          continue;
        }
        if (g === null || g.view === undefined) { failed = true; console.error(`big still: ${name}: the fight is over before the tick ${k} after the moment`); break; }
        last = g;
        const run = await page.evaluate(() => window.showcase.run());
        for (const mode of ['item', 'rules']) {
          const shot = await page.evaluate(async ([m]) => { window.bigDev.says(m); const url = await window.showcase.gamePng({ alpha: 1 }); return { url, painted: window.bigDev.painted() }; }, [mode]);
          const out = `${OUT}/${TAG}-${name}-after${String(k).padStart(3, '0')}-${mode}.png`;
          const sha256 = save(out, shot.url);
          facts.push({ file: out, window: name, width, height, replay: REPLAY, after: k, step: run.step, tick: g.tick, fight: FIGHT, ...(ELITE ? { enemy: g.enemyId } : {}), phase: g.phase, attack: g.attack, until: g.until, body: g.body, view: g.view, pxPerL: Math.max(width / g.view.w, height / g.view.h), painter: mode, spin: shot.painted?.spin ?? null, key: shot.painted?.key ?? null, word: shot.painted?.word ?? null, speed: shot.painted?.speed ?? null, sha256 });
          console.log(`big still: ${out}  ${width}x${height}  step ${run.step}, tick ${g.tick} (${g.tick - from0} after): ${ELITE ? `enemy ${g.enemyId}, ` : ''}${g.phase} ${g.attack}; painter ${mode}, count handed ${shot.painted?.spin ?? 'none'}, key ${shot.painted?.key ?? 'not said'}`);
        }
        asked += 1;
      }
      const got = await page.evaluate(([says]) => ({ ...window.bigDev[says](), run: window.showcase.run() }), [SAYS]);
      if (errors.length) { failed = true; console.error(`big still: errors of the page at ${name}: ${errors.join(' | ')}`); }
      console.log(`big still: ${name}: ${asked} of ${AFTER.length} ticks drawn from tick ${from0} of ${giant.id}; installBodies named ${loaded.named}, installBig ${loaded.big}, packs entered ${loaded.entered.join(', ')}; the painter was asked ${got.asked === undefined ? 'a count of times not read (no fight stands at the end)' : `${got.asked} times`}; requests to another site: ${outside.length}`);
      if (loaded.big < 1 || loaded.entered.length < 2 || outside.length) failed = true;
      await context.close();
      continue;
    }
    await until(page, info.steps, new Function('f', `return f === null || f.tick >= ${on}`));
    const got = await page.evaluate(([says]) => ({ ...window.bigDev[says](), run: window.showcase.run() }), [SAYS]);
    // no fight stands at the moment asked: the share is of the length the phase was to have, and the fight was
    // over before that tick came (its body killed sooner, or the ride at its last step). Said, and nothing made.
    if (got.view === undefined) { failed = true; console.error(`big still: ${name}: no fight stands at the moment asked: ${M_PHASE} ${M_ATTACK} at the share ${M_SHARE ?? 0.5} is the tick ${on}, ${on - from0} ticks into the ${span} the phase was to last from the tick ${from0}, and the fight was over before it; ask a smaller share`); await context.close(); continue; }
    const pxPerL = Math.max(width / got.view.w, height / got.view.h);
    if (BESIDE.length) console.log(`big still: ${name}: drawn beside the fight's body by the page, not placed by the rules: ${(await page.evaluate(([l]) => window.bigDev.beside(l), [BESIDE])).join(', ')}`);
    // the door loads of a pack only the groups the level's bodies lie in: the bodies beside are asked for by name
    if (BESIDE.length) console.log(`big still: ${name}: brought into the picture memory for it: ${(await page.evaluate(() => window.bigDev.besideEnter())).join(', ')}`);
    for (const mode of ['off', 'item', 'rules']) {
      const url = await page.evaluate(async ([m]) => { window.bigDev.says(m); return window.showcase.gamePng({ alpha: 1 }); }, [mode]);
      const out = `${OUT}/${TAG}-${name}-${mode}.png`;
      const sha256 = save(out, url);
      facts.push({ file: out, window: name, width, height, replay: REPLAY, step: got.run.step, tick: got.tick, waveS: got.run.wave / 60, fight: FIGHT, phase: got.phase, attack: got.attack, until: got.until, loop: got.loop, body: got.body, view: got.view, pxPerL, painter: mode, sha256 });
      console.log(`big still: ${out}  ${width}x${height}  step ${got.run.step}, tick ${got.tick}: ${got.phase} ${got.attack}, ${got.until - got.tick} ticks left; body at ${got.body ? `${got.body.x.toFixed(2)}, ${got.body.y.toFixed(2)}` : 'none'}; ${pxPerL.toFixed(2)} px a L; painter ${mode}`);
    }
    // the strips of the body alone, every key, at this window's pixels a L: 100 percent and 400 percent
    const moments = await page.evaluate(() => window.bigDev.moments());
    for (const zoom of [1, 4]) {
      const s = await page.evaluate(([m, px, z, g, n]) => window.bigDev.strip(m, px, z, g, n), [moments, pxPerL, zoom, GROUND, PER_ROW]);
      const out = `${OUT}/strip-${name}-${zoom}x.png`;
      const sha256 = save(out, s.url);
      facts.push({ file: out, window: name, body: giant.id, width: s.width, height: s.height, pxPerL, zoom, perRow: PER_ROW, cellW: s.cellW, cellH: s.cellH, labels: moments.map((m) => m.label), frames: s.frames, sha256 });
    }
    console.log(`big still: ${name}: strips of ${moments.length} moments at 1x and 4x of ${giant.id}`);
    // --fall: the body's fall tick by tick, as built and by the page's own trials of an ease (dev.ts, fall), a strip each at 1x
    if (FALL) {
      // 'plain' (the body less the ease its clips name) only where the body names one: elsewhere it is 'built'
      for (const way of [...(giant.eases ? ['plain'] : []), 'built', 'cross', 'over', 'tint']) {
        const f = await page.evaluate(([w, o, sh, t]) => window.bigDev.fall(w, o, sh, t), [way, FALL.open, FALL.share, FALL.tints]);
        // each strip on the strips' ground and, where --through names one, on a second ground too: what of the ground shows through a body is measured from the two (fall-sheet.py)
        for (const [ground, tag] of [[GROUND, ''], ...(FALL.through === null ? [] : [[FALL.through, '-through']])]) {
          const s = await page.evaluate(([m, px, g, n, room]) => window.bigDev.strip(m, px, 1, g, n, 1, room, true), [f.moments, pxPerL, ground, FALL.perRow, FALL_ROOM]);
          const out = `${OUT}/fall-${way}${tag}-${name}-1x.png`;
          const sha256 = save(out, s.url);
          facts.push({ file: out, window: name, body: giant.id, fall: way, second: tag !== '', open: FALL.open, share: FALL.share, tints: FALL.tints, ground, hitstop: f.hitstop, stand: f.stand, fallTicks: f.fall, ease: f.ease, width: s.width, height: s.height, pxPerL, zoom: 1, perRow: FALL.perRow, cellW: s.cellW, cellH: s.cellH, labels: f.moments.map((m) => m.label), frames: s.frames, sha256 });
          console.log(`big still: ${out}  ${s.width}x${s.height}  the fall ${way}, ${f.moments.length} ticks (hitstop ${f.hitstop}, a key ${f.stand}, the fall ${f.fall}, an ease ${f.ease})`);
        }
      }
    }
    // --closing: a giant killed as its opening closes, before and now (dev.ts, closing), a strip each at 1x
    if (CLOSING) {
      const f = await page.evaluate(([g, l]) => window.bigDev.closing(g, l), [CLOSING.gone, CLOSING.lead]);
      for (const way of ['before', 'now']) {
        const s = await page.evaluate(([m, px, g, n, room]) => window.bigDev.strip(m, px, 1, g, n, 1, room, true), [f[way], pxPerL, GROUND, CLOSING.perRow, FALL_ROOM]);
        const out = `${OUT}/closing-${way}-${name}-1x.png`;
        const sha256 = save(out, s.url);
        facts.push({ file: out, window: name, body: giant.id, closing: way, gone: CLOSING.gone, lead: f.lead, tail: f.tail, left: f.left, opening: f.opening, hitstop: f.hitstop, fallTicks: f.fall, ground: GROUND, width: s.width, height: s.height, pxPerL, zoom: 1, perRow: CLOSING.perRow, cellW: s.cellW, cellH: s.cellH, labels: f[way].map((m) => m.label), frames: s.frames, sha256 });
        console.log(`big still: ${out}  ${s.width}x${s.height}  killed as the opening closes, ${way}: ${f[way].length} cells (${f.lead} alive, the closing keys ${f.tail} ticks, ${f.left} left at the blow, hitstop ${f.hitstop}, the fall ${f.fall})`);
      }
    }
    // --blow: the body killed inside a card, before and now (dev.ts, blow), a strip each at 1x for each death named
    if (BLOW) {
      for (const [k, one] of BLOW.entries()) {
        const f = await page.evaluate(([st, c, sh, l]) => window.bigDev.blow(st, c, sh, l), [one.state, one.card, one.share, BLOW_LEAD]);
        for (const way of ['before', 'now']) {
          const s = await page.evaluate(([m, px, g, n, room]) => window.bigDev.strip(m, px, 1, g, n, 1, room, true), [f[way], pxPerL, GROUND, BLOW_ROW, FALL_ROOM]);
          const out = `${OUT}/blow-${k}-${way}-${name}-1x.png`;
          const sha256 = save(out, s.url);
          facts.push({ file: out, window: name, body: giant.id, blow: way, of: k, state: f.state, card: f.card, share: one.share, ticks: f.ticks, past: f.past, lead: f.lead, hitstop: f.hitstop, fallTicks: f.fall, ground: GROUND, width: s.width, height: s.height, pxPerL, zoom: 1, perRow: BLOW_ROW, cellW: s.cellW, cellH: s.cellH, labels: f[way].map((m) => m.label), frames: s.frames, sha256 });
          console.log(`big still: ${out}  ${s.width}x${s.height}  killed in the ${f.state} of ${f.card}, ${way}: ${f[way].length} cells (${f.lead} alive, ${f.past} of ${f.ticks} ticks past at the blow, hitstop ${f.hitstop}, the fall ${f.fall})`);
        }
      }
    }
    // --into: an attack's recovery and the opening the loop plays after it, as built and by the page's own trials (dev.ts, into), a strip each at 1x
    if (INTO) {
      // the page's trials are of a body that names no count (dev.ts, into): one that names its own is shown as built alone
      for (const way of giant.into === null ? ['built', 'low', 'late'] : ['built']) {
        const f = await page.evaluate(([w, c, k, e]) => window.bigDev.into(w, c, k, e), [way, INTO.card, INTO.kept, INTO.every]);
        const s = await page.evaluate(([m, px, g, n, room]) => window.bigDev.strip(m, px, 1, g, n, 1, room, true), [f.moments, pxPerL, GROUND, INTO.perRow, FALL_ROOM]);
        const out = `${OUT}/into-${way}-${name}-1x.png`;
        const sha256 = save(out, s.url);
        facts.push({ file: out, window: name, body: giant.id, into: way, card: INTO.card, kept: f.kept, keys: f.keys, every: f.every, recovery: f.recovery, opening: f.opening, leftOut: f.leftOut, ground: GROUND, width: s.width, height: s.height, pxPerL, zoom: 1, perRow: INTO.perRow, cellW: s.cellW, cellH: s.cellH, labels: f.moments.map((m) => m.label), frames: s.frames, sha256 });
        console.log(`big still: ${out}  ${s.width}x${s.height}  the recovery of ${INTO.card} into the opening, ${way}: ${f.moments.length} cells, one every ${f.every} ticks (the recovery ${f.recovery}, the opening ${f.opening}, ${f.kept} of ${f.keys} keys kept, the keys left out ${f.leftOut} ticks)`);
      }
    }
    // --into-all: of every giant of an entered pack, its added attack's recovery into the opening key by key, as built (dev.ts, giants, intoKeys), a strip each at 1x
    if (INTO_ALL) {
      const all = await page.evaluate(() => window.bigDev.giants());
      const can = all.filter((g) => g.entered && (!INTO_ALL.lands || INTO_ALL.lands.includes(g.pack)));
      console.log(`big still: ${name}: --into-all: the page holds ${all.length} giants of two attacks; drawn ${can.length}; not drawn: ${all.filter((g) => !can.includes(g)).map((g) => `${g.look} (${g.entered ? 'its land not asked' : `the pack ${g.pack} does not stand`})`).join(', ') || 'none'}`);
      // the door loads of a pack only the groups the level's bodies lie in: each giant is asked for by name (dev.ts, besideEnter), then none stands beside
      await page.evaluate(([l]) => window.bigDev.beside(l), [can.map((g) => ({ look: g.look, dx: 0, dy: 0, state: 'rest' }))]);
      const brought = await page.evaluate(() => window.bigDev.besideEnter());
      await page.evaluate(() => window.bigDev.beside([]));
      console.log(`big still: ${name}: --into-all: brought into the picture memory: ${brought.length} bodies`);
      mkdirSync(at(`${OUT}/into-all`), { recursive: true });
      for (const g of can) {
        await page.evaluate(([l]) => window.bigDev.pick(l), [g.look]);
        const f = await page.evaluate(([o]) => window.bigDev.intoKeys(o), [INTO_ALL.open]);
        const s = await page.evaluate(([m, px, gr, n, room]) => window.bigDev.strip(m, px, 1, gr, n, 1, room, true), [f.moments, pxPerL, GROUND, f.moments.length, FALL_ROOM]);
        const out = `${OUT}/into-all/${g.look}-${name}-1x.png`;
        const sha256 = save(out, s.url);
        facts.push({ file: out, window: name, body: g.look, part: g.part, land: g.pack, intoAll: true, card: f.card, prefix: f.prefix, keys: f.keys, before: f.before, closing: f.closing, closingTicks: f.closingTicks, named: f.named, recovery: f.recovery, opening: f.opening, ground: GROUND, width: s.width, height: s.height, pxPerL, zoom: 1, perRow: f.moments.length, cellW: s.cellW, cellH: s.cellH, labels: f.moments.map((m) => m.label), frames: s.frames, sha256 });
        console.log(`big still: ${out}  ${s.width}x${s.height}  ${g.look}: the recovery of ${f.card} (${f.keys} keys, ${f.before} shown in its ${f.recovery} ticks) into the opening (${f.opening} ticks, ${f.closing} keys of the recovery in its last ${f.closingTicks}), ${f.moments.length} cells`);
      }
      // the fight's own body is the page's again
      await page.evaluate(([l]) => window.bigDev.pick(l), [giant.id]);
    }
    // (the clip of the wide window, or of the one window named: a ride begun in that window's own shape)
    if (clipS > 0 && (name === 'wide' || names.length === 1)) {
      const dir = name === 'wide' ? `${OUT}/clip` : `${OUT}/clip-${name}`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const from = begun.step - Math.round(leadS * 60);
      await page.evaluate(([s]) => { window.bigDev.says('rules'); window.showcase.toTick(s); }, [from]);
      const said = [];
      // steps in which the rules stood still (a panel open): a clip of an attack should hold none
      let stood = 0, lastTick = -2;
      const track = [];
      const boxes = [];
      const keys = [];
      for (let i = 0; i < clipS * 60; i++) {
        const shot = await page.evaluate(async ([says, box, px, w, h, face]) => {
          window.showcase.advance(1);
          const f = window.bigDev[says]();
          let url = await window.showcase.gamePng({ alpha: 1, interface: face });
          // the body's place; once it is out of the state (its fight ended), its last place, so the box stays on its death
          const w0 = window.bigDev.where();
          if (f && f.body) window.bigLastPlace = { x: f.body.x, y: f.body.y };
          const at = w0 && window.bigLastPlace ? { body: window.bigLastPlace, view: { x: w0.view.x, y: w0.view.y } } : null;
          let cut = null;
          if (box) {
            // the frame cut to a box round the body's place, in the page: the game's own pixels, none changed (--clip-box)
            const cx = w / 2 + (at ? (at.body.x - at.view.x) * px : 0), cy = h / 2 + (at ? (at.body.y - at.view.y) * px : 0);
            const x0 = Math.max(0, Math.min(w - box.w, Math.round(cx - box.left))), y0 = Math.max(0, Math.min(h - box.h, Math.round(cy - box.above)));
            const im = new Image();
            im.src = url;
            await im.decode();
            const c = document.createElement('canvas');
            c.width = box.w;
            c.height = box.h;
            c.getContext('2d').drawImage(im, -x0, -y0);
            url = c.toDataURL('image/png');
            cut = [x0, y0, Math.round((cx - x0) * 100) / 100, Math.round((cy - y0) * 100) / 100];
          }
          // the words the page handed a boss's part (dev.ts, partFromRules; under a painter told by the rules alone), where it handed any
          const p0 = w0 && w0.part;
          const part = p0 && (p0.state || p0.deadAt !== null) ? `; part: ${[p0.state ? `state ${p0.state}` : '', p0.until !== null ? 'until' : '', p0.deadAt !== null ? 'deadAt' : '', p0.fall !== null ? `fall ${p0.fall}` : '', p0.room !== null ? `room ${Math.round(p0.room * 1000) / 1000}` : ''].filter(Boolean).join(', ')}` : '';
          // the key the body's code named for the item its painter was handed in this frame (dev.ts, painted); null where it was not painted
          const l0 = window.bigDev.painted();
          // with the sink's own `now` of that call: a frame in which the body was not painted carries the `now` of the frame before
          const key = l0 && l0.key ? { key: l0.over ? `${l0.key} + ${l0.over}` : l0.key, now: l0.now, facing: l0.facing, side: l0.side } : null;
          return { url, now: `${f ? `${f.phase} ${f.attack}` : 'no fight'}${part}`, tick: f ? f.tick : w0 ? w0.tick : -1, at, cut, key };
        }, [SAYS, clipBox, pxPerL, width, height, clipFace]);
        // where the body stands in each frame (the window follows the knight): the proof's strip is cut about it
        track.push(shot.at);
        keys.push(shot.key);
        if (shot.cut) boxes.push(shot.cut);
        writeFileSync(at(`${dir}/${String(i).padStart(4, '0')}.png`), pngBytes(shot.url));
        if (said[said.length - 1]?.now !== shot.now) said.push({ frame: i, now: shot.now });
        if (shot.tick === lastTick) stood++;
        lastTick = shot.tick;
      }
      facts.push({ clip: dir, window: name, width, height, frames: clipS * 60, perSecond: 60, fromStep: from, painter: 'rules', interface: clipFace, calm: await page.evaluate(() => window.bigDev.calm()), phases: said, stepsTheRulesStood: stood, track, keys, ...(clipBox ? { box: clipBox, boxes } : {}) });
      console.log(`big still: ${dir}: ${clipS * 60} frames, one a step, from step ${from}, the rules stood still in ${stood} of them: ${said.map((s) => `${s.frame} ${s.now}`).join('; ')}`);
    }
    if (errors.length) { failed = true; console.error(`big still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    console.log(`big still: ${name}: installBodies named ${loaded.named}, installBig ${loaded.big}, packs entered ${loaded.entered.join(', ')}; the painter of ${giant.id} was asked ${got.asked} times before the stills; requests to another site: ${outside.length}; steps a second ${hz}`);
    if (loaded.big < 1 || loaded.entered.length < 2) { failed = true; console.error(`big still: ${name}: the painter or a pack did not stand`); }
    if (MORE.some((n) => !loaded.entered.includes(n))) { failed = true; console.error(`big still: ${name}: a pack named by --packs was not entered: ${MORE.filter((n) => !loaded.entered.includes(n)).join(', ')}`); }
    if (outside.length) failed = true;
    await context.close();
  }
  if (probeS <= 0 && keysS === 0) {
    const pack = JSON.parse(readFileSync(at(`${PACK_DIR}/la1/pack.json`), 'utf8'));
    writeFileSync(at(`${OUT}/FACTS-${TAG}.json`), JSON.stringify({ browser: version, drawing, replay: REPLAY, pack: PACK_DIR, wall: WALL, fight: ELITE ? null : FIGHT, elite: ELITE || null, moment: [M_PHASE, M_ATTACK, M_SHARE], asBefore: AS_BEFORE, nth: NTH, seen: seenSaid, topStrip: SEEN ? TOP : null, packPxPerL: pack.pxPerL, stills: facts }, null, 2) + '\n');
  }
  console.log(`big still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
