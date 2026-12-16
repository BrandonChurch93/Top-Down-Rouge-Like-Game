// A Rise again in each of the land's six boss fights, on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.20: "On a revive in a fight (LR34) every boss plays its Rest
// key poses for `revive_boss_rest_s` = 2.0 s and then starts its loop from the first attack";
// game-plan/ENEMIES-bosses.md l.196: "The knight rises where he fell ... At that moment every enemy attack in
// flight (bolts, kegs, dives, charges, travelling bands) is removed, and every mark is cleared. ... The boss
// returns to its rest pose for 2.0 s (`revive_boss_rest_s` = 2.0) and then starts its loop again from the
// first attack. It keeps the health it had. Helpers stay. The escape bar of a Runner does not run while the
// revive prompt shows (LR32). The fight continues."; l.146: "The first loop of a boss's first fight in a run
// plays every tell 0.2 s longer (`boss_first_loop_extra_tell_s`) ... Later loops get no extra time"; the
// contract, src/sim/contract/modules.ts, `BossModule.rest`: "then starts the loop again from the first attack
// ... with plain tells (no first-loop extra: LR34, ENEMIES-bosses.md l.196)").
//
// WHY THIS FILE: no ride of the land rises again. Each role's own test calls the role's `rest` by hand on a
// made fight (tests/sim/boss/*.test.ts, `role.rest(..., revive_boss_rest_s)`); what is held here and by no
// other file is the whole road on the land's own levels: the knight at no health, the prompt, its answer,
// the rider's rise, the frame's call of the role, the role with the land's signature in the registry.
//
// THE RIDE is ./elite-ride.ts's `begin` (the real loop with every real module, the wave's clock put one tick
// before the fight, the knight's levels given through the real cards). The knight's health is filled before
// each tick and the boss's is LEFT as his weapons leave it, so that "it keeps the health it had" is asked of
// a boss that has lost some. The knight keeps where the land's other rides of the role keep
// (./boss-loop.test.ts, ./runner-loop.test.ts): the Bombardier's own keep; BEYOND_L beyond the Marksman's
// Fall Back and the Warlord's Reave; the Runner's tail; of the Breaker and the Skylord the bed's rider.
// THE TEST'S HANDS, each a stage and said:
//   (1) the knight holds the Revive's charges from the start (`revive_charges`), as the rider's start gives
//       them to a knight who bought it (src/sim/rider/index.ts, `purchases.revive`).
//       PICK (./elite-ride.ts's `begin` takes no purchase): the charges are written to the rider after
//       `begin`. To undo: a start with `purchases.revive` true, when `begin` takes one.
//   (2) THE FALL: on the tick after the boss first tells an attack that is not its loop's first, the knight's
//       health is put at nothing. The loop itself opens the prompt (the rider's step of death), the bed's
//       rider answers Rise again, the rider rises him and calls the boss's rest.
//       PICK (l.20 names no moment of the fall): in the tell of the first attack of another name, so that
//       "from the first attack" is told apart from the loop going on. To undo: another moment.
//       NOT RIDDEN: a fall on the tick behind the cue of the Breaker's signature, in a recovery (CUE below is no tell of an attack: the stage passes over it).
//   (3) his weapons are taken from the fall on, so that no Freeze of his holds the boss's rest longer
//       (LEAD-RULINGS.md LR67) and the rest's end is asked to the tick. A freeze that still stood on the boss
//       at the rise would be said aloud: the ride asks that none does.
//
// WHAT IS HELD, each ride:
//   - the prompt came and the knight rose, once; the loop stood while the prompt showed.
//   - "It keeps the health it had": the boss's health at the rise is under its full health and not over what
//     it was as the prompt opened.
//   - "every mark is cleared": none of the boss's own marks stands in its tell at the rise.
//   - the rest: no beat of an attack of the boss is said for `revive_boss_rest_s` from the tick the answer
//     came on; the first beat after is a tell, of the loop's first attack, on the tick the rest ends (after
//     the Bombardier's wind-up, card Bo1, which is the first attack's own and no tell).
//   - plain tells: from that tell to its strike is `boss_first_loop_extra_tell_s` less than it was in the
//     first loop.
//   - the Runner: the escape bar does not move on a step the prompt shows.
// NOT HELD: "Lingering pools, clouds and caltrop patches stay" (l.196): that is ./revive-patches.test.ts's,
// a difference (`lying` is read here for the print alone); "every enemy attack in flight ... is removed" (no
// ride here falls with one in the air; the marks asked of are those in their tell, which the rider's rise
// and the role's rest each spend: the clause fails only with both gone, measured); "Helpers stay" and "Near enemies ... are pushed back" (no ride here asks of a helper); the
// giants (l.20 says "every boss"; a giant's loop turns on where the knight stands: ./giant-loop.test.ts);
// a fall in an opening; a second fall. What each signature of the land keeps or drops at a rise beyond its
// marks (the planted stone, the stretched shadow) the plan does not say and nothing is asked of it.
//
// No number of the game is typed: every time is the data's or the kit's, read by its name. LA7_SAY=1 prints
// each ride.

