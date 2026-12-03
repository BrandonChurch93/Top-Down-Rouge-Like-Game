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
//   --cuts 2               with --act: how many cuts the card must play (1 where none is given; a pair's is 2)
//   --part, --within       with --act as with --death
//   --meet                 the page's rider rides towards an elite of a painted body once one lives, and stands still
//                          while it attacks (else he rides his slow round, and no elite of LA1.1 catches him); the run is
//                          then started with the contract's test switch keptAlive (RunStart, R11): he does not die
//   --cross                as --meet, and with the elite of --part he stands through its tell, rides off along the
//                          line from it through its strike and stands through its recovery, so that a pair that is
//                          cut in twice finds him in range for its second cut (ENEMIES-behaviours.md l.141, l.147)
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
if (CROSS && typeof a.part !== 'string') throw new Error('--cross needs --part: the elite whose lane is crossed');
const PAGE = '/src/world/bodies/dev/index.html';
/** The ground of the strips: the page's own flat colour (proof.py takes it as the median of FX7-1's grass). */
const GROUND = typeof a.ground === 'string' ? parseInt(a.ground, 16) : 0x626e24;

// The packs: the sheets' packer (pipeline/art/pack.mjs, /root/sheets_builder's), told to write under out/work/.
const PACKER = 'pipeline/art/pack.mjs';
if (!existsSync(at(PACKER))) { console.error(`bodies still: ${PACKER} is not in this tree yet (it is on agent/world-sheets); the stills need the packs it makes`); process.exit(1); }
const packed = spawnSync(process.execPath, [at(PACKER), '--src', 'assets-src', '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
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
const save = (file, url) => { const bytes = pngBytes(url); writeFileSync(at(file), bytes); return createHash('sha256').update(bytes).digest('hex'); };

try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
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
    await page.evaluate(([s, m, k, p]) => { window.bodiesDev.ride(m, p); window.bodiesDev.startRun('computer', s, k); }, [seed, RIDER, MEET, CROSS ? a.part : null]);
    if (typeof a.probe === 'string') {
      // which second shows the crowd: the boars in the view at each second named, and nothing else
      for (const sec of a.probe.split(',').map(Number)) {
        const p = await page.evaluate(([x]) => window.bodiesDev.rideTo(x), [sec]);
        console.log(`bodies still: ${name}: ${p.clockS.toFixed(0)} s (${p.end}): bodies ${p.enemies}; ${Object.entries(p.painted).map(([id, n]) => `${id} ${n.all}, in the view ${n.inView}`).join('; ')}; of those in the view ${p.heading.right} move to the right and ${p.heading.left} to the left; elites in the view ${p.elitesInView.length}`);
      }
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
          deaths.push({ file, window: name, width, height, seed, tick, clockS: tick / hz, key: k + 1, painter: mode, body: first.look, form: first.form, part: first.part, id: first.id, deadAtTick: first.tick - first.into, clipTicks: first.of, at: shot.at, pxPerL: first.pxPerL, livingNear: first.livingNear, laid: shot.laid, sha256: save(file, shot.url) });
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
      await page.evaluate(([s, k]) => { window.bodiesDev.startRun('computer', s, k); window.bodiesDev.paint('on'); }, [seed, MEET]);
      const moments = found.stages.flatMap((g) => {
        const mid = Math.floor((g.since + g.until) / 2);
        const ticks = g.state === 'tell' ? [['middle', mid], ['last', g.until - 1]] : g.state === 'strike' ? [['first', g.since], ['middle', mid]] : [['middle', mid]];
        return ticks.filter(([, t], i, all) => all.findIndex(([, u]) => u === t) === i).map(([at, tick]) => ({ ...g, at, tick }));
      });
      for (const [k, m] of moments.entries()) {
        for (const mode of k === 0 ? ['off', 'on'] : ['on']) {
          const shot = await page.evaluate(([t, h, mo, id]) => { const rode = window.bodiesDev.rideTo((t - 0.5) / h); window.bodiesDev.paint(mo); window.bodiesDev.show(0); const url = window.bodiesDev.png(0); window.bodiesDev.paint('on'); window.bodiesDev.show(0); return { url, tick: rode.tick, at: window.bodiesDev.where(id) }; }, [m.tick, hz, mode, found.id]);
          const file = `${OUT}/act-${name}-${String(k + 1).padStart(2, '0')}-cut${m.cut + 1}-${m.state}-${m.at}-${mode}.${STILL_KIND}`;
          if (shot.tick !== m.tick || !shot.at) { failed = true; console.error(`bodies still: ${name}: tick ${m.tick} was not shown (the run stood at ${shot.tick}; the body ${shot.at ? 'was' : 'was not'} handed to its painter)`); }
          // the painter must be handed the state the rules were in, and lay a key of that state's clip
          const clip = { tell: 'windup', strike: 'strike', recover: 'recovery' }[m.state];
          if (mode === 'on' && shot.at && (shot.at.state !== m.state || !shot.at.key.startsWith(`${clip}-`))) { failed = true; console.error(`bodies still: ${name}: tick ${m.tick}: the rules say ${m.state}, the scene handed "${shot.at.state}", the painter laid "${shot.at.key}"`); }
          acts.push({ file, window: name, width, height, seed, tick: m.tick, clockS: m.tick / hz, painter: mode, body: found.look, form: found.form, part: found.part, id: found.id, card: found.card, cut: m.cut + 1, state: m.state, at: m.at, since: m.since, until: m.until, handed: shot.at, pxPerL: start.pxPerL, sha256: save(file, shot.url) });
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
      facts.push({ file, window: name, width, height, seed, clockS: got.clockS, tick: got.tick, bodies: got.enemies, boars: got.boars, boarsInView: got.boarsInView, painted: got.painted, standIns: shot.counts.standIns, pxPerL: got.pxPerL, painter: mode, parts: shot.counts.parts, pictures: shot.counts.pictures, boarsPainted: Object.values(shot.asked)[0], paintedAsked: shot.asked, heading: got.heading, elitesInView: got.elitesInView, laid: shot.laid, sha256 });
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
    // the veteran ring (LR202) round each elite: the walk again, as a veteran, the ring's lines at this window's width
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
  if (typeof a.act === 'string') writeFileSync(at(`${OUT}/ACT.json`), JSON.stringify({ browser: version, drawing, seed, from: Number(a.act), rider: RIDER, keptAlive: MEET, packPxPerL: pack.pxPerL, stills: acts }, null, 2) + '\n');
  else if (typeof a.death === 'string') writeFileSync(at(`${OUT}/DEATH.json`), JSON.stringify({ browser: version, drawing, seed, from: Number(a.death), packPxPerL: pack.pxPerL, stills: deaths }, null, 2) + '\n');
  else if (typeof a.probe !== 'string') writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, seed, second, packPxPerL: pack.pxPerL, stills: facts }, null, 2) + '\n');
  console.log(`bodies still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
