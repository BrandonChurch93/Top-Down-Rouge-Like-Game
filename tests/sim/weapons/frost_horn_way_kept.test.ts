// THE FROST HORN TAKES THE WAY ONCE: A KNIGHT WHO RIDES AND IS TOLD A DIRECTION, THE FOES AND THE PROPS OF THE
// GUST, AND AN ATTACK WITH NO FACING KEPT.
// The rule (the lead's el69 of Dec 12, 2026, 11:05 PM MT, (2), the keeper's row O3387): "it takes the way once,
// on the first tick of its tell, and keeps it for the tell and the gust of that attack; its place still follows
// the knight on every tick (l.131, Follows the knight: yes). A plain turn in the wind-up or the hit span turns
// that gust no more than a roll does. The evolved form by the same rule." Its ground: kit/addenda/051-at-a-let-
// go-his-picture-goes-back-whole-and-a-tell-is-the-firing.md l.29, rule 5 ("a weapon fires on the tick its tell
// is born. What that firing brings, the cut and every shape of it, falls where the tell lay and goes the way he
// had on the tell's tick") and l.31, rule 7 ("nothing is turned after its firing").
// THE FAULT (the elites builder's finding of Dec 12, 2026, tests/sim/weapons/horn_roll_ride.test.ts, on the
// real loop): src/sim/weapons/frost_horn.ts l.25 took the facing anew on every tick of the tell and of the
// gust, so a way that turned after the tell was born turned the tell and the gust with it.
// The gust of a standing knight who turns about is held in tests/sim/weapons/facing_step.test.ts (the Horn's
// block). HERE: the attack of a knight who RIDES, whose way is turned by a told direction
// (game-plan/GAME-PLAN-systems.md l.93; the contract's wayForward: a told direction stands over the direction
// ridden) while he rides on as he rode; the foes and the props the gust strikes (frost_horn.ts: the two
// `inSector` calls, each on the kept facing); and the PICK of frost_horn.ts for an attack whose slot holds no
// kept facing.
//
// THE BED: the knight rides straight along the way a run starts, a step's ride a step, by the test's hand. Two
// rides of the same steps are laid side by side: one told nothing, one told the way about on one step. Where a
// test lays bodies and props, they stand half the cone's length ahead of and behind the place he has on the
// gust's first step, read from the ride with nothing laid. The beds stand on the view of 1 BY NAME (helper.ts,
// weaponFixture: BED_VIEW): no test here is about the view. Every loop is a count of ticks. No number of the
// game is typed: every time is read from the shapes the weapon lists, every length from the ride told nothing.
import { describe, expect, it, vi } from 'vitest';
import { stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { AnyShape, FieldModule, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { checkRows, forward, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'frost_horn';
const rows = checkRows(ID);

/** The attacks a ride is watched for: the first and the one after it. The test's own count. */
const ATTACKS = 2;
const HALF = 1 / 2;
/** What the rounding may leave of a length in L or of a part of a direction: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= ROUND * Math.max(1, Math.abs(a), Math.abs(b));

type Cone = Extract<AnyShape, { kind: 'sector' }>;

interface Step {
  /** The Horn's shapes listed on this step. */
  shapes: WeaponShape[];
  /** The knight's place on this step. */
  at: Vec;
  /** The step the attack in hand began on. */
  startAt: number;
  /** The bodies hit on this step, in the order they were hit, and the props given to the field on it. */
  hits: number[];
  props: number[];
}

/** What a ride laid: a body and a prop ahead of him, a body and a prop behind him. */
interface Laid { ahead: number; behind: number; propAhead: number; propBehind: number }
/** Where a ride lays them: two places of the field. */
interface Places { ahead: Vec; behind: Vec }

/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
function fieldOf(given: number[]): FieldModule {
  return {
    ...stubField,
    hitProp(_state, _ctx, id) {
      given.push(id);
      return true;
    },
  };
}

/** The knight is told a direction (the contract's words rider.faceTold and rider.faceToldDir), and rides on as he rode. */
function told(fx: WeaponFixture, d: Vec): void {
  fx.state.rider.faceTold = Math.sign(d.x) as 1 | -1;
  fx.state.rider.faceToldDir = { x: d.x, y: d.y };
}

/** Told the way about before the fire of step `on`, and nothing else. */
const toldAbout = (on: number) => (step: number, fx: WeaponFixture, way: Vec): void => {
  if (step === on) told(fx, { x: -way.x, y: -way.y });
};

/**
 * A ride of ATTACKS attacks along the way a run starts, a step at a time. `before(step)` runs before the fire
 * of the step of that number. He moves along the way he had at the ride's start whatever he is told. `places`
 * lays a still body and a prop of the body's size at each of its two places before the first step; nothing
 * rides with him.
 */
function ride(
  r: CheckRow, before: (step: number, fx: WeaponFixture, way: Vec) => void = () => undefined, places?: Places,
): { fx: WeaponFixture; way: Vec; steps: Step[]; laid: Laid | undefined } {
  const given: number[] = [];
  const fx = weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } });
  const way = { ...forward(fx) };
  let laid: Laid | undefined;
  if (places !== undefined) {
    const from = fx.state.rider.pos;
    const lay = (at: Vec): [number, number] => {
      const e = still(fx, at.x - from.x, at.y - from.y);
      const prop = fx.state.nextId.prop++;
      fx.state.field.props.push({ id: prop, pos: { ...e.pos }, kind: 'standard', hp: 1, radius: e.hurtRadius });
      return [e.id, prop];
    };
    const [ahead, propAhead] = lay(places.ahead);
    const [behind, propBehind] = lay(places.behind);
    laid = { ahead, behind, propAhead, propBehind };
  }
  let seen = fx.hits.length;
  let gave = given.length;
  const far = fx.state.build.derived.mountSpeed * stepSeconds();
  const period = fx.ctx.ticks(rowSetting('w_horn_cooldown_s', r));
  const steps: Step[] = [];
  for (let step = 0; step < period * ATTACKS; step++) {
    const p = fx.state.rider;
    p.prev = { ...p.pos };
    p.pos.x += way.x * far;
    p.pos.y += way.y * far;
    fx.state.view.x += way.x * far;
    fx.state.view.y += way.y * far;
    before(step, fx, way);
    run(fx, 1);
    steps.push({
      shapes: structuredClone(fx.state.shapes.filter((s) => s.weapon === ID)), at: { ...p.pos },
      startAt: fx.slot.own['startAt'] as number,
      hits: fx.hits.slice(seen).map((h) => h.enemyId), props: given.slice(gave),
    });
    seen = fx.hits.length;
    gave = given.length;
  }
  return { fx, way, steps, laid };
}

