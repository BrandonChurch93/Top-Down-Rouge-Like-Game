// The wind-up a stand-in shows by code (the manager's BUILD-24 point 1; the lead's order of Dec 3, 2026,
// 5:17 AM MT): a regular's close strike lays no ground mark, "the wind-up is the warning", so the stand-in
// of a regular and of an elite is drawn back along the locked aim through the tell the rules write on the
// body (Enemy.act) and let go at the strike. Every expected number is read from the data (the card's tell
// and strike), from the state or from the stand-in's own proportions; none is typed.
import { describe, expect, it } from 'vitest';
import { enemyAttackNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, EnemyAct, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { WIND_REACHED_SHARE, WIND_UP_FORMS, windShare } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { RATIO } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

/** The Boar Raider's Hook (src/data/enemy-cards.json l.381: "No ground mark for a regular ... The wind-up is the warning"). */
const HOOK = 'Hook, Swarmer';
const TELL = ticksOf(enemyAttackNumber(HOOK, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(HOOK, 'strike_s'));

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
    expect(windShare('strike', 0, STRIKE, 0)).toBe(1);
    expect(windShare('strike', 0, STRIKE, STRIKE)).toBe(0);
    expect(windShare('strike', 0, STRIKE, STRIKE / 2)).toBeGreaterThan(0);
    expect(windShare('strike', 0, STRIKE, STRIKE / 2)).toBeLessThan(1);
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
        const it = itemOf(b, e.id, 0.5);
        const parts = standIn(it);
        // Other parts than at `move`: two more (the striking part on its dark rim), and the body off its place.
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
      expect(standIn(itemOf(b, e.id, 0))).toEqual(walking);
    }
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
    // Over a painted body the scene lays its status marks alone, the same at `tell` as at `move`.
    const over = (it: DrawItem): Part[] => {
      const rec = recorder();
      rowOf('enemy').over!.parts(it, rec.sink);
      return rec.parts.map((p) => ({ ...p }));
    };
    const walking = over(itemOf(b, b.body.id, 0));
    b.body.act = tell;
    const winding = itemOf(b, b.body.id, 0);
    expect(winding.state).toBe('tell');
    expect(over(winding)).toEqual(walking);
    expect(standIn(winding)).not.toEqual(standIn({ ...winding, wind: 0 }));
  });
});
