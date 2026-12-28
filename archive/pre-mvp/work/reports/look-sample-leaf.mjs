// The stills for the second leaf of the look sample (the lead's order sm4 of Dec 9, 2026, 2:55 PM MT, to the keeper
// of the look sample): hud.160, the edge marker of an elite and of a boss at an edge and at a corner; level_up.132,
// the strip of a hand with its slot and rank places beside the slot of the HUD. On the built page (dist/) in one
// window at its true size, along one judged tape. It writes pictures and one record OUTSIDE the repo (the folder
// given), and nothing in it. No number of the game is typed here: the steps are found by asking the page for the
// state of the rules (gameState: "read, never written") and for the screen that stands.
//   node work/reports/look-sample-leaf.mjs <window> <judged tape> <folder for the pictures> [again]
// With `again` the first pass is not ridden: the steps kept in the folder's record of an earlier run are taken.
// Each kept step is drawn twice, with the interface and with the field alone (gamePng, `interface`), so that the
// leaf finds a marker by what the interface laid over the field and not by an eye.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { launch, serveDist, pngBytes } from '../../tools/browser.mjs';
import { call, openGamePage, windowsAsked } from '../../tools/lib/game-page.mjs';

const [win, tape, out, again] = process.argv.slice(2);
if (!win || !tape || !out) { console.error('usage: look-sample-leaf.mjs <window> <judged tape> <folder>'); process.exit(1); }
mkdirSync(out, { recursive: true });
// Bounds of this tool, not of the game: how far apart the ride is asked, how long the page is given, how near the
// middle of a side a body must stand to be called "at an edge", and how many cases of a kind are kept. A boss's
// marker is laid only while no part of his picture is in view (src/ui/edge-marker.ts, bossMarker), which the
// state's place of his foot does not say: so of each run of a boss out of view the ask FARTHEST out is kept, and
// the leaf says whether a marker was laid there.
const ASK_EVERY = 20; const SETTLE_MS = 1500; const PACK_MS = 4000; const MID = 0.5; const KEEP = 2;
const rest = (ms) => new Promise((r) => setTimeout(r, ms));
const ELITE_FORMS = ['elite', 'namedElite']; // as src/ui/edge-marker.ts names them (ELITE_FORMS)
const ask = (page, forms) => page.evaluate((f) => {
  const s = window.showcase.gameState(); const screen = window.showcase.screen();
  if (!s) return { screen };
  const v = s.view; const b = s.boss;
  const body = b ? s.enemies.find((e) => e.id === b.enemyId) : undefined;
  return {
    screen, view: { x: v.x, y: v.y, w: v.w, h: v.h },
    elites: s.enemies.filter((e) => !e.gone && f.includes(e.form)).map((e) => ({ id: e.id, body: e.body, form: e.form, x: e.pos.x, y: e.pos.y })),
    boss: b ? { card: b.card, stage: b.stage, last: b.last, body: body && !body.gone ? { id: body.id, body: body.body, form: body.form, x: body.pos.x, y: body.pos.y } : null } : null,
  };
}, forms);
/** Where a body stands by the view: its place in halves of the view from the middle, and what that is called. */
function placeOf(view, p, past) {
  const HALF = 2;
  const dx = (p.x - view.x) / (view.w / HALF); const dy = (p.y - view.y) / (view.h / HALF);
  const ox = Math.abs(dx) > 1 + past; const oy = Math.abs(dy) > 1 + past;
  const place = ox && oy ? 'corner' : (ox && Math.abs(dy) < MID) || (oy && Math.abs(dx) < MID) ? 'edge' : null;
  // The share of the window where the marker is looked for: the body's place held inside the view.
  const share = { x: (Math.max(-1, Math.min(1, dx)) + 1) / HALF, y: (Math.max(-1, Math.min(1, dy)) + 1) / HALF };
  return { place, share, dx, dy };
}