/** The first attack of a ride: the step it began on, and the steps its tell and its gust are listed on. */
function firstAttack(steps: Step[]): { start: number; tell: number[]; gust: number[] } {
  const start = steps[0]!.startAt;
  const of = (phase: WeaponShape['phase']): number[] => steps.flatMap((s, i) => (s.startAt === start && s.shapes.some((w) => w.phase === phase && w.shape.kind === 'sector') ? [i] : []));
  return { start, tell: of('tell'), gust: of('live') };
}

/** The one cone of a phase a step lists. */
function cone(s: Step, phase: WeaponShape['phase']): Cone {
  const found = s.shapes.filter((w) => w.phase === phase && w.shape.kind === 'sector');
  const shape = found[0]?.shape;
  if (found.length !== 1 || shape === undefined || shape.kind !== 'sector') throw new Error(`a step lists ${found.length} cones of the phase ${phase}`);
  return shape;
}

/** The way a cone opens, of length 1. */
const opens = (c: Cone): Vec => ({ x: Math.cos(c.dir), y: Math.sin(c.dir) });
const same = (a: Vec, b: Vec): boolean => near(a.x, b.x) && near(a.y, b.y);
const about = (a: Vec, b: Vec): boolean => near(a.x, -b.x) && near(a.y, -b.y);
/** A cone's size: its two radii and its half angle, as written. */
const size = (c: Cone): number[] => [c.rInner, c.rOuter, c.halfAngle];

/** The two places of a ride's bodies and props: half the cone's length ahead of and behind his place of the gust's first step, read from the ride `p` with nothing laid. */
function placesOf(p: { way: Vec; steps: Step[] }): Places {
  const first = firstAttack(p.steps).gust[0]!;
  const at = p.steps[first]!.at;
  const far = cone(p.steps[first]!, 'live').rOuter * HALF;
  return { ahead: { x: at.x + p.way.x * far, y: at.y + p.way.y * far }, behind: { x: at.x - p.way.x * far, y: at.y - p.way.y * far } };
}

