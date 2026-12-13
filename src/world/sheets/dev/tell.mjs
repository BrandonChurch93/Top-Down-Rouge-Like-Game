// A painted body in a card's tell beside one of its kind walking, through the app's door: the run of the real
// rules on the level page, the door entered (`install` and the door's `enter`, R8), then the run ridden on
// until the scene hands the body's painter an item that says `tell` (tell.ts stands between the two and keeps
// the item's words and the frames laid). One still of the game's window (PNG) and the look at both bodies at
// 400 percent (tell.py, a proof sheet: JPEG of quality 92), with the facts beside them.
//   node src/world/sheets/dev/tell.mjs --look enemy_la1_boar_raider --what "Boar Raider"
//   --forms regular,event,helper   the forms watched (default: these)
//   --state tell --share 0.5       the state looked for and the least share of it spent
//   --walk move                    the clip a walking body's own frame is of (the bodies' name for it)
//   --to 240 --stride 6 --skip 0   the rules' clock it gives up at; ticks between two looks; moments passed by
//   --clear 6                      the teller's least way from the knight, in its own radii (he is drawn over it)
//   --teller elite                 the one form the teller must be of (default: any watched form), the walker of any
//   --replay judged/<file>.json    ride this committed replay (its own seed, start and inputs) in the place of
//                                  the page's rider, whose slow round may fall before an elite tells; the
//                                  file's checkpoints are held against the run's own up to the picture
//   --self                         the walker is the teller ITSELF at an earlier tick of the same ride (a body that is
//                                  one alone, as a named elite): the ride is ridden a second time to that tick
//                                  for its still, and the sheet says both ticks
//   --lead 4                       with --self and a replay: the seconds before each tell that are looked at too
//   --card "<words>"               of a body of more cards than one: the act of the card whose name holds the words
//   --margin 6                     a body is whole in the window this many of its own radii from every side
//   --moving approach              the words a body of the fight says while it walks (the fight's pose), beside none and "move"
//   --joined "<words>"             the tree it ran in when that is not a pushed rev (a scratch join), kept in the record
//   --seed 20261202 --window wide --base /assets/
//   --out out/work/sheets/tells    the folder of the still, the sheet and the facts. Where it is not typed they go
//                                  under out/work/ (git leaves it out): a run to look turns no committed proof. The
//                                  committed sheets are made again only by a typed `--out pipeline/art/proof`
// Exit 0 only when the tell was found and the teller's own frame is of another clip than the walker's.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`tell: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const { width, height } = cfg.windows[name];
const look = typeof a.look === 'string' ? a.look : 'enemy_la1_boar_raider';
const what = typeof a.what === 'string' ? a.what : look;
const forms = (typeof a.forms === 'string' ? a.forms : 'regular,event,helper').split(',');
const state = typeof a.state === 'string' ? a.state : 'tell';
const walk = typeof a.walk === 'string' ? a.walk : 'move';
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const share = num(a.share, 0.5), to = num(a.to, 240), stride = num(a.stride, 6), skip = num(a.skip, 0), clear = num(a.clear, 6);
const self = Boolean(a.self), lead = num(a.lead, 4);
// the walkers whose seen pixels are counted before one is shown (the nearest to the teller first)
const MEASURED = 12;
const margin = num(a.margin, 6);
const movingToo = typeof a.moving === 'string' ? a.moving.split(',') : [];
const replay = typeof a.replay === 'string' ? { path: a.replay, text: readFileSync(at(a.replay)) } : null;
const replayFile = replay === null ? null : JSON.parse(replay.text.toString('utf8'));
const seed = replayFile === null ? num(a.seed, 20261202) : replayFile.seed;
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/tells';
const packBase = typeof a.base === 'string' ? a.base : '/assets/';
const PAGE = '/src/world/sheets/dev/tell.html';
const ALPHA = 0.5;