const earlier = again ? JSON.parse(readFileSync(`${out}/${win}-leaf.json`, 'utf8')) : null;
const record = { window: win, tape, at: new Date().toISOString(), stills: [] };
// The composed marker of a boss as its carried moments hold it (src/ui/edge-marker.ts, markerSource): opened by the
// page's own door where no judged tape shows a boss out of view.
const MOMENTS = [['boss_warning', 'warning_giant'], ['boss_warning', 'warning_boss']];
const site = await serveDist(); const { browser, version } = await launch({});
try {
  const [w] = windowsAsked([win]);
  const opened = await openGamePage(browser, site.url, w, { needs: ['loadReplay', 'toTick', 'gamePng', 'screen', 'gameState', 'layout'] });
  const page = opened.page; record.browser = version; record.layout = await call(page, 'layout');
  const two = async (name) => {
    await rest(SETTLE_MS);
    writeFileSync(`${out}/${win}-leaf-${name}.png`, pngBytes(await call(page, 'gamePng', {})));
    writeFileSync(`${out}/${win}-leaf-${name}-field.png`, pngBytes(await call(page, 'gamePng', { interface: false })));
  };
  for (const [id, moment] of MOMENTS) {
    await call(page, 'openScreen', id, moment); await two(`open-${moment}`);
    record.stills.push({ name: `open-${moment}`, kind: 'open', file: `${win}-leaf-open-${moment}.png`, how: `openScreen('${id}', '${moment}')`, screen: await call(page, 'screen') });
    console.log(win, 'open', moment);
  }
  const replay = JSON.parse(readFileSync(tape, 'utf8'));
  await call(page, 'loadReplay', replay); await rest(PACK_MS);
  // The first pass: every case of a body out of view, as runs of asks in a row for the same body and place.
  const runs = new Map(); const hands = []; let lastHud = null;
  for (let step = ASK_EVERY; step < replay.steps && !earlier; step += ASK_EVERY) {
    await call(page, 'toTick', step);
    const a = await ask(page, ELITE_FORMS);
    if (a.screen.id === 'hud') lastHud = step;
    if (a.screen.id === 'level_up' && (hands.length === 0 || hands[hands.length - 1].step + ASK_EVERY < step)) hands.push({ step, hud: lastHud, moment: a.screen.moment });
    if (!a.view) continue;
    const cases = a.elites.map((e) => ({ kind: 'elite', ...e, ...placeOf(a.view, e, 0) }));
    if (a.boss?.body) cases.push({ kind: a.boss.last ? 'boss' : 'giant', ...a.boss.body, ...placeOf(a.view, a.boss.body, 0), stage: a.boss.stage });
    for (const c of cases) {
      if (c.place === null) continue;
      const key = `${c.kind}|${c.place}|${c.id}`;
      const run = runs.get(key);
      if (run && run.steps[run.steps.length - 1] + ASK_EVERY === step) { run.steps.push(step); run.at.push(c); } else if (!run || run.steps.length < 2) runs.set(key, { kind: c.kind, place: c.place, id: c.id, body: c.body, form: c.form, screen: a.screen, steps: [step], at: [c] });
      else if (!runs.has(`${key}|more`)) runs.set(`${key}|more`, { kind: c.kind, place: c.place, id: c.id, body: c.body, form: c.form, screen: a.screen, steps: [step], at: [c] });
    }
  }
  // The cases kept: for each kind and place the longest runs, each at its middle ask.
  const wanted = [];
  const far = (c) => Math.max(Math.abs(c.dx), Math.abs(c.dy));
  for (const kind of ['elite', 'giant', 'boss']) for (const place of ['edge', 'corner']) {
    const of = [...runs.values()].filter((r) => r.kind === kind && r.place === place).sort((a, b) => (kind === 'elite' ? b.steps.length - a.steps.length : Math.max(...b.at.map(far)) - Math.max(...a.at.map(far)))).slice(0, KEEP);
    of.forEach((r, n) => { const m = kind === 'elite' ? Math.floor(r.steps.length / 2) : r.at.reduce((best, c, i) => (far(c) > far(r.at[best]) ? i : best), 0); wanted.push({ name: `${kind}-${place}-${n + 1}`, step: r.steps[m], kind, place, id: r.id, body: r.body, form: r.form, asks: r.steps.length, share: r.at[m].share, dx: r.at[m].dx, dy: r.at[m].dy }); });
  }
  if (earlier) wanted.push(...earlier.stills.filter((s) => s.kind !== 'open').map(({ file, screen, now, ...s }) => s));
  record.found = earlier ? earlier.found : [...runs.values()].map((r) => ({ kind: r.kind, place: r.place, id: r.id, body: r.body, first: r.steps[0], asks: r.steps.length }));
  record.hands = earlier ? earlier.hands : hands;
  const hand = hands[hands.length - 1];
  if (hand) { wanted.push({ name: 'hand', step: hand.step, kind: 'level_up' }); if (hand.hud !== null) wanted.push({ name: 'hand-hud', step: hand.hud, kind: 'hud' }); }
  // The second pass: the ride again from its start, a still at each kept step in their order.
  await call(page, 'loadReplay', replay); await rest(PACK_MS);
  for (const s of wanted.sort((a, b) => a.step - b.step)) {
    await call(page, 'toTick', s.step); await two(s.name);
    record.stills.push({ ...s, file: `${win}-leaf-${s.name}.png`, screen: await call(page, 'screen'), now: await ask(page, ELITE_FORMS) });
    console.log(win, s.name, s.step, s.body ?? '', s.share ? `${s.share.x.toFixed(2)},${s.share.y.toFixed(2)}` : '');
  }
  record.faults = opened.faults.slice(0, 5); record.outside = opened.outside.length;
  await opened.close();
} finally { await browser.close(); await site.close(); }
writeFileSync(`${out}/${win}-leaf.json`, JSON.stringify(record, null, 1));
