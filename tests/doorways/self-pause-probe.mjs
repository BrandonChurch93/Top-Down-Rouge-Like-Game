// node tests/doorways/self-pause-probe.mjs [--window=<name>] [--rides=<n>] [--seconds=<n>]
// A probe, no check (the lead's word of Dec 3, 2026, 5:49 PM MT, on SIGHT 1 of the stand-in check): on the
// played page a ride lays the Pause screen with no press. This rides the built page as a person opens it (the
// address alone, by the clock), presses `menu.title.ride` once and then sends the page NOTHING: no press, no
// key, no pointer, no resize. It tells, for each ride, whether Pause was laid, when, and what the page was told
// just before: every event of the window and the document a pause can come from (focus, visibility, size,
// pointer, key, the canvas' context), every message of the profile's claim between pages, every input the
// rules took (window.game.replay().inputs, each with its tick), and the frames' gaps.
// It is in no list of the gate; its last line tells the count, and its exit code is 0 either way.
// The rows are kept in out/work/self-pause/probe.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { liveScreens } from './live-screens.mjs';
import { familyLine, openedAs } from './window-opened.mjs';

// The probe's own numbers (none of the game's).
const arg = (name, otherwise) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? otherwise;
const RIDES = Number(arg('rides', '3'));
const SECONDS = Number(arg('seconds', '20'));
const ONLY = arg('window', null);
const BEFORE_MS = 3000;
const PATIENCE_MS = 120000;
const REST_MS = 100;
// The screens of live play (the game's own list, read by name): a ride has begun when the first of them is laid,
// the HUD or a screen that is the HUD with a thing of its own over it (the ride's lesson on a first ride).
const LIVE = liveScreens();

// What the page keeps, from its first script on: the events, the frames, the first frame of each screen.
const RECORDER = `(() => {
  const seen = { events: [], frames: [], screens: [], faults: 0 };
  window.__probe = seen;
  const note = (kind, detail) => seen.events.push({ t: performance.now(), kind, detail: detail ?? '' });
  const tell = (target, name, kinds, detail) => { for (const kind of kinds) target.addEventListener(kind, (e) => note(name + '.' + kind, detail ? detail(e) : ''), true); };
  tell(window, 'window', ['blur', 'focus', 'pagehide', 'pageshow', 'orientationchange', 'gamepadconnected', 'gamepaddisconnected']);
  tell(window, 'window', ['resize'], () => innerWidth + ' by ' + innerHeight);
  tell(window, 'window', ['keydown', 'keyup'], (e) => e.code);
  tell(window, 'window', ['pointerdown', 'pointerup', 'pointercancel', 'pointerleave', 'pointerout', 'mouseleave', 'touchstart', 'touchend', 'touchcancel', 'wheel'], (e) => (e.pointerType ?? '') + ' ' + Math.round(e.clientX ?? -1) + ',' + Math.round(e.clientY ?? -1));
  tell(window, 'window', ['webglcontextlost', 'webglcontextrestored']);
  tell(document, 'document', ['visibilitychange'], () => document.visibilityState);
  tell(document, 'document', ['freeze', 'resume', 'fullscreenchange']);
  if (window.visualViewport) tell(window.visualViewport, 'visualViewport', ['resize'], () => Math.round(visualViewport.width) + ' by ' + Math.round(visualViewport.height));
  if (typeof BroadcastChannel !== 'undefined') {
    const Real = BroadcastChannel;
    window.BroadcastChannel = class extends Real {
      constructor(name) { super(name); note('channel.open', name); super.addEventListener('message', (e) => { let d = ''; try { d = JSON.stringify(e.data).slice(0, 120); } catch {} note('channel.message', name + ' ' + d); }); }
      postMessage(data) { let d = ''; try { d = JSON.stringify(data).slice(0, 120); } catch {} note('channel.post', d); return super.postMessage(data); }
    };
  }
  if (navigator.locks) {
    const request = navigator.locks.request.bind(navigator.locks);
    navigator.locks.request = (name, ...rest) => { note('locks.request', String(name) + ' ' + (typeof rest[0] === 'object' ? JSON.stringify(rest[0]) : '')); return request(name, ...rest); };
  }
  let last = null; let screen = '';
  const frame = (t) => {
    requestAnimationFrame(frame);
    try {
      const g = window.game;
      const id = g ? g.screen().id : '';
      const r = g && g.replay ? g.replay() : null;
      seen.frames.push({ t, gap: last === null ? 0 : t - last, id, steps: r ? r.steps : -1, inputs: r ? r.inputs.length : -1, focus: document.hasFocus(), hidden: document.hidden, w: innerWidth, h: innerHeight });
      if (id !== screen) { screen = id; seen.screens.push({ t, id, steps: r ? r.steps : -1 }); }
    } catch { seen.faults += 1; }
    last = t;
  };
  requestAnimationFrame(frame);
})();`;

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object').filter(([n]) => ONLY === null || n === ONLY);
const record = [];
let paused = 0; let rode = 0;
const say = (text) => console.log(`self-pause: ${text}`);
const round = (ms) => (ms / 1000).toFixed(2);

