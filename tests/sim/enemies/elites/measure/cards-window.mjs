// A MEASURE, no test (the mapper's row O925; the manager's BUILD-44, 3: "ALL CARDS AND THE CROWD'S: ... all in
// the end, staged, red first, the count by card ... then the rest card by card, each with its count"): how
// many tells of each of the named elites' cards BEGIN with a part of a painted shape that hurts outside the
// window, under the top strip or under a part of the HUD that lies over the field.
// game-plan/ENEMIES-behaviours.md l.37: "A tell starts only when the full hurt shape is readable ... Attack
// attempts blocked by walls, obscured by UI, or denied room do not enter wind-up."
//
//   node tests/sim/enemies/elites/measure/cards-window.mjs <replay file> [more files] [--out <file>]
//   node tests/sim/enemies/elites/measure/cards-window.mjs --sum <out file> [more out files]
//
// It plays each replay again (tools/lib/replay-run.mjs) and, on the step a hazard of the second hand that
// hurts first stands (`own.elite`, `own.harm`: src/sim/enemies/elites/play.ts, lay), reads what the rules
// hold of the window on that step:
//  - `out`: the rectangle shown (State.view; work/CAMERA.md);
//  - `strip`: the top strip, base.hudTop times the zoom, under the view's top;
//  - `part`: a part of the HUD over the field (the contract's hudOverGround: the rows of slots).
// A mark is counted hidden by a kind when the box round it AS IT IS PAINTED crosses that line: "Every floor
// mark that can hurt the rider is painted as the card's shape grown outward by `mark_paint_outset_L` on every
// side, as a true offset (round corners)" (game-plan/BALANCE-feel.md l.189); the box round a true offset is
// the shape's own box, that much wider on every side. The shape is the one the hazard is told with, a hole
// filled (the contract's wholeOf), and with it the footprint it prints (Hazard.mark.shape: a lane's
// rectangle, the ground a shot's disk sweeps). For the window's sides and the strip a box says the same as the
// shape (both are straight and lie along the axes); for a part of the HUD a box may say hidden where the
// shape's own corner is clear: `part` is never less than the truth.
// A START is the marks one body lays for one card on one tick; `first` is a start on the tick a TELL of its
// body's act began (Enemy.act: state 'tell', since this tick, the card the marks bear), the tick the card's own
// gate is asked, of its first act or a later one; a start that is not `first` is a tell begun while the body
// strikes or recovers (a pool as the strike ends, a split, splinters) or after it fell (`how` says the act's
// state on that tick, 'none' with no body or no act). A start is hidden when a mark of it is.
// MENDED Dec 4, 2026: `first` read the act's first tick whatever its state, so a pool or a splinter laid on the
// tick the body's recovery began was counted `first`; the counts of all starts and of all hidden were never
// touched by it.
// Nothing is written but the --out file. No number of the game is typed.
import { readFileSync, writeFileSync } from 'node:fs';
import { at } from '../../../../../tools/lib.mjs';
import { openRules, readReplay } from '../../../../../tools/lib/replay-run.mjs';

const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const out = outAt >= 0 ? args.splice(outAt, 2)[1] : null;
if (args.length === 0) throw new Error('name a replay file');

const KINDS = ['any', 'out', 'strip', 'part'];
const blank = () => ({ starts: 0, first: 0, marks: 0, ...Object.fromEntries(KINDS.flatMap((k) => [[k, 0], [`${k}First`, 0]])) });

/** The table of the starts: a row a card and a window, and a row a card over the windows. */
function tableOf(starts) {
  const table = {};
  for (const s of starts) {
    for (const w of [s.window, 'all']) {
      const row = ((table[s.card] ??= {})[w] ??= blank());
      row.starts++;
      row.marks += s.marks;
      if (s.first) row.first++;
      for (const k of KINDS) {
        if (!s[k]) continue;
        row[k]++;
        if (s.first) row[`${k}First`]++;
      }
    }
  }
  return table;
}

