// A MEASURE, no test (the lead's row of Dec 3, 2026, 10:17 PM MT, O879 b): how many of the Ironclad Captain's
// Heavy Cleave tells BEGIN with any part of the fan outside the window or under the interface (the top strip,
// the boss's bar, the stick). game-plan/ENEMIES-behaviours.md l.37: "A tell starts only when the full hurt
// shape is readable ... Attack attempts blocked by walls, obscured by UI, or denied room do not enter wind-up."
//
//   node tests/sim/enemies/elites/measure/cleave-window.mjs judged/<file>.json [more files] [--out <file>]
//   node tests/sim/enemies/elites/measure/cleave-window.mjs --sum <out file> [more out files]
//                                 the table of several --out files: a line a level and window, the sum, the worst
//
// It plays each replay file again as tools/lib/judged-ride.mjs does (traceOf's pattern, the capture agent's
// word of 10:25 PM MT), and at the step a hazard of the card first stands it reads `state.view` (the
// rectangle really shown, work/CAMERA.md) and lays the fan on the window's own pixels. Nothing is written
// but the --out file. No number of the game is typed: the window's pixels are config/showcase.json's, the
// pieces of the interface the composed layout's of the screen that stands (src/ui/flow.ts, runScreen;
// src/ui/window-rule.ts, pinnedRect), the strip's bottoms src/ui/hud-top.ts's, the stick's place and size
// the page's own reading (src/app/game.ts l.487, src/app/inputs/touch.ts, src/data/views.ts).
//
// What counts as hidden, a pixel of the fan at a time (its centre):
//  - `outside`: it lies outside the window;
//  - `strip`: it lies above the bottom of the top row (hudRowShare: the experience bar, the plates, the
//    clock, Pause), the whole width of the window;
//  - `boss`: the boss's bar stands on that step (runScreen names the screen of the boss's bar) and the pixel
//    lies above the bottom of the boss's block (hudTopShare);
// `any` is one of these three: what a replay holds.
// `pieces`: it lies under a piece the standing screen's layout pins to the window (src/ui/layouts.ts, the
// elements with a `pin` and a `box`; src/ui/window-rule.ts pinnedRect), wherever the piece stands: the
// weapons' and the relics' slots hang below the top row at the left, and the relics' below the boss's block
// on the wide window, the iPad and the sideways phone. `drawn` is `any` or `pieces`: every px that is outside
// the window or under something the interface draws there. `clear`: above the rules' own line of the top
// strip (State.view.base.hudTop times the zoom).
// THE PAINTED FAN, beside the fan that hurts: "Every floor mark that can hurt the rider is painted as the
// card's shape grown outward by `mark_paint_outset_L` on every side, as a true offset (round corners)"
// (game-plan/BALANCE-feel.md l.189). `paintAny`, `paintOutside`, `paintStrip`, `paintBoss` and the two
// `paintStick...`, `paintPieces` and `paintDrawn` are the same counts over every pixel no farther than that
// outset from the fan: what the player is shown.
// THE STICK is not held by a replay nor by the rules: by the setting touch_stick_mode it floats, "nothing is
// drawn until the first touch, and the ring appears where the thumb lands" (game-plan/LEAD-RULINGS.md,
// LR338). So it is measured beside the count, on a touch window, at the two places a FIXED stick is given:
//  - `stickPlan`: LR338's place, read from that row by its words: the centre so many pt inside the design
//    box's bottom edge, in the middle of the width on the upright phone and as many pt inside the left edge on
//    the sideways phone and the iPad (src/ui/window-rule.ts, designBox and blockRect);
//  - `stickPage`: the place the page gives a fixed stick today (src/app/game.ts l.487): the middle of the
//    window's width and of its lower touch_stick_zone_pct.
// The disk is the ring of the setting touch_stick_size (src/data/views.ts, touchStickRadiusPt).
// Beside these too: `clear`, the pixels above the rules' own HUD-clear line (State.view.base.hudTop, the
// boss's block always), and `pieces`, the pixels under a drawn piece of the screen that stands (the slots
// too), so a reader sees how much of a band is paint.
import { readFileSync, writeFileSync } from 'node:fs';
import { at } from '../../../../../tools/lib.mjs';
import { openRules, readReplay } from '../../../../../tools/lib/replay-run.mjs';