const git = (...c) => spawnSync('git', c, { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const server = await createServer({
  // appType 'mpa': a path that is not there is answered 404, as a plain host of files answers it. Vite's default
  // answers such a path with the root index.html, whose script (src/app/main.ts) this server cannot transform:
  // `virtual:showcase-config` is made by the project's own config, which is not read here (configFile: false).
  configFile: false, root: ROOT, logLevel: 'error', appType: 'mpa',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/tell.html'] },
  cacheDir: at('out/work/sheets/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const outside = [], errors = [];
  /** A page of the level with the ride begun, the door entered and the watch laid: the same for every ride of this tool. */
  const open = async () => {
    const page = await context.newPage();
    page.setDefaultTimeout(0);
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sheetsLevel) && Boolean(window.sheetsTell), null, { timeout: 60000 }).catch(() => { throw new Error(`the page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    if (replayFile === null) await page.evaluate(([s]) => window.sheetsLevel.startRun('computer', s), [seed]);
    else await page.evaluate(([f]) => window.sheetsLevel.startReplay(f), [replayFile]);
    const door = await page.evaluate(([b]) => window.sheetsLevel.world(b), [packBase]);
    if (!door.ready || !door.stood || door.faults.length) throw new Error(`the door did not stand: ${JSON.stringify(door)}`);
    const watch = await page.evaluate(([l, f, g]) => window.sheetsTell.watch(l, f, g), [look, forms, [door.level.split('.')[0], door.pack.toUpperCase()]]);
    if (!watch.forms.length || watch.ground === null) throw new Error(`nothing to watch: ${JSON.stringify(watch)}`);
    return { page, door, watch };
  };
  /** The still of the picture now drawn, and the same picture with the body `id` left out; the picture drawn again after is the first, byte for byte. */
  const stills = async (page, id, role) => {
    const url = await page.evaluate(([al]) => window.sheetsLevel.png(al), [ALPHA]);
    const out = await page.evaluate(([al, i]) => { window.sheetsTell.leaveOut(i); const u = window.sheetsLevel.png(al); window.sheetsTell.leaveOut(null); return u; }, [ALPHA, id]);
    const again = await page.evaluate(([al]) => window.sheetsLevel.png(al), [ALPHA]);
    const bytes = pngBytes(url);
    if (!pngBytes(again).equals(bytes)) throw new Error('the picture drawn again after a body was left out is not the first picture: the marks would be measured on another picture');
    mkdirSync(at('out/work/sheets/tell'), { recursive: true });
    const without = `out/work/sheets/tell/without-${role}-${id}.png`;
    writeFileSync(at(without), pngBytes(out));
    return { bytes, without };
  };
  /** How many pixels of the picture now drawn change when the body `id` alone is left out (counted in the page, on the two pictures themselves). */
  const seenPx = async ([al, id]) => {
    const load = (u) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('a still did not decode')); im.src = u; });
    const withIt = window.sheetsLevel.png(al);
    window.sheetsTell.leaveOut(id);
    const withoutIt = window.sheetsLevel.png(al);
    window.sheetsTell.leaveOut(null);
    const data = (im) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height).data; };
    const [p, q] = (await Promise.all([load(withIt), load(withoutIt)])).map(data);
    let n = 0;
    for (let k = 0; k < p.length; k += 4) if (p[k] !== q[k] || p[k + 1] !== q[k + 1] || p[k + 2] !== q[k + 2]) n++;
    return n;
  };
  const { page, door, watch } = await open();
  const hz = await page.evaluate(() => window.sheetsTell.hz());
  // a replay and a teller's form: the file is played once with no picture for the spans that form is in the state, and the ride looks only there
  const acts = replayFile !== null && typeof a.teller === 'string' ? await page.evaluate(([f, tf, st]) => window.sheetsLevel.actsIn(f, tf, st), [replayFile, a.teller, state]) : null;
  if (acts !== null) for (const [k, n] of Object.entries(acts.reduce((m, x) => ({ ...m, [`${x.body}, card "${x.card}"`]: (m[`${x.body}, card "${x.card}"`] ?? 0) + 1 }), {}))) console.log(`tell: ${n} of ${k}`);
  if (acts !== null) console.log(`tell: ${replay.path}: ${acts.length} acts "${state}" of form ${a.teller}${acts.length ? `, the first at tick ${acts[0].since} (${acts[0].body}, card "${acts[0].card}")` : ''}`);
  // --card "<words>": of a replay's acts, only those whose card's name holds the words (a body of two cards: the one asked for)
  const spans = acts !== null && typeof a.card === 'string' ? acts.filter((x) => String(x.card).includes(a.card)) : acts;
  if (typeof a.card === 'string') {
    if (spans === null || !spans.length) throw new Error(`--card "${a.card}": ${spans === null ? 'it needs --replay and --teller (the acts of a ride)' : 'no act of the ride names such a card'}`);
    console.log(`tell: --card "${a.card}": ${spans.length} of the ${acts.length} acts, the first at tick ${spans[0].since}`);
  }
  const found = await page.evaluate(([st, w, sh, t, n, k, al, c, tf, on, sf, ch, mg, mv]) => window.sheetsTell.find(st, w, sh, t, n, k, al, c, tf, on, sf, ch, mg, mv), [state, walk, share, to, stride, skip, ALPHA, clear, typeof a.teller === 'string' ? a.teller : '', spans === null ? null : spans.map((x) => [x.since - (self ? Math.round(lead * hz) : 0), x.until]), self, typeof a.card === 'string' ? a.card : '', margin, movingToo]);
  if (found === null) {
    const why = await page.evaluate(() => window.sheetsTell.stopped);
    const where = why === null || why.end === 'clock' ? `before ${to} s of the rules' clock` : `before the ride stopped at tick ${why.tick} (${why.clockS.toFixed(1)} s of the rules' clock, end "${why.end}": ${replay === null ? `the page's own ride is a slow round with no hand on it, so a run may be over before the ${to} s asked for` : `the replay ${replay.path}`})`;
    const form = why !== null && why.tellerForm !== '' ? `; bodies of form ${why.tellerForm} seen at the looks: ${why.ofForm}; looks with one saying "${state}" ${why.why.said}, whole in the window ${why.why.inside}, far enough spent ${why.why.spent}, not flashed by a hit ${why.why.unflashed}, clear of the knight ${why.why.away}, and seen walking before (or not --self) ${why.why.clear}, with a walker beside ${why.why.walker};${self ? ` with --self, looks with the form moving ${why.why.moving}, in the clip "${walk}" ${why.why.walkClip}, whole in the window ${why.why.walkIn}, clear of the knight ${why.why.walked}; the clips laid while it moved: ${why.why.clips.join(', ')}; the states the form said: ${why.why.states.join(', ')};` : ''} the first teller's frames: ${why.why.frames.join(', ')}` : '';
    throw new Error(`no ${what} said "${state}" beside one walking, both whole in the window, ${where}${form} (the scene of this tree may not say what a body does: kit/REQUESTS.md R7)`);
  }
  const shot = await page.evaluate(([al]) => ({ seen: window.sheetsTell.look(al), counts: window.sheetsLevel.show(al), url: window.sheetsLevel.png(al), held: window.sheetsLevel.held() }), [ALPHA]);
  if (shot.held !== null && shot.held.equal !== shot.held.passed) throw new Error(`the ride is not the replay's: ${shot.held.equal} of the ${shot.held.passed} checkpoints passed are the file's`);
  const teller = shot.seen.bodies.find((b) => b.id === found.teller.id);
  if (!teller) throw new Error('the teller is not in the picture taken');
  // the same tick drawn twice more, each time with one of the two bodies left out: where the stills differ is
  // where that body is drawn (tell.py measures it and marks it). These stills are working files, not proofs.
  const without = {};
  const first = await stills(page, teller.id, 'teller');
  const bytes = first.bytes;
  without.teller = first.without;
  let walker, walkStill = null, walkRide = null;
  const shown = [];
  if (!self) {
    // of the walkers far enough from the teller, the one that shows most of itself: each of the nearest is left out
    // in turn and the pixels that change are counted on the picture itself (a walker under a crowd shows a third)
    const ids = [found.walker.id, ...(found.others ?? [])].slice(0, MEASURED);
    for (const id of ids) shown.push({ id, px: await page.evaluate(seenPx, [ALPHA, id]) });
    const most = shown.reduce((m, x) => (x.px > m.px ? x : m), shown[0]);
    walker = shot.seen.bodies.find((b) => b.id === most.id);
    if (!walker) throw new Error('the walker is not in the picture taken');
    console.log(`tell: the walker shown is body ${most.id}, which shows most of itself of the ${shown.length} measured (${shown.map((x) => `${x.id}: ${x.px} px`).join(', ')})`);
    without.walker = (await stills(page, walker.id, 'walker')).without;
  } else {
    // the teller itself, walking: the ride is ridden a second time, on a page of its own, to the tick of that look
    const second = await open();
    const went = await second.page.evaluate(([sec]) => window.sheetsLevel.rideTo(sec), [found.walkTick / hz]);
    if (went.end !== 'reached' || went.tick !== found.walkTick) throw new Error(`the second ride did not stop at tick ${found.walkTick}: ${JSON.stringify(went)}`);
    const then = await second.page.evaluate(([al]) => ({ seen: window.sheetsTell.look(al), held: window.sheetsLevel.held() }), [ALPHA]);
    if (then.held !== null && then.held.equal !== then.held.passed) throw new Error(`the second ride is not the replay's: ${then.held.equal} of the ${then.held.passed} checkpoints passed are the file's`);
    walker = then.seen.bodies.find((b) => b.id === teller.id);
    if (!walker) throw new Error(`the body ${teller.id} is not in the picture of tick ${found.walkTick}`);
    const w = await stills(second.page, walker.id, 'walker');
    without.walker = w.without;
    walkStill = `out/work/sheets/tell/walking-${walker.id}-tick-${found.walkTick}.png`;
    writeFileSync(at(walkStill), w.bytes);
    walkRide = { tick: found.walkTick, now: then.seen.now, checkpoints: then.held, bytes: w.bytes.length, sha256: createHash('sha256').update(w.bytes).digest('hex'), kept: false };
    await second.page.close();
  }
  const slug = `${what.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${state}`;
  const still = `${OUT}/Dusk Knight - ${what} in a ${state} beside one walking through the door, seed ${seed} tick ${found.tick} - ${width}x${height}.png`;
  writeFileSync(at(still), bytes);
  // the frame of the body itself (not its shadow, its outline pair, its flash): the teller's is of another
  // clip than the walker's, which is the walk the scene's `move` asks for
  // (an elite has no whole frame: its body is `nohead-<clip>-n` under its crest's `head-<clip>-n`, over a ring of flash frames)
  const own = (b) => b.frames.find((f) => !/shadow|\/(edge|rim|flash|head|nohead)-/.test(f)) ?? b.frames.find((f) => /\/nohead-/.test(f) && !/\/flash-/.test(f)) ?? '';
  const clipOf = (f) => (f.split('/').pop() ?? '').replace(/-\d+$/, '').replace(/^nohead-/, '');
  const tellClip = clipOf(own(teller)), walkClip = clipOf(own(walker));
  const facts = {
    made: `node src/world/sheets/dev/tell.mjs --look ${look} --what "${what}"${replay ? ` --replay ${replay.path}` : ''}${typeof a.teller === 'string' ? ` --teller ${a.teller} --forms ${forms.join(',')}` : ''}${self ? ' --self' : ''}${typeof a.card === 'string' ? ` --card "${a.card}"` : ''}${typeof a.state === 'string' ? ` --state ${state}` : ''}${typeof a.margin === 'string' ? ` --margin ${margin}` : ''}${movingToo.length ? ` --moving ${movingToo.join(',')}` : ''}${typeof a.walk === 'string' ? ` --walk ${walk}` : ''}${typeof a.lead === 'string' ? ` --lead ${lead}` : ''}${['window', 'stride', 'seed', 'base', 'joined', 'out'].map((k) => (typeof a[k] === 'string' ? ` --${k} ${a[k]}` : '')).join('')}${a.gpu ? ' --gpu' : ''}${typeof a.to === 'string' ? ` --to ${to}` : ''}${skip ? ` --skip ${skip}` : ''}${typeof a.clear === 'string' ? ` --clear ${clear}` : ''}${typeof a.share === 'string' ? ` --share ${share}` : ''}`,
    tree: typeof a.joined === 'string' ? a.joined : git('rev-parse', 'HEAD'), head: git('rev-parse', 'HEAD'),
    browser: version, drawing, window: name, width, height, seed, tick: found.tick, now: shot.seen.now, alpha: ALPHA,
    ride: replay === null ? 'the page\'s own rider' : { actsOfTheForm: acts === null ? null : acts.length, replay: replay.path, sha256: createHash('sha256').update(replay.text).digest('hex'), steps: replayFile.steps, checkpoints: shot.held },
    door, watch, counts: shot.counts, tellClip, walkClip, tellersInWindow: found.tellers, walkersInWindow: found.walkers, teller, walker,
    ...(shown.length ? { walkersMeasured: shown } : {}),
    ...(self ? { self: true, walk: walkRide } : {}),
    file: still, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), outside: outside.length, errors,
  };
  writeFileSync(at(`${OUT}/${slug}.json`), JSON.stringify(facts, null, 2) + '\n');
  console.log(`tell: ${width}x${height}, seed ${seed}, tick ${found.tick}; parts ${shot.counts.parts}, pictures ${shot.counts.pictures}; ${still}  ${bytes.length} bytes`);
  console.log(`tell: the teller ${teller.id} (${teller.form}): state ${teller.state}, card "${teller.card}", ticks ${teller.stateSince} to ${teller.until}, ${(100 * teller.share).toFixed(0)} percent spent; frames ${teller.frames.join(', ')}`);
  console.log(`tell: the walker ${walker.id} (${walker.form}): state ${walker.state}, card "${walker.card ?? ''}"; frames ${walker.frames.join(', ')}`);
  if (!tellClip || !walkClip || tellClip === walkClip || walkClip !== walk || teller.state !== state || errors.length || outside.length) { failed = true; console.error(`tell: FAULT the teller's clip is "${tellClip}", the walker's "${walkClip}"; ${errors.join(' | ')}`); }
  await context.close();
  if (!failed) {
    const sheet = spawnSync('python3', [at('src/world/sheets/dev/tell.py'), at(still), at(OUT), what, at(`${OUT}/${slug}.json`), at(without.teller), at(without.walker), ...(walkStill === null ? [] : [at(walkStill)])], { encoding: 'utf8' });
    process.stdout.write(sheet.stdout);
    if (sheet.status !== 0) { failed = true; process.stderr.write(sheet.stderr); }
  }
} catch (e) {
  failed = true;
  console.error(`tell: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