function say(table, rides) {
  const line = (name, r) => `${name}: starts ${r.starts} (on the act's first tick ${r.first}), marks ${r.marks}; hidden: ${KINDS.map((k) => `${k} ${r[k]} (first ${r[`${k}First`]})`).join(', ')}`;
  for (const card of Object.keys(table).sort()) for (const w of Object.keys(table[card])) console.log(line(`${card} | ${w}`, table[card][w]));
  console.log(`rides ${rides.length}: ${JSON.stringify(rides.reduce((n, r) => ({ ...n, [r.window]: (n[r.window] ?? 0) + 1 }), {}))}`);
}

if (args[0] === '--sum') {
  const all = args.slice(1).map((file) => JSON.parse(readFileSync(file, 'utf8')));
  const starts = all.flatMap((a) => a.starts);
  const rides = all.flatMap((a) => a.rides);
  const table = tableOf(starts);
  say(table, rides);
  if (out) writeFileSync(out, JSON.stringify({ rides, table, starts }, null, 1));
  process.exit(0);
}

/** The box round a shape of the contract, a hole filled by the caller. */
function boxOf(s) {
  if (s.kind === 'circle') return { x0: s.x - s.r, y0: s.y - s.r, x1: s.x + s.r, y1: s.y + s.r };
  if (s.kind === 'ring') return { x0: s.x - s.rOuter, y0: s.y - s.rOuter, x1: s.x + s.rOuter, y1: s.y + s.rOuter };
  if (s.kind === 'capsule') return { x0: Math.min(s.x0, s.x1) - s.r, y0: Math.min(s.y0, s.y1) - s.r, x1: Math.max(s.x0, s.x1) + s.r, y1: Math.max(s.y0, s.y1) + s.r };
  if (s.kind === 'box') {
    const len = Math.hypot(s.hx, s.hy);
    const nx = len > 0 ? (-s.hy / len) * s.w : 0;
    const ny = len > 0 ? (s.hx / len) * s.w : s.w;
    const ax = Math.abs(s.hx) + Math.abs(nx);
    const ay = Math.abs(s.hy) + Math.abs(ny);
    return { x0: s.x - ax, y0: s.y - ay, x1: s.x + ax, y1: s.y + ay };
  }
  if (s.kind !== 'sector') throw new Error(`a shape of the kind ${s.kind} is not measured`);
  // The arc is walked: a count of the measure, not of the game, finer than a pixel of any window.
  const steps = 2048;
  const xs = [];
  const ys = [];
  for (const r of [s.rInner, s.rOuter]) {
    for (let i = 0; i <= steps; i++) {
      const a = s.dir - s.halfAngle + (2 * s.halfAngle * i) / steps;
      xs.push(s.x + r * Math.cos(a));
      ys.push(s.y + r * Math.sin(a));
    }
  }
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

const rules = await openRules();
try {
  const { sim, data } = rules;
  const cfg = JSON.parse(readFileSync(at('config/showcase.json'), 'utf8'));
  const windowRule = await rules.load('src/ui/window-rule.ts');
  const hudTop = await rules.load('src/ui/hud-top.ts');
  const contract = await rules.load('src/sim/contract/index.ts');
  const dataIndex = await rules.load('src/data/index.ts');
  const textPct = dataIndex.settingNumber('text_size_pct');
  const outset = dataIndex.settingNumber('mark_paint_outset_L');

  const starts = [];
  const rides = [];
  for (const file of args) {
    const { replay } = readReplay(file);
    sim.refuseReplay(replay, data);
    // The window of the ride: the one of the config whose ground the ride started with.
    const name = Object.keys(cfg.windows).find((n) => {
      const size = cfg.windows[n];
      if (!(size?.width > 0)) return false;
      const lay = windowRule.layoutWindow(windowRule.referenceWindow(n, size));
      const v = sim.viewOf(size.width / size.height, data, hudTop.hudTopShare(lay, textPct));
      return Math.abs(v.w - replay.start.view.w) < 1e-9 && Math.abs(v.h - replay.start.view.h) < 1e-9;
    });
    if (!name) throw new Error(`${file}: its view is no window of the config`);
    const inputs = new Map();
    for (const input of replay.inputs) {
      const { tick, ...body } = input;
      if (inputs.has(tick)) inputs.get(tick).push(body);
      else inputs.set(tick, [body]);
    }
    const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
    const seen = new Set();
    const mine = [];
    for (let step = 0; step < replay.steps; step++) {
      run.step(inputs.get(step) ?? []);
      const state = run.state;
      const fresh = state.hazards.filter((h) => h.own?.elite === true && h.own?.harm === true && !seen.has(h.id));
      if (fresh.length === 0) continue;
      const v = state.view;
      const left = v.x - v.w / 2;
      const top = v.y - v.h / 2;
      const strip = v.base.hudTop * v.zoom;
      const parts = contract.hudOverGround(state);
      for (const h of fresh) {
        seen.add(h.id);
        const hiddenOf = (box) => {
          const b = { x0: box.x0 - outset, y0: box.y0 - outset, x1: box.x1 + outset, y1: box.y1 + outset };
          return {
            out: b.x0 < left || b.x1 > left + v.w || b.y0 < top || b.y1 > top + v.h,
            strip: strip > 0 && b.y0 < top + strip,
            part: parts.some((p) => b.x1 > p.x && b.x0 < p.x + p.w && b.y1 > p.y && b.y0 < p.y + p.h),
          };
        };
        // The shape the hazard is told with, and the footprint it prints where it has one: each alone, so
        // that a mark hidden by its printed footprint alone is told from one hidden by its shape.
        const byShape = hiddenOf(boxOf(contract.wholeOf(h.shape)));
        const byPrint = h.mark?.shape ? hiddenOf(boxOf(contract.wholeOf(h.mark.shape))) : { out: false, strip: false, part: false };
        const hidden = { out: byShape.out || byPrint.out, strip: byShape.strip || byPrint.strip, part: byShape.part || byPrint.part };
        const by = state.enemies.find((e) => e.id === h.ownerId);
        const key = `${h.ownerId}|${h.card}|${state.clock.tick}`;
        let s = mine.find((x) => x.key === key);
        if (!s) {
          s = { key, file, window: name, level: replay.start.level, card: h.card, tick: state.clock.tick, first: by?.act?.state === 'tell' && by.act.since === state.clock.tick && by.act.card === h.card, how: by?.act?.state ?? 'none', marks: 0, zoom: v.zoom, any: false, out: false, strip: false, part: false };
          mine.push(s);
        }
        s.marks++;
        for (const k of ['out', 'strip', 'part']) if (hidden[k]) s[k] = true;
        // A hidden mark by itself: its form, its shape's kind, how it moves, and what hid it.
        if (hidden.out || hidden.strip || hidden.part) {
          (s.hid ??= []).push({
            id: h.id, form: h.own?.form ?? null, kind: h.shape.kind, moves: h.own?.m?.k ?? null, liveIn: h.liveAt - state.clock.tick,
            shape: byShape.out || byShape.strip || byShape.part, print: byPrint.out || byPrint.strip || byPrint.part,
            body: by ? { st: by.ai?.st ?? null, under: (by.pos.y - by.radius) < top + strip, outside: by.pos.x < left || by.pos.x > left + v.w || by.pos.y < top || by.pos.y > top + v.h } : null,
          });
        }
        s.any = s.out || s.strip || s.part;
      }
    }
    starts.push(...mine);
    rides.push({ file, window: name, level: replay.start.level, seed: replay.seed, steps: replay.steps, end: run.state.run.end?.route ?? null, starts: mine.length });
    console.log(`${file}: window ${name}, ${replay.steps} steps, ${mine.length} starts of the second hand's cards that hurt`);
  }
  const table = tableOf(starts);
  say(table, rides);
  if (out) writeFileSync(out, JSON.stringify({ rides, table, starts }, null, 1));
} finally {
  await rules.close();
}
