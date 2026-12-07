// The rider's proof in the real level (level.html: the build's scene on the rules stepped by a replay's
// inputs, the world entered by the app's door after installRider()).
//   node src/world/rider/dev/proof.mjs
//     --replay replays/la1-1-none-seed-0.json   the replay whose inputs are played
//     --base /out/work/rider/assets/            where the packs lie as the page sees them (npm run art -- --out out/work/rider/assets)
//     --still <step>                            the step of the stills, one a window of config/showcase.json
//     --clip <step> --seconds 5                 the first step of the clip (the wide window), its length
//     --out assets-src/rider/proof
//     --scan <step> [--window <key>]            no picture: the steps of his hits and turns up to that step, in that window (default wide;
//                                               a replay recorded in another window's shape rides another ride here: scan it in its own)
//     --strip <step> --ticks 12                 a picture a step from that step on (the wide window), into out/work/rider/strip/
//     --stop <at>,<again> --from <step> --to <step>   no still: MY OWN RIDE WITH A STOP (the replay holds none): the stick let go at <at>, the
//                                               replay's last steering before it given anew at <again>; a picture a step of the wide window
//                                               from <from> to <to> into out/work/rider/stop/, and the clip of them into --out
//     --states <halt step> --after <step> --limit <steps>   no still into --out: HIS STATES IN THE FOUR WINDOWS, MY OWN RIDE. A window: the picture
//                                               at <halt step> (he stands), at the 3rd tick of his first turn after <after>, on the tick after his
//                                               first hit after that, at a gallop some ticks on; then the stick is let go for good (letGo) and the
//                                               ride runs to its end, <limit> steps at most: the picture of him down. Into out/work/rider/states/.
//     --frost <rank>                            with any of the others: THE FROST BY THE PAGE'S HAND: his item made to say that rank of the frost in its
//                                               `look` (level.ts; index.ts `frostRank`); the states then go to out/work/rider/states-frost<rank>/
//                                               --tag <word> with --states or --death: into <folder>-<word>/ (a second base of packs beside the first)
//     --hurt off                                with any of the others: no outline of the hurt (the flash as it was before rule 7 of addendum 012)
//     --reduce on                               with any of the others: Reduce Motion on, as the app sets it (the scene told, the rules given
//                                               the option with the first step's inputs): MY OWN RIDE, the replay's inputs with that option
//     --reduce rules                            the rules given the option, the scene not told (the app never does so): the same ride as
//                                               --reduce on in the form of full motion, for a sheet of the two forms side by side
//     --line edge                               with any of the others: the rig's dark edge kept over the hit's white shape (src/world/rider/index.ts,
//                                               FlashLine); else the game's own. The third row of the sheet of three ways (`turned`) was made at b56c8a11
//     --flashing reduced|off                    with any of the others: the setting Flashing, on a tree whose scene raises `flash` under every
//                                               value (src/world/rider/index.ts, Proof): reduced lays the capped shape, off none
//     --rise <step>                             with --strip: at that step the rider's item is made to say a rise (level.ts, `moment`)
//     --fall <step> --ages 0,6,12               no still: THE FALL, the wide window: the ride stepped to <step>, then the item made to say the
//                                               fall at each of those ticks since the end, the world standing still; a picture an age into
//                                               out/work/rider/fall/. With --film: a picture a tick over the whole moment and a second after, and their clip into --out
//     --death <step> --limit 8000 --ages 0,8,16 no still: THE FALL BY THE RULES, the wide window, MY OWN RIDE: the stick let go for good at <step>,
//                                               the ride run to its end by death; then a picture at each of those steps after the end, the rules
//                                               stepped on with no input (the scene's own `state` 'down' and `sinceEnd`, on a tree whose scene
//                                               says them), into out/work/rider/fall/. With --film: a picture a step over the moment and a second
//                                               after, and their clip into --out
//     --revive <step> --replay replays/la1-1-all-seed-0.json [--prompt 0,1,2,3,30] [--ages 0,3,24,108] [--reduce on] [--last 8,3] [--more t1,t2] [--on yes]
//                                               no still: THE RISE BY THE RULES, the wide window, MY OWN RIDE on a replay whose start bought the
//                                               Revive: the stick let go for good at <step>; pictures under the revive prompt at those steps of
//                                               the gate, the prompt answered Rise again, pictures over the rise's safety, and with --ages the
//                                               death that follows and its fall; into out/work/rider/revive/
//     --lord <level> --replay replays/la1-1-all-seed-0.json [--after 3] [--reduce on] [--flashing reduced] [--window <key>] [--hurt off]
//                                               no still: THE OUTLINE AFTER A LORD'S HIT, the wide window, MY OWN RIDE begun at that level's lord
//                                               (riderLevel.lordStart), the stick never touched: a picture a tick of the safety that hit began,
//                                               then the same after another body's hit; into out/work/rider/lord/ (lord-reduce/ with --reduce on;
//                                               lord-<key>/ in another window; ...-plain/ with --hurt off: the sheet of assets-src/rider/lord-windows.py)
//     --revive <step> ... --film <lead>,<tail> [--on yes]   no sheet's pictures: a clip of the rise at the game's own speed, into --out
//     --revive <step> ... --near <L>               who stands within <L> of him by the rules on each picture, into revive.json
//     --floor <step> [--place "dx,dy;dx,dy" --after 30]   no still: the field at <step>; with --place his picture alone on those pieces of it, plain and with the aura
//     --floor ... --place ... --gallop          each piece once more with his item made to say the whole riding speed by the page's hand (gallop-<i>.png)
//     --floor ... --place ... --ways            each piece six times more, at the gallop by the page's hand, riding up, down and the four aslant, with the
//                                               blade on the ground along the way, and the blade alone (level.ts, `pose`, `way`); for assets-src/rider/lance-turn-sheet.py
//     --floor ... --place ... --sides           each piece twice more, at the gallop by the page's hand, looking right and looking left (level.ts, `pose`):
//                                               right-<i>.png, left-<i>.png: HIS TWO PAINTED SIDES on one piece of the floor
//     --wing <step> --holy <stage> --place "dx,dy;dx,dy" --box "x0,y0,x1,y1" [--window <key>] [--limit 600] [--ages 200] [--slow "s,s"] [--sweep <every>]
//       (--slow: the stills of the Holy stage after the wing's too, assets-src/mount-destrier/holy-game.sh: both
//        facings on one tick at each gait, and a stop step by step, his item made to have lost each share of its speed)
//                                               no still into --out: THE NEAR WING DRAWN BY THE GAME (level.ts, `wing`, `cut`), my own ride stepped to <step>,
//                                               the stick let go for good, then on a step at a time until every key of the gallop and of the halt was laid by the page's hand (`pose`):
//                                               on each key and each piece of the floor his picture cut round him (--box, in L from his place) without the
//                                               wing, with it at rest, and on the first tick of the first two parts of its beat (rig.json `wing`, the cue's
//                                               length in the page's ticks); then looking left, in a hit and its outline by the page's hand, and through the
//                                               fall. Into out/work/rider/wing[-<key>]/ with wing.json; for assets-src/mount-destrier/wing-game-proof.py
//     --zoom <row>                              with any of the others: MY OWN RIDE WHOSE FIELD STARTS AT THAT ZOOM (a row of the setting
//                                               `field_zoom_start_choices`; the start's own `fieldZoomStart`, kit/addenda/032): the closer view
//     --floor ... --gold "name=key:value,key:value;name=..."   THE GOLD AFTER A RISE ON A SHEET (BUILD-43, 5; level.ts, `gold`): beside each picture
//                                               of the game's look, the same moment with each of those (gold-<name>-<i>.png). A key is a lever of
//                                               rig.json's `look`, or `ring` (1: the ring by the page's hand in his own item) or `across` (the
//                                               ring's width in L where the data holds none yet). --window <key>: in that window (into
//                                               out/work/rider/floor-<key>/); --flashing and --reduce as ever
//     --revive ... --gold "name=key:value" [--tag <word>]   the rise's pictures with that look by the page's hand
//     --follow <ticks>                          with --strip: AN OFFER'S SHEET, NOT THE GAME: the cape and the tail drop on the tick of a turn and stream out over those ticks (level.ts, `follow`)
//     --only                                    with --strip: the strip alone, no still of the four windows
//     --movie <step> --ticks 240 --words "<what>"   no still: a clip of the wide window at the game's own speed, a picture a step from that step
//                                               on, into --out as `Dusk Knight - <what> - <W>x<H>.mp4` (BUILD-31 (d): the hit judged in motion)
//     --lance <step> [--limit 240] [--few] [--window <key>]   no still: THE LANCE'S POINT ON EVERY KEY HE RIDES AND ON BOTH SIDES, the wide window
//                                               (or --window's), MY OWN RIDE: from <step> on, a step at a time, his item made to say the gallop,
//                                               then the halt, looking right, then left, by the page's hand (level.ts, `pose`), he where the rules
//                                               have him; a picture of each key and side when first laid, and of the same step with him laid off
//                                               the picture (level.ts, `away`): the field without him. With each picture the point the painter's
//                                               reader names for it (index.ts, `lanceAt`), in pixels. Into out/work/rider/lance[-<key>]/ for
//                                               assets-src/rider/lance-measure.py. --few: one key of the gallop and one of the halt, both sides
//     --pair <step>,<step> --cape edged|bare    no still: the wide window at those steps with that cape (src/world/rider/index.ts, CapeLook),
//                                               into out/work/rider/pair/<cape>-<step>.png, for assets-src/rider/cape-pair.py
// The files say `own ride of <replay>`: the replay's rider, seed and inputs on this tree's rules, which is the
// recorded ride only where the page finds the replay's data set to be this tree's (level.json, sameData).
// Written: a PNG a window, an MP4 of the clip (a picture a step of the rules), and level.json with what was
// measured: the data sets, the packs, the stand-ins still laid, where the rider stands in each still, the
// steps of his hits and turns inside the clip.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const replay = typeof a.replay === 'string' ? a.replay : 'replays/la1-1-none-seed-0.json';
const packBase = typeof a.base === 'string' ? a.base : '/out/work/rider/assets/';
const OUT = typeof a.out === 'string' ? a.out : 'assets-src/rider/proof';
// no film is committed (the lead's rule of Dec 3, 8:41 PM MT): every clip goes under out/, which git does not track
const FILM = typeof a.out === 'string' ? a.out : 'out/work/rider/film';
const stillStep = Number(a.still);
// --window <key>: with --revive or --death, that one of the four judged windows in place of the wide one (its pictures into <folder>-<key>/)
const only = typeof a.window === 'string' ? a.window : 'wide';
const clipStep = a.clip === undefined ? null : Number(a.clip);
const clipSeconds = typeof a.seconds === 'string' ? Number(a.seconds) : 5;
if (a.scan === undefined && a.lance === undefined && a.pair === undefined && a.stop === undefined && a.states === undefined && a.fall === undefined && a.wing === undefined && a.floor === undefined && a.death === undefined && a.revive === undefined && a.lord === undefined && a.movie === undefined && !(a.strip !== undefined && a.only) && (!Number.isInteger(stillStep) || (clipStep !== null && (!Number.isInteger(clipStep) || clipStep > stillStep)))) { console.error('proof: name --still <step>, and --clip <step> at or before it'); process.exit(1); }
const file = JSON.parse(readFileSync(at(replay), 'utf8'));
const name = basename(replay, '.json');
const windows = Object.entries(cfg.windows).filter(([, w]) => w && typeof w === 'object');
// --gold "name=key:value,...;...": the looks of a sheet of the gold after a rise (level.ts, `gold`), by name
// --ways: the six ways of the sheet of the lance that turns, by the steering's sides (the field's y grows down the screen)
const WAYS = [['up', 0, -1], ['up-right', 1, -1], ['down-right', 1, 1], ['down', 0, 1], ['down-left', -1, 1], ['up-left', -1, -1]];
const gilts = typeof a.gold !== 'string' ? [] : a.gold.split(';').map((one) => {
  const [name, pairs] = one.split('=');
  const how = { look: {} };
  for (const pair of (pairs ?? '').split(',').filter(Boolean)) {
    const [k, v] = pair.split(':');
    if (k === 'ring') how.ring = Number(v) > 0;
    else if (k === 'across') how.across = Number(v);
    else how.look[k] = Number(v);
  }
  return [name, how];
});
const capeLook = a.cape === 'bare' ? 'bare' : 'edged';
const asked = [a.cape === undefined ? '' : `cape=${capeLook}`, a.hurt === 'off' ? 'hurt=off' : '', a.reduce === 'on' || a.reduce === 'rules' ? `reduce=${a.reduce}` : '', typeof a.line === 'string' ? `line=${a.line}` : '', a.flashing === 'reduced' || a.flashing === 'off' ? `flashing=${a.flashing}` : '', a.frost === undefined ? '' : `frost=${Number(a.frost)}`, a.zoom === undefined ? '' : `zoom=${Number(a.zoom)}`].filter(Boolean).join('&');
const LEVEL = `/src/world/rider/dev/level.html${asked ? `?${asked}` : ''}`;

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/rider/dev/level.html'] },
  cacheDir: at('out/work/rider/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = { made: `node src/world/rider/dev/proof.mjs --replay ${replay} --still ${stillStep}${clipStep === null ? '' : ` --clip ${clipStep} --seconds ${clipSeconds}`}`, browser: version, drawing, replay, base: packBase, windows: {}, clip: null };
try {
  mkdirSync(at(OUT), { recursive: true });
  mkdirSync(at(FILM), { recursive: true });
  for (const [key, w] of windows) {
    const { width, height } = w;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [], errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + LEVEL);
    await page.waitForFunction(() => Boolean(window.riderLevel), null, { timeout: 120000 }).catch(() => { throw new Error(`the level page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const loaded = await page.evaluate((f) => window.riderLevel.load(f), file);
    // --lord <level>: MY OWN RIDE begun at that level's lord (riderLevel.lordStart), in place of the replay's ride
    const lordRide = a.lord === undefined ? null : await page.evaluate(([f, l]) => window.riderLevel.lordStart(f, l), [file, String(a.lord)]);
    const before = await page.evaluate(() => window.riderLevel.show(0).standIns.map((s) => s.id ?? s));
    const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
    if (!world.ready || !world.stood || !world.rider) throw new Error(`the world did not stand with a painter for the rider: ${JSON.stringify(world)}`);
    if (a.scan !== undefined) {
      // --window <key>: the scan in that window (default wide). A replay rides its own recorded ride only in a window of its
      // own shape (level.ts, `load`): a phone's replay scanned in the wide window names the steps of another ride.
      if (key !== only) { await context.close(); continue; }
      // no picture: where the rider is hit and where he turns, for the choice of --clip and --still
      const got = await page.evaluate((s) => window.riderLevel.stepTo(s), Number(a.scan));
      console.log(`proof: scan to step ${got.step}: end ${got.end}; hits at ${got.hits.join(', ')}; turns at ${got.turns.join(', ')}; halts at ${got.halts.join(', ')}; starts at ${got.starts.join(', ')}`);
      await context.close();
      break;
    }
    if (a.states !== undefined) {
      const dir = (a.frost === undefined ? 'out/work/rider/states' : `out/work/rider/states-frost${Number(a.frost)}`) + (typeof a.tag === 'string' ? `-${a.tag}` : '');
      mkdirSync(at(dir), { recursive: true });
      const haltStep = Number(a.states), after = Number(a.after ?? 100), limit = Number(a.limit ?? 6000);
      const shots = {};
      const shoot = async (state, step) => {
        const got = await page.evaluate(() => { const counts = window.riderLevel.show(0); return { rider: counts.rider, url: window.riderLevel.png(0) }; });
        writeFileSync(at(`${dir}/${key}-${state}.png`), pngBytes(got.url));
        shots[state] = { step, rider: got.rider };
      };
      await page.evaluate((s) => window.riderLevel.stepTo(s), haltStep);
      await shoot('halt', haltStep);
      await page.evaluate((s) => window.riderLevel.stepTo(s), after);
      const turn = await page.evaluate((n) => window.riderLevel.until('turn', n), limit);
      const mid = await page.evaluate((s) => window.riderLevel.stepTo(s), turn.step + 2);
      await shoot('turn', mid.step);
      const hit = await page.evaluate((n) => window.riderLevel.until('hit', n), limit);
      const flash = await page.evaluate((s) => window.riderLevel.stepTo(s), hit.step + 1);
      await shoot('hit', flash.step);
      const on = await page.evaluate((s) => window.riderLevel.stepTo(s), flash.step + 40);
      await shoot('gallop', on.step);
      await page.evaluate(([p, q]) => window.riderLevel.letGo(p, q), [on.step, file.steps + 1]);
      const end = await page.evaluate((n) => window.riderLevel.until('end', n), limit);
      await shoot('down', end.step);
      const fact = { window: w.name, width, height, replay, treeData: loaded.treeData, sameData: loaded.sameData, field: loaded.field, turnFound: turn.found, hitFound: hit.found, stickLetGoAt: on.step, end: end.end, hpAtEnd: end.hp, shots };
      writeFileSync(at(`${dir}/${key}.json`), JSON.stringify(fact, null, 2) + '\n');
      console.log(`proof: states ${w.name}: halt ${haltStep}; turn ${mid.step} (${turn.found}); hit ${flash.step} (${hit.found}); gallop ${on.step}; stick let go at ${on.step}; end ${end.end} at step ${end.step}, health ${end.hp}`);
      if (!turn.found || !hit.found || end.end !== 'death' || errors.length || outside.length) { failed = true; console.error(`proof: FAULT in the states of ${key}: ${errors.join(' | ')}`); }
      await context.close();
      continue;
    }
    if (a.stop !== undefined) {
      // no still: my own ride with a stop in it, a picture a step and the clip of them (the pictures never committed)
      if (key !== 'wide') { await context.close(); continue; }
      const [stopAt, again] = String(a.stop).split(',').map(Number);
      const from = Number(a.from), to = Number(a.to);
      if (![stopAt, again, from, to].every(Number.isInteger) || !(from < stopAt && stopAt < again && again < to)) throw new Error('--stop <at>,<again> --from <step> --to <step>, with from < at < again < to');
      const letGo = await page.evaluate(([p, q]) => window.riderLevel.letGo(p, q), [stopAt, again]);
      const dir = 'out/work/rider/stop';
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      let last = null;
      for (let step = from; step <= to; step++) {
        last = await page.evaluate((s) => { const got = window.riderLevel.stepTo(s); return { ...got, url: window.riderLevel.png(0) }; }, step);
        writeFileSync(at(`${dir}/${String(step).padStart(5, '0')}.png`), pngBytes(last.url));
      }
      const mp4 = `${FILM}/Dusk Knight - Rider stop and start, own ride on the inputs of ${name} with the stick let go at step ${stopAt} and given again at step ${again}, steps ${from} to ${to} - ${width}x${height}.mp4`;
      const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(loaded.hz), '-start_number', String(from), '-i', at(`${dir}/%05d.png`), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', at(mp4)], { encoding: 'utf8' });
      if (enc.status !== 0) throw new Error(`ffmpeg: ${enc.stderr}`);
      const inside = (list) => list.filter((s) => s >= from && s <= to);
      const fact = { made: `node src/world/rider/dev/proof.mjs --stop ${stopAt},${again} --from ${from} --to ${to}`, replay, ownRide: 'the replay\'s inputs with its steering left out from the step `at` on: the stick let go at `at`, the last steering before it given anew at `again`', at: stopAt, again, steer: letGo.steer, from, to, fps: loaded.hz, halts: inside(last.halts), starts: inside(last.starts), hits: inside(last.hits), turns: inside(last.turns), file: mp4, bytes: statSync(at(mp4)).size, sha256: createHash('sha256').update(readFileSync(at(mp4))).digest('hex'), sameData: loaded.sameData, treeData: loaded.treeData };
      writeFileSync(at(`${OUT}/stop.json`), JSON.stringify(fact, null, 2) + '\n');
      console.log(`proof: stop: stick let go at ${stopAt}, again at ${again}; he stands from step ${fact.halts.join(', ') || 'never'}, is off from step ${fact.starts.join(', ') || 'never'}; hits ${fact.hits.join(', ') || 'none'}; turns ${fact.turns.join(', ') || 'none'}; ${mp4}`);
      if (errors.length || outside.length || !fact.halts.length || !fact.starts.length) { failed = true; console.error(`proof: FAULT in the stop: ${errors.join(' | ')}`); }
      await context.close();
      break;
    }
    if (a.movie !== undefined) {
      // no still: a clip at the game's own speed (the pictures never kept)
      if (key !== 'wide') { await context.close(); continue; }
      const from = Number(a.movie), count = Number(a.ticks ?? 240);
      const dir = mkdtempSync(join(tmpdir(), 'rider-movie-'));
      await page.evaluate((s) => window.riderLevel.stepTo(s), from - 1);
      let last = null;
      for (let i = 0; i < count; i++) {
        last = await page.evaluate((s) => { const got = window.riderLevel.stepTo(s); return { ...got, url: window.riderLevel.jpeg(0, 0.95) }; }, from + i);
        writeFileSync(join(dir, `${String(i).padStart(5, '0')}.jpg`), Buffer.from(last.url.slice(last.url.indexOf(',') + 1), 'base64'));
      }
      const mp4 = `${FILM}/Dusk Knight - ${a.words} - ${width}x${height}.mp4`;
      const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(loaded.hz), '-i', join(dir, '%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', at(mp4)], { encoding: 'utf8' });
      rmSync(dir, { recursive: true, force: true });
      if (enc.status !== 0) throw new Error(`ffmpeg: ${enc.stderr}`);
      const inside = last.hits.filter((s) => s >= from && s < from + count);
      console.log(`proof: movie ${mp4}: ${statSync(at(mp4)).size} bytes, ${count} pictures at ${loaded.hz} a second, steps ${from} to ${from + count - 1}; hits at ${inside.join(', ') || 'none'}; data set the replay's: ${loaded.sameData}; flashing by ${await page.evaluate(() => window.riderLevel.flashingBy())}`);
      if (errors.length || outside.length) { failed = true; console.error(`proof: FAULT in the movie: ${errors.join(' | ')}`); }
      await context.close();
      break;
    }
    if (a.lord !== undefined) {
      // no still: the hurt's outline after a lord's hit, each tick of the safety that hit began and --after ticks more; then the
      // same after the next hit of another body, if one lands within the limit (the pictures never committed)
      // --window <key>: in that window (O366: the lord's hit in the three other windows), into lord-<key>/; with --hurt off the
      // same ride with no outline, into ...-plain/, for a sheet that proves the outline on the stills themselves
      if (key !== only) { await context.close(); continue; }
      const dir = `out/work/rider/lord${key === 'wide' ? '' : `-${key}`}${a.reduce === 'on' ? '-reduce' : ''}${a.hurt === 'off' ? '-plain' : ''}`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const limit = Number(a.limit ?? 8000), more = Number(a.after ?? 3);
      const fact = { made: `node src/world/rider/dev/proof.mjs --lord ${a.lord} --replay ${replay}${key === 'wide' ? '' : ` --window ${key}`}${a.reduce === 'on' ? ' --reduce on' : ''}${typeof a.flashing === 'string' ? ` --flashing ${a.flashing}` : ''}${a.hurt === 'off' ? ' --hurt off' : ''}`, window: key, hurt: a.hurt === 'off' ? 'off' : 'on', replay, ownRide: "the replay's start with the level changed and keptAlive on, none of its inputs; the fights before the lord's said done and the wave clock put one tick before the lord's time by hand, as tests/sim/boss/lords/ride-suite.ts begins its fight; the stick never touched", width, height, hz: loaded.hz, treeData: loaded.treeData, start: lordRide, reduce: a.reduce ?? null, flashing: a.flashing ?? null, hits: [] };
      for (const lord of [true, false]) {
        const hit = await page.evaluate(([l, n]) => window.riderLevel.toHitBy(l, n), [lord, limit]);
        if (!hit.found) { if (lord) throw new Error(`no hit of a lord's within the limit: ${JSON.stringify(hit)}`); fact.other = hit; break; }
        const life = hit.safetyUntil - hit.tick;
        const row = { lord, ...hit, life, ticks: [], rider: null, riders: [], hitsInside: null };
        for (let t = 0; t <= life + more; t++) {
          if (t > 0) { const went = await page.evaluate(() => window.riderLevel.on(1)); if (went.tick !== hit.tick + t) throw new Error(`the world did not reach tick ${hit.tick + t} (an overlay stands: ${went.overlay})`); row.hitsInside = went.hits.filter((s) => s > hit.step); }
          const got = await page.evaluate(() => { const counts = window.riderLevel.show(0); return { rider: counts.rider, standIns: counts.standIns, url: window.riderLevel.png(0) }; });
          writeFileSync(at(`${dir}/${lord ? 'lord' : 'other'}-${String(t).padStart(3, '0')}.png`), pngBytes(got.url));
          row.ticks.push(t); row.rider = got.rider; row.riders.push(got.rider); row.standIns = got.standIns;
        }
        fact.hits.push(row);
        console.log(`proof: ${lord ? "a lord's hit" : "another body's hit"} at step ${hit.step}, tick ${hit.tick}: ${hit.attack} of ${hit.by}; safety until ${hit.safetyUntil} (${life} ticks); later hits inside the pictures at steps ${(row.hitsInside ?? []).join(', ') || 'none'}`);
      }
      writeFileSync(at(`${dir}/lord.json`), JSON.stringify(fact, null, 2) + '\n');
      if (errors.length || outside.length) { failed = true; console.error(`proof: FAULT in the lord's ride: ${errors.join(' | ')}`); }
      await context.close();
      break;
    }
    if (a.revive !== undefined) {
      // no still: the revive prompt and the rise by the rules, then the death that follows (the pictures never committed)
      if (key !== only) { await context.close(); continue; }
      const dir = `out/work/rider/revive${key === 'wide' ? '' : `-${key}`}${typeof a.tag === 'string' ? `-${a.tag}` : ''}`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const from = Number(a.revive);
      const riders = {};
      const near = {};
      const shoot = async (file) => {
        const got = await page.evaluate(() => { const counts = window.riderLevel.show(0); return { rider: counts.rider, url: window.riderLevel.png(0) }; });
        writeFileSync(at(`${dir}/${file}.png`), pngBytes(got.url));
        riders[file] = got.rider;   // where he stands on each picture: he rides on and the camera follows him late
        if (a.near !== undefined) near[file] = await page.evaluate((n) => window.riderLevel.near(n), Number(a.near));   // --near <L>: who stands by him on each picture
        return got.rider;
      };
      const list = (v, d) => String(v ?? d).split(',').map(Number);
      await page.evaluate((s) => window.riderLevel.stepTo(s), from);
      await page.evaluate(([p, q]) => window.riderLevel.letGo(p, q), [from, file.steps + 1]);
      const prompt = await page.evaluate((n) => window.riderLevel.toPrompt(n), Number(a.limit ?? 8000));
      if (!prompt.found) throw new Error(`no revive prompt within the limit: ${JSON.stringify(prompt)}`);
      const fact = { replay, ownRide: `the replay's inputs, the stick let go for good at step ${from}`, width, height, hz: loaded.hz, treeData: loaded.treeData, sameData: loaded.sameData, reduce: a.reduce ?? null, flashingBy: await page.evaluate(() => window.riderLevel.flashingBy()), prompt, promptAges: list(a.prompt, '0,1,2,3,30'), riseTicks: [], fallAges: a.ages === undefined ? [] : list(a.ages, '0') };
      let past = 0;
      for (const age of fact.promptAges) {
        fact.promptStood = await page.evaluate((n) => window.riderLevel.idle(n), age - past);
        past = age;
        fact.promptRider = await shoot(`prompt-${String(age).padStart(5, '0')}`);
      }
      // --film: the last <lead> steps of the gate before the answer, a picture a step (the prompt's guard is long past by then or is waited out here)
      const leadShots = [];
      if (a.film !== undefined) {
        const [lead] = list(a.film, '60,60');
        for (let k = 0; k < lead; k++) leadShots.push(await page.evaluate(() => { window.riderLevel.idle(1); return window.riderLevel.jpeg(0, 0.95); }));
      }
      fact.rise = await page.evaluate(() => window.riderLevel.answer(true));
      if (!fact.rise.revived) throw new Error(`the answer raised no rise: ${JSON.stringify(fact.rise)}`);
      // --on: from the rise he rides on, the last steering before the stick was let go given anew (away from those who felled him)
      if (a.on !== undefined) fact.rodeOn = await page.evaluate(() => window.riderLevel.rideOn());
      const life = fact.rise.safetyUntil - fact.rise.tick;
      if (a.film !== undefined) {
        // --film <lead>,<tail>: no sheet's pictures, a clip at the game's own speed: <lead> steps of the gate under the prompt (the
        // world stands; taken above, before the answer), the tick of the rise, each tick of its safety and <tail> ticks more; a
        // picture a tick of the world, the pictures never kept. A world that does not reach the next tick ends the clip in an error.
        const [lead, tail] = list(a.film, '60,60');
        const frames = mkdtempSync(join(tmpdir(), 'rider-rise-'));
        let n = 0;
        const frame = async () => {
          const url = await page.evaluate(() => window.riderLevel.jpeg(0, 0.95));
          writeFileSync(join(frames, `${String(n++).padStart(5, '0')}.jpg`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
        };
        fact.film = { lead, tail, life, pictures: 0 };
        for (const url of leadShots) writeFileSync(join(frames, `${String(n++).padStart(5, '0')}.jpg`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
        await frame();
        for (let t = 1; t <= life + tail; t++) {
          const went = await page.evaluate(([to, lim]) => window.riderLevel.toTick(to, lim), [fact.rise.tick + t, Number(a.limit ?? 8000)]);
          if (went.tick !== fact.rise.tick + t) throw new Error(`the world did not reach tick ${fact.rise.tick + t}: ${JSON.stringify(went)}`);
          await frame();
        }
        fact.film.pictures = n;
        const mp4 = `${FILM}/Dusk Knight - Knight rises by the rules at play speed, own ride of ${name} fallen at step ${prompt.step} - ${width}x${height}.mp4`;
        const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(loaded.hz), '-i', join(frames, '%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', at(mp4)], { encoding: 'utf8' });
        rmSync(frames, { recursive: true, force: true });
        if (enc.status !== 0) throw new Error(`ffmpeg: ${enc.stderr}`);
        fact.riders = riders;
        writeFileSync(at(`${dir}/revive.json`), JSON.stringify(fact, null, 2) + '\n');
        console.log(`proof: rise clip ${mp4}: ${statSync(at(mp4)).size} bytes, ${n} pictures at ${loaded.hz} a second: ${lead} steps under the prompt, the rise at tick ${fact.rise.tick}, its safety of ${life} ticks, ${tail} ticks more; prompt at step ${prompt.step}`);
        if (errors.length || outside.length) { failed = true; console.error(`proof: FAULT in the rise's clip: ${errors.join(' | ')}`); }
        await context.close();
        break;
      }
      // the world's ticks after the tick the rise was answered on; the last two are the safety's last tick and the tick it ends
      fact.riseTicks = [0, 2, 6, Math.floor(life / 4), Math.floor(life / 2), Math.floor(life * 3 / 4), Math.floor(life * 5 / 6), life - 1, life];
      // --last <before>,<after>: every tick from <before> ticks ahead of the safety's end to <after> ticks past it, so its end is seen
      if (a.last !== undefined) {
        const [before, after] = list(a.last, '8,3');
        fact.lastTicks = Array.from({ length: before + after + 1 }, (_, i) => life - before + i);
        fact.riseTicks = [...fact.riseTicks.filter((t) => t < life - before), ...fact.lastTicks];
        fact.life = life;
      }
      // --more t1,t2,...: further ticks after the rise, set in among the others
      if (a.more !== undefined) fact.riseTicks = [...new Set([...fact.riseTicks, ...list(a.more, '').filter((t) => t >= 0 && t <= life)])].sort((x, y) => x - y);
      for (const t of fact.riseTicks) {
        fact.riseStood = await page.evaluate(([to, n]) => window.riderLevel.toTick(to, n), [fact.rise.tick + t, Number(a.limit ?? 8000)]);
        if (fact.riseStood.tick !== fact.rise.tick + t) throw new Error(`the world did not reach tick ${fact.rise.tick + t}: ${JSON.stringify(fact.riseStood)}`);
        fact.riseRider = await shoot(`rise-${String(t).padStart(5, '0')}`);
        // the sheet's cures of the aura: the same tick by the same rules with the page's look in place of the aura as built
        for (const [name, g] of gilts) {
          await page.evaluate((look) => window.riderLevel.gold(look), g);
          await shoot(`gold-${name}-rise-${String(t).padStart(5, '0')}`);
          await page.evaluate(() => window.riderLevel.gold(null));
        }
      }
      if (fact.fallAges.length) {
        fact.death = await page.evaluate((n) => window.riderLevel.until('end', n), Number(a.limit ?? 8000));
        if (fact.death.end !== 'death') throw new Error(`the ride did not end by death after the rise: ${JSON.stringify(fact.death)}`);
        past = 0;
        for (const age of fact.fallAges) {
          fact.fallStood = await page.evaluate((n) => window.riderLevel.after(n), age - past);
          past = age;
          fact.fallRider = await shoot(`fall-${String(age).padStart(5, '0')}`);
        }
      }
      fact.riders = riders;
      fact.gilts = Object.fromEntries(gilts);
      if (a.near !== undefined) fact.near = near;
      writeFileSync(at(`${dir}/revive.json`), JSON.stringify(fact, null, 2) + '\n');
      console.log(`proof: revive prompt at step ${prompt.step} (tick ${prompt.tick}, health ${prompt.hp}, charges ${prompt.reviveLeft}); risen at tick ${fact.rise.tick} after ${fact.rise.waited} steps of the guard, safety until ${fact.rise.safetyUntil}${fact.death ? `; death at step ${fact.death.step}` : ''}; pictures in ${dir}`);
      if (errors.length || outside.length) { failed = true; console.error(`proof: FAULT in the revive: ${errors.join(' | ')}`); }
      await context.close();
      break;
    }
    if (a.death !== undefined) {
      // no still: the fall by the rules' own death (the pictures never committed)
      if (key !== only) { await context.close(); continue; }
      const dir = `out/work/rider/fall${key === 'wide' ? '' : `-${key}`}` + (a.death !== undefined && typeof a.tag === 'string' ? `-${a.tag}` : '');
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const from = Number(a.death);
      await page.evaluate((s) => window.riderLevel.stepTo(s), from);
      await page.evaluate(([p, q]) => window.riderLevel.letGo(p, q), [from, file.steps + 1]);
      const end = await page.evaluate((n) => window.riderLevel.until('end', n), Number(a.limit ?? 8000));
      if (end.end !== 'death') throw new Error(`the ride did not end by death within the limit: ${JSON.stringify(end)}`);
      const { ticks } = await page.evaluate(() => window.riderLevel.fall(null));
      const ages = a.film ? Array.from({ length: Math.round(ticks) + loaded.hz + 1 }, (_, i) => i) : String(a.ages ?? '0').split(',').map(Number);
      let rider = null, past = 0, stood = null;
      for (const age of ages) {
        // the film's pictures are JPEG and never kept (a picture of the window as PNG is about 3 MB); the sheet's are PNG
        const got = await page.evaluate(([n, film]) => { const stood = window.riderLevel.after(n); const counts = window.riderLevel.show(0); return { stood, rider: counts.rider, url: film ? window.riderLevel.jpeg(0, 0.95) : window.riderLevel.png(0) }; }, [age - past, Boolean(a.film)]);
        past = age; rider = got.rider; stood = got.stood;
        writeFileSync(at(`${dir}/${String(age).padStart(5, '0')}.${a.film ? 'jpg' : 'png'}`), a.film ? Buffer.from(got.url.slice(got.url.indexOf(',') + 1), 'base64') : pngBytes(got.url));
      }
      writeFileSync(at(`${dir}/fall.json`), JSON.stringify({ replay, ownRide: `the replay's inputs, the stick let go for good at step ${from}`, step: end.step, reduce: a.reduce ?? null, endRoute: end.end, hpAtEnd: end.hp, worldTickAtLast: stood.tick, gateTickAtLast: stood.gateTick, deathTicks: ticks, hz: loaded.hz, ages, width, height, rider, treeData: loaded.treeData, sameData: loaded.sameData }, null, 2) + '\n');
      if (a.film) {
        const mp4 = `${FILM}/Dusk Knight - Knight falls in the death moment, a working picture, own ride of ${name} ended by death at step ${end.step} - ${width}x${height}.mp4`;
        const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(loaded.hz), '-i', at(`${dir}/%05d.jpg`), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', at(mp4)], { encoding: 'utf8' });
        if (enc.status !== 0) throw new Error(`ffmpeg: ${enc.stderr}`);
        rmSync(at(dir), { recursive: true, force: true });
        console.log(`proof: fall clip ${mp4}: ${statSync(at(mp4)).size} bytes, ${ages.length} pictures at ${loaded.hz} a second`);
      }
      console.log(`proof: death at step ${end.step} (route ${end.end}, health ${end.hp}); ${ages.length} pictures after it over ${ticks} ticks in ${dir}; the world's tick at the last ${stood.tick}, the gate's ${stood.gateTick}`);
      if (errors.length || outside.length) { failed = true; console.error(`proof: FAULT in the death: ${errors.join(' | ')}`); }
      await context.close();
      break;
    }
    if (a.lance !== undefined) {
      // no still: the lance's point on every key he rides and on both sides (see the head of this file). The rules are stepped and
      // never touched; the keys and the sides are the page's hand in his item, and each picture's twin is the same step without him.
      if (key !== only) { await context.close(); continue; }
      const dir = `out/work/rider/lance${only === 'wide' ? '' : `-${only}`}`;
      mkdirSync(at(dir), { recursive: true });
      const rig = JSON.parse(readFileSync(at('src/world/rider/rig.json'), 'utf8'));
      const want = { gallop: a.few ? 1 : rig.gallop.length, halt: a.few ? 1 : rig.halt.length };
      const limit = Number(a.limit ?? 240);
      const seen = { gallop: new Set(), halt: new Set() };
      const fact = { made: `node src/world/rider/dev/proof.mjs --lance ${a.lance}${a.few ? ' --few' : ''}${only === 'wide' ? '' : ` --window ${only}`}`, replay, ownRide: "the replay's inputs; the keys and the sides by the page's hand in his item", window: only, width, height, hz: loaded.hz, treeData: loaded.treeData, sameData: loaded.sameData, shots: [] };
      for (let step = Number(a.lance); step < Number(a.lance) + limit && (seen.gallop.size < want.gallop || seen.halt.size < want.halt); step++) {
        const stood = await page.evaluate((s) => window.riderLevel.stepTo(s), step);
        let bare = null;
        for (const how of ['gallop', 'halt']) {
          if (seen[how].size >= want[how]) continue;
          await page.evaluate((h) => window.riderLevel.pose(h, 1), how);
          const laid = (await page.evaluate(() => window.riderLevel.show(0))).lance;
          if (laid === null || seen[how].has(laid.key) || !rig[how].includes(laid.key)) continue;
          seen[how].add(laid.key);
          if (bare === null) {
            // the same step, he laid off the picture: the field as it is under him
            await page.evaluate(() => window.riderLevel.away(2));
            bare = `bare-${stood.step}.png`;
            const got = await page.evaluate(() => window.riderLevel.png(0));
            writeFileSync(at(`${dir}/${bare}`), pngBytes(got));
            await page.evaluate(() => window.riderLevel.place(null, 0));
          }
          for (const facing of [1, -1]) {
            await page.evaluate(([h, f]) => window.riderLevel.pose(h, f), [how, facing]);
            const got = await page.evaluate(() => { const counts = window.riderLevel.show(0); return { rider: counts.rider, lance: counts.lance, url: window.riderLevel.png(0) }; });
            const name = `${got.lance.key}-${facing > 0 ? 'right' : 'left'}.png`;
            writeFileSync(at(`${dir}/${name}`), pngBytes(got.url));
            fact.shots.push({ file: name, bare, step: stood.step, tick: stood.tick, enemies: stood.enemies, how, facing, key: got.lance.key, rider: got.rider, lance: got.lance });
          }
        }
        await page.evaluate(() => window.riderLevel.pose(null, null));
      }
      writeFileSync(at(`${dir}/lance.json`), JSON.stringify(fact, null, 2) + '\n');
      console.log(`proof: the lance's point on ${seen.gallop.size} keys of the gallop and ${seen.halt.size} of the halt, both sides, from step ${a.lance}, in ${dir}`);
      if (seen.gallop.size < want.gallop || seen.halt.size < want.halt) { failed = true; console.error(`proof: FAULT: not every key was laid within ${limit} steps`); }
      if (errors.length || outside.length) { failed = true; console.error(`proof: FAULT on the lance's page: ${errors.join(' | ')}`); }
      await context.close();
      break;
    }
    if (a.wing !== undefined) {
      // no still into --out: THE NEAR WING DRAWN BY THE GAME, one window. See the head of this file.
      if (key !== only) { await context.close(); continue; }
      const dir = `out/work/rider/wing${only === 'wide' ? '' : `-${only}`}`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const rigWing = JSON.parse(readFileSync(at('src/world/rider/rig.json'), 'utf8'));
      const stage = Number(a.holy), box = String(a.box).split(',').map(Number), limit = Number(a.limit ?? 600);
      const places = String(a.place).split(';').map((q) => q.split(',').map(Number));
      if (!Number.isInteger(stage) || box.length !== 4 || !box.every(Number.isFinite) || !places.every((q) => q.length === 2 && q.every(Number.isFinite))) throw new Error('--wing <step> --holy <stage> --place "dx,dy;dx,dy" --box "x0,y0,x1,y1"');
      // the beat as the painter plays it: each part's first whole tick after the sweep, and the first tick after the cue
      const cue = rigWing.wing.cueS * loaded.hz;
      const beat = [];
      let from = 0;
      for (const [state, share] of rigWing.wing.beat) { beat.push({ state, since: Math.ceil(from) }); from += share * cue; }
      const over = Math.ceil(from);
      // what is cut on every key: no wing, the wing at rest, the first two parts of the beat
      const STATES = [['none', null, null], [rigWing.wing.rest, stage, null], ...beat.slice(0, 2).map((b) => [b.state, stage, b.since])];
      const keys = [...rigWing.gallop, ...rigWing.halt];
      const stood = await page.evaluate((s) => window.riderLevel.stepTo(s), Number(a.wing));
      // MY OWN RIDE: the stick let go for good at <step>, so that he and the view stand while the ticks run through the keys
      await page.evaluate(([p, q]) => window.riderLevel.letGo(p, q), [stood.step, file.steps + 1]);
      const start = await page.evaluate(() => window.riderLevel.where());
      const shots = [];
      const put = async (i) => {
        const now = await page.evaluate(() => window.riderLevel.where());
        await page.evaluate(([x, y]) => window.riderLevel.place(x, y), [start.x + places[i][0] - now.x, start.y + places[i][1] - now.y]);
      };
      const cutOne = async (file, i, what, step, [name, holy, since], hit = null) => {
        const got = await page.evaluate(([h, s, x, b]) => { window.riderLevel.wing(h, s, x); return window.riderLevel.cut(0, b); }, [holy, since, hit, box]);
        writeFileSync(at(`${dir}/${file}.png`), pngBytes(got.url));
        shots.push({ file: `${file}.png`, place: i, what, key: got.state, state: name, since, hit, step, x: got.x, y: got.y, w: got.w, h: got.h, pxPerL: got.pxPerL });
        return got;
      };
      const seen = new Map();
      let step = stood.step;
      for (; seen.size < keys.length && step < stood.step + limit; step++) {
        if (step > stood.step) await page.evaluate((s) => window.riderLevel.stepTo(s), step);
        for (const how of ['gallop', 'halt']) {
          await page.evaluate((h) => { window.riderLevel.wing(null, null, null); window.riderLevel.pose(h, 1); }, how);
          await put(0);
          const state = await page.evaluate(() => window.riderLevel.show(0).pose.state);
          if (seen.has(state) || !keys.includes(state)) continue;
          seen.set(state, step);
          for (const i of places.keys()) {
            await put(i);
            for (const st of STATES) await cutOne(`${i}-${state}-${st[0]}`, i, 'key', step, st);
            // on the first key laid: the rest of the beat and the first tick after the cue, for the sheet's proof of the beat
            if (seen.size === 1) {
              for (const [n, b] of beat.slice(2).entries()) await cutOne(`${i}-${state}-beat${n + 2}-${b.state}`, i, 'beat', step, [b.state, stage, b.since]);
              await cutOne(`${i}-${state}-over`, i, 'over', step, [rigWing.wing.rest, stage, over]);
            }
          }
        }
      }
      if (seen.size < keys.length) throw new Error(`the keys laid within ${limit} steps: ${[...seen.keys()].join(', ')}`);
      // looking left at the gallop and at the halt; then a hit and the hurt's outline by the page's hand, looking right at the gallop
      for (const i of places.keys()) {
        await put(i);
        for (const how of ['gallop', 'halt']) {
          await page.evaluate((h) => window.riderLevel.pose(h, -1), how);
          for (const st of STATES) await cutOne(`${i}-left-${how}-${st[0]}`, i, `left-${how}`, step, st);
        }
        await page.evaluate(() => window.riderLevel.pose('gallop', 1));
        for (const hit of ['flash', 'hurt']) for (const st of [STATES[0], STATES[1], STATES[STATES.length - 1]]) await cutOne(`${i}-${hit}-${st[0]}`, i, hit, step, st, hit);
      }
      // --slow: both facings on this one tick at each gait, without the stage and with it; then THE STOP STEP BY STEP,
      // his item made to have lost each share of the riding speed (the painter's own turn between the gaits), and the halt
      const slow = a.slow === undefined ? [] : String(a.slow).split(',').map(Number);
      if (!slow.every((v) => Number.isFinite(v) && v >= 0 && v < 1)) throw new Error('--slow "<share lost>,<share lost>": each from 0 to under 1');
      if (slow.length) for (const i of places.keys()) {
        await put(i);
        for (const [side, facing] of [['right', 1], ['left', -1]]) for (const how of ['gallop', 'halt']) {
          await page.evaluate(([h, f]) => window.riderLevel.pose(h, f), [how, facing]);
          for (const st of STATES.slice(0, 2)) await cutOne(`${i}-side-${side}-${how}-${st[0]}`, i, `side-${side}-${how}`, step, st);
        }
        for (const [n, lost] of slow.entries()) {
          await page.evaluate((l) => window.riderLevel.pose('gallop', 1, l), lost);
          for (const st of STATES.slice(0, 2)) await cutOne(`${i}-slow-${n}-${st[0]}`, i, 'slow', step, st).then(async (g) => { shots[shots.length - 1].lost = lost; shots[shots.length - 1].slack = await page.evaluate(() => window.riderLevel.show(0).pose.slack); return g; });
        }
        await page.evaluate(() => window.riderLevel.pose('halt', 1));
        for (const st of STATES.slice(0, 2)) await cutOne(`${i}-slow-${slow.length}-${st[0]}`, i, 'slow', step, st);
      }
      // --sweep <every>: THE SWEEP'S BEAT STEP BY STEP on this one tick, at each gait, looking right: his item made to
      // say a sweep that many ticks ago (the item's own `sweepAt`, by the page's hand), at the stage asked. The ticks
      // are read from the rig's beat: every <every>th from the sweep's tick to the first whole one after the beat's
      // first share (the wing has opened), the last before its last share begins, every <every>th through that share
      // (the wing closes) and the first after the cue
      const every = a.sweep === undefined ? 0 : Number(a.sweep);
      if (!Number.isInteger(every) || every < 0) throw new Error('--sweep <every>: a whole number of ticks');
      const sweep = [];
      if (every > 0) {
        const opened = beat[1].since, closing = beat[beat.length - 1].since;
        for (let t = 0; t < opened; t += every) sweep.push(t);
        sweep.push(opened, closing - 1);
        for (let t = closing; t < over; t += every) sweep.push(t);
        sweep.push(over);
      }
      if (sweep.length) for (const i of places.keys()) {
        await put(i);
        for (const how of ['gallop', 'halt']) {
          await page.evaluate((h) => window.riderLevel.pose(h, 1), how);
          for (const since of sweep) await cutOne(`${i}-sweep-${how}-${since}`, i, `sweep-${how}`, step, [`since-${since}`, stage, since]);
        }
      }
      // through the fall: the ages of the death moment by the page's hand until both rearing keys were laid
      await page.evaluate(() => { window.riderLevel.wing(null, null, null); window.riderLevel.pose(null, null); });
      const reared = new Set();
      for (let age = 0; reared.size < rigWing.rear.length && age < Number(a.ages ?? 200); age++) {
        await page.evaluate((n) => { window.riderLevel.wing(null, null, null); window.riderLevel.fall(n); }, age);
        await put(0);
        const state = await page.evaluate(() => window.riderLevel.show(0).pose.state);
        if (reared.has(state) || !rigWing.rear.includes(state)) continue;
        reared.add(state);
        for (const i of places.keys()) {
          await put(i);
          for (const st of STATES.slice(0, 2)) await cutOne(`${i}-fall-${state}-${st[0]}`, i, 'fall', step, st).then((g) => { shots[shots.length - 1].age = age; return g; });
        }
      }
      await page.evaluate(() => { window.riderLevel.fall(null); window.riderLevel.wing(null, null, null); window.riderLevel.place(null, 0); });
      const fact = { made: `node src/world/rider/dev/proof.mjs ${process.argv.slice(2).join(' ')}`, window: w.name, key, width, height, replay, base: packBase, treeData: loaded.treeData, sameData: loaded.sameData, hz: loaded.hz,
        step: stood.step, enemies: stood.enemies, lastStep: step, stage, box, places, slow, sweep, cueTicks: cue, beat, over, keys: Object.fromEntries(seen), reared: [...reared], asked, shots, errors, outside };
      writeFileSync(at(`${dir}/wing.json`), JSON.stringify(fact, null, 2) + '\n');
      console.log(`proof: the wing in ${w.name}: ${shots.length} cuts on ${seen.size} keys and ${reared.size} of the fall, steps ${stood.step} to ${step}, in ${dir}`);
      if (errors.length || outside.length || reared.size < rigWing.rear.length) { failed = true; console.error(`proof: FAULT in the wing of ${key}: ${errors.join(' | ')} ${[...reared].join(', ')}`); }
      await context.close();
      continue;
    }
    if (a.floor !== undefined) {
      // no still: THE AURA OVER TWO PIECES OF THE FLOOR, the wide window. The ride stepped to <step>; without --place one picture of
      // the field (floor.png, floor.json) from which the sheet's script names the palest and the darkest piece; with
      // --place "dx,dy;dx,dy" (L from the rider's own place) his picture alone is laid on each: plain, then a rise by the page's
      // hand at that step and the world stepped --after ticks on: with the aura. The pictures never committed.
      if (key !== only) { await context.close(); continue; }
      const dir = `out/work/rider/floor${only === 'wide' ? '' : `-${only}`}${typeof a.tag === 'string' ? `-${a.tag}` : ''}`;
      mkdirSync(at(dir), { recursive: true });
      // --mark <limit>,<reach>,<lasts>[,<widest>]: the ride stepped on from <step> until the edge of a danger mark (no wider than <widest> L of radius) that lasts <lasts> ticks
      // more lies within <reach> L of him; the rise by the page's hand there, he where he is: the gold over a danger mark
      const mark = a.mark === undefined ? null : String(a.mark).split(',').map(Number);
      let stood = await page.evaluate((s) => window.riderLevel.stepTo(s), Number(a.floor));
      const found = mark === null ? null : await page.evaluate(([l, r, n, w]) => window.riderLevel.toMark(l, r, n, w ?? Infinity), mark);
      if (found !== null) { if (!found.found) throw new Error(`no danger mark by him within the limit: ${JSON.stringify(found)}`); stood = await page.evaluate((s) => window.riderLevel.stepTo(s), found.step); }
      const shot = async (file) => {
        const got = await page.evaluate(() => { const counts = window.riderLevel.show(0); return { rider: counts.rider, url: window.riderLevel.png(0) }; });
        writeFileSync(at(`${dir}/${file}.png`), pngBytes(got.url));
        return got.rider;
      };
      const fact = { replay, step: stood.step, tick: stood.tick, enemies: stood.enemies, hz: loaded.hz, width, height, treeData: loaded.treeData, sameData: loaded.sameData };
      if (mark !== null) {
        const afters = String(a.after ?? 30).split(',').map(Number);
        // --ago <ticks>: the page's rise is said to have been that many ticks before the step the mark was found on
        fact.rise = await page.evaluate((n) => window.riderLevel.rise(n), Number(a.ago ?? 0));
        fact.ago = Number(a.ago ?? 0);
        fact.shots = [];
        for (const after of afters) {
          const rode = await page.evaluate((s) => window.riderLevel.stepTo(s), stood.step + after);
          const one = { after, step: rode.step, tick: rode.tick, hits: rode.hits, marks: (await page.evaluate((r) => window.riderLevel.marks(r), mark[1])).marks, files: {} };
          for (const [name, g] of gilts) {
            await page.evaluate((look) => window.riderLevel.gold(look), g);
            one.rider = await shot(`mark-${name}-${after}`);
            one.files[name] = `mark-${name}-${after}.png`;
            await page.evaluate(() => window.riderLevel.gold(null));
          }
          fact.shots.push(one);
        }
        fact.gilts = Object.fromEntries(gilts);
        writeFileSync(at(`${dir}/mark.json`), JSON.stringify(fact, null, 2) + '\n');
        console.log(`proof: the gold over a danger mark from step ${stood.step}, ${afters.join(', ')} ticks after a rise by the page's hand, in ${dir}`);
      } else if (a.place === undefined) {
        fact.rider = await shot('floor');
        writeFileSync(at(`${dir}/floor.json`), JSON.stringify(fact, null, 2) + '\n');
        console.log(`proof: the field at step ${stood.step} (tick ${stood.tick}, ${stood.enemies} enemies) in ${dir}/floor.png`);
      } else {
        const places = String(a.place).split(';').map((p) => p.split(',').map(Number));
        // --after <ticks>[,<ticks>...]: more than one, rising: the same pieces at each of those ticks after the rise (files <name>-<i>-<ticks>)
        const afters = String(a.after ?? 30).split(',').map(Number);
        const after = afters[0];
        fact.places = places; fact.after = after; fact.afters = afters; fact.plain = []; fact.aura = []; fact.later = [];
        for (const [i, [dx, dy]] of places.entries()) {
          await page.evaluate(([x, y]) => window.riderLevel.place(x, y), [dx, dy]);
          fact.plain.push(await shot(`plain-${i}`));
          // --gallop: the same piece once more, his item made to say the whole riding speed by the page's hand (level.ts, `gallop`)
          if (a.gallop) {
            await page.evaluate(() => window.riderLevel.gallop(true));
            (fact.gallop ??= []).push(await shot(`gallop-${i}`));
            await page.evaluate(() => window.riderLevel.gallop(false));
          }
          // --sides: the same piece at the gallop, looking right and looking left by the page's hand (level.ts, `pose`)
          if (a.sides) {
            for (const [word, facing] of [['right', 1], ['left', -1]]) {
              await page.evaluate((f) => window.riderLevel.pose('gallop', f), facing);
              (fact[word] ??= []).push(await shot(`${word}-${i}`));
            }
            await page.evaluate(() => window.riderLevel.pose(null, null));
          }
          // --ways: the same piece at the gallop riding up, down and the four aslant by the page's hand (level.ts, `pose`,
          // `way`): his picture on the side the way has (up and down: looking right) with the blade on the ground along the
          // way (way-<word>-<i>), then the blade alone, his picture laid off the view (blade-<word>-<i>)
          if (a.ways) {
            for (const [word, sx, sy] of WAYS) {
              const facing = sx < 0 ? -1 : 1, angle = Math.atan2(sy, sx);
              await page.evaluate(([f, w, x, y]) => { window.riderLevel.pose('gallop', f); window.riderLevel.way(w, x, y); }, [facing, angle, dx, dy]);
              const got = await page.evaluate(() => { const counts = window.riderLevel.show(0); return { rider: counts.rider, lance: counts.lance, pose: counts.pose, url: window.riderLevel.png(0) }; });
              writeFileSync(at(`${dir}/way-${word}-${i}.png`), pngBytes(got.url));
              ((fact.ways ??= [])[i] ??= {})[word] = { facing, angle, rider: got.rider, lance: got.lance, pose: got.pose };
              await page.evaluate(() => window.riderLevel.away(3));
              await shot(`blade-${word}-${i}`);
              await page.evaluate(([x, y]) => window.riderLevel.place(x, y), [dx, dy]);
            }
            await page.evaluate(() => { window.riderLevel.pose(null, null); window.riderLevel.way(null); });
          }
        }
        await page.evaluate(() => window.riderLevel.place(null, 0));
        fact.rise = await page.evaluate(() => window.riderLevel.rise());
        // the world rides on, so the same piece of the field is named anew from where the rider is now
        fact.was = await page.evaluate(() => window.riderLevel.where());
        fact.rode = await page.evaluate((s) => window.riderLevel.stepTo(s), Number(a.floor) + after);
        const moved = await page.evaluate(() => window.riderLevel.where());
        for (const [i, [dx, dy]] of places.entries()) {
          await page.evaluate(([x, y]) => window.riderLevel.place(x, y), [dx - (moved.x - fact.was.x), dy - (moved.y - fact.was.y)]);
          fact.aura.push(await shot(`aura-${i}`));
          // the sheet's cures, each the same moment and place with the page's look in place of the aura as built
          for (const [name, g] of gilts) {
            await page.evaluate((look) => window.riderLevel.gold(look), g);
            await shot(`gold-${name}-${i}`);
            await page.evaluate(() => window.riderLevel.gold(null));
          }
        }
        for (const t of afters.slice(1)) {
          await page.evaluate((s) => window.riderLevel.stepTo(s), Number(a.floor) + t);
          const now = await page.evaluate(() => window.riderLevel.where());
          const one = { after: t, riders: [] };
          for (const [i, [dx, dy]] of places.entries()) {
            await page.evaluate(([x, y]) => window.riderLevel.place(x, y), [dx - (now.x - fact.was.x), dy - (now.y - fact.was.y)]);
            for (const [name, g] of gilts) {
              await page.evaluate((look) => window.riderLevel.gold(look), g);
              one.riders[i] = await shot(`gold-${name}-${i}-${t}`);
              await page.evaluate(() => window.riderLevel.gold(null));
            }
          }
          fact.later.push(one);
        }
        fact.gilts = Object.fromEntries(gilts);
        writeFileSync(at(`${dir}/place.json`), JSON.stringify(fact, null, 2) + '\n');
        console.log(`proof: the aura on ${places.length} pieces of the floor at step ${stood.step}, ${after} ticks after a rise by the page's hand, in ${dir}`);
      }
      if (errors.length || outside.length) { failed = true; console.error(`proof: FAULT on the floor's page: ${errors.join(' | ')}`); }
      await context.close();
      break;
    }
    if (a.fall !== undefined) {
      // no still: the fall, the world standing still at the named step (the pictures never committed)
      if (key !== 'wide') { await context.close(); continue; }
      const dir = 'out/work/rider/fall';
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const stood = await page.evaluate((s) => window.riderLevel.stepTo(s), Number(a.fall));
      const { ticks } = await page.evaluate(() => window.riderLevel.fall(0));
      const ages = a.film ? Array.from({ length: Math.round(ticks) + loaded.hz + 1 }, (_, i) => i) : String(a.ages ?? '0').split(',').map(Number);
      let rider = null;
      for (const age of ages) {
        const got = await page.evaluate((s) => { window.riderLevel.fall(s); const counts = window.riderLevel.show(0); return { rider: counts.rider, url: window.riderLevel.png(0) }; }, age);
        rider = got.rider;
        writeFileSync(at(`${dir}/${String(age).padStart(5, '0')}.png`), pngBytes(got.url));
      }
      writeFileSync(at(`${dir}/fall.json`), JSON.stringify({ replay, step: stood.step, tick: stood.tick, deathTicks: ticks, hz: loaded.hz, ages, width, height, rider, treeData: loaded.treeData, sameData: loaded.sameData }, null, 2) + '\n');
      if (a.film) {
        const mp4 = `${FILM}/Dusk Knight - Knight falls in the death moment, a working picture, own ride of ${name} stood still at step ${stood.step} - ${width}x${height}.mp4`;
        const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(loaded.hz), '-i', at(`${dir}/%05d.png`), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', at(mp4)], { encoding: 'utf8' });
        if (enc.status !== 0) throw new Error(`ffmpeg: ${enc.stderr}`);
        console.log(`proof: fall clip ${mp4}: ${statSync(at(mp4)).size} bytes, ${ages.length} pictures at ${loaded.hz} a second`);
      }
      console.log(`proof: fall at step ${stood.step} (tick ${stood.tick}), ${ages.length} ages over ${ticks} ticks in ${dir}`);
      if (errors.length || outside.length) { failed = true; console.error(`proof: FAULT in the fall: ${errors.join(' | ')}`); }
      await context.close();
      break;
    }
    if (a.pair !== undefined) {
      // no still: the wide window at the named steps with the named cape (never committed)
      if (key !== 'wide') { await context.close(); continue; }
      const dir = 'out/work/rider/pair';
      mkdirSync(at(dir), { recursive: true });
      for (const step of String(a.pair).split(',').map(Number).sort((p, q) => p - q)) {
        const got = await page.evaluate((s) => { window.riderLevel.stepTo(s); const counts = window.riderLevel.show(0); return { rider: counts.rider, url: window.riderLevel.png(0) }; }, step);
        writeFileSync(at(`${dir}/${capeLook}-${String(step).padStart(5, '0')}.png`), pngBytes(got.url));
        writeFileSync(at(`${dir}/${capeLook}-${String(step).padStart(5, '0')}.json`), JSON.stringify({ cape: capeLook, step, replay, width, height, rider: got.rider }) + '\n');
        console.log(`proof: pair ${capeLook} step ${step} in ${dir}`);
      }
      await context.close();
      break;
    }
    if (key === 'wide' && a.strip !== undefined) {
      // a picture a step round a halt or a start, for assets-src/rider/halt-proof.py (never committed)
      const from = Number(a.strip), count = Number(a.ticks ?? 12);
      const dir = 'out/work/rider/strip';
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      if (a.rise !== undefined) { await page.evaluate((s) => { window.riderLevel.stepTo(s); return window.riderLevel.rise(); }, Number(a.rise)); }
      if (a.follow !== undefined) await page.evaluate((n) => window.riderLevel.follow(n), Number(a.follow));
      for (let i = 0; i < count; i++) {
        const url = await page.evaluate((s) => { window.riderLevel.stepTo(s); return window.riderLevel.png(0); }, from + i);
        writeFileSync(at(`${dir}/${String(from + i).padStart(5, '0')}.png`), pngBytes(url));
      }
      console.log(`proof: strip of steps ${from} to ${from + count - 1} in ${dir}; flashing by ${await page.evaluate(() => window.riderLevel.flashingBy())}`);
      if (a.only) { await context.close(); break; }
    }
    let clip = null;
    if (key === 'wide' && clipStep !== null) {
      await page.evaluate((s) => window.riderLevel.stepTo(s), clipStep);
      const dir = mkdtempSync(join(tmpdir(), 'rider-clip-'));
      const pictures = Math.round(clipSeconds * loaded.hz);
      let last = null;
      for (let i = 0; i < pictures; i++) {
        last = await page.evaluate((s) => { const got = window.riderLevel.stepTo(s); return { ...got, url: window.riderLevel.png(0) }; }, clipStep + i + 1);
        writeFileSync(join(dir, `${String(i).padStart(5, '0')}.png`), pngBytes(last.url));
      }
      const mp4 = `${FILM}/Dusk Knight - Rider gallop turn and hit, own ride of ${name} steps ${clipStep + 1} to ${clipStep + pictures} - ${width}x${height}.mp4`;
      const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(loaded.hz), '-i', join(dir, '%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', at(mp4)], { encoding: 'utf8' });
      rmSync(dir, { recursive: true, force: true });
      if (enc.status !== 0) throw new Error(`ffmpeg: ${enc.stderr}`);
      const inside = (list) => list.filter((s) => s > clipStep && s <= clipStep + pictures);
      clip = { file: mp4, bytes: statSync(at(mp4)).size, sha256: createHash('sha256').update(readFileSync(at(mp4))).digest('hex'), pictures, fps: loaded.hz, from: clipStep + 1, to: clipStep + pictures, hits: inside(last.hits), turns: inside(last.turns) };
      facts.clip = clip;
      if (!clip.hits.length || !clip.turns.length) throw new Error(`the clip of steps ${clip.from} to ${clip.to} holds ${clip.hits.length} hits and ${clip.turns.length} turns: name another --clip`);
      console.log(`proof: clip ${mp4}: ${clip.bytes} bytes, ${pictures} pictures at ${loaded.hz} a second; hits at steps ${clip.hits.join(', ') || 'none'}; turns at ${clip.turns.join(', ') || 'none'}`);
    }
    const got = await page.evaluate((s) => window.riderLevel.stepTo(s), stillStep);
    const shot = await page.evaluate(() => { const counts = window.riderLevel.show(0); return { counts, url: window.riderLevel.png(0) }; });
    const bytes = pngBytes(shot.url);
    const still = `${OUT}/Dusk Knight - Rider in the level, own ride of ${name} step ${got.step} ${w.name} - ${width}x${height}.png`;
    writeFileSync(at(still), bytes);
    const after = shot.counts.standIns.map((s) => s.id ?? s);
    facts.windows[key] = { name: w.name, width, height, loaded, world, step: got.step, tick: got.tick, end: got.end, enemies: got.enemies, parts: shot.counts.parts, pictures: shot.counts.pictures, rider: shot.counts.rider, standInsBefore: before.length, standInsAfter: after, riderStandInLaid: after.includes('level.rider'), file: still, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), outside: outside.length, errors };
    console.log(`proof: ${w.name} ${width}x${height}: step ${got.step}, bodies ${got.enemies}, pictures ${shot.counts.pictures}, parts ${shot.counts.parts}; stand-ins ${before.length} -> ${after.length}, level.rider ${after.includes('level.rider') ? 'STILL LAID' : 'no longer laid'}; ${shot.counts.rider.pxPerL.toFixed(2)} px a L, field ${loaded.field}; same data set as the replay: ${loaded.sameData}; ${still}`);
    if (got.step !== stillStep || after.includes('level.rider') || !before.includes('level.rider') || errors.length || outside.length) { failed = true; console.error(`proof: FAULT in ${key}: ${errors.join(' | ')} ${got.end ?? ''}`); }
    await context.close();
  }
  if (a.scan === undefined && a.lance === undefined && a.pair === undefined && a.stop === undefined && a.states === undefined && a.fall === undefined && a.wing === undefined && a.floor === undefined && a.death === undefined && a.revive === undefined && a.lord === undefined && a.movie === undefined && !a.only) writeFileSync(at(`${OUT}/level.json`), JSON.stringify(facts, null, 2) + '\n');
} catch (e) {
  failed = true;
  console.error(`proof: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
