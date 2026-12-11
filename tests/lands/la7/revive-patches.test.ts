// What a boss has left lying on the ground at a Rise again, on the real loop
// (game-plan/ENEMIES-bosses.md l.196: "At that moment every enemy attack in flight (bolts, kegs, dives,
// charges, travelling bands) is removed, and every mark is cleared. Lingering pools, clouds and caltrop
// patches stay but cannot hurt during the safety window."; game-plan/LEAD-RULINGS.md LR34, l.60: "pools stay
// but cannot hurt during the safety window"; game-plan/GAME-PLAN-exact-rules.md G2, l.95: "existing pools
// keep their remaining lives and are harmless to the rider during `revive_safety_s`";
// game-plan/GAME-PLAN-systems.md l.114: "pools stay but cannot hurt during it").
//
// WHY THIS FILE: ./revive-rest.test.ts rides a Rise again in each boss fight of the land and saw, in the
// Horse-Thief's rides, caltrop patches that lay as the prompt opened and none after the rise. The rider's
// rise keeps what stays (src/sim/rider/index.ts, the rise: a mark in its tell and a live one spent by its
// first hit are spent, a live one that stays is left); the boss's rest, which the rise then calls, spends
// every hazard of the boss, what stays among them (src/sim/boss/runner.ts and marksman.ts, `rest`: "its marks
// are spent"). The land's two bosses that leave ground lying are the Runner (card R1, l.558: "the caltrops
// land in the rings and stay as a striped mark for 4.0 s") and the Marksman (card M4, the Fall Back's
// patches); its other four leave none (MEASURED by a probe of every fight of the land, said in the record).
//
// THE RIDE is ./elite-ride.ts's `begin`. The knight keeps half the attack's own range from the boss's middle
// (PICK: l.555 "When: the rider is behind it within 5 L" and the Fall Back's range name no place inside
// them; half of it. To undo: another share). THE TEST'S HANDS, each a stage and said:
//   (1) the knight holds the Revive's charges (`revive_charges`), written to the rider after `begin`
//       (PICK, as ./revive-rest.test.ts's (1)).
//   (2) THE FALL: on the tick after a patch of the attack first lies live, his health is put at nothing
//       (PICK: l.196 names no moment; the first on which a patch lies. To undo: another moment).
//   (3) after the rise nothing is filled: his health is the rise's own, for `revive_safety_s`.
//
// WHAT IS ASKED, each ride:
//   - patches of the attack lay live as the prompt opened, each with ticks of its life left beyond the rise.
//   - THE DIFFERENCE (fails on main): each of them lies live after the rise, with the end it had.
//   - no hit lands on the knight for `revive_safety_s` from the rise (holds on main, where nothing lies; it
//     stands here so that a cure which keeps the patches keeps them harmless).
// NOT HELD: the pool's edge marker put back before it can harm again (G2); a pool or a cloud of another
// land; a patch that hurts again after the window.
//
// No number of the game is typed. LA7_SAY=1 prints each ride.

import { describe, expect, it, vi } from 'vitest';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { runnerKit } from '../../../src/sim/boss/runner';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the share of the attack's range he keeps; how near his place is near enough. */
const SHARE = 1 / 2;
const SLACK_L = HURT / 4;

const SAFE = ticksOf(data.number('revive_safety_s'));
const CHARGES = data.number('revive_charges');
const RU = runnerKit(data, land.number);
const MA = marksmanKit(data, land.number);

/** The attack that leaves ground lying, by role: its name on the card and the range it is thrown in. */
const LEAVES: Record<string, { attack: string; withinL: number }> = {
  Runner: { attack: RU.caltrop.name, withinL: RU.caltrop.withinL },
  Marksman: { attack: MA.fallback.name, withinL: MA.fallback.withinL },
};
const ROLES = Object.keys(LEAVES);

interface Where {
  role: string;
  strong: boolean;
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
}
/** The land's first fight of each of the two roles in each form. */
const WHERES: Where[] = ROLES.flatMap((role) => [false, true].flatMap((strong): Where[] => {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => {
      const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
      return r.giantOf === undefined && r.lord !== true && r.role === role && (r.strongerForm === true) === strong;
    });
    if (fight >= 0) return [{ role, strong, level, fight, atS: fights[fight]!.atS, body: (fights[fight]!.row as { body: string }).body }];
  }
  return [];
}));

/** A patch as it lies: its id and the tick it ends. */
interface Patch {
  id: number;
  endAt: number;
}

interface Ride {
  steps: number;
  fought: number;
  /** The tick a patch of the attack first lay live; under 0: never. */
  lay: number;
  /** The patches that lay live as the prompt opened; the prompts said. */
  prompt: Patch[] | null;
  prompts: number;
  /** The tick after the rise's step, the patches of the prompt that lie live then, the rises said. */
  roseAt: number;
  rose: Patch[] | null;
  rises: number;
  /** Hits that landed on him in the safety window: the attack and the tick from the rise. */
  hits: string[];
  ended: string;
}

