// The seams of the Breaker's signatures (game-plan/BOSS-CARD-FORMAT.md l.46, l.47; ENEMIES-bosses.md l.674):
// the Breaker's kit (cards B1 to B4, ENEMIES-bosses.md l.243 to l.290) is played by the frame of index.ts in
// every land; what one land's body does that no other boss does is its signature, a file of its own beside
// this one (`breaker-la<land>.ts`), which gives the frame an object of role.ts's Signature and nothing else.
// The frame calls the seams at the moments named here, each of them optional, and plays the plain kit where a
// seam is absent and in every land whose signature is not among those handed in.
//
// A signature keeps its state under its own key of fight.own, plain data, and reads its numbers by name.
// No number of the game is typed here.
import type { AnyShape, BossFight, Ctx, DamageClass, Enemy, Hazard, State, Vec } from '../contract/index';
import type { Signature } from './role';

/** What the frame tells a signature of the moment it asks at. */
export interface BreakerNow {
  /** The attack just played, by the frame's code name ('charge', 'smash', 'quake', 'twin'). */
  attack: string;
  /**
   * The place of the loop it is played in, counted from 0: the Charge's, the Smash's (a second Charge where
   * the rider is beyond the Smash's range), the Quake Stomp's, and the stronger form's Twin Charge's.
   */
  place: number;
  /** The seconds every tell of this loop is longer by: the first loop's extension (l.146), or nothing. */
  extraTellS: number;
  /** The damage of a class at this level before armour, as a hazard carries it (the contract's Hazard.raw). */
  raw(cls: DamageClass): number;
  /**
   * The frame's way-out check (ENEMIES-bosses.md l.144; LR29) of marks a signature would lock on this tick,
   * checked as one mark: true where a knight at `rider` reaches a place that counts in `tellS` less
   * boss_reach_margin_s. It is the check of every card (index.ts, wayOutOf) and writes nothing.
   */
  wayOut(rider: Vec, tellS: number, marks: AnyShape[]): boolean;
}

/**
 * A straight strip of floor a Quake Stomp's band is left unfilled in (BreakerSeams.shelter): it lies along
 * `dir` (radians, atan2(y, x)) from the Breaker's middle, `halfL` wide on each side of that line, from
 * `fromL` from the Breaker's middle outward to `toL` from it, the ring's wall on that line.
 */
export type BreakerLee = {
  dir: number;
  halfL: number;
  fromL: number;
  toL: number;
};

/**
 * A Quake Stomp's gap set, as a land's card gives it in place of the kit's one turning gap
 * (BreakerSeams.gaps): the bearing of each gap's middle from the Breaker's middle (radians, atan2(y, x), in
 * any order) and the one width of them all (radians). The gaps do not meet: two middles are more than the
 * width apart, round the whole turn. The band is laid in the fans between them.
 */
export type BreakerGaps = {
  mids: readonly number[];
  width: number;
};

