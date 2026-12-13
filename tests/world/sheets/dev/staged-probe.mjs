// (Under tests/, not src/, by the lead's order of Dec 8, 2026, 4:35 AM MT: this check times its own work by the
// machine's clock, and no file of src/ reads one, tests/no-clock.test.ts.)
// A MEASURE OF THIS MACHINE, no clause of the game: THE STAGES OF LA1.10 ON A BUILT PAGE (the lead's orders of
// Dec 7, 2026, 11:40 PM MT, (3) and (4), and 11:43 PM, (i)). The page is the dev build of
// tests/world/sheets/dev/staged.vite.config.mjs: the game's own build with the app's two lines of the stages put
// in as the contract says them. It is opened as the game (no word in the address), a ride of LA1.10 is begun by
// the page's own `game.startRun` with the start of a judged ride of that window (the level alone renamed), seed
// of the config. THE PROBE'S OWN HAND ON THE STATE, said in every row: the two middle fights are written into
// `fightsDone` (a ride "after the Ogre": the one stored ride that passes his death is a driven drive, which has no stages); `case=prompt` raises the revive
// prompt by writing the contract's own overlay; `case=resort` moves the wave clock to the last resort's hour.
//
//   DIST=/dev/shm/staged SHOWCASE_BROWSER=/opt/pplx-chromium/chrome node tests/world/sheets/dev/staged-probe.mjs \
//     window=<wide|phoneUpright|ipad|phoneSideways> case=<pause|prompt|hand|chest|retry|resort> [again=N] [switch=on|off] [line=on|off] [leave=all|one] [rest=page|always] [runs=1] [json=FILE] [strip=DIR]
//
//   case=pause    the Pause is raised by Escape. (The door does no work under the Pause since the lead's ruling of
//                 Dec 8, 2026, 12:30 AM MT: this case now waits for a turn that does not come.) Then Escape again.
//   case=prompt   the turn (the middle groups leave, the lord's group is decoded from the kept bytes and sent)
//                 under the revive prompt (the contract's `run.overlay`), then the prompt is taken away.
//   case=hand     a Level Up hand dealt and opened by the rules themselves (the probe writes one hand owed into
//                 `xp.handQueue`); the turn under it; the hand is closed by Enter.
//   case=chest    the Treasure show opened by the rules themselves (the probe lays one chest of a boss at the
//                 knight's feet); the turn under it; the show is closed by Enter.
//                 turn=off: a control, no fight is written as over, so the stages do nothing under the screen.
//                 strip=DIR: the browser's screencast pictures all through the screen, each with its stamp.
//   case=retry    after a turn, the same level is begun again by `game.startRun` (the route of Retry and Restart:
//                 src/app/core.ts `onRun`), with the app's re-enter line there (line=on) and not there (line=off).
//                 The dev build's line holds its answer for one picture, so the page's clock begins anew.
//   case=resort   no screen: the wave clock is set to one warning's length before the lord's hour; the leaving
//                 on a running field all in one picture (leave=all) or one group a picture (leave=one); the
//                 lord's sheets sent one a picture once decoded (each sending with the length of its picture);
//                 then the lord's fight is waited for and the pictures about its first step are read.
//   rest=page     under a hand or the Treasure show the sending waits for the page's word that the screen rests
//                 (the hand's input opened, the show past its reveal); rest=always: sent as soon as decoded.
//   again=N       THE PLAYED ORDER BEFORE THE TURN: after its first step the level is begun again N times by
//                 `game.startRun` (the route of Retry: the page enters the door again with the new ride's state
//                 and no leave, src/app/world.ts `renew`). An enter that brings nothing: the order in which the
//                 word "due at once" stood through the ride (the cure of Dec 11, 2026, src/world/index.ts `tendStage`).
//   SINCE Dec 11, 2026 the dev build puts in none of the app's lines (they stand in src/app themselves), so
//   `line=off` and `rest=always` steer nothing any more: the page's own lines are what is measured.
// MEASURED in the page by performance.now(), a stamp a picture (a requestAnimationFrame loop of the probe's
// own) with the rules' tick, the Pause, the screen, what stands and what is owed to the card at it: THE LONGEST
// PICTURE of each part, and WHETHER THE GAME'S OWN PAUSE WAS RAISED (the 0.50 s stall rule, src/app/core.ts
// `frame`; the player's switch `pause_on_focus_loss`, switch=on as a player has it at the start) over the
// screen or after it. MEASURED at the server: the files asked of it during each part.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const { launch } = await import(`${ROOT}tools/browser.mjs`);
const { config } = await import(`${ROOT}tools/lib.mjs`);