import { describe, expect, it, vi } from 'vitest';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { standingStone } from '../../../src/sim/boss/breaker-la7';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { warlordKit } from '../../../src/sim/boss/warlord';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: how far beyond a range he keeps (./boss-loop.test.ts's); how near his place is near enough. */
const BEYOND_L = 0.5;
const SLACK_L = HURT / 4;

const REST = ticksOf(data.number('revive_boss_rest_s'));
const EXTRA = ticksOf(kitOf(data, land.number).firstLoopExtraTellS);
const CHARGES = data.number('revive_charges');

const BO = bombardierKit(data, land.number);
const MA = marksmanKit(data, land.number);
const WA = warlordKit(data, land.number);

/** Where the knight keeps from the boss's middle, in L; null: the bed's rider steers him. */
const KEEP: Record<string, number | null> = {
  Breaker: null,
  Skylord: null,
  Bombardier: BO.keepFromL,
  Marksman: MA.fallback.withinL + BEYOND_L,
  Warlord: WA.reave.withinL + BEYOND_L,
  Runner: data.number('horsethief.shadow_length_L'),
};
const ROLES = Object.keys(KEEP);
/** The ticks before an attack's first tell that are the attack's own and no tell (card Bo1, ENEMIES-bosses.md l.376, "Wind-up, 0.6 s before the first throw"). */
const leadOf = (attack: string): number => (attack === BO.lob.name ? ticksOf(BO.lob.windupS) : 0);
/** The attacks whose tell lays no mark (card W2, ENEMIES-bosses.md l.500, "nothing is drawn on the floor"). */
const NO_MARK: readonly string[] = [WA.roar.name];
/** The cue of the Breaker's signature (breaker-la7.ts: its tell is "a beat of no hazard", said as a card's recovery begins): no tell of an attack; the stage passes over it. */
const CUE = standingStone().name;

interface Where {
  role: string;
  strong: boolean;
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
}
/** The land's first fight of each role in each form. */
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

/** The boss as a step leaves it. */
interface Seen {
  tick: number;
  hp: number;
  /** Its own marks that stand in their tell. */
  marks: number;
  /** Its own marks that stand live (a patch, a pool, a cloud). */
  lying: number;
  /** The Runner's escape bar; undefined: the fight has none. */
  bar: number | undefined;
}

interface Ride {
  steps: number;
  /** The tick the fight came to its stage `fight`; under 0: never. */
  fought: number;
  fullHp: number;
  /** The loop's first attack, as the fight first told it: its name, the tick of its first tell and of its first strike (under 0: never). */
  first: string;
  firstTell: number;
  firstStrike: number;
  /** The tell of another attack on which the fall was set: its name and tick. */
  other: { attack: string; tick: number } | null;
  /** As the prompt opened; the prompts said. */
  prompt: Seen | null;
  prompts: number;
  /** The boss's last beat said as the prompt opened (null: none was said), read from the loop's words beside the stage's branches below. */
  fell: { attack: string; beat: string } | null;
  /** Steps on which the loop stood while the prompt showed, and those of them on which the bar moved. */
  still: number;
  barMoved: number;
  /** As he rose: the loop's tick the answer came on (`from`), the boss after that step, the ticks a freeze still stood on it; the rises said. */
  rose: (Seen & { from: number; frozen: number }) | null;
  rises: number;
  /** Beats of the boss's attacks said before the rest's end. */
  early: string[];
  /** The first beat after it, and the tick of the first strike after that. */
  next: { attack: string; beat: string; tick: number } | null;
  nextStrike: number;
  ended: string;
}

/** One fight from one tick before it: to the first strike after a rise, or the fight's end. */
function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  // THE TEST'S HAND (1).
  state.rider.reviveLeft = CHARGES;
  const keepL = KEEP[where.role] ?? null;
  const out: Ride = {
    steps: 0, fought: -1, fullHp: 0, first: '', firstTell: -1, firstStrike: -1, other: null, prompt: null, prompts: 0, fell: null, still: 0, barMoved: 0,
    rose: null, rises: 0, early: [], next: null, nextStrike: -1, ended: '',
  };
  let id = -1;
  let last: Ride['fell'] = null;
  const seen = (tick: number): Seen => {
    const body = state.enemies.find((e) => e.id === id);
    return {
      tick,
      hp: body?.hp ?? Number.NaN,
      marks: state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === id && h.phase === 'tell').length,
      lying: state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === id && h.phase === 'live').length,
      bar: state.boss?.escapeLeft,
    };
  };
  while (state.run.end === null && out.steps < cap && out.ended === '') {
    if (out.other === null) hands(state, -1);
    else if (out.rose !== null) state.rider.hp = state.rider.maxHp;
    else if (out.prompt === null) {
      // THE TEST'S HANDS (2) and (3).
      state.rider.hp = 0;
      state.build.weapons = [];
    }
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    if (keepL !== null && body !== undefined && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = Math.hypot(k.x - body.pos.x, k.y - body.pos.y);
      const u = d > 0 ? { x: (k.x - body.pos.x) / d, y: (k.y - body.pos.y) / d } : { x: 1, y: 0 };
      inputs = rideTo(state, { x: body.pos.x + u.x * keepL, y: body.pos.y + u.y * keepL }, SLACK_L);
    }
    const before = state.clock.tick;
    const showed = state.run.overlay?.kind === 'revive';
    const events = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
      out.fullHp = state.enemies.find((e) => e.id === id)!.maxHp;
    }
    if (id < 0) continue;
    if (showed && out.prompt !== null && tick === before) {
      out.still += 1;
      if (fight?.escapeLeft !== out.prompt.bar) out.barMoved += 1;
    }
    for (const e of events) {
      if (e.type === 'revivePrompt') {
        out.prompts += 1;
        if (out.prompt === null) out.fell = last;
        out.prompt ??= seen(tick);
      }
      if (e.type === 'revived') {
        out.rises += 1;
        const now = state.enemies.find((x) => x.id === id);
        out.rose ??= { ...seen(tick), from: before, frozen: Math.max(0, (now?.stunUntil ?? 0) - tick) };
      }
      if (e.type === 'bossKilled' || e.type === 'bossEscaped') out.ended = e.type;
      if (e.type !== 'attackBeat' || e.id !== id) continue;
      if (out.prompt === null) last = { attack: e.attack, beat: e.beat };
      if (out.rose !== null) {
        if (out.next === null && tick < out.rose.from + REST + leadOf(out.first)) out.early.push(`${e.attack} ${e.beat} at ${tick - out.rose.from}`);
        else if (out.next === null) out.next = { attack: e.attack, beat: e.beat, tick };
        else if (e.beat === 'strike' && out.nextStrike < 0) {
          out.nextStrike = tick;
          out.ended = 'the first strike after the rise';
        }
        continue;
      }
      if (out.other !== null) continue;
      if (e.beat === 'tell' && out.first === '') {
        out.first = e.attack;
        out.firstTell = tick;
      } else if (e.beat === 'strike' && e.attack === out.first && out.firstStrike < 0) out.firstStrike = tick;
      else if (e.beat === 'tell' && e.attack !== out.first && e.attack !== CUE) out.other = { attack: e.attack, tick };
    }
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