describe('frost_horn.ts: an attack keeps the way it had on the first tick of its tell (the lead\'s el69, Dec 12, 2026, 11:05 PM MT, the keeper\'s row O3387; kit/addenda/051, rules 5 and 7)', () => {
  for (const r of rows) {
    it(`${r.label}: the bed: the ride's first attack has a tell from its first step and a gust of more than a step after it, each a cone at his place that opens along the way he rides`, () => {
      const p = ride(r);
      const a = firstAttack(p.steps);
      expect(a.tell[0]).toBe(a.start);
      expect(a.gust.length).toBeGreaterThan(1);
      expect(a.gust[0]).toBe(a.tell.at(-1)! + 1);
      for (const s of [...a.tell, ...a.gust]) {
        const c = cone(p.steps[s]!, a.tell.includes(s) ? 'tell' : 'live');
        expect(same(opens(c), p.way), `step ${s}`).toBe(true);
        expect([c.x, c.y], `step ${s}`).toEqual([p.steps[s]!.at.x, p.steps[s]!.at.y]);
      }
      // He rides: his place of the attack's last step is not his place of its first.
      expect(p.steps[a.gust.at(-1)!]!.at).not.toEqual(p.steps[a.start]!.at);
    });

    it(`${r.label}: told the way about on any step after the first of the tell, to the last of the gust: the tell and the gust open as in the ride told nothing, from his place`, () => {
      const p = ride(r);
      const a = firstAttack(p.steps);
      const last = a.gust.at(-1)!;
      for (let on = a.start + 1; on <= last; on++) {
        const t = ride(r, toldAbout(on));
        for (const s of [...a.tell, ...a.gust]) {
          const phase = a.tell.includes(s) ? 'tell' : 'live';
          const was = cone(p.steps[s]!, phase);
          const now = cone(t.steps[s]!, phase);
          expect(now.dir, `told on step ${on}, step ${s}`).toBe(was.dir);
          expect(size(now), `told on step ${on}, step ${s}`).toEqual(size(was));
          expect([now.x, now.y], `told on step ${on}, step ${s}`).toEqual([t.steps[s]!.at.x, t.steps[s]!.at.y]);
        }
      }
    });

    it(`${r.label}: told the way about on the first step of the tell: the whole attack opens the told way, its tell and its gust`, () => {
      const p = ride(r);
      const a = firstAttack(p.steps);
      const t = ride(r, toldAbout(a.start));
      // Told on a step, he is told from then on: the attack's every step opens about.
      for (const s of a.tell) expect(about(opens(cone(t.steps[s]!, 'tell')), opens(cone(p.steps[s]!, 'tell'))), `step ${s}`).toBe(true);
      for (const s of a.gust) expect(about(opens(cone(t.steps[s]!, 'live')), opens(cone(p.steps[s]!, 'live'))), `step ${s}`).toBe(true);
    });

    it(`${r.label}: the attack after it takes the way anew: told about inside the first attack, the next attack's tell opens the told way`, () => {
      const p = ride(r);
      const a = firstAttack(p.steps);
      const t = ride(r, toldAbout(a.start + 1));
      const next = p.steps.findIndex((s) => s.startAt > a.start);
      expect(next).toBeGreaterThan(a.gust.at(-1)!);
      expect(t.steps[next]!.startAt).toBe(p.steps[next]!.startAt);
      expect(about(opens(cone(t.steps[next]!, 'tell')), opens(cone(p.steps[next]!, 'tell')))).toBe(true);
    });
  }
});

