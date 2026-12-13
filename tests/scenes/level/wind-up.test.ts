// The wind-up a stand-in shows by code (the manager's BUILD-24 point 1; the lead's order of Dec 3, 2026,
// 5:17 AM MT): a regular's close strike lays no ground mark, "the wind-up is the warning", so the stand-in
// of a regular and of an elite is drawn back along the locked aim through the tell the rules write on the
// body (Enemy.act) and let go at the strike. Every expected number is read from the data (the card's tell
// and strike), from the state or from the stand-in's own proportions; none is typed.
import { describe, expect, it } from 'vitest';
import { enemyAttackNumber, proseNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, EnemyAct, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { WIND_UP_FORMS, lastKeyTravel, windReachedShare, windShare } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR, RATIO } from '../../../src/scenes/level/standin-style';
import type { WorldPainter } from '../../../src/contracts/world';
import { layItem, rowOf } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts, recorder } from './run';
import type { Part } from './run';

/** The Boar Raider's Hook (src/data/enemy-cards.json l.381: "No ground mark for a regular ... The wind-up is the warning"). */
const HOOK = 'Hook, Swarmer';
const TELL = ticksOf(enemyAttackNumber(HOOK, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(HOOK, 'strike_s'));
/** The share of a tell the wound-up pose is reached at, read from the data apart from the scene's reading. */
const WIND_REACHED_SHARE = settingNumber('tell_last_key_share');
/** The plan's curve of the travel into the last key (the data's four numbers), by its own measure `s`, 0 to 1. */
const CURVE = { x1: proseNumber('tell_last_key_curve_x1'), y1: proseNumber('tell_last_key_curve_y1'), x2: proseNumber('tell_last_key_curve_x2'), y2: proseNumber('tell_last_key_curve_y2') };
const curveAt = (s: number, h1: number, h2: number): number => 3 * (1 - s) * (1 - s) * s * h1 + 3 * (1 - s) * s * s * h2 + s * s * s;
/** How many places of the curve the test reads: no number of the game. */
const CURVE_PLACES = 16;

interface Bed { state: State; model: SceneModel; body: Enemy; elite: Enemy; giant: Enemy }

/** The demo state with nothing moving but the clock, and one body of each form the test needs. */
function bed(): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const model = new SceneModel();
  model.tick(state, dev.events);
  for (const e of state.enemies) { delete e.act; e.vel.x = 0; e.vel.y = 0; }
  const of = (form: string): Enemy => {
    const e = state.enemies.find((b) => b.form === form && b.targetable && b.stunUntil <= state.clock.tick);
    if (!e) throw new Error(`The demo state holds no body of the form ${form}`);
    return e;
  };
  return { state, model, body: of('regular'), elite: of('elite'), giant: state.enemies.find((b) => !WIND_UP_FORMS.includes(b.form) && b.id === state.boss?.enemyId)! };
}

function itemOf(b: Bed, id: number, alpha: number): DrawItem {
  return copy(b.model.list(b.state, alpha)).find((it) => it.kind === 'enemy' && it.id === id && it.deadAt === undefined)!;
}

function standIn(it: DrawItem): Part[] {
  const rec = recorder();
  rowOf('enemy').parts(it, rec.sink);
  return rec.parts.map((p) => ({ ...p }));
}

/** Every living item of a body in the list's order (its own, and its striking part's where it winds up), and the parts they lay. */
function wholeOf(b: Bed, id: number, alpha: number): { it: DrawItem; items: DrawItem[]; parts: Part[] } {
  const items = copy(b.model.list(b.state, alpha)).filter((it) => it.kind === 'enemy' && it.id === id && it.deadAt === undefined);
  return { it: items[0]!, items, parts: items.flatMap((it) => standIn(it)) };
}

/** One tick of the world with nothing in it but the clock. */
function step(b: Bed): void {
  b.state.clock.tick++;
  b.model.tick(b.state, []);
}

/** How far the stand-in's body (its largest disc but the shadow, which is laid first) stands from the body's place, along the aim. */
function along(parts: Part[], it: DrawItem, act: EnemyAct): number {
  const body = parts.slice(1).filter((p) => p.shape === 'disc').sort((p, q) => q.sx * q.sy - p.sx * p.sy)[0]!;
  return (body.x - it.x) * act.dir.x + (body.y - it.y) * act.dir.y;
}