try {
  for (const [name, win] of windows) {
    for (let ride = 1; ride <= RIDES; ride += 1) {
      // The window as its device opens it (tests/doorways/window-opened.mjs, row O2087).
      const context = await browser.newContext(openedAs(name).context);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 200)));
      await page.addInitScript(RECORDER);
      await page.goto(site.url, { waitUntil: 'load' });
      const until = async (test, told) => { for (let left = PATIENCE_MS; left > 0; left -= REST_MS) { if (await page.evaluate(test, told).catch(() => false)) return true; await page.waitForTimeout(REST_MS); } return false; };
      const title = await until(() => window.game !== undefined && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride'));
      if (title && ride === 1) say(familyLine(name, await page.evaluate(() => { try { return window.game.layout().family; } catch { return null; } })).text);
      const pressed = title && (await page.evaluate(() => window.game.pressControl('menu.title.ride')));
      const pressedAt = pressed ? await page.evaluate(() => performance.now()) : null;
      const riding = pressed && (await until((live) => window.__probe.screens.some((s) => live.includes(s.id)), LIVE));
      if (!riding) { say(`${name}, ride ${ride}: no ride began (the Title ${title ? 'stood' : 'did not stand'}; the press ${pressed ? 'was taken' : 'was not taken'})`); await context.close(); continue; }
      rode += 1;
      // Nothing is sent to the page from here on: the probe only waits, then reads.
      const end = SECONDS * 1000;
      for (let waited = 0; waited < end; waited += REST_MS) {
        if (await page.evaluate(() => window.__probe.screens.some((s) => s.id === 'pause'))) break;
        await page.waitForTimeout(REST_MS);
      }
      const read = await page.evaluate(({ beforeMs, live }) => {
        const p = window.__probe;
        // The ride's beginning: the first screen of live play that was laid (named `hud` below, whichever it is).
        const hud = p.screens.find((s) => live.includes(s.id));
        const at = p.screens.find((s) => s.id === 'pause') ?? null;
        const replay = window.game.replay();
        const inputs = replay ? replay.inputs : [];
        const rideFrames = p.frames.filter((f) => f.t >= hud.t && (at === null || f.t <= at.t));
        const gaps = rideFrames.map((f) => f.gap).sort((a, b) => b - a);
        const from = (at ? at.t : performance.now()) - beforeMs;
        return {
          hudT: hud.t, pauseT: at ? at.t : null, pauseSteps: at ? at.steps : null, steps: replay ? replay.steps : -1,
          events: p.events.map((e) => ({ ...e, t: e.t - hud.t })),
          near: p.events.filter((e) => e.t >= from && (at === null || e.t <= at.t + 50)).map((e) => ({ ...e, t: e.t - hud.t })),
          inputs: inputs.map((i) => ({ tick: i.tick, type: i.input ? i.input.type : i.type })),
          lastFrames: rideFrames.slice(-8).map((f) => ({ t: f.t - hud.t, gap: f.gap, id: f.id, steps: f.steps, focus: f.focus, hidden: f.hidden, w: f.w, h: f.h })),
          frames: rideFrames.length, gapMax: gaps[0] ?? 0, gapOver100: gaps.filter((g) => g > 100).length, gapOver250: gaps.filter((g) => g > 250).length, faults: p.faults,
        };
      }, { beforeMs: BEFORE_MS, live: LIVE });
      const kinds = (list) => { const n = {}; for (const e of list) n[e.kind] = (n[e.kind] ?? 0) + 1; return Object.entries(n).map(([k, c]) => `${k} ${c}`).join(', ') || 'none'; };
      const types = (list) => { const n = {}; for (const i of list) n[i.type] = (n[i.type] ?? 0) + 1; return Object.entries(n).map(([k, c]) => `${k} ${c}`).join(', ') || 'none'; };
      const afterRide = read.events.filter((e) => e.t >= 0);
      if (read.pauseT !== null) {
        paused += 1;
        const lastInputs = read.inputs.slice(-6).map((i) => `${i.type}@${i.tick}`).join(' ');
        say(`${name} (${win.width} by ${win.height}), ride ${ride}: PAUSE LAID with no press ${round(read.pauseT - read.hudT)} s into the ride, at step ${read.pauseSteps}`);
        say(`    the rules' last inputs (type@tick): ${lastInputs || 'none'}`);
        say(`    the page's events in the ${BEFORE_MS / 1000} s before: ${read.near.map((e) => `${e.kind}${e.detail ? ` [${e.detail}]` : ''} at ${round(e.t)} s`).join('; ') || 'none'}`);
        say(`    the last frames before it (s into the ride, gap ms, screen, steps, focus, hidden, size): ${read.lastFrames.map((f) => `${round(f.t)}/${Math.round(f.gap)}/${f.id}/${f.steps}/${f.focus ? 'focus' : 'NO FOCUS'}/${f.hidden ? 'HIDDEN' : 'seen'}/${f.w}x${f.h}`).join('  ')}`);
      } else say(`${name} (${win.width} by ${win.height}), ride ${ride}: no Pause within ${SECONDS} s (${read.steps} steps)`);
      say(`    the ride's frames: ${read.frames}; longest gap ${Math.round(read.gapMax)} ms; gaps over 100 ms: ${read.gapOver100}, over 250 ms: ${read.gapOver250}; every event since the ride began: ${kinds(afterRide)}; every input of the rules: ${types(read.inputs)}; page errors ${errors.length}${errors.length ? ` (${errors[0]})` : ''}; frames not read ${read.faults}`);
      record.push({ window: name, width: win.width, height: win.height, ride, pressedAtMs: pressedAt, ...read, errors });
      await context.close();
    }
  }
} finally {
  await browser.close();
  await site.close();
}
mkdirSync(at('out/work/self-pause'), { recursive: true });
writeFileSync(at('out/work/self-pause/probe.json'), `${JSON.stringify(record, null, 1)}\n`);
say(`${paused} of ${rode} rides laid Pause with no press (${windows.map(([n]) => n).join(', ')}; ${RIDES} rides a window, ${SECONDS} s each)`);
