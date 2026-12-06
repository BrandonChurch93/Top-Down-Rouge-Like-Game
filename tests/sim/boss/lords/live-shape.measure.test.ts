/**
 * A MEASURE, NO CURE (the lead's ruling of Dec 6, 2026, 8:41 AM MT: "the sweep of the other lords' cards that
 * turn a laid fan into another shape, listed in the red's mail"): for every lord, every danger hazard of his
 * that stood in a ride of his fight on the real loop: the shape it was told with, the shapes it hurt with,
 * whether its shape moved in the strike, the footprint it prints, and how the scene reads it while it is
 * live by the lead's ruling of Dec 3, 2026, 7:59 AM MT, point 2 ("a live `once` capsule with a mark is
 * ground, not a missile"): a live hazard spent by its first hit whose shape is a capsule and which prints
 * no footprint is a MISSILE, with nothing on the ground.
 *
 * IT RUNS ONLY WHEN ASKED: `LORD_LIVE_SHAPE=all npx vitest run tests/sim/boss/lords/live-shape.measure.test.ts`
 * (or the lands' numbers with commas between in the place of `all`). Without the word it is skipped whole:
 * it holds no rule. What it prints is the measure; what it holds is only that each ride came to its lord.
 *
 * WHAT THE PLAYER IS SHOWN (the lead's order of Dec 6, 2026, 9:34 AM MT: "where the hurting shape stands on
 * each live tick of the strike, WHAT THE PLAYER SEES THERE: a body, an effect's own picture, a mark, or
 * nothing"): beside the rules' side the scene's own list (src/scenes/level/model.ts, SceneModel, read and not
 * written) is asked on every tick of the same rides, and for every part of a card whose hurting shape moves
 * in the strike, or whose mark moves, or which the list holds as no ground mark, a line "LORD LIVE SEEN"
 * says: on how many of its live ticks the list holds a ground mark (the kind `hazard`), a missile (`shot`)
 * or nothing under the hazard's own id; on how many of them that item lies exactly on the shape that
 * hurts; on how many the shape that hurts lies inside the shape the part was told with; and on how many the
 * told shape itself is still listed. It reads the LIST, not pixels: how a painter lays an item is not held.
 *
 * THE RIDES: union-ride's lordRide on the real loop with the close rider's hands (close-ride.ts), three rides
 * a lord, the rider keeping inside one, two and four times the reach of Castellan Vane's Gate Sweep (the
 * plan's own line; the multiples are the measure's own numbers), so that cards that ask a near rider and
 * cards that ask a far one are both played. Each phase's loop is ridden LOOPS times, then he is struck to his
 * next gate. A card no ride played is named as NOT PLAYED: nothing is said of it.
 */
import { describe, expect, it, vi } from 'vitest';
import { wholeOf } from '../../../../src/sim/contract/index';
import type { AnyShape, Hazard } from '../../../../src/sim/contract/index';
import { SceneModel } from '../../../../src/scenes/level/model';
import type { DrawItem } from '../../../../src/scenes/level/kinds';
import { lordSection } from '../../../../src/sim/boss/lords/index';
import { closeRide } from './close-ride';
import { take } from './plan-lords';
import { LANDS, data } from './union-ride';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 600_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const asked = process.env['LORD_LIVE_SHAPE'] ?? '';
const lands = asked === 'all' ? LANDS : asked.split(',').map((s) => Number(s.trim())).filter((n) => LANDS.includes(n));

/** How often each phase's loop is ridden through: the measure's own number. */
const LOOPS = 4;
/** The most ticks a phase or a break may take before the ride gives the phase up: a limit of the measure. */
const PHASE_CAP = 40_000;
/** The rides' reaches as multiples of V1's: the measure's own numbers. */
const MULTIPLES = [1, 2, 4];

const [v1Within] = take('V1. Gate Sweep, Castellan Vane', 'When', '^Rider within NUM L');

interface Seen {
  card: string;
  attack: string;
  tell: Set<string>;
  live: Set<string>;
  marks: Set<string>;
  once: Set<boolean>;
  /** Live ticks on which it was a capsule spent by its first hit that prints no footprint. */
  missile: number;
  liveTicks: number;
  /** True when its own shape on a live tick was not the shape it had on its first tick. */
  moved: boolean;
  /** True when its mark's shape on any tick was not the mark's shape on the first tick it had one. */
  markMoved: boolean;
  hazards: number;
}