const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const out = outAt >= 0 ? args.splice(outAt, 2)[1] : null;
if (args.length === 0) throw new Error('name a replay file');

const KEYS = ['any', 'outside', 'strip', 'boss', 'stickPlan', 'stickPage', 'clear', 'pieces', 'drawn', 'paintAny', 'paintOutside', 'paintStrip', 'paintBoss', 'paintStickPlan', 'paintStickPage', 'paintPieces', 'paintDrawn'];
/** The tells of each level and window, and of each window over the levels, that begin with a pixel of each kind hidden. */
function tableOf(rows, rides) {
  const table = {};
  const sum = {};
  const blank = () => Object.fromEntries([['rides', 0], ['tells', 0], ...KEYS.map((key) => [key, 0])]);
  for (const ride of rides) {
    ((table[ride.level] ??= {})[ride.window] ??= blank()).rides++;
    (sum[ride.window] ??= blank()).rides++;
  }
  for (const r of rows) {
    for (const w of [table[r.level][r.window], sum[r.window]]) {
      w.tells++;
      for (const key of KEYS) if (r[key] > 0) w[key]++;
    }
  }
  return { table, sum };
}
const wholeOf = (r, key) => (key.startsWith('paint') ? r.paintFan : r.fan);
const worstOf = (rows) => Object.fromEntries(['any', 'drawn', 'stickPlan', 'stickPage', 'clear', 'paintAny', 'paintDrawn'].map((key) => [key, rows.filter((r) => r[key] > 0).sort((a, b) => b[key] / wholeOf(b, key) - a[key] / wholeOf(a, key) || b[key] - a[key])[0] ?? null]));

if (args[0] === '--sum') {
  const all = args.slice(1).map((file) => JSON.parse(readFileSync(file, 'utf8')));
  const rows = all.flatMap((a) => a.rows);
  const rides = all.flatMap((a) => a.rides);
  const { table, sum } = tableOf(rows, rides);
  const line = (name, w) => `${name}: ${w.rides} rides, ${w.tells} tells; begun with a part hidden: ${KEYS.map((key) => `${key} ${w[key]}`).join(', ')}`;
  for (const level of Object.keys(table)) for (const window of Object.keys(table[level])) console.log(line(`${level} ${window}`, table[level][window]));
  for (const window of Object.keys(sum)) console.log(line(`ALL ${window}`, sum[window]));
  console.log(`rides ${rides.length}, tells ${rows.length}, forms ${JSON.stringify(rows.reduce((n, r) => ({ ...n, [r.form]: (n[r.form] ?? 0) + 1 }), {}))}, screens ${JSON.stringify(rows.reduce((n, r) => ({ ...n, [r.screen]: (n[r.screen] ?? 0) + 1 }), {}))}, zooms other than the first row's ${rows.filter((r) => r.zoom !== rows[0].zoom).length}`);
  console.log(JSON.stringify(worstOf(rows), null, 1));
  if (out) writeFileSync(out, JSON.stringify({ rides, table, sum, worst: worstOf(rows), rows }, null, 1));
  process.exit(0);
}