/** The moments at which the frame asks a Breaker's signature. */
export interface BreakerSeams {
  /** The fight begins: the tick the body stands in the ring. The signature lays its state. */
  begin?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void;
  /** A tell of the kit starts, its aim locked. */
  told?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void;
  /** The mark of a kit attack is laid: its tell begins on this tick (for a Twin Charge: each run's own). */
  locked?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, now: BreakerNow, mark: Hazard): void;
  /** The tell of a kit attack is over on this tick: its mark hurts from it (for a Twin Charge: each run's own). */
  live?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, now: BreakerNow, mark: Hazard): void;
  /**
   * The strike of a kit attack is over on this tick, and what follows it begins: its recovery, or the Wall
   * Stun that takes the recovery's place (not between the two runs of a Twin Charge).
   */
  struck?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, now: BreakerNow, into: 'recovery' | 'wallStun'): void;
  /**
   * Every tick of the fight from the end of the entry on, before the frame moves the body, a Freeze or
   * none: what a signature laid on the floor keeps its own time.
   */
  tick?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void;
  /** Sample a riding counter at the body's final place and facing, even on a frozen tick. */
  afterMove?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void;
  /**
   * Asked on every tick of an attack's recovery, open or not, before anything else of that tick. An answer
   * makes that recovery so many seconds long in all, counted from its first tick, and an open one stays
   * open that long; an answer no longer than the recovery already is changes nothing. Null: nothing happens.
   */
  recovering?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, now: BreakerNow): { totalS: number } | null;
  /** The fight is over, by the boss's death: what the signature laid on the field leaves with it. */
  over?(state: State, ctx: Ctx, fight: BossFight): void;
  /**
   * Asked on every tick the Breaker rests and on every tick of a recovery that is not open, before it moves
   * on that tick. An answer opens it for so many seconds with the opening bonus, in place of the rest: the
   * rest is used up, and the next place's tell starts as that opening ends (LA1 l.38 "The rest is used up,
   * so the next attack's tell starts as the opening ends"; LA2 l.36 "The graft's open hold, when earned,
   * replaces the next plain rest"). Null: nothing happens.
   */
  earned?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): { openS: number } | null;
  /**
   * Asked on the tick a stand in which the kit alone held the Breaker open ends and nothing open follows it:
   * a Wall Stun that is not at the loop's last place, and the loop's own opening (after `looped`, so that
   * what is answered is the new loop's). An answer keeps the Breaker open for so many seconds more, from
   * that tick, as `earned` does: ONE stretch of open with the stand that ended, and the loop goes on from
   * the opening's end as it would have from the stand's: the next place's tell after a Wall Stun, the new
   * loop's first tell after the loop's opening. No tell is moved but by those seconds, and none is cut.
   * An open recovery needs no asking here: the rest that follows it asks `earned` on its first tick.
   * (The lead's ruling bb26 of Dec 10, 2026, 4:10 AM MT, on LA5 l.29 and l.31: "a hold that comes whole
   * while the Ettin already stands open (an open recovery, a Wall Stun, an Opening) pays at the step that
   * open state ends, its 1.8 s on top of it, and NOT at a later rest".) Null: the loop goes on.
   */
  owing?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): { openS: number } | null;
  /**
   * Asked on every tick of the kit's loop that is not a strike's, a tick held by a Freeze included, after the
   * tick's own turn of the loop and before the body moves; and once on the tick a strike ends, where a
   * further run would be told on it. An answer is a stun (ENEMIES-bosses.md l.161 "if the boss is stunned
   * ... its marks not yet live are cleared; marks already striking finish"), and it is given once: the frame
   * takes it on the tick it asks. The Breaker stands open for so many seconds with the opening bonus, from
   * that tick (the manager's ruling of Dec 3, 2026, BUILD-31 item 6 c):
   *  - in a tell the tell's marks are spent and the attack is not played; the loop then goes on as after
   *    that attack, its rest used up;
   *  - in a rest or a recovery that is not open it stands open in place of the rest, as after `earned`;
   *  - where the Breaker is open on that tick (the loop's opening, an open recovery, a Wall Stun, an opening
   *    of `earned` or of a stun before) it is open until the later of the two ends, the times not added,
   *    and what followed that opening follows: no tell that begins later is cleared;
   *  - a stun that came in a strike is asked for on the tick after the strike's last.
   * Null: nothing happens.
   */
  stunned?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): { openS: number } | null;
  /**
   * The field's ids of the barriers this signature laid that are low: they stop bodies and clip no mark, so
   * a run's lane does not end at one (LA8 l.56 "It is low: it does not clip marks").
   */
  low?(fight: BossFight): readonly number[];
  /**
   * The field's ids of the barriers this signature laid that end a run with no Wall Stun: the lane is told
   * up to one as up to any solid, and the run that ends there ends as one that stopped short of a wall
   * (LA7 l.50 "A lane clipped by its own planted stone stops there with no stun").
   */
  soft?(fight: BossFight): readonly number[];
  /**
   * Asked as the tell of a Quake Stomp begins, before the kit sets its gap. An answer is the land's own gap
   * set, which takes the place of the kit's one turning gap (LA8 l.52 "`breaker.quake.gaps` = four, 40
   * degrees each, on the compass points (replaces the one turning gap)"): the frame checks the way out on
   * the gaps as answered, a place in any of them (LR29, as the kit's gap is checked: l.52 "a place in a gap
   * at least `boss_safe_gap_L` wide must be reachable in the tell less 0.3 s (no credit for the band's
   * travel); if none is, the kit swaps in B1"), and lays the band as ONE cast of as many hazards as there
   * are gaps, the fans between them, each a sector with the card's radii from the tell's first tick: one
   * Hazard.group, one tell and one strike said (beats.ts, PIECE_OF), the first fan the hazard handed to
   * `locked` and `live`. Through the strike every fan carries the kit's band of the tick. `shelter` is not
   * asked of a Quake whose gaps were answered. An answer with no gap, a width not above nothing, or gaps
   * that meet is a fault and throws. Null: the kit's one gap, as it turns.
   */
  gaps?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, now: BreakerNow): BreakerGaps | null;
  /**
   * Asked as the tell of a Quake Stomp begins, its gap set and checked as the kit sets it (LR29) and its
   * mark not yet laid. An answer is a strip of floor the band is left unfilled in, from the tell's first
   * tick and through the strike (LA7 l.53 "left unfilled behind it, in a strip"): the frame lays the band
   * as one mark with the strip as its hole (the contract's 3C, HoledShape). `reaches` answers whether a knight steered straight at a place gets his middle
   * within `near` of it in the tell less boss_reach_margin_s, the solids and the Breaker's body sliding him
   * and the ring's wall holding him, as the way-out check rides him. Null: the kit's band, whole.
   */
  shelter?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, now: BreakerNow, reaches: (to: Vec, near: number) => boolean): BreakerLee | null;
  /**
   * Asked on the tick the recovery of an attack ends, before the rest or the opening that follows it (not
   * after a Wall Stun, and not after an opening the rider earned). An answer holds the loop for so many
   * seconds: the signature's own beat, in which the Breaker stands, is not open and nothing of it hurts. A
   * Freeze holds nothing of it, as of a tell. A beat of no seconds is over on the tick it is asked at
   * (`resolved` is asked on that tick, and no tick of the loop is the beat's). Null: the loop goes on.
   */
  after?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, now: BreakerNow): { forS: number } | null;
  /** Every tick of that beat. */
  beat?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void;
  /**
   * The beat is over. An answer opens the Breaker for so many seconds with the opening bonus, in place of
   * the next plain rest, as `earned` does; null: the loop goes on as after the attack.
   */
  resolved?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): { openS: number } | null;
  /**
   * An opening this signature earned the rider (`earned`, `resolved`, `stunned`) is over on this tick: the
   * Breaker stands closed, before the loop goes on; at the loop's last place it stands open still, as the
   * loop's own opening begins on this tick and the two are one stretch of open (index.ts, `opensNext`). Not
   * asked where the opening was laid over another that runs on, and not at a Rise again or the Breaker's
   * death, which cut it.
   */
  closed?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void;
  /** The loop's own opening is over and a new loop begins. */
  looped?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void;
  /** The rider rose again (boss.rest): every tell and strike is spent and the loop starts again. */
  rose?(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void;
  /**
   * The words of BossFight.pose (the contract's B11) while this signature holds the body: `earned` through
   * the opening it earned, `beat` through a beat of its own. The frame writes 'earned' and 'sign' where a
   * signature names none.
   */
  poses?: { earned?: string; beat?: string };
}

/**
 * A Breaker's signature: role.ts's Signature with the Breaker's word alone for its role. RoleName holds
 * 'Breaker' beside the five roles (role.ts); this type keeps the role to that one word, so that a list of
 * the Breaker's signatures holds no other role's.
 */
export type BreakerSignature = Omit<Signature<BreakerSeams>, 'role'> & { role: 'Breaker' };

/** The seams of the Breaker's signature in a land; null where the land has none among those handed in. */
export function breakerSeams(signs: readonly BreakerSignature[], land: number): BreakerSeams | null {
  for (const sign of signs) if (sign.land === land) return sign.seams;
  return null;
}

/** The signature of a land among those handed in; null where it has none. */
export function breakerSign(signs: readonly BreakerSignature[], land: number): BreakerSignature | null {
  for (const sign of signs) if (sign.land === land) return sign;
  return null;
}