/** One part of a card as the scene's list held it on its live ticks. */
interface Shown {
  card: string;
  attack: string;
  part: string;
  told: string;
  mark: string;
  hazards: number;
  liveTicks: number;
  /** Live ticks the list held the hazard's id as a ground mark, as a missile, as neither. */
  ground: number;
  shot: number;
  nothing: number;
  /** Live ticks its listed item lay exactly on the shape that hurts. */
  onHurt: number;
  /** Live ticks its listed item lay exactly on the shape it was told with. */
  onTold: number;
  /** Live ticks the shape that hurts lay inside the shape it was told with; `unread` where the two are not two sectors or two rings about one point. */
  inside: number;
  unread: number;
  forms: Set<string>;
  looks: Set<string>;
  moved: boolean;
  markMoved: boolean;
  /** Ticks a printed box was not the box first printed: live ones, ones in the tell; of them, ticks the first box lay whole inside it along one line and no wider than it; the most the box was wider than the first, as a share of the first's width. */
  markOffLive: number;
  markOffTell: number;
  markHoldsFirst: number;
  markWider: number;
}

/** The measure's own allowance for a sum of floats: no number of the game. */
const NEAR = 1e-9;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= NEAR;
/** The least turn between two bearings. */
const off = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Whether a listed item lies exactly on a shape, as the scene's model writes a ground mark (model.ts, hazard). */
function liesOn(it: DrawItem, s: AnyShape): boolean {
  if (s.kind === 'circle') return near(it.x, s.x) && near(it.y, s.y) && near(it.size, s.r);
  if (s.kind === 'sector') return near(it.x, s.x) && near(it.y, s.y) && near(it.size, s.rOuter) && near(it.size2, s.rInner) && near(off(it.angle, s.dir), 0) && near(it.arc, s.halfAngle);
  if (s.kind === 'ring') return near(it.x, s.x) && near(it.y, s.y) && near(it.size, s.rOuter) && near(it.size2, s.rInner);
  if (s.kind === 'capsule') return near(it.x, s.x0) && near(it.y, s.y0) && near(it.x2, s.x1) && near(it.y2, s.y1) && near(it.size, s.r);
  return false;
}

/** Whether `inner` lies inside `outer`: read for two sectors or two rings about one point, else null. */
function within(inner: AnyShape, outer: AnyShape): boolean | null {
  if ((inner.kind !== 'sector' && inner.kind !== 'ring') || (outer.kind !== 'sector' && outer.kind !== 'ring')) return null;
  if (!near(inner.x, outer.x) || !near(inner.y, outer.y)) return null;
  if (inner.rInner < outer.rInner - NEAR || inner.rOuter > outer.rOuter + NEAR) return false;
  if (outer.kind === 'ring') return true;
  if (inner.kind === 'ring') return outer.halfAngle >= Math.PI - NEAR;
  return off(inner.dir, outer.dir) + inner.halfAngle <= outer.halfAngle + NEAR;
}

/** Whether the box `now` holds the box `first` whole, the two along one line and `now` no narrower. */
function holds(now: AnyShape, first: AnyShape): boolean {
  if (now.kind !== 'box' || first.kind !== 'box') return false;
  const half = Math.hypot(now.hx, now.hy);
  if (half === 0) return false;
  const ux = now.hx / half;
  const uy = now.hy / half;
  const on = (x: number, y: number): number => (x - now.x) * ux + (y - now.y) * uy;
  const beside = (x: number, y: number): number => Math.abs((y - now.y) * ux - (x - now.x) * uy);
  const ends: [number, number][] = [[first.x + first.hx, first.y + first.hy], [first.x - first.hx, first.y - first.hy]];
  return now.w >= first.w - NEAR && ends.every(([x, y]) => Math.abs(on(x, y)) <= half + NEAR && beside(x, y) <= NEAR);
}

