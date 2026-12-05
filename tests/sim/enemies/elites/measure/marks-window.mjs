// A MEASURE, no test (the lead's ruling of Dec 4, 2026, 8:57 PM MT on ELITES 29, point 4: "A mark that leaves
// the window after its tell began: nothing built. MEASURE it now ... in the 32 rides: the count of strikes that
// land while a part of the mark stands under the top strip or a HUD part, and of those the ones that hurt the
// knight, by card and by window. I rule on the count.").
// A tell of the second hand begins only with its whole painted shape in the window (./cards-window.mjs; the
// mapper's row O925). The window goes with the rider, so a mark that began whole may stand partly outside it,
// under the top strip or under a part of the HUD by the tick it strikes. This counts how often.
//
//   node tests/sim/enemies/elites/measure/marks-window.mjs <replay file> [more files] [--out <file>]
//
// It plays each replay again (tools/lib/replay-run.mjs) and follows every hazard of the second hand that hurts
// (`own.elite`, `own.harm`: src/sim/enemies/elites/play.ts, lay) from the step it first stands to its last,
// reading on each step what the rules hold of the window, as ./cards-window.mjs reads it on the first:
//  - `out`: the rectangle shown (State.view);
//  - `strip`: the top strip, base.hudTop times the zoom, under the view's top;
//  - `part`: a part of the HUD over the field (the contract's hudOverGround).
// A mark is hidden by a kind on a step when the box round it AS IT IS PAINTED (grown by `mark_paint_outset_L`,
// game-plan/BALANCE-feel.md l.189) crosses that line: the shape it hurts with on that step, a hole filled, and
// with it the footprint it prints (Hazard.mark.shape). For a part of the HUD a box may say hidden where the
// shape's own corner is clear: `part` is never less than the truth.
// What is kept of a mark:
//  - `told`: hidden on the step it first stood (the gate of O925 holds this at nought);
//  - `tell`: hidden on a later step of its tell;
//  - `live`: the step it first hurt (phase 'live'), null for a mark that never went live; `fast`: it went live and
//    was spent or left within one step, and what hid it is read as it stood then or a step before;
//  - `land`: hidden on that step, "the strike lands while a part of the mark stands under ...";
//  - `during`: hidden on a step of its live time (the first with them);
//  - `hits`: the rider's hits it is given (the event riderHit that names its body and its attack, sent on a step
//    this mark could hurt): to the marks of that body and attack whose shape, as it stood on that step or the
//    one before, touches the rider by his own reading (src/sim/rider/geometry.ts, shapeTouchesRider, his sweep
//    of the step; `by: 'touch'`); where none of them does, to those of them the hit spent, gone or spent on
//    that step (`by: 'spent'`: a lash's head or a shot that left with its hit shows its last shape no more);
//    and else to every one of them (`by: 'cast'`, the less sure). `hitHid`: what hid it on the step of its
//    first hit. `riderHid`: was the rider's own hurt circle hidden on that step.
//  - `landShare`, `hitShare`: how much of its painted footprint (of its shape where it prints none) was not to be
//    seen on that step, nought to one: outside the window, under the strip, under a part of the HUD. Read on a
//    grid over the shape's own ground, a hole left out; nought where no kind hid it.
// A hit is one the rider TOOK: a hit his safety turned away sends no riderHit and is not counted.
// Nothing is written but the --out file. No number of the game is typed.
import { readFileSync, writeFileSync } from 'node:fs';
import { at } from '../../../../../tools/lib.mjs';
import { openRules, readReplay } from '../../../../../tools/lib/replay-run.mjs';

const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const out = outAt >= 0 ? args.splice(outAt, 2)[1] : null;
if (args.length === 0) throw new Error('name a replay file');