const rules = await openRules();
try {
  const { sim, data } = rules;
  const cfg = JSON.parse(readFileSync(at('config/showcase.json'), 'utf8'));
  const windowRule = await rules.load('src/ui/window-rule.ts');
  const hudTop = await rules.load('src/ui/hud-top.ts');
  const flow = await rules.load('src/ui/flow.ts');
  const layouts = await rules.load('src/ui/layouts.ts');
  const dataIndex = await rules.load('src/data/index.ts');
  const touch = await rules.load('src/app/inputs/touch.ts');
  const textPct = dataIndex.settingNumber('text_size_pct');
  // The fan as it is painted: "Every floor mark that can hurt the rider is painted as the card's shape grown
  // outward by `mark_paint_outset_L` on every side, as a true offset (round corners)" (BALANCE-feel.md l.189).
  const outsetL = dataIndex.settingNumber('mark_paint_outset_L');
  // The card, by its heading in the data (the hazard's `card`).
  const heading = dataIndex.enemyCards.map((c) => c.heading).find((h) => typeof h === 'string' && h.startsWith('Heavy Cleave'));
  if (!heading) throw new Error('the data holds no card whose heading begins with Heavy Cleave');

  // LR338's fixed place, by the row's own words.
  const lr338 = readFileSync(at('game-plan/LEAD-RULINGS.md'), 'utf8').split('\n').find((l) => l.startsWith('| LR338 |'));
  const inside = lr338?.match(/Its centre stands (\d+) pt inside the design box's bottom edge/);
  if (!inside || !lr338.includes(`${inside[1]} pt inside the design box's left edge on the sideways phone and the iPad`) || !lr338.includes('in the middle of the width on the upright phone')) throw new Error('LR338 no longer reads as this measure reads it');
  const insidePt = Number(inside[1]);

  const rows = [];
  const rides = [];
  for (const file of args) {
    const { replay } = readReplay(file);
    sim.refuseReplay(replay, data);
    // The window of the ride: the one of the config whose view the ride started with.
    const name = Object.keys(cfg.windows).find((n) => {
      const size = cfg.windows[n];
      if (!(size?.width > 0)) return false;
      const lay = windowRule.layoutWindow(windowRule.referenceWindow(n, size));
      const v = sim.viewOf(size.width / size.height, data, hudTop.hudTopShare(lay, textPct));
      return Math.abs(v.w - replay.start.view.w) < 1e-9 && Math.abs(v.h - replay.start.view.h) < 1e-9;
    });
    if (!name) throw new Error(`${file}: its view is no window of the config`);
    const size = cfg.windows[name];
    const win = windowRule.referenceWindow(name, size);
    const lay = windowRule.layoutWindow(win);
    const rowPx = hudTop.hudRowShare(lay, textPct) * size.height;
    const blockPx = hudTop.hudTopShare(lay, textPct) * size.height;
    const ringPx = dataIndex.touchStickRadiusPt(dataIndex.settingWord('touch_stick_size')) * lay.scale * win.deviceScale;
    const stickPage = win.touch ? { x: size.width / 2, y: (touch.stickZoneTop(size.height) + size.height) / 2, r: ringPx } : null;
    let stickPlan = null;
    if (win.touch) {
      const design = windowRule.designBox(lay.family);
      const units = insidePt * windowRule.unitsPerPt(lay.family);
      const x = lay.family === 'upright_phone' ? design.x + design.width / 2 : design.x + units;
      const centre = windowRule.blockRect(lay, { x, y: design.y + design.height - units, width: 0, height: 0 });
      stickPlan = { x: centre.x, y: centre.y, r: ringPx };
    }
    const inputs = new Map();
    for (const input of replay.inputs) {
      const { tick, ...body } = input;
      if (inputs.has(tick)) inputs.get(tick).push(body);
      else inputs.set(tick, [body]);
    }
    const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
    const seen = new Set();
    let tells = 0;
    for (let step = 0; step < replay.steps; step++) {
      run.step(inputs.get(step) ?? []);
      const state = run.state;
      for (const h of state.hazards) {
        if (h.card !== heading || seen.has(h.id)) continue;
        seen.add(h.id);
        if (h.shape.kind !== 'sector') throw new Error(`${file}, step ${step + 1}: the card's hazard is a ${h.shape.kind}`);
        tells++;
        const v = state.view;
        const k = size.width / v.w; // px of the window a L
        const left = v.x - v.w / 2;
        const top = v.y - v.h / 2;
        const screen = flow.runScreen(state, flow.freshRunUi());
        const file2 = await layouts.loadLayout(screen.id, screen.moment, lay.family, textPct);
        const pieces = [];
        for (const el of file2.elements) {
          if (el.pin === undefined || !el.box) continue;
          const [x, y, width, height] = el.box;
          pieces.push(windowRule.pinnedRect(lay, { x, y, width, height }, el.pin));
        }
        const under = (x, y) => pieces.some((p) => x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height);
        const bossStands = screen.id === 'boss_bar';
        const clearPx = v.base.hudTop * v.zoom * k;
        const s = h.shape;
        const cx = (s.x - left) * k;
        const cy = (s.y - top) * k;
        const R = s.rOuter * k;
        const n = { fan: 0, outside: 0, strip: 0, boss: 0, any: 0, stickPlan: 0, stickPage: 0, clear: 0, pieces: 0, paintFan: 0, paintOutside: 0, paintStrip: 0, paintBoss: 0, paintAny: 0, paintStickPlan: 0, paintStickPage: 0, drawn: 0, paintPieces: 0, paintDrawn: 0 };
        if (s.rInner !== 0) throw new Error(`${file}, step ${step + 1}: the fan has an inner radius, and the painted measure reads none`);
        const G = outsetL * k;
        // The two straight sides of the fan, from the apex: how far a place is from the nearer.
        const sides = [-1, 1].map((sign) => ({ ux: Math.cos(s.dir + sign * s.halfAngle), uy: Math.sin(s.dir + sign * s.halfAngle) }));
        const toSide = (dx, dy) => Math.min(...sides.map(({ ux, uy }) => {
          const t = Math.max(0, Math.min(R, dx * ux + dy * uy));
          return Math.hypot(dx - t * ux, dy - t * uy);
        }));
        for (let py = Math.floor(cy - R - G); py <= Math.ceil(cy + R + G); py++) {
          for (let px = Math.floor(cx - R - G); px <= Math.ceil(cx + R + G); px++) {
            const dx = px + 0.5 - cx;
            const dy = py + 0.5 - cy;
            const d = Math.hypot(dx, dy);
            let a = Math.atan2(dy, dx) - s.dir;
            a = Math.atan2(Math.sin(a), Math.cos(a));
            const inAngle = Math.abs(a) <= s.halfAngle;
            const inFan = d <= R && inAngle;
            // The painted fan: every place no farther than the outset from the fan.
            const inPaint = inFan || (inAngle && d - R <= G) || toSide(dx, dy) <= G;
            if (!inPaint) continue;
            {
              const x = px + 0.5;
              const y = py + 0.5;
              const outside = x < 0 || x > size.width || y < 0 || y > size.height;
              const strip = !outside && y < rowPx;
              const boss = !outside && bossStands && y < blockPx;
              n.paintFan++;
              if (outside) n.paintOutside++;
              if (strip) n.paintStrip++;
              if (boss) n.paintBoss++;
              if (outside || strip || boss) n.paintAny++;
              const piece = !outside && under(x, y);
              if (piece) n.paintPieces++;
              if (outside || strip || boss || piece) n.paintDrawn++;
              if (!outside && stickPlan !== null && Math.hypot(x - stickPlan.x, y - stickPlan.y) <= stickPlan.r) n.paintStickPlan++;
              if (!outside && stickPage !== null && Math.hypot(x - stickPage.x, y - stickPage.y) <= stickPage.r) n.paintStickPage++;
            }
            if (!inFan) continue;
            n.fan++;
            const x = px + 0.5;
            const y = py + 0.5;
            const outside = x < 0 || x > size.width || y < 0 || y > size.height;
            const strip = !outside && y < rowPx;
            const boss = !outside && bossStands && y < blockPx;
            if (outside) n.outside++;
            if (strip) n.strip++;
            if (boss) n.boss++;
            if (outside || strip || boss) n.any++;
            if (!outside && stickPlan !== null && Math.hypot(x - stickPlan.x, y - stickPlan.y) <= stickPlan.r) n.stickPlan++;
            if (!outside && stickPage !== null && Math.hypot(x - stickPage.x, y - stickPage.y) <= stickPage.r) n.stickPage++;
            if (!outside && y < clearPx) n.clear++;
            const piece = !outside && under(x, y);
            if (piece) n.pieces++;
            if (outside || strip || boss || piece) n.drawn++;
          }
        }
        rows.push({
          file, window: name, level: replay.start.level, seed: replay.seed, step: step + 1, tick: state.clock.tick, tellAt: h.tellAt, form: h.own?.form ?? null,
          screen: `${screen.id}/${screen.moment}`, zoom: v.zoom, pxPerL: k, origin: { x: cx, y: cy }, radiusPx: R, outsetPx: G, ...n,
        });
      }
    }
    rides.push({ file, window: name, level: replay.start.level, seed: replay.seed, steps: replay.steps, end: run.state.run.end?.route ?? null, widthPx: size.width, heightPx: size.height, rowPx, blockPx, stickPlan, stickPage, tells });
    console.log(`${file}: window ${name}, ${replay.steps} steps, ${tells} tells of "${heading}"`);
  }
  const { table, sum } = tableOf(rows, rides);
  const worst = worstOf(rows);
  console.log(JSON.stringify({ heading, table, sum, worst }, null, 1));
  if (out) writeFileSync(out, JSON.stringify({ heading, rides, table, sum, worst, rows }, null, 1));
} finally {
  await rules.close();
}