function ride(land: number): { rows: Map<string, Seen>; shown: Map<string, Shown>; notes: string[] } {
  const rows = new Map<string, Seen>();
  const shown = new Map<string, Shown>();
  const notes: string[] = [];
  for (const multiple of MULTIPLES) {
    const c = closeRide(land, v1Within! * multiple);
    const { ride: r } = c;
    const first = new Map<number, { shape: string; mark: string | null }>();
    const toldAs = new Map<number, AnyShape>();
    const model = new SceneModel();
    let read = 0;
    const see = (): void => {
      const id = r.state.boss?.enemyId;
      model.tick(r.state, r.events.slice(read));
      read = r.events.length;
      const list = model.list(r.state, 1);
      for (const h of r.state.hazards as Hazard[]) {
        if (h.owner !== 'boss' || h.ownerId !== id || h.phase === 'spent' || h.effect !== undefined) continue;
        const whole = wholeOf(h.shape);
        const isNew = !toldAs.has(h.id);
        if (isNew) toldAs.set(h.id, { ...whole });
        const told = toldAs.get(h.id)!;
        const part = `${String(h.own['card'] ?? '?')} | ${h.attack} | ${String(h.own['part'] ?? '')} | ${told.kind} | ${h.mark === undefined ? 'no mark' : h.mark.kind}`;
        let sh = shown.get(part);
        if (!sh) shown.set(part, (sh = { card: String(h.own['card'] ?? '?'), attack: h.attack, part: String(h.own['part'] ?? ''), told: told.kind, mark: h.mark === undefined ? 'no mark' : h.mark.kind, hazards: 0, liveTicks: 0, ground: 0, shot: 0, nothing: 0, onHurt: 0, onTold: 0, inside: 0, unread: 0, forms: new Set(), looks: new Set(), moved: false, markMoved: false, markOffLive: 0, markOffTell: 0, markHoldsFirst: 0, markWider: 0 }));
        if (isNew) sh.hazards += 1;
        if (h.phase === 'live') {
          sh.liveTicks += 1;
          const it = list.find((x) => (x.kind === 'hazard' || x.kind === 'shot') && x.id === h.id);
          if (!it) sh.nothing += 1;
          else {
            if (it.kind === 'hazard') sh.ground += 1; else sh.shot += 1;
            if (liesOn(it, whole)) sh.onHurt += 1;
            if (liesOn(it, told)) sh.onTold += 1;
            sh.forms.add(it.form ?? '');
            sh.looks.add(it.look);
          }
          const w = within(whole, told);
          if (w === null) sh.unread += 1; else if (w) sh.inside += 1;
          if (JSON.stringify(whole) !== JSON.stringify(told)) sh.moved = true;
        }
        const was0 = first.get(h.id);
        if (was0 && h.mark !== undefined && was0.mark !== null && JSON.stringify(h.mark.shape) !== was0.mark) {
          sh.markMoved = true;
          if (h.phase === 'live') sh.markOffLive += 1; else sh.markOffTell += 1;
          const firstMark = JSON.parse(was0.mark) as AnyShape;
          if (holds(h.mark.shape, firstMark)) sh.markHoldsFirst += 1;
          if (h.mark.shape.kind === 'box' && firstMark.kind === 'box' && firstMark.w > 0) sh.markWider = Math.max(sh.markWider, h.mark.shape.w / firstMark.w - 1);
        }
        const card = String(h.own['card'] ?? '?');
        const key = `${card} | ${h.attack}`;
        let row = rows.get(key);
        if (!row) rows.set(key, (row = { card, attack: h.attack, tell: new Set(), live: new Set(), marks: new Set(), once: new Set(), missile: 0, liveTicks: 0, moved: false, markMoved: false, hazards: 0 }));
        const shape = JSON.stringify(h.shape);
        const mark = h.mark === undefined ? null : JSON.stringify(h.mark.shape);
        let was = first.get(h.id);
        if (!was) { first.set(h.id, (was = { shape, mark })); row.hazards += 1; }
        if (was.mark === null && mark !== null) was.mark = mark;
        if (mark !== null && was.mark !== null && mark !== was.mark) row.markMoved = true;
        row.marks.add(h.mark === undefined ? 'no mark' : h.mark.kind);
        row.once.add(h.once === true);
        if (h.phase === 'live') {
          row.live.add(h.shape.kind);
          row.liveTicks += 1;
          if (shape !== was.shape) row.moved = true;
          const prints = h.mark !== undefined && h.mark.kind !== 'none';
          if (h.once === true && h.shape.kind === 'capsule' && !prints) row.missile += 1;
        } else row.tell.add(h.shape.kind);
      }
    };
    const step = (): void => { c.step(); see(); };
    see();
    for (let phase = 1; phase <= r.phases; phase++) {
      const from = c.told.length;
      const loop = lordSection(data, land).order[phase - 1] ?? [];
      const slots = (): number => c.told.filter((t, i) => i >= from && t.phase === phase && t.asked !== null).length;
      let ticks = 0;
      while ((slots() < LOOPS * loop.length || r.own().step !== 'rest') && ticks < PHASE_CAP) { step(); ticks += 1; }
      if (ticks >= PHASE_CAP) notes.push(`reach x${multiple}, phase ${phase}: ${slots()} slots in ${PHASE_CAP} ticks, the loop not ridden ${LOOPS} times`);
      if (phase < r.phases) {
        r.strike();
        ticks = 0;
        while ((r.own().phase === phase || r.own().step === 'break') && ticks < PHASE_CAP) { step(); ticks += 1; }
        if (r.own().phase === phase) { notes.push(`reach x${multiple}: the gate after phase ${phase} not passed, the later phases NOT RIDDEN`); break; }
      }
    }
  }
  return { rows, shown, notes };
}