const KINDS = ['out', 'strip', 'part'];
const none = () => ({ out: false, strip: false, part: false });
const either = (a, b) => ({ out: a.out || b.out, strip: a.strip || b.strip, part: a.part || b.part });
const any = (h) => h.out || h.strip || h.part;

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
  const hand = await rules.load('src/sim/enemies/hand.ts');
  const geometry = await rules.load('src/sim/rider/geometry.ts');
  const dataIndex = await rules.load('src/data/index.ts');
  const textPct = dataIndex.settingNumber('text_size_pct');
  const outset = dataIndex.settingNumber('mark_paint_outset_L');
  const hurtRadius = dataIndex.settingNumber('rider_hurt_radius_L');

  const marks = [];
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
    /** The marks followed, by the hazard's id. */
    const known = new Map();
    let riderHits = 0;
    let mineHits = 0;
    /** The hits given to no mark followed here, by the attack they name: the check that none of this hand's is lost. */
    const others = {};
    for (let step = 0; step < replay.steps; step++) {
      const report = run.step(inputs.get(step) ?? []);
      const state = run.state;
      const tick = state.clock.tick;
      const v = state.view;
      const left = v.x - v.w / 2;
      const top = v.y - v.h / 2;
      const strip = v.base.hudTop * v.zoom;
      const parts = contract.hudOverGround(state);
      const hiddenOf = (box) => {
        const b = { x0: box.x0 - outset, y0: box.y0 - outset, x1: box.x1 + outset, y1: box.y1 + outset };
        return {
          out: b.x0 < left || b.x1 > left + v.w || b.y0 < top || b.y1 > top + v.h,
          strip: strip > 0 && b.y0 < top + strip,
          part: parts.some((p) => b.x1 > p.x && b.x0 < p.x + p.w && b.y1 > p.y && b.y0 < p.y + p.h),
        };
      };
      // How much of the painted shape is not to be seen: outside the window, under the strip or under a part of
      // the HUD. The box round it is walked in a grid (a count of the measure, not of the game) and the places
      // the painted shape holds are counted, a hole left out (../../../../../src/sim/enemies/hand.ts, shapeTouches).
      const shareOf = (shape, box) => {
        const grid = 48;
        const b = { x0: box.x0 - outset, y0: box.y0 - outset, x1: box.x1 + outset, y1: box.y1 + outset };
        let held = 0;
        let unseen = 0;
        for (let i = 0; i < grid; i++) {
          for (let j = 0; j < grid; j++) {
            const p = { x: b.x0 + ((b.x1 - b.x0) * (i + 0.5)) / grid, y: b.y0 + ((b.y1 - b.y0) * (j + 0.5)) / grid };
            if (!hand.shapeTouches(shape, p, outset)) continue;
            held++;
            if (p.x < left || p.x > left + v.w || p.y < top + strip || p.y > top + v.h || parts.some((q) => p.x > q.x && p.x < q.x + q.w && p.y > q.y && p.y < q.y + q.h)) unseen++;
          }
        }
        return held > 0 ? unseen / held : 0;
      };
      const rider = state.rider;
      // The rider's own reading of a touch on this step (src/sim/rider/index.ts, takeHits): his sweep from prev to pos.
      const touches = (shape) => geometry.shapeTouchesRider(shape, rider.prev, rider.pos, hurtRadius);
      for (const h of state.hazards) {
        if (h.own?.elite !== true || h.own?.harm !== true) continue;
        let m = known.get(h.id);
        const hurting = boxOf(contract.wholeOf(h.shape));
        const printed = h.mark?.shape ? boxOf(contract.wholeOf(h.mark.shape)) : null;
        const hid = either(hiddenOf(hurting), printed ? hiddenOf(printed) : none());
        // The share hidden: of the footprint it prints where it prints one (a sweep's head is a part of it), of its shape else.
        const share = any(hid) ? shareOf(h.mark?.shape ?? h.shape, printed ?? hurting) : 0;
        if (!m) {
          m = {
            file, window: name, level: replay.start.level, id: h.id, owner: h.ownerId, card: h.card, attack: h.attack, form: h.own?.form ?? null,
            cast: h.own?.cast ?? null, born: tick, liveAt: h.liveAt, endAt: h.endAt, once: h.once === true,
            told: hid, tell: none(), live: null, land: none(), landShare: 0, during: none(), fast: false, hits: 0, hitAt: null, hitHid: none(), hitShare: 0, riderHid: none(), by: null,
          };
          known.set(h.id, m);
          marks.push(m);
        } else if (h.phase === 'tell') m.tell = either(m.tell, hid);
        if (h.phase === 'live') {
          if (m.live === null) {
            m.live = tick;
            m.land = hid;
            m.landShare = share;
          }
          m.during = either(m.during, hid);
        } else if (h.phase === 'spent' && m.live === null && tick >= m.liveAt) {
          // It went live and was spent within this one step (a shot spent by its hit, a mark of a cast whose one hit landed).
          m.live = tick;
          m.land = hid;
          m.landShare = share;
          m.during = hid;
          m.fast = true;
        }
        // What the events of this step and the next step read of it.
        m.next = { phase: h.phase, hid, share, shape: h.shape, touch: touches(h.shape) };
      }
      for (const m of known.values()) {
        // Gone from the list on this step at or after its live tick and never seen live: live and spent in one step.
        if (m.next !== undefined || m.seen === undefined || m.seen.gone === true || m.live !== null || tick < m.liveAt) continue;
        m.live = tick;
        m.land = m.seen.hid;
        m.landShare = m.seen.share;
        m.during = m.seen.hid;
        m.fast = true;
      }
      for (const ev of report.events) {
        if (ev.type !== 'riderHit') continue;
        riderHits++;
        // The marks of that body and attack that could have hurt on this step: live as it began, live or spent
        // by its end at or after their live tick, or gone on it at or after their live tick.
        const could = [...known.values()].filter((m) => {
          if (m.owner !== ev.from || m.attack !== ev.attack) return false;
          const before = m.seen !== undefined && m.seen.gone !== true;
          if (before && m.seen.phase === 'live') return true;
          if (m.next !== undefined) return (m.next.phase === 'live' || m.next.phase === 'spent') && tick >= m.liveAt;
          return before && tick >= m.liveAt;
        });
        if (could.length === 0) {
          others[ev.attack] = (others[ev.attack] ?? 0) + 1;
          continue;
        }
        mineHits++;
        const touched = could.filter((m) => m.next?.touch === true || (m.seen !== undefined && m.seen.gone !== true && touches(m.seen.shape)));
        // A mark that moves and left on the step of its hit shows its last shape no more (a lash's head, a shot):
        // the hit is then given to the marks of them that the hit spent, the ones that left or were spent on this step.
        const spent = could.filter((m) => m.once && (m.next === undefined || m.next.phase === 'spent'));
        const [given, by] = touched.length > 0 ? [touched, 'touch'] : spent.length > 0 ? [spent, 'spent'] : [could, 'cast'];
        const riderBox = { x0: rider.pos.x - hurtRadius + outset, y0: rider.pos.y - hurtRadius + outset, x1: rider.pos.x + hurtRadius - outset, y1: rider.pos.y + hurtRadius - outset };
        for (const m of given) {
          m.hits++;
          if (m.hitAt !== null) continue;
          m.hitAt = tick;
          m.by = by;
          // What hid it on the step it hit: as it stands now where it is still in the list, as it stood a step ago where it left.
          m.hitHid = m.next !== undefined ? m.next.hid : m.seen.hid;
          m.hitShare = m.next !== undefined ? m.next.share : m.seen.share;
          // Was the rider's own hurt circle hidden where he was hit (its box, not grown).
          m.riderHid = hiddenOf(riderBox);
        }
      }
      // The step is over: what this step read of each mark is what the next one finds; a mark gone from the list keeps its last.
      for (const m of known.values()) {
        if (m.next !== undefined) m.seen = m.next;
        else if (m.seen !== undefined) m.seen.gone = true;
        m.next = undefined;
      }
    }
    for (const m of known.values()) {
      delete m.seen;
      delete m.next;
    }
    rides.push({ file, window: name, level: replay.start.level, seed: replay.seed, steps: replay.steps, end: run.state.run.end?.route ?? null, marks: known.size, riderHits, mineHits, others });
    console.log(`${file}: window ${name}, ${replay.steps} steps, ${known.size} marks of the second hand that hurt, ${riderHits} hits the rider took, ${mineHits} of them by a mark followed here`);
  }
  const struck = marks.filter((m) => m.live !== null);
  console.log(`marks ${marks.length}; went live ${struck.length}; hidden as they went live ${struck.filter((m) => any(m.land)).length} (${KINDS.map((k) => `${k} ${struck.filter((m) => m.land[k]).length}`).join(', ')}); of those, hurt the rider ${struck.filter((m) => any(m.land) && m.hits > 0).length}`);
  if (out) writeFileSync(out, JSON.stringify({ rides, marks }, null, 1));
} finally {
  await rules.close();
}