const arg = (k, d = null) => process.argv.slice(2).find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1) ?? d;
const WINDOW = arg('window', 'wide');
const CASE = arg('case', 'pause');
const SWITCH = arg('switch', 'on');
const LINE = arg('line', 'on');
const LEAVE = arg('leave', 'all');
const RUNS = Number(arg('runs', '1'));
/** `again=N`: the level is begun again N times before the turn (the played order of a Retry: entered again, no leave). */
const AGAIN = Number(arg('again', '0'));
const OUT = arg('json');
/** `strip=DIR`: pictures of the page are taken all through the screen and written there with their stamps (a strip across the long picture is laid from them). */
const STRIP = arg('strip');
/** `turn=off`: a control, the fights are not written as over, so the stages do nothing under the screen. */
const TURN = arg('turn', 'on');
/** rest=page: the dev build's page says when the standing screen rests; rest=always: every standing screen rests (the way of before Dec 8, 2:35 AM MT). */
const REST = arg('rest', 'page');
const LEVEL = 'LA1.10', PACK = 'la1', SEED = config().seed;
const RIDES = { wide: 'judged/la1-1-none-seed-20261202-wide.json', phoneUpright: 'judged/la1-1-none-seed-20261202-phone-upright.json', ipad: 'judged/la1-1-none-seed-20261202-ipad.json', phoneSideways: 'judged/la1-1-none-seed-20261202-phone-sideways.json' };
/** The probe's own waits, in ms of this machine: no time of the game. */
const SETTLE_MS = 4000, AFTER_MS = 3000, TURN_MS = 60000, HAND_MS = 90000, LORD_MS = 120000, PATIENCE_MS = 600000;
/** The rule's own length, for the reading of a gap (game-plan/BALANCE-feel.md l.412; read from the page's data in the run). */
const dir = normalize(resolve(process.env.DIST ?? ''));
if (!existsSync(join(dir, 'index.html'))) { console.log(`staged-probe: no built site in ${dir}`); process.exit(1); }
const win = config().windows[WINDOW];
const ride = JSON.parse(readFileSync(join(ROOT, RIDES[WINDOW]), 'utf8'));
const start = { ...ride.start, level: LEVEL };

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
// the play copy's host's words to the browser's store (pictures `max-age=14400`, MEASURED by the lead on the play copy, Dec 6, 7:54 AM MT)
const keep = (ext) => (ext === '.html' ? 'no-store' : ext === '.json' || ext === '.webmanifest' ? 'max-age=3600' : 'max-age=14400');
let asked = [];
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep) && file !== dir) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
  const buf = readFileSync(file);
  const ext = extname(file);
  asked.push({ file: file.slice(dir.length + 1), bytes: buf.length });
  res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream', 'cache-control': keep(ext), 'content-length': buf.length });
  res.end(buf);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

// a stamp a picture: [ms, tick, Pause stands, the screen's kind, the lord's group stands, middle groups standing, sheets owed to the card, the land is waited for, the state's number]
const FRAMES = `(() => { const f = []; window.__frames = f; let seen = null, n = 0; const loop = () => { let row = [performance.now(), -1, 0, '', 0, 0, 0, 0, 0]; try { const st = window.game?.core?.state?.() ?? null; const S = window.__staged; const p = S?.plan?.('la1') ?? null; if (st !== seen) { seen = st; n += 1; } row = [performance.now(), st?.clock?.tick ?? -1, st && st.run.pause !== null ? 1 : 0, st?.run?.overlay?.kind ?? '', p && p.late.every((g) => S.has('la1', g)) ? 1 : 0, p ? p.early.filter((g) => S.has('la1', g)).length : -1, p ? p.fresh : -1, window.game?.world?.().entering ? 1 : 0, n, window.game?.core?.ui?.()?.handMoment?.name ?? '', st?.run?.overlay?.stage ?? '']; } catch (e) { row[1] = -2; } f.push(row); requestAnimationFrame(loop); }; requestAnimationFrame(loop); })();`;