// Unasked, the lands are still named, each a skipped test, so that the file's count says what was not ridden.
describe.runIf(lands.length > 0)('a measure: what every lord\'s danger hazard is told with, hurts with and prints', () => {
  for (const land of lands.length > 0 ? lands : LANDS) {
    it(`land ${land}: ${lordSection(data, land).name}`, () => {
      const section = lordSection(data, land);
      const { rows, shown, notes } = ride(land);
      const list = (s: Set<string>): string => (s.size === 0 ? 'none' : [...s].sort().join('+'));
      for (const row of [...rows.values()].sort((a, b) => a.card.localeCompare(b.card) || a.attack.localeCompare(b.attack))) {
        const read = row.missile > 0 ? `MISSILE on ${row.missile} of ${row.liveTicks} live ticks` : 'ground';
        console.log(`LORD LIVE SHAPE land ${land} ${section.name}, ${row.card} (${row.attack}): told ${list(row.tell)}; hurts ${list(row.live)}; its shape moves in the strike ${row.moved ? 'YES' : 'no'}; prints ${list(row.marks)}${row.markMoved ? ' (THE MARK MOVES)' : ''}; once ${[...row.once].join('+')}; read live as ${read}; ${row.hazards} hazards`);
      }
      for (const sh of [...shown.values()].sort((a, b) => a.card.localeCompare(b.card) || a.part.localeCompare(b.part) || a.mark.localeCompare(b.mark))) {
        if (!sh.moved && !sh.markMoved && sh.ground === sh.liveTicks) continue;
        const n = sh.liveTicks;
        console.log(`LORD LIVE SEEN land ${land} ${section.name}, ${sh.card} (${sh.attack})${sh.part ? ` part ${sh.part}` : ''}, told ${sh.told}, prints ${sh.mark}${sh.markMoved ? ' (THE MARK MOVES)' : ''}: ${sh.hazards} hazards, ${n} live ticks; the list holds a ground mark on ${sh.ground}, a missile on ${sh.shot}, nothing on ${sh.nothing}; the item lies on the shape that hurts on ${sh.onHurt}, on the told shape on ${sh.onTold}; the hurt inside the told shape on ${sh.inside} (not read ${sh.unread}); forms ${list(sh.forms)}; looks ${list(sh.looks)}${sh.markMoved ? `; its printed box was not the first printed on ${sh.markOffLive} live ticks and ${sh.markOffTell} ticks of the tell, and held the first whole, along one line and no narrower, on ${sh.markHoldsFirst} of them; at the most ${(sh.markWider * 100).toFixed(2)} percent wider than the first` : ''}`);
      }
      const played = new Set([...rows.values()].map((r) => r.card));
      const all = Object.keys(section.cardHeading).sort();
      console.log(`LORD LIVE SHAPE land ${land} ${section.name}, cards with no danger hazard seen (NOT PLAYED, or a card that lays none): ${all.filter((c) => !played.has(c)).join(', ') || 'none'}`);
      for (const n of notes) console.log(`LORD LIVE SHAPE land ${land} ${section.name}, NOTE: ${n}`);
      expect(rows.size).toBeGreaterThan(0);
    });
  }
});