describe('a Rise again in a boss fight of the land, on the real loop (LA7-gloaming-glade.md l.20; ENEMIES-bosses.md l.196)', () => {
  it('the land holds each of the six roles in both forms, and the data names the rest and the charge', () => {
    for (const role of ROLES) for (const strong of [false, true]) expect(WHERES.some((w) => w.role === role && w.strong === strong), `${role}, ${strong ? 'stronger' : 'plain'}`).toBe(true);
    expect(REST, 'the rest holds a tick').toBeGreaterThan(0);
    expect(EXTRA, 'the first loop\'s extra holds a tick').toBeGreaterThan(0);
    expect(CHARGES, 'the Revive holds a charge').toBeGreaterThan(0);
    expect(KEEP['Bombardier'], 'the Bombardier\'s keep is named').not.toBeNull();
  });

  describe.each(RIDES)('$body ($role, $form), $name', (w) => {
    it('he falls in the tell of an attack that is not the loop\'s first, the prompt shows, the loop stands, and he rises once', () => {
      const r = rideOf(w, w.seed);
      expect(r.fought, 'the fight came').toBeGreaterThanOrEqual(0);
      expect(r.first, 'the loop\'s first attack was told').not.toBe('');
      expect(r.other, 'an attack of another name was told').not.toBeNull();
      expect(r.fell, 'the boss\'s last beat as the prompt opened: the tell he falls in').toEqual({ attack: r.other!.attack, beat: 'tell' });
      expect(r.prompt, 'the prompt came').not.toBeNull();
      expect(r.prompts, 'prompts').toBe(CHARGES);
      expect(r.still, 'steps the loop stood while the prompt showed').toBeGreaterThan(0);
      expect(r.rose, 'he rose').not.toBeNull();
      expect(r.rises, 'rises').toBe(CHARGES);
      expect(r.rose!.frozen, 'ticks a freeze still stood on the boss at the rise (the hand (3))').toBe(0);
    });

    it('the boss keeps the health it had, and none of its marks stands (l.196)', () => {
      const r = rideOf(w, w.seed);
      expect(r.prompt!.hp, 'its health as the prompt opened, under its full health').toBeLessThan(r.fullHp);
      expect(r.prompt!.hp, 'it lives').toBeGreaterThan(0);
      expect(r.rose!.hp, 'its health at the rise').toBeLessThanOrEqual(r.prompt!.hp);
      expect(r.rose!.hp, 'it lives at the rise').toBeGreaterThan(0);
      // The premise of the next line, ride by ride: a mark stood to be cleared. In a ride that falls in an attack whose tell lays none the clause is NOT ASKED: said, and held.
      if (NO_MARK.includes(r.other!.attack)) expect(r.prompt!.marks, `${r.other!.attack} lays no mark: none stood as the prompt opened, the clause is not asked here`).toBe(0);
      else expect(r.prompt!.marks, 'its marks in their tell as the prompt opened: the marks to clear').toBeGreaterThan(0);
      expect(r.rose!.marks, 'its marks in their tell at the rise').toBe(0);
    });

    it('it rests for revive_boss_rest_s and then tells its loop\'s first attack (l.20)', () => {
      const r = rideOf(w, w.seed);
      expect(r.early, 'beats of its attacks said in the rest').toEqual([]);
      expect(r.next, 'a beat after the rest').not.toBeNull();
      expect({ attack: r.next!.attack, beat: r.next!.beat }, 'the first beat after the rest').toEqual({ attack: r.first, beat: 'tell' });
      expect(r.next!.tick - r.rose!.from, 'ticks from the answer to that tell').toBe(REST + leadOf(r.first));
    });

    it('its tells are plain after the rise: boss_first_loop_extra_tell_s shorter than in the first loop (l.146, LR34)', () => {
      const r = rideOf(w, w.seed);
      expect(r.firstStrike, 'the first attack struck in the first loop').toBeGreaterThan(r.firstTell);
      expect(r.nextStrike, 'the first attack struck after the rise').toBeGreaterThan(r.next!.tick);
      expect((r.firstStrike - r.firstTell) - (r.nextStrike - r.next!.tick), 'ticks its tell is shorter by').toBe(EXTRA);
    });

    if (w.role === 'Runner') {
      it('the escape bar does not run while the revive prompt shows (l.196, LR32)', () => {
        const r = rideOf(w, w.seed);
        expect(r.prompt!.bar, 'the fight has a bar').toBeDefined();
        expect(r.still, 'steps read').toBeGreaterThan(0);
        expect(r.barMoved, 'steps the prompt showed on which the bar moved').toBe(0);
      });
    }
  });

  it('"every mark is cleared" was asked of marks that stood: a mark of the boss stood in its tell as the prompt opened in some ride of more than half the roles', () => {
    // The premise is held ride by ride in each ride's own case (NO_MARK names the attacks whose tell lays no mark); this is the floor over the roles, as it stood.
    const marked = ROLES.map((role) => ({ role, rides: RIDES.filter((x) => x.role === role).filter((x) => (rideOf(x, x.seed).prompt?.marks ?? 0) > 0).length }));
    expect(marked.filter((m) => m.rides > 0).length, `rides with a mark standing, role by role: ${marked.map((m) => `${m.role} ${m.rides}`).join(', ')}`).toBeGreaterThan(ROLES.length / 2);
  });
});