const { browser, version, drawing } = await launch({});
console.log(`staged-probe: Chromium ${version}, ${drawing}; ${dir}; window ${WINDOW} ${win.width}x${win.height}; case ${CASE}; switch ${SWITCH}; line ${LINE}; leave ${LEAVE}; ${LEVEL}, seed ${SEED}`);
const rows = [];
const r1 = (n) => (n === null || n === undefined ? null : Math.round(n * 10) / 10);
const now = (page) => page.evaluate(() => performance.now());
/** Wait in the page for a reading of the state to hold; the stamp it held at, or null. */
const until = (page, body, patience, extra = null) => page.evaluate(async ([src, ms, x]) => {
  const test = new Function('st', 'S', 'x', `return (${src});`);
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const st = window.game.core.state();
    if (st && test(st, window.__staged, x)) return performance.now();
    await new Promise((d) => requestAnimationFrame(() => d()));
  }
  return null;
}, [body, patience, extra]);
/** The pictures between two stamps: the longest gap, where it lay, and what the Pause did in them. */
function part(frames, from, to) {
  let longest = null; let pictures = 0; let pausedAt = null;
  for (let i = 1; i < frames.length; i += 1) {
    const [t, tick, paused, screen] = frames[i];
    if (t <= from || t > to) continue;
    pictures += 1;
    const ms = t - frames[i - 1][0];
    if (longest === null || ms > longest.ms) longest = { ms: r1(ms), atMs: r1(t - from), ticks: tick - frames[i - 1][1], screen, paused: paused === 1 };
    if (paused === 1 && frames[i - 1][2] === 0 && pausedAt === null) pausedAt = { atMs: r1(t - from), screen, tick };
  }
  return { pictures, longest, pauseRaised: pausedAt };
}
const TURNED = 'S.plan("la1") !== null && S.plan("la1").inLast && S.plan("la1").late.every((g) => S.has("la1", g)) && S.plan("la1").early.every((g) => !S.has("la1", g)) && S.plan("la1").fresh === 0';

