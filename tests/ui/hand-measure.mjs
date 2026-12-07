// THE MEASURE OF THE ITEM PICTURES AT THE HAND, on the built page (the lead's order of Dec 7, 2026, 4:28 AM MT,
// clause 5: "the hitch MEASURED in the four windows: the longest frame at a hand with the switch ON against OFF,
// on the same stored ride, in thousandths of a second; and the bytes on the card at the hold and at the highest
// hand, ON against OFF").
//
//   node tests/ui/hand-measure.mjs [--ride <a file of replays/>] [--window <name>] [--hands <count>]
//                                  [--part bytes|frames] [--steps <the steps the hands open at>] [--out <a json to write>]
//
// TWO PARTS, each with the switch's word `items=hand` in the address and without, a fresh page each:
// THE BYTES, the whole ride: the built page in its driven drive (`?mode=capture&window=<name>&scene=game`); the
// stored ride is given to the page's own door (`window.showcase.loadReplay`) and played to its last step by
// `game.advance(1)`. A picture is drawn (`game.draw()`) at every step while a screen stands over the ride, at
// the few steps after it closed, and now and then beside that. The bytes are the page's own count of what the
// card holds (`window.__pictureMemory.liveBytes`, the tally of src/app/doorways/picture-memory.mjs), read
// after each picture drawn: at the hold (the ride's third picture) and the most under a hand.
// THE FRAMES, to the close of the first `--hands` hands: the page's own loop (`?mode=autopilot&replay=...`,
// the clock drive, where alone a hand has its moment: the cards rise one by one), its pictures given by hand
// as tools/rates.mjs gives them: the plan's rate under a hand and from a second before it, the longest frame
// the loop steps whole (sim_max_frame_dt_s) beside that. A frame is the page's own work of one picture and
// the card's finish after it, timed by the browser's clock around both.
// WHAT IT IS NOT: a device's time. The card is this machine's software card (tools/browser.mjs), so a time
// here says which of two is longer on one machine in one hour and nothing of a phone; the bytes and the counts
// are the page's own and do not depend on the card. It judges nothing and writes nothing but the json asked.
import { readFileSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { TALLY_SCRIPT } from '../../src/app/doorways/picture-memory.mjs';
import { HAND } from '../doorways/hand-paint.mjs';

const word = (name) => (process.argv.indexOf(name) < 0 ? null : process.argv[process.argv.indexOf(name) + 1]);
const cfg = config();
const RIDE = word('--ride') ?? 'la1-1-death.json';
const ONE = word('--window');
const OUT = word('--out');
const PART = word('--part');
/** The hands the frames are measured to: the measure's own patience, no number of the game. */
const HANDS = Number(word('--hands') ?? 3);
/** `--steps a,b,c`: the steps the ride's hands open at, where a run of the bytes' part has told them; unsaid, a ride in the page reads them. */
const STEPS = word('--steps')?.split(',').map(Number) ?? null;
/** The switch's word of the address (src/app/mode.ts `GAME_QUERY.items` and `.hand`). */
const SWITCH = '&items=hand';
/** The ride's name in the address of the page's own loop, served by this command (as tools/rates.mjs does). */
const SERVED = '__hand-measure-replay.json';
const setting = (name) => JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8'))[name].value;
const SECOND = setting(cfg.simulation?.simStepSetting ?? 'sim_step_hz');
const MS = 1000;
/** A picture of the plan's rate, and the longest the loop steps whole, in ms. */
const PICTURE_MS = MS / setting('frame_cap');
const LONG_MS = MS * setting('sim_max_frame_dt_s');
/** The pictures drawn after a screen closed, and the steps between two pictures of the ride beside (the bytes' part): the measure's own. */
const AFTER = 3;
/** The pictures given at the most before a run stands in the page's own loop: the measure's own patience. */
const START_MOST = 120;
const BESIDE = SECOND * 10;
const file = JSON.parse(readFileSync(at('replays', RIDE), 'utf8'));
const windows = Object.entries(cfg.windows).filter(([name, w]) => typeof w === 'object' && (ONE === null || name === ONE));
if (windows.length === 0) { console.log(`hand-measure: no window ${ONE} in the window rule`); process.exit(1); }
ensureBuilt();
const site = await serveDist();
const { browser, drawing, version } = await launch({});
console.log(`hand-measure: ${RIDE}, ${file.steps} steps; the browser ${version}, drawing by ${drawing}`);

/** THE BYTES: the whole ride in the driven drive. */
async function bytesOf(name, win, on) {
  const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
  await context.addInitScript(TALLY_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  page.on('console', (m) => { if (m.text().startsWith('hand-measure')) console.log(m.text()); });
  await page.goto(`${site.url}?mode=capture&window=${name}&scene=game${on ? SWITCH : ''}`);
  const from = Date.now();
  const got = await page.evaluate(async ([ride, after, beside]) => {
    try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
    const g = window.game;
    const live = () => window.__pictureMemory.liveBytes;
    const menus = live();
    await window.showcase.loadReplay(ride);
    // The hold: the ride's first pictures, the land loaded and the list told.
    for (let i = 0; i < 3; i++) await g.draw();
    const hold = live();
    const ride0 = g.screen().id;
    const spans = [];
    let span = null, since = 0, closed = 0, guard = 0, pictures = 3, mostLive = hold;
    while ((g.replay()?.steps ?? Infinity) < ride.steps && guard++ < ride.steps * 2) {
      g.advance(1);
      const screen = g.screen();
      const over = screen.id !== ride0;
      if (!over && span !== null) { spans.push(span); span = null; closed = after; }
      if (!over && closed === 0 && ++since < beside) continue;
      await g.draw();
      const bytes = live();
      pictures += 1;
      if (pictures % 100 === 0) console.log(`hand-measure:     ... ${pictures} pictures, at step ${g.replay()?.steps}`);
      if (bytes > mostLive) mostLive = bytes;
      if (over) {
        if (span === null || span.screen !== screen.id) { if (span !== null) spans.push(span); span = { screen: screen.id, step: g.replay()?.steps ?? null, pictures: 0, bytes: 0 }; }
        span.pictures += 1;
        if (bytes > span.bytes) span.bytes = bytes;
      } else if (closed > 0) closed -= 1; else since = 0;
    }
    if (span !== null) spans.push(span);
    return { menus, hold, ride0, spans, pictures, mostLive, lates: g.lateAsks().length, steps: g.replay()?.steps ?? null, handed: g.handed(), afterBytes: live() };
  }, [file, AFTER, BESIDE]);
  await context.close();
  return { ...got, faults, wallMs: Date.now() - from };
}

/** Put in the page before its own code: the pictures are given by hand, each timed with the card's finish. */
function pictureClock() {
  const waiting = [];
  let id = 0;
  window.requestAnimationFrame = (f) => { id += 1; waiting.push([id, f]); return id; };
  window.cancelAnimationFrame = (n) => { const k = waiting.findIndex((e) => e[0] === n); if (k >= 0) waiting.splice(k, 1); };
  window.__clock = {
    at: 0,
    gl: null,
    dot: new Uint8Array(4),
    give(ms) {
      this.at += ms;
      const canvas = document.getElementById('stage');
      this.gl ??= canvas === null ? null : canvas.getContext('webgl2') ?? canvas.getContext('webgl');
      const from = performance.now();
      for (const [, f] of waiting.splice(0)) f(this.at);
      const script = performance.now() - from;
      // A read of one dot cannot return before the drawing is done (src/core/context.ts `waitDrawn`); finish() alone does not wait here.
      if (this.gl !== null) { this.gl.finish(); this.gl.readPixels(0, 0, 1, 1, this.gl.RGBA, this.gl.UNSIGNED_BYTE, this.dot); }
      return [performance.now() - from, script];
    },
  };
}

/** THE FRAMES: the page's own loop to the close of the first hands. */
async function framesOf(name, win, on, handSteps) {
  const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1, hasTouch: win.touch === true, colorScheme: 'dark', reducedMotion: 'no-preference' });
  await context.route('**/*', (route) => (route.request().url().endsWith(`/${SERVED}`) ? route.fulfill({ json: file }) : route.continue()));
  await context.addInitScript(TALLY_SCRIPT);
  await context.addInitScript(pictureClock);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  page.on('console', (m) => { if (m.text().startsWith('hand-measure')) console.log(m.text()); });
  const from = Date.now();
  await page.goto(`${site.url}?mode=autopilot&window=${encodeURIComponent(name)}&replay=${SERVED}${on ? SWITCH : ''}`, { waitUntil: 'load' });
  // The page is ready and its run stands only as its pictures are given: one at a time until both, a second between two at the most.
  let stands = false;
  for (let i = 0; i < START_MOST && !stands; i++) {
    stands = await page.evaluate(async ([long, wait]) => {
      const ready = await Promise.race([window.showcase?.ready?.then(() => true, () => true) ?? false, new Promise((done) => setTimeout(() => done(false), wait))]);
      window.__clock.give(long);
      return ready && typeof window.showcase.run === 'function' && window.showcase.run() !== null;
    }, [LONG_MS, MS]);
  }
  if (!stands) { await context.close(); return { fault: `no run stood after ${START_MOST} pictures${faults.length ? `: ${faults.join('; ')}` : ''}`, faults, wallMs: Date.now() - from }; }
  const got = await page.evaluate(async ([steps, hands, hand, picture, long, lead, most]) => {
    const g = window.game;
    const c = window.__clock;
    const live = () => window.__pictureMemory.liveBytes;
    const turn = () => new Promise((done) => setTimeout(done, 0));
    const sent = () => g.handed()?.sent ?? 0;
    const spans = [];
    const beside = [];
    const lead_ = [];
    let span = null, closed = 0, pictures = 0, hold = null, mostLive = 0, guard = 0;
    while (closed < hands && guard++ < most) {
      const before = window.showcase.run();
      if (before === null || before.end !== null) break;
      const stands = g.replay()?.steps ?? 0;
      const near = span !== null || steps.some((s) => stands >= s - lead && stands <= s);
      const had = sent();
      const [ms, script] = c.give(near ? picture : long);
      await turn();
      pictures += 1;
      const now = window.showcase.run();
      const bytes = live();
      if (bytes > mostLive) mostLive = bytes;
      if (hold === null && (g.replay()?.steps ?? 0) > 0) hold = bytes;
      if (pictures % 100 === 0) console.log(`hand-measure:     ... ${pictures} pictures, at step ${g.replay()?.steps}, ${closed} hands closed, ${g.screen().id}`);
      const under = g.screen().id === hand;
      if (under) {
        span ??= { step: g.replay()?.steps ?? null, ms: [], script: [], sends: [], bytes: 0 };
        span.ms.push(ms);
        span.script.push(script);
        span.sends.push(sent() - had);
        if (bytes > span.bytes) span.bytes = bytes;
      } else {
        if (span !== null) { span.afterMs = ms; span.afterScript = script; span.afterSends = sent() - had; spans.push(span); span = null; closed += 1; }
        else (near ? lead_ : beside).push(ms);
      }
    }
    return { spans, beside, lead: lead_, pictures, hold, mostLive, step: g.replay()?.steps ?? null, handed: g.handed(), lates: g.lateAsks().length };
  }, [handSteps, HANDS, HAND, PICTURE_MS, LONG_MS, SECOND, file.steps * 2]);
  await context.close();
  return { ...got, faults, wallMs: Date.now() - from };
}