describe('the wind-up by code on a regular\'s and an elite\'s stand-in', () => {
  it('windShare: nothing outside an attack; through a tell down to the wound-up pose, held from the plan\'s share of it; let go at the strike and back by its end', () => {
    expect(windShare('move', 0, TELL, TELL / 2)).toBe(0);
    expect(windShare('recover', 0, TELL, TELL / 2)).toBe(0);
    expect(windShare('tell', 0, 0, 0)).toBe(0);
    expect(windShare('tell', 0, TELL, 0)).toBe(0);
    let last = 0;
    for (let i = 1; i <= TELL; i++) {
      const w = windShare('tell', 0, TELL, i);
      expect(w).toBeLessThanOrEqual(last);
      expect(w).toBeGreaterThanOrEqual(-1);
      if (i < TELL * WIND_REACHED_SHARE) expect(w).toBeGreaterThan(-1);
      else expect(w).toBe(-1);
      last = w;
    }
    expect(windReachedShare()).toBe(WIND_REACHED_SHARE);
    expect(windShare('strike', 0, STRIKE, 0)).toBe(1);
    expect(windShare('strike', 0, STRIKE, STRIKE)).toBe(0);
    expect(windShare('strike', 0, STRIKE, STRIKE / 2)).toBeGreaterThan(0);
    expect(windShare('strike', 0, STRIKE, STRIKE / 2)).toBeLessThan(1);
  });

  it('travels to the wound-up pose by the plan\'s curve of the travel into the last key, read from the data', () => {
    // The curve by its own measure: at the share x(s) of the time, the share y(s) of the way is done.
    let before = 0;
    let bowed = false;
    for (let i = 1; i < CURVE_PLACES; i++) {
      const s = i / CURVE_PLACES;
      const time = curveAt(s, CURVE.x1, CURVE.x2);
      const way = curveAt(s, CURVE.y1, CURVE.y2);
      expect(lastKeyTravel(time)).toBeCloseTo(way, 9);
      // Through a tell: that share of the time is that share of the tell up to the pose.
      expect(windShare('tell', 0, 1, time * WIND_REACHED_SHARE)).toBeCloseTo(-way, 9);
      expect(way).toBeGreaterThan(before);
      if (Math.abs(way - time) > 1 / CURVE_PLACES / CURVE_PLACES) bowed = true;
      before = way;
    }
    // The curve of the data is no straight line (else this test would not tell it from none).
    expect(bowed).toBe(true);
    expect(lastKeyTravel(0)).toBe(0);
    expect(lastKeyTravel(1)).toBe(1);
  });

  it('lays other parts at `tell` than at `move`: the body drawn back along the aim for the card\'s tell, the shadow where the rules hold the body, then let go at the strike', () => {
    for (const pick of ['body', 'elite'] as const) {
      const b = bed();
      const e = b[pick];
      const dir = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
      const start = b.state.clock.tick + 1;
      const walking = standIn(itemOf(b, e.id, 0));
      // A body that walks: nothing of a wind-up.
      e.act = { state: 'move', since: b.state.clock.tick, until: start, card: '', dir };
      expect(standIn(itemOf(b, e.id, 0))).toEqual(walking);

      // The tell, as the rules write it: from its first tick to the tick it ends, the card's own length.
      const tell: EnemyAct = { state: 'tell', since: start, until: start + TELL, card: HOOK, dir };
      let drawnBack = 0;
      let before = 0;
      for (let t = start; t < tell.until; t++) {
        step(b);
        e.act = tell;
        expect(b.state.clock.tick).toBe(t);
        const { it, items, parts } = wholeOf(b, e.id, 0.5);
        // Other parts than at `move`: two more (the striking part on its dark rim, an item of its own), and the body off its place.
        expect(items.map((o) => o.windPart)).toEqual([false, true]);
        expect(parts.length).toBe(walking.length + 2);
        expect(parts).not.toEqual(walking);
        // The shadow keeps the place the rules hold the body at.
        expect(parts[0]).toEqual(walking[0]);
        const back = -along(parts, it, tell);
        expect(back).toBeGreaterThan(0);
        expect(back).toBeGreaterThanOrEqual(before);
        const full = it.size * RATIO.windBack;
        if (t + 0.5 - start >= TELL * WIND_REACHED_SHARE) expect(back).toBeCloseTo(full, 12);
        else expect(back).toBeLessThan(full);
        before = back;
        drawnBack++;
      }
      // The wind-up's length is the card's tell.
      expect(drawnBack).toBe(TELL);
      expect(before).toBeCloseTo(itemOf(b, e.id, 0).size * RATIO.windBack, 12);

      // The strike: let go on its first tick (a cut, nothing between), ahead of its place, and back by its end.
      step(b);
      const strike: EnemyAct = { state: 'strike', since: tell.until, until: tell.until + STRIKE, card: HOOK, dir };
      e.act = strike;
      const first = itemOf(b, e.id, 0);
      expect(along(standIn(first), first, strike)).toBeCloseTo(first.size * RATIO.windAhead, 12);
      expect(wholeOf(b, e.id, 0).items.length).toBe(2);
      let ahead = first.size * RATIO.windAhead;
      for (let t = strike.since + 1; t < strike.until; t++) {
        step(b);
        const it = itemOf(b, e.id, 0);
        const now = along(standIn(it), it, strike);
        expect(now).toBeLessThan(ahead);
        expect(now).toBeGreaterThan(0);
        ahead = now;
      }
      // The recovery: the walking stand-in again, part for part.
      step(b);
      e.act = { state: 'recover', since: strike.until, until: strike.until + TELL, card: HOOK, dir };
      expect(wholeOf(b, e.id, 0).parts).toEqual(walking);
    }
  });

  it('lays the striking part as an item of its own over the rider and under the shots and the knight\'s weapons\' shapes: a point on a dark rim ahead of the drawn-back body, and none where a painter lays the body', () => {
    const b = bed();
    const tick = b.state.clock.tick;
    const dir = { x: -Math.SQRT1_2, y: Math.SQRT1_2 };
    const kinds = (): string[] => firsts(b.model.list(b.state, 0)).map((it) => (it.kind === 'enemy' && it.windPart ? 'windPart' : it.kind));
    const before = kinds();
    expect(before).not.toContain('windPart');
    // The demo state holds what the part must lie under: a shot and a weapon's shape.
    expect(before).toContain('shot');
    expect(before).toContain('shape');
    b.body.act = { state: 'tell', since: tick - TELL, until: tick + 1, card: HOOK, dir };
    b.elite.act = { state: 'strike', since: tick, until: tick + STRIKE, card: HOOK, dir };
    const now = kinds();
    // Two more items, right after the rider; the list is else as it was but for the bodies' own order.
    const rider = now.indexOf('rider');
    expect(now.slice(rider + 1, rider + 3)).toEqual(['windPart', 'windPart']);
    // A body's status marks go with it (R62), and a solid that stands lies among the bodies and under every
    // one that winds up (R93; solid-anchor.test.ts): both are counted, and the others are held to their order.
    // A foe's spark and the burst of its death lie among the bodies too, a spark with the body it struck (the
    // lead's fx57, row (b), of Dec 10, 2026, 7:06 AM MT; spark-with-body.test.ts): counted as the two are.
    const notStatus = (k: string): boolean => k !== 'status' && k !== 'solid' && k !== 'spark' && k !== 'burst';
    expect(now.filter((k) => k !== 'windPart' && notStatus(k))).toEqual(before.filter(notStatus));
    for (const kind of ['solid', 'spark', 'burst']) expect(now.filter((k) => k === kind).length, kind).toBe(before.filter((k) => k === kind).length);
    expect(now.length).toBe(before.length + 2);
    expect(now.indexOf('shot')).toBeGreaterThan(rider + 2);
    expect(now.indexOf('shape')).toBeGreaterThan(rider + 2);
    for (const [e, at] of [[b.body, -RATIO.windBack], [b.elite, RATIO.windAhead]] as const) {
      const { it, items } = wholeOf(b, e.id, 0);
      const part = items[1]!;
      expect([part.windPart, part.look, part.form, part.x, part.y, part.size, part.wind]).toEqual([true, it.look, it.form, it.x, it.y, it.size, it.wind]);
      const parts = standIn(part);
      // The dark rim under the point, both the same shape at the same place, the point inside its rim.
      expect(parts.map((p) => p.shape)).toEqual(['tri', 'tri']);
      const [rim, point] = parts as [Part, Part];
      expect([rim.x, rim.y, rim.rot]).toEqual([point.x, point.y, point.rot]);
      expect(rim.sx).toBeGreaterThan(point.sx);
      expect(rim.sy).toBeGreaterThan(point.sy);
      expect(point.colour).not.toBe(rim.colour);
      // In a warning's colour, the same on every body: not the body's accent, which on a Boar Raider is the knight's mount's.
      expect(point.colour).toBe(COLOUR.tell.Hit);
      expect(point.colour).not.toBe(COLOUR.horse);
      // Ahead of the body as it is drawn (back at a tell's end, ahead at a strike's start), along the aim.
      const ahead = (point.x - it.x) * dir.x + (point.y - it.y) * dir.y;
      expect(ahead).toBeCloseTo(it.size * (at + RATIO.windPartAt), 12);
      expect((point.x - it.x) * dir.y - (point.y - it.y) * dir.x).toBeCloseTo(0, 12);
      expect(point.rot).toBeCloseTo(Math.atan2(dir.y, dir.x), 12);
      // The body's own item lays no point: its parts are the walking stand-in's, moved and swollen.
      expect(standIn(it).filter((p) => p.shape === 'tri').length).toBe(standIn({ ...it, wind: 0 }).filter((p) => p.shape === 'tri').length);
    }
    // Where a painter of src/world/ lays the body, the wind-up is the painter's own keys: no second item.
    const look = itemOf(b, b.body.id, 0).look;
    register('enemy', look, b.body.form, () => {});
    try {
      const painted = wholeOf(b, b.body.id, 0);
      expect(painted.items.length).toBe(1);
      expect(painted.it.state).toBe('tell');
      expect(wholeOf(b, b.elite.id, 0).items.length).toBe(look === itemOf(b, b.elite.id, 0).look && b.elite.form === b.body.form ? 1 : 2);
    } finally {
      unregister('enemy', look, b.body.form);
    }
    expect(wholeOf(b, b.body.id, 0).items.length).toBe(2);
    // A giant or a boss in a tell lays none.
    b.giant.act = { state: 'tell', since: tick - TELL, until: tick + 1, card: HOOK, dir };
    expect(wholeOf(b, b.giant.id, 0).items.length).toBe(1);
  });

  it('lays a body that winds up or strikes after every body that does not, and back in its place by its y once it recovers', () => {
    const b = bed();
    const tick = b.state.clock.tick;
    const living = (): number[] => b.model.list(b.state, 0).filter((it) => it.kind === 'enemy' && it.deadAt === undefined).map((it) => it.id);
    const before = living();
    // The body the list holds first of the regulars: the farthest up the screen, under the others.
    const first = b.state.enemies.find((e) => e.id === before.find((id) => b.state.enemies.find((o) => o.id === id)!.form === 'regular'))!;
    expect(before.indexOf(first.id)).toBeLessThan(before.length - 1);
    const dir = { x: 0, y: 1 };
    for (const state of ['tell', 'strike'] as const) {
      first.act = { state, since: tick - 1, until: tick + TELL, card: HOOK, dir };
      const now = living();
      expect(now[now.length - 1]).toBe(first.id);
      expect(now.filter((id) => id !== first.id)).toEqual(before.filter((id) => id !== first.id));
    }
    for (const state of ['recover', 'move'] as const) {
      first.act = { state, since: tick - 1, until: tick + TELL, card: HOOK, dir };
      expect(living()).toEqual(before);
    }
    // A giant or a boss in a tell keeps its place in the order.
    first.act = undefined;
    b.giant.act = { state: 'tell', since: tick - 1, until: tick + TELL, card: HOOK, dir };
    expect(living()).toEqual(before);
  });

  it('shows no wind-up by code on a giant or a boss, nor over a painted body: the painter draws its own from the item\'s state', () => {
    const b = bed();
    const tick = b.state.clock.tick;
    const tell: EnemyAct = { state: 'tell', since: tick - TELL, until: tick + TELL, card: HOOK, dir: { x: 1, y: 0 } };
    expect(b.giant).toBeTruthy();
    const still = standIn(itemOf(b, b.giant.id, 0));
    b.giant.act = tell;
    expect(itemOf(b, b.giant.id, 0).state).toBe('tell');
    expect(standIn(itemOf(b, b.giant.id, 0))).toEqual(still);
    // Over a painted body the scene lays nothing of its own, at `tell` as at `move` (R62: the status marks are
    // items of their own, and the wind-up is the painter's from the item's state).
    const none: WorldPainter = () => {};
    const painted = (it: DrawItem): Part[] => {
      const rec = recorder();
      register('enemy', it.look, ANY, none);
      try {
        expect(layItem(it, rec.sink)).toBe(true);
      } finally {
        unregister('enemy', it.look, ANY);
      }
      return rec.parts.map((p) => ({ ...p }));
    };
    expect(painted(itemOf(b, b.body.id, 0))).toEqual([]);
    b.body.act = tell;
    const winding = itemOf(b, b.body.id, 0);
    expect(winding.state).toBe('tell');
    expect(painted(winding)).toEqual([]);
    expect(standIn(winding)).not.toEqual(standIn({ ...winding, wind: 0 }));
  });
});