try {
  for (let run = 1; run <= RUNS; run += 1) {
    const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
    await context.addInitScript(FRAMES);
    const page = await context.newPage();
    const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    asked = [];
    await page.goto(url, { waitUntil: 'commit' });
    const stood = await page.evaluate(async (patience) => {
      const end = Date.now() + patience;
      while (!(window.game && window.game.controls) && Date.now() < end) await new Promise((d) => setTimeout(d, 10));
      if (!(window.game && window.game.controls)) return { fault: 'no window.game' };
      try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
      return { staged: typeof window.__staged };
    }, PATIENCE_MS);
    if (stood.fault || stood.staged !== 'object') { console.log(`staged-probe: run ${run}: the Title did not stand: ${JSON.stringify(stood)}`); await context.close(); continue; }
    const sw = await page.evaluate((to) => {
      const store = window.game.core.store; const was = String(store.setting('pause_on_focus_loss'));
      if (to === 'off') store.setSetting('pause_on_focus_loss', 'off');
      return { was, now: String(store.setting('pause_on_focus_loss')) };
    }, SWITCH);
    const begin = () => page.evaluate(async ([s, seed, row, patience]) => {
      const before = window.game.core.state();
      const t = performance.now();
      window.game.startRun(s, seed, row, '');
      const end = Date.now() + patience;
      while (Date.now() < end) {
        const st = window.game.core.state(); const w = window.game.world();
        if (st && st !== before && st.clock.tick > 0 && !w.entering) {
          const p = window.__staged.plan('la1');
          return { t, ms: performance.now() - t, tick: st.clock.tick, level: w.level, faults: w.faults, plan: p, late: p ? p.late.map((g) => [window.__staged.has('la1', g), window.__staged.keeps('la1', g)]) : null, early: p ? p.early.map((g) => [window.__staged.has('la1', g), window.__staged.keeps('la1', g)]) : null, paused: st.run.pause !== null, selfPause: window.game.core.ui?.().selfPause ?? null };
        }
        await new Promise((d) => setTimeout(d, 5));
      }
      return { fault: 'the ride took no step' };
    }, [start, SEED, ride.capRow, PATIENCE_MS]);
    const begun = await begin();
    if (begun.fault || begun.plan === null) { console.log(`staged-probe: run ${run}: ${JSON.stringify(begun).slice(0, 400)}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    const loadFiles = asked.length, loadBytes = asked.reduce((n, a) => n + a.bytes, 0);
    const row = { window: WINDOW, case: CASE, switch: sw, run, hand: 'fightsDone written by the probe', loadMs: r1(begun.ms), loadFiles, loadBytes, atStart: { lateStandsKept: begun.late, earlyStandsKept: begun.early, resortAt: begun.plan.resortAt, dueAt: begun.plan.dueAt } };
    if (AGAIN > 0) {
      row.again = [];
      for (let i = 0; i < AGAIN; i += 1) { await page.waitForTimeout(1500); const a = await begin(); row.again.push(a.fault ? { fault: a.fault } : { toFirstStepMs: r1(a.ms), tick: a.tick }); }
      row.hand += `; the level begun again ${AGAIN} time(s) by game.startRun before the turn (the route of Retry)`;
    }
    await page.waitForTimeout(SETTLE_MS);
    const over = () => page.evaluate(() => { const st = window.game.core.state(); const p = window.__staged.plan('la1'); for (let i = 0; i < p.last; i += 1) if (!st.fightsDone.includes(i)) st.fightsDone.push(i); return [...st.fightsDone]; });
    /** The turn under a screen that stands from `t0`: waited for, then read from the stamps. */
    const turn = async (t0) => {
      asked = [];
      const done = await until(page, TURNED, TURN === 'on' ? TURN_MS : 3000);
      const files = asked.map((a) => `${a.file} ${a.bytes} B`);
      const t1 = done ?? await now(page);
      await page.waitForTimeout(500);
      const frames = await page.evaluate(() => window.__frames);
      const p = part(frames, t0, t1 + 100);
      const left = frames.find((f) => f[0] > t0 && f[5] === 0);
      const sent = frames.find((f) => f[0] > t0 && f[4] === 1 && f[6] === 0 && f[5] === 0);
      // every picture about the screen: [ms after it stood, ms since the picture before, the rules' tick, the screen]
      const gaps = []; for (let i = 1; i < frames.length; i += 1) if (frames[i][0] > t0 - 1500 && frames[i][0] < t1 + 700) gaps.push([r1(frames[i][0] - t0), r1(frames[i][0] - frames[i - 1][0]), frames[i][1], frames[i][3], frames[i][9] || frames[i][10] || '']);
      return { turned: done !== null, turnMs: r1(t1 - t0), leftAtMs: left ? r1(left[0] - t0) : null, sentAtMs: sent ? r1(sent[0] - t0) : null, sentIn: sent ? { handMoment: sent[9] || null, chestStage: sent[10] || null, tick: sent[1] } : null, ...p, gaps, askedOfServer: files, t1 };
    };
    const state = () => page.evaluate(() => { const st = window.game.core.state(); return { tick: st.clock.tick, paused: st.run.pause !== null, pause: st.run.pause, overlay: st.run.overlay?.kind ?? null, end: st.run.end ?? null, selfPause: window.game.core.ui?.().selfPause ?? null, screen: window.game.core.screen?.().id ?? null, askedLate: window.__staged.askedLate() }; });
    const afterScreen = async (t) => {
      await page.waitForTimeout(AFTER_MS);
      const frames = await page.evaluate(() => window.__frames);
      const t2 = await now(page);
      return { ...part(frames, t, t2), state: await state() };
    };

    if (CASE === 'pause' || CASE === 'prompt' || CASE === 'hand' || CASE === 'chest' || CASE === 'retry') {
      if (TURN === 'on') await over();
      await page.evaluate((always) => { window.__sent = []; window.__restAlways = always; }, REST === 'always');
      row.rest = REST;
      let t0 = null;
      // the pictures of the page as the browser showed them, each with its stamp (strip=DIR): the browser's own
      // screencast, one picture a frame it presents, so nothing is asked of the page between two of them
      let shots = null; let shooting = null;
      if (STRIP) {
        const origin = await page.evaluate(() => performance.timeOrigin);
        const cdp = await context.newCDPSession(page);
        shots = [];
        cdp.on('Page.screencastFrame', (e) => { shots.push({ at: e.metadata.timestamp * 1000 - origin, buf: Buffer.from(e.data, 'base64') }); cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
        await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 960, maxHeight: 960, everyNthFrame: 1 });
        shooting = { stop: async () => { await cdp.send('Page.stopScreencast').catch(() => {}); } };
        // the screencast's own beginning may stall a picture of this machine: a Pause it raised is ended by the key before the screen is asked for
        await page.waitForTimeout(1500);
        row.resumedBefore = 0;
        for (let i = 0; i < 4 && (await state()).paused; i += 1) { await page.keyboard.press('Escape'); row.resumedBefore += 1; await page.waitForTimeout(1200); }
      }
      if (CASE === 'pause') {
        await page.keyboard.press('Escape');
        t0 = await until(page, 'st.run.pause !== null', 5000);
        row.screen = 'the Pause, by Escape';
      } else if (CASE === 'hand') {
        // A LEVEL UP HAND, dealt and opened by the rules themselves: the probe writes one hand owed into the
        // rules' own queue (src/sim/cards/index.ts, `gainXp`: `xp.handQueue.push({ level, cost })`)
        await page.evaluate(() => { const st = window.game.core.state(); st.xp.level += 1; st.xp.handQueue.push({ level: st.xp.level, cost: 0 }); });
        t0 = await until(page, 'st.run.overlay !== null && st.run.overlay.kind === "hand"', 20000);
        row.hand += '; one hand owed written into xp.handQueue';
        row.screen = `the rules' own Level Up hand: ${(await state()).overlay}`;
      } else if (CASE === 'chest') {
        // THE TREASURE SHOW, opened by the rules themselves: the probe lays a chest on the ground at the knight's
        // feet (src/sim/chests/index.ts, `drop`), the field's own step touches it and the loop opens it
        await page.evaluate(() => { const st = window.game.core.state(); st.field.chests.push({ id: st.nextId.chest++, pos: { x: st.rider.pos.x, y: st.rider.pos.y }, source: 'boss', baseGold: 0, opened: false, touched: false }); });
        t0 = await until(page, 'st.run.overlay !== null && st.run.overlay.kind === "chest"', 20000);
        row.hand += '; one chest of a boss laid at the knight\'s feet';
        const o = await page.evaluate(() => { const o = window.game.core.state().run.overlay; return o ? `${o.kind}, stage ${o.stage}, ${o.count} ranks` : null; });
        row.screen = `the rules' own Treasure show: ${o}`;
      } else {
        t0 = await page.evaluate(() => { const st = window.game.core.state(); st.run.overlay = { kind: 'revive', inputFrom: st.clock.tick + 1e9 }; return performance.now(); });
        row.screen = 'the revive prompt, written by the probe';
      }
      if (t0 === null) { row.fault = 'the screen did not stand'; row.faults = faults; row.at = await page.evaluate(() => { const st = window.game.core.state(); const c = window.game.core; return { tick: st.clock.tick, phase: st.run.phase, pause: st.run.pause, frozen: st.run.frozen ?? null, queue: st.xp.handQueue.length, level: st.xp.level, chests: st.field.chests.map((x) => [x.id, x.opened, x.touched]), touched: st.field.touchedChests.length, halted: typeof c.halted === 'function' ? c.halted() : null, holding: typeof c.holding === 'function' ? c.holding() : null, selfPause: c.ui?.().selfPause ?? null, screen: c.screen?.().id ?? null }; }); if (shooting) await shooting.stop(); rows.push(row); console.log(`staged-probe: ${WINDOW} ${CASE} run ${run}: ${row.fault} ${JSON.stringify(row.at ?? null)}`); await context.close(); continue; }
      const before = await state();
      row.under = await turn(t0);
      row.underState = await state();
      row.overlayUnder = await page.evaluate(() => { const o = window.game.core.state().run.overlay; return o ? { kind: o.kind, stage: o.stage ?? null } : null; });
      // each sending: [ms after the screen stood, the rules' tick, sheets, a screen stood, the Pause stood, the page's word that the screen rests, the sheets]
      row.sendings = ((await page.evaluate(() => window.__sent)) ?? []).map((x) => [r1(x[0] - t0), x[1], x[2], x[3], x[4], x[6] ?? null, x[5] ?? '']);
      { const sentAt = row.sendings.length > 0 ? row.sendings[row.sendings.length - 1][0] : null; const g = sentAt === null ? null : row.under.gaps.find((x) => x[0] >= sentAt - 1) ?? null; row.long = g ? { ms: g[1], fromMs: r1(g[0] - g[1]), toMs: g[0] } : null; }
      if (shooting) {
        await page.waitForTimeout(600);
        await shooting.stop();
        mkdirSync(STRIP, { recursive: true });
        // the long picture is the one the sheets were sent in: it ends at the first stamp after the sending
        const sentAt = row.sendings.length > 0 ? row.sendings[row.sendings.length - 1][0] : null;
        const g = sentAt === null ? null : row.under.gaps.find((x) => x[0] >= sentAt - 1) ?? null;
        const L1 = g ? g[0] : null; const L0 = g ? g[0] - g[1] : null;
        row.long = g ? { ms: g[1], fromMs: r1(L0), toMs: L1 } : null;
        const list = shots.map((x, i) => ({ i, ms: r1(x.at - t0) })).filter((x) => x.ms > -700);
        for (const x of list) writeFileSync(join(STRIP, `${WINDOW}-${CASE}-${run}-${String(x.i).padStart(3, '0')}.jpg`), shots[x.i].buf);
        row.strip = { dir: STRIP, longFromMs: r1(L0), longToMs: r1(L1), shots: list.map((x) => [x.i, x.ms]) };
        shots = null;
      }
      row.pauseRaisedOver = before.paused === false && row.underState.paused === true;
      // the screen goes
      let t = await now(page);
      if (CASE === 'pause') { await page.keyboard.press('Escape'); t = await now(page); }
      else if (CASE === 'prompt' || CASE === 'retry') t = await page.evaluate(() => { window.game.core.state().run.overlay = null; return performance.now(); });
      else {
        // the screen is closed by the keys a player has: Enter, until it is gone
        for (let i = 0; i < 12 && (await state()).overlay !== null; i += 1) { await page.keyboard.press('Enter'); await page.waitForTimeout(700); }
        row.closedByKeys = (await state()).overlay === null;
        t = await now(page);
      }
      row.after = await afterScreen(t);
      row.pauseRaisedAfter = row.after.pauseRaised !== null;
      if (CASE === 'retry') {
        // THE WAY BACK: the same level begun again
        await page.evaluate((on) => { window.__retryLine = on; window.__sent = []; }, LINE === 'on');
        asked = [];
        const again = await begin();
        const files = asked.map((a) => `${a.file} ${a.bytes} B`);
        await page.waitForTimeout(AFTER_MS);
        const frames = await page.evaluate(() => window.__frames);
        const t2 = await now(page);
        const firstStep = again.t + again.ms;
        const waited = frames.filter((f) => f[0] > again.t && f[0] <= firstStep && f[7] === 1).length;
        const stoodAt = frames.find((f) => f[0] > again.t && f[5] === (again.plan?.early.length ?? -1) && f[4] === 0 && f[6] === 0);
        row.retry = { line: LINE, hand: 'the level begun again by game.startRun', toFirstStepMs: r1(again.ms), picturesWithTheLandWaitedFor: waited, firstStageStoodAndSentAtMs: stoodAt ? r1(stoodAt[0] - again.t) : null, beforeFirstStep: part(frames, again.t, firstStep), afterFirstStep: part(frames, firstStep, t2), atFirstStep: { lateStandsKept: again.late, earlyStandsKept: again.early, paused: again.paused, selfPause: again.selfPause }, askedOfServer: files, state: await state() };
        // every sending of the new ride as the page wrote it down: [ms after the beginning, the rules' tick it fell at, sheets]
        row.retry.sendings = ((await page.evaluate(() => window.__sent)) ?? []).map((x) => [r1(x[0] - again.t), x[1], x[2], x[5]]);
        row.retry.log = ((await page.evaluate(() => window.__log)) ?? []).filter((x) => x[0] > again.t - 5).map((x) => [r1(x[0] - again.t), ...x.slice(1)]);
        row.retry.pauseRaised = row.retry.afterFirstStep.pauseRaised !== null || row.retry.beforeFirstStep.pauseRaised !== null || again.paused;
      }
    } else if (CASE === 'resort') {
      await over();
      await page.waitForTimeout(1000);
      asked = [];
      const t0 = await page.evaluate((all) => { const S = window.__staged; S.holdLeaving(all); window.__sent = []; const st = window.game.core.state(); st.clock.wave = S.plan('la1').resortAt; return performance.now(); }, LEAVE === 'all');
      row.hand += '; the wave clock written to the last resort\'s hour';
      const decoded = await until(page, 'S.plan("la1").late.every((g) => S.has("la1", g)) && S.plan("la1").early.every((g) => !S.has("la1", g))', TURN_MS);
      const t1 = decoded ?? await now(page);
      // THE SENDING, one sheet a picture once the group is decoded, on the running field
      const allSent = await until(page, 'S.plan("la1").late.every((g) => S.has("la1", g)) && S.plan("la1").fresh === 0', TURN_MS);
      const t1b = allSent ?? await now(page);
      // the pictures after the last sending are read too: a sheet's cost may fall in the picture after its own
      await page.waitForTimeout(1500);
      let frames = await page.evaluate(() => window.__frames);
      const left = frames.filter((f) => f[0] > t0 && f[0] <= t1 + 100);
      const leftAt = left.find((f) => f[5] === 0);
      row.leaving = { way: LEAVE, decoded: decoded !== null, toDecodedMs: r1(t1 - t0), allLeftAtMs: leftAt ? r1(leftAt[0] - t0) : null, leavingPictures: part(frames, t0, (leftAt ? leftAt[0] : t1) + 1), toDecoded: part(frames, t0, t1 + 100), owedAfter: (await page.evaluate(() => window.__staged.plan('la1').fresh)), askedOfServer: asked.map((a) => `${a.file} ${a.bytes} B`), state: await state() };
      {
        // each sending: [ms after the resort's hour, the rules' tick, the sheets in it, the length of the picture it fell in, the steps of that picture]
        const sent = (await page.evaluate(() => window.__sent)) ?? [];
        const each = sent.map((x) => { const i = frames.findIndex((f) => f[0] >= x[0] - 1); return [r1(x[0] - t0), x[1], x[2], i > 0 ? r1(frames[i][0] - frames[i - 1][0]) : null, i > 0 ? frames[i][1] - frames[i - 1][1] : null, String(x[5] ?? '')]; });
        row.sending = { allSent: allSent !== null, allSentAtMs: r1(t1b - t0), each, mostInOnePicture: each.reduce((m, x) => Math.max(m, x[2]), 0), longestPictureOfASending: each.reduce((m, x) => Math.max(m, x[3] ?? 0), 0), pictures: part(frames, t1 - 1, t1b + 100), fromTheHourToAllSent: part(frames, t0, t1b + 100), fromTheHourToASecondAfter: part(frames, t0, t1b + 1000), gaps: (() => { const g = []; for (let i = 1; i < frames.length; i += 1) if (frames[i][0] > t0 && frames[i][0] < t1b + 1000) g.push([r1(frames[i][0] - t0), r1(frames[i][0] - frames[i - 1][0]), frames[i][1] - frames[i - 1][1], frames[i][2]]); return g; })() };
      }
      // the lord's hour: the wave clock is moved to a second before it, and his fight is waited for
      const t2 = await page.evaluate(() => { const S = window.__staged; const st = window.game.core.state(); if (st.run.pause === null) st.clock.wave = Math.max(st.clock.wave, S.plan('la1').dueAt - 60); return performance.now(); });
      const lord = await until(page, 'st.boss !== null && st.boss.fight === S.plan("la1").last', LORD_MS);
      if (lord !== null) {
        await page.waitForTimeout(1500);
        frames = await page.evaluate(() => window.__frames);
        const sent = frames.find((f) => f[0] > t2 && f[6] === 0 && f[4] === 1);
        row.lord = { hand: 'the wave clock written to 60 ticks before the lord\'s hour', fightStoodAtMs: r1(lord - t2), sheetsStoodSentAtMs: sent ? r1(sent[0] - t2) : null, sentAfterTheHourWasMoved: (((await page.evaluate(() => window.__sent)) ?? []).filter((x) => x[0] > t2)).length, around: part(frames, lord - 200, lord + 1500), state: await state() };
      } else row.lord = { fault: 'the lord\'s fight did not stand in the probe\'s wait', state: await state() };
    }
    row.log = ((await page.evaluate(() => window.__log)) ?? []).map((x) => [r1(x[0]), ...x.slice(1)]);
    row.faults = faults;
    rows.push(row);
    const brief = { screen: row.screen, rest: row.rest, sending: row.sending, lord: row.lord && { around: row.lord.around, sentAfter: row.lord.sentAfterTheHourWasMoved }, under: row.under && { turned: row.under.turned, turnMs: row.under.turnMs, leftAtMs: row.under.leftAtMs, sentAtMs: row.under.sentAtMs, sentIn: row.under.sentIn, longest: row.under.longest, files: row.under.askedOfServer.length }, sendings: row.sendings, long: row.long, gaps: row.under?.gaps, overlayUnder: row.overlayUnder, strip: row.strip && { shots: row.strip.shots }, closedByKeys: row.closedByKeys, pauseRaisedOver: row.pauseRaisedOver, pauseRaisedAfter: row.pauseRaisedAfter, after: row.after && { longest: row.after.longest, tick: row.after.state.tick, paused: row.after.state.paused, selfPause: row.after.state.selfPause }, retry: row.retry && { line: row.retry.line, toFirstStepMs: row.retry.toFirstStepMs, waited: row.retry.picturesWithTheLandWaitedFor, stoodAt: row.retry.firstStageStoodAndSentAtMs, before: row.retry.beforeFirstStep.longest, after: row.retry.afterFirstStep.longest, pauseRaised: row.retry.pauseRaised, selfPause: row.retry.state.selfPause, files: row.retry.askedOfServer.length, at: row.retry.atFirstStep }, leaving: row.leaving && { way: row.leaving.way, allLeftAtMs: row.leaving.allLeftAtMs, toDecodedMs: row.leaving.toDecodedMs, leavingLongest: row.leaving.leavingPictures.longest, longest: row.leaving.toDecoded.longest, paused: row.leaving.state.paused, files: row.leaving.askedOfServer.length }, lord: row.lord && { fightStoodAtMs: row.lord.fightStoodAtMs, sheetsSentAtMs: row.lord.sheetsSentAtMs, longest: row.lord.around?.longest, askedLate: row.lord.state?.askedLate, fault: row.lord.fault }, faults };
    console.log(`staged-probe: ${WINDOW} ${CASE} switch ${sw.was}>${sw.now} run ${run}: ${JSON.stringify(brief)}`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (OUT) writeFileSync(OUT, JSON.stringify({ browser: version, drawing, dist: dir, level: LEVEL, seed: SEED, rows }, null, 2) + '\n');