/** One fight from one tick before it: to the end of the safety window after a rise, or the fight's end. */
function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  // THE TEST'S HAND (1).
  state.rider.reviveLeft = CHARGES;
  const leaves = LEAVES[where.role]!;
  const keepL = leaves.withinL * SHARE;
  const out: Ride = { steps: 0, fought: -1, lay: -1, prompt: null, prompts: 0, roseAt: -1, rose: null, rises: 0, hits: [], ended: '' };
  let id = -1;
  const lying = (): Patch[] => state.hazards
    .filter((h) => h.owner === 'boss' && h.ownerId === id && h.attack === leaves.attack && h.phase === 'live' && !h.once)
    .map((h) => ({ id: h.id, endAt: h.endAt }));
  while (state.run.end === null && out.steps < cap && out.ended === '') {
    if (out.lay < 0) hands(state, -1);
    // THE TEST'S HAND (2); after the rise, (3): nothing.
    else if (out.prompt === null) state.rider.hp = 0;
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    if (body !== undefined && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = Math.hypot(k.x - body.pos.x, k.y - body.pos.y);
      const u = d > 0 ? { x: (k.x - body.pos.x) / d, y: (k.y - body.pos.y) / d } : { x: 1, y: 0 };
      inputs = rideTo(state, { x: body.pos.x + u.x * keepL, y: body.pos.y + u.y * keepL }, SLACK_L);
    }
    const events = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    if (id < 0) continue;
    if (out.lay < 0 && lying().length > 0) out.lay = tick;
    for (const e of events) {
      if (e.type === 'revivePrompt') {
        out.prompts += 1;
        out.prompt ??= lying();
      }
      if (e.type === 'revived') {
        out.rises += 1;
        if (out.rose === null) {
          out.roseAt = tick;
          const now = lying();
          out.rose = (out.prompt ?? []).filter((p) => now.some((n) => n.id === p.id && n.endAt === p.endAt));
        }
      }
      if (e.type === 'riderHit' && out.rose !== null && tick < out.roseAt + SAFE) out.hits.push(`${e.attack} at ${tick - out.roseAt}`);
      if (e.type === 'bossKilled' || e.type === 'bossEscaped') out.ended = e.type;
    }
    if (out.rose !== null && tick >= out.roseAt + SAFE) out.ended = 'the safety window\'s end';
  }
  if (SAY) console.log(JSON.stringify({ ...where, seed, ...out }));
  return out;
}

const RIDES = WHERES.flatMap((w) => SEEDS.map((s) => ({ ...w, ...s, form: w.strong ? 'stronger' : 'plain' })));
const kept = new Map<string, Ride>();
const rideOf = (w: Where, seed: number): Ride => {
  const key = `${w.role} ${w.strong} ${seed}`;
  let r = kept.get(key);
  if (r === undefined) {
    r = ride(w, seed);
    kept.set(key, r);
  }
  return r;
};

describe('what a boss left lying stays at a Rise again, on the real loop (ENEMIES-bosses.md l.196; LR34; exact-rules G2)', () => {
  it('the land holds a Runner and a Marksman in both forms, and the data names the window and the charge', () => {
    for (const role of ROLES) for (const strong of [false, true]) expect(WHERES.some((w) => w.role === role && w.strong === strong), `${role}, ${strong ? 'stronger' : 'plain'}`).toBe(true);
    expect(SAFE, 'the safety window holds a tick').toBeGreaterThan(0);
    expect(CHARGES, 'the Revive holds a charge').toBeGreaterThan(0);
    for (const role of ROLES) expect(LEAVES[role]!.attack, `${role}: the attack is named`).not.toBe('');
  });

  describe.each(RIDES)('$body ($role, $form), $name', (w) => {
    it('patches of the attack lie live as the prompt opens, each with life left beyond the rise, and he rises once', () => {
      const r = rideOf(w, w.seed);
      expect(r.fought, 'the fight came').toBeGreaterThanOrEqual(0);
      expect(r.lay, 'a patch lay').toBeGreaterThanOrEqual(0);
      expect(r.prompt, 'the prompt came').not.toBeNull();
      expect(r.prompts, 'prompts').toBe(CHARGES);
      expect(r.rises, 'rises').toBe(CHARGES);
      expect(r.prompt!.length, 'patches lying as the prompt opened').toBeGreaterThan(0);
      for (const p of r.prompt!) expect(p.endAt, `patch ${p.id}: its end, beyond the rise`).toBeGreaterThan(r.roseAt);
    });

    it('each patch that lay as the prompt opened lies after the rise, with the end it had (l.196 "caltrop patches stay"; G2 "keep their remaining lives")', () => {
      const r = rideOf(w, w.seed);
      expect(r.rose, 'he rose').not.toBeNull();
      expect(r.rose!.map((p) => p.id), 'the patches of the prompt that lie after the rise').toEqual(r.prompt!.map((p) => p.id));
    });

    it('no hit lands on the knight for revive_safety_s from the rise (l.196 "cannot hurt during the safety window")', () => {
      const r = rideOf(w, w.seed);
      expect(r.rose, 'he rose').not.toBeNull();
      expect(r.ended, 'the ride\'s end').toBe('the safety window\'s end');
      expect(r.hits, 'hits in the window').toEqual([]);
    });
  });
});