describe('frost_horn.ts: the gust strikes the foes and the props of the cone it kept (el69 (2), "keeps it for the tell and the gust of that attack"; addendum 051, rule 5: "the cut and every shape of it")', () => {
  for (const r of rows) {
    it(`${r.label}: the bed: told nothing, the body and the prop ahead of him are struck on the gust's first step, the body once in the attack; the body and the prop behind him never in the attack`, () => {
      const bare = ride(r);
      const a = firstAttack(bare.steps);
      const p = ride(r, undefined, placesOf(bare));
      const laid = p.laid!;
      const attack = p.steps.filter((s) => s.startAt === a.start);
      expect(p.steps[a.gust[0]!]!.hits).toEqual([laid.ahead]);
      expect(p.steps[a.gust[0]!]!.props).toEqual([laid.propAhead]);
      expect(attack.flatMap((s) => s.hits)).toEqual([laid.ahead]);
      expect(attack.flatMap((s) => s.props)).not.toContain(laid.propBehind);
      // The laid things moved no shape: the spans are the bare ride's.
      expect(firstAttack(p.steps)).toEqual(a);
    });

    it(`${r.label}: told the way about on any step after the first of the tell, to the last of the gust: on every step of the attack the bodies hit and the props given are those of the ride told nothing`, () => {
      const bare = ride(r);
      const a = firstAttack(bare.steps);
      const places = placesOf(bare);
      const p = ride(r, undefined, places);
      const last = a.gust.at(-1)!;
      for (let on = a.start + 1; on <= last; on++) {
        const t = ride(r, toldAbout(on), places);
        expect(t.laid, `told on step ${on}`).toEqual(p.laid);
        for (let s = a.start; s <= last; s++) {
          expect(t.steps[s]!.hits, `told on step ${on}, step ${s}`).toEqual(p.steps[s]!.hits);
          expect(t.steps[s]!.props, `told on step ${on}, step ${s}`).toEqual(p.steps[s]!.props);
        }
      }
    });

    it(`${r.label}: told the way about on the first step of the tell: on the gust's first step the body and the prop behind him are struck, and those ahead of him are not`, () => {
      const bare = ride(r);
      const a = firstAttack(bare.steps);
      const t = ride(r, toldAbout(a.start), placesOf(bare));
      const laid = t.laid!;
      expect(t.steps[a.gust[0]!]!.hits).toEqual([laid.behind]);
      expect(t.steps[a.gust[0]!]!.props).toEqual([laid.propBehind]);
    });
  }
});

describe('frost_horn.ts: an attack whose slot holds no kept facing takes the facing of the tick (the PICK of frost_horn.ts: a state made before the facing was kept)', () => {
  for (const r of rows) {
    it(`${r.label}: the kept facing taken out of the slot on a step of the tell, and he turned about: the tell opens about on that step, as an attack did before the facing was kept`, () => {
      const stand = (before: (step: number, fx: WeaponFixture) => void): Cone[] => {
        const fx = weaponFixture(ID, r.rank, r.form);
        const out: Cone[] = [];
        // The knight stands; the first attack's tell stands from the first step.
        for (let step = 0; step <= 1; step++) {
          before(step, fx);
          run(fx, 1);
          const tells = fx.state.shapes.filter((s) => s.weapon === ID && s.phase === 'tell');
          expect(tells.length).toBe(1);
          const shape = structuredClone(tells[0]!.shape);
          if (shape.kind !== 'sector') throw new Error('the Horn lists a tell that is no sector');
          out.push(shape);
        }
        return out;
      };
      const plain = stand(() => undefined);
      const turned = stand((step, fx) => {
        if (step !== 1) return;
        const way = forward(fx);
        ridden(fx, -way.x, -way.y);
        delete fx.slot.own['facing'];
      });
      expect(turned[0]).toEqual(plain[0]);
      expect(about(opens(turned[1]!), opens(plain[1]!))).toBe(true);
      expect(size(turned[1]!)).toEqual(size(plain[1]!));
    });

    it(`${r.label}: the same turn about with the kept facing left in the slot: the tell opens as in the ride with no turn`, () => {
      const stand = (turn: boolean): AnyShape[] => {
        const fx = weaponFixture(ID, r.rank, r.form);
        const out: AnyShape[] = [];
        for (let step = 0; step <= 1; step++) {
          if (turn && step === 1) {
            const way = forward(fx);
            ridden(fx, -way.x, -way.y);
          }
          run(fx, 1);
          const tells = fx.state.shapes.filter((s) => s.weapon === ID && s.phase === 'tell');
          expect(tells.length).toBe(1);
          out.push(structuredClone(tells[0]!.shape));
        }
        return out;
      };
      expect(stand(true)).toEqual(stand(false));
    });
  }
});