const mb = (bytes) => (bytes / (1024 * 1024)).toFixed(1);
const most = (list) => (list.length === 0 ? 0 : Math.max(...list));
const middle = (list) => { const s = [...list].sort((a, b) => a - b); return s.length === 0 ? 0 : s[Math.floor(s.length / 2)]; };
const t = (ms) => ms.toFixed(3);
const told = {};
for (const [name, win] of windows) {
  told[name] = { bytes: {}, frames: {} };
  let handSteps = null;
  for (const on of [false, true]) {
    if (PART === 'frames') break;
    const key = on ? 'on' : 'off';
    const r = await bytesOf(name, win, on);
    if (r.fault !== undefined || r.faults.length > 0) { console.log(`hand-measure: ${name} bytes ${key}: FAULT ${r.fault ?? r.faults.join('; ')}`); told[name].bytes[key] = { fault: r.fault ?? r.faults.join('; ') }; continue; }
    const hands = r.spans.filter((s) => s.screen === HAND);
    if (!on) handSteps = hands.map((s) => s.step);
    const row = { steps: r.steps, whole: r.steps === file.steps, pictures: r.pictures, wallMs: r.wallMs, menusBytes: r.menus, holdBytes: r.hold, hands: hands.length, handSteps: hands.map((s) => s.step), handMostBytes: most(hands.map((s) => s.bytes)), mostBytes: r.mostLive, afterBytes: r.afterBytes, otherScreens: r.spans.filter((s) => s.screen !== HAND), lateAsks: r.lates, handed: r.handed, eachHandBytes: hands.map((s) => s.bytes) };
    told[name].bytes[key] = row;
    console.log(`hand-measure: BYTES ${name} (${win.width} by ${win.height}) switch ${key.toUpperCase()}: ${row.whole ? 'played whole' : `NOT WHOLE (${r.steps} of ${file.steps})`}, ${row.pictures} pictures, ${(r.wallMs / MS).toFixed(0)} s; on the card at the hold ${row.holdBytes} B (${mb(row.holdBytes)} MB), at the highest hand ${row.handMostBytes} B (${mb(row.handMostBytes)} MB), the most in the ride ${row.mostBytes} B (${mb(row.mostBytes)} MB); ${row.hands} hands; late asks ${row.lateAsks}; handed ${JSON.stringify(row.handed)}`);
  }
  {
    const { off, on } = told[name].bytes;
    if (off?.holdBytes !== undefined && on?.holdBytes !== undefined) console.log(`hand-measure: BYTES ${name}: ON against OFF: at the hold ${on.holdBytes - off.holdBytes} B (${mb(on.holdBytes - off.holdBytes)} MB), at the highest hand ${on.handMostBytes - off.handMostBytes} B (${mb(on.handMostBytes - off.handMostBytes)} MB), the most in the ride ${on.mostBytes - off.mostBytes} B (${mb(on.mostBytes - off.mostBytes)} MB)`);
  }
  if (PART === 'bytes') continue;
  // The steps the hands open at: of the bytes' part, else read by a ride in the page that draws next to nothing.
  handSteps ??= STEPS ?? (await bytesOf(name, win, false)).spans?.filter((s) => s.screen === HAND).map((s) => s.step) ?? [];
  for (const on of [false, true]) {
    const key = on ? 'on' : 'off';
    const r = await framesOf(name, win, on, handSteps.slice(0, HANDS));
    if (r.fault !== undefined || r.faults.length > 0) { console.log(`hand-measure: ${name} frames ${key}: FAULT ${r.fault ?? r.faults.join('; ')}`); told[name].frames[key] = { fault: r.fault ?? r.faults.join('; ') }; continue; }
    const all = r.spans.flatMap((s) => s.ms.map((ms, i) => ({ ms, script: s.script[i], sends: s.sends[i] })));
    const sending = all.filter((p) => p.sends > 0);
    const silent = all.filter((p) => p.sends === 0);
    const longest = r.spans.map((s) => most(s.ms));
    const side = (list) => ({ pictures: list.length, longestMs: most(list.map((p) => p.ms)), middleMs: middle(list.map((p) => p.ms)), scriptLongestMs: most(list.map((p) => p.script)), scriptMiddleMs: middle(list.map((p) => p.script)) });
    const row = {
      hands: r.spans.length, step: r.step, pictures: r.pictures, wallMs: r.wallMs, holdBytes: r.hold, handMostBytes: most(r.spans.map((s) => s.bytes)), mostBytes: r.mostLive,
      handPictures: all.length, handLongestMs: most(longest), handMiddleMs: middle(all.map((p) => p.ms)), handScriptLongestMs: most(all.map((p) => p.script)), handScriptMiddleMs: middle(all.map((p) => p.script)),
      sending: side(sending), notSending: side(silent),
      leadLongestMs: most(r.lead), leadMiddleMs: middle(r.lead), besideLongestMs: most(r.beside), besideMiddleMs: middle(r.beside), lateAsks: r.lates, handed: r.handed,
      eachHand: r.spans.map((s) => ({ step: s.step, pictures: s.ms.length, firstMs: s.ms[0], firstScriptMs: s.script[0], longestMs: most(s.ms), longestAt: s.ms.indexOf(most(s.ms)) + 1, middleMs: middle(s.ms), scriptLongestMs: most(s.script), scriptLongestAt: s.script.indexOf(most(s.script)) + 1, scriptMiddleMs: middle(s.script), sendsAt: s.sends.map((n, i) => (n > 0 ? i + 1 : 0)).filter((i) => i > 0), sendMs: s.ms.filter((_, i) => s.sends[i] > 0), sendScriptMs: s.script.filter((_, i) => s.sends[i] > 0), afterMs: s.afterMs, afterScriptMs: s.afterScript, afterSends: s.afterSends, bytes: s.bytes })),
    };
    told[name].frames[key] = row;
    const two = (a, b) => `${t(a)} ms with the card's finish, ${t(b)} ms the page's script alone`;
    console.log(`hand-measure: FRAMES ${name} (${win.width} by ${win.height}) switch ${key.toUpperCase()}: ${row.hands} hands to step ${row.step}, ${row.pictures} pictures, ${(r.wallMs / MS).toFixed(0)} s; ${row.handPictures} pictures under a hand: the longest ${two(row.handLongestMs, row.handScriptLongestMs)}; the middle ${two(row.handMiddleMs, row.handScriptMiddleMs)}; of them ${row.sending.pictures} that sent a picture: the longest ${two(row.sending.longestMs, row.sending.scriptLongestMs)}, the middle ${two(row.sending.middleMs, row.sending.scriptMiddleMs)}; ${row.notSending.pictures} that sent none: the longest ${two(row.notSending.longestMs, row.notSending.scriptLongestMs)}, the middle ${two(row.notSending.middleMs, row.notSending.scriptMiddleMs)}; the second before a hand, with the card's finish: the longest ${t(row.leadLongestMs)} ms, the middle ${t(row.leadMiddleMs)} ms; on the card at the ride's first step ${row.holdBytes} B, the most under these hands ${row.handMostBytes} B; late asks ${row.lateAsks}; handed ${JSON.stringify(row.handed)}`);
    for (const h of row.eachHand) console.log(`hand-measure:   the hand at step ${h.step}: ${h.pictures} pictures, the first ${two(h.firstMs, h.firstScriptMs)}; the longest ${two(h.longestMs, h.scriptLongestMs)} (its pictures ${h.longestAt} and ${h.scriptLongestAt}); the middle ${two(h.middleMs, h.scriptMiddleMs)}; sent at its pictures [${h.sendsAt.join(', ')}]: [${h.sendMs.map(t).join(', ')}] ms, the script alone [${h.sendScriptMs.map(t).join(', ')}] ms; the picture after it closed ${two(h.afterMs ?? 0, h.afterScriptMs ?? 0)}; ${h.bytes} B`);
  }
  {
    const { off, on } = told[name].frames;
    if (off?.handLongestMs !== undefined && on?.handLongestMs !== undefined) console.log(`hand-measure: FRAMES ${name}: the longest frame at a hand, ON against OFF: with the card's finish ${t(on.handLongestMs)} ms against ${t(off.handLongestMs)} ms (${t(on.handLongestMs - off.handLongestMs)} ms), the middle ${t(on.handMiddleMs)} against ${t(off.handMiddleMs)} ms; the page's script alone ${t(on.handScriptLongestMs)} ms against ${t(off.handScriptLongestMs)} ms (${t(on.handScriptLongestMs - off.handScriptLongestMs)} ms), the middle ${t(on.handScriptMiddleMs)} against ${t(off.handScriptMiddleMs)} ms`);
  }
}
await browser.close();
await site.close?.();
if (OUT !== null) { writeFileSync(OUT, `${JSON.stringify({ ride: RIDE, steps: file.steps, hands: HANDS, browser: version, drawing, windows: told }, null, 1)}\n`); console.log(`hand-measure: written ${OUT}`); }
