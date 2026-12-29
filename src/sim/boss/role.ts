// The seam of the bosses' second hand: what a role of the kit (the Skylord, the Warlord, the Runner; the
// Marksman, the Bombardier and the giants on the boss agent's side) gives the frame of src/sim/boss/index.ts,
// and what the frame hands a role. Agreed with the boss agent (its mail of Dec 3, 2026, 12:33 AM MT).
//
// THE SEAM. A role is one object (Role). The frame keeps the warning, the field clearing, the ring's lock, the
// body (addEnemy, by the role's bodySize), the damage with the opening bonus (the role's kit names it), the
// death and its pay. It calls
//   begin  once, on the tick the body stands in the ring;
//   move   every tick from the tick the entry ends, in the place of its own loop;
//   rest   at a Rise again (LR34);
//   hit    after a hit lowered the body's health and left it alive;
//   died   on the tick the body dies, before the frame clears what the boss made;
//   resumed  once at a take-up of the ride from the store (O158), in the warning and in the fight, before
//          the frame fades anything and makes the fight anew.
// A role keeps its state under ONE key of fight.own, plain data that can be saved and hashed (no class, no
// Map, no undefined in a list, no minus zero). The keys taken: `skylord`, `warlord`, `runner`, `marksman`,
// `bombardier`, and a signature's `<role key>.la<land>` (a key a role, so
// that two roles could stand in one fight). Besides its bag a role writes only: its hazards (owner 'boss'),
// the body's pos, prev, vel and targetable, and fight.open / fight.openUntil with the event bossOpen.
//
// THE FRAME'S HAND. What depends on the frame's own judgement comes through the interface Frame: the way-out
// check, the damage of a class on this level, a helper put on its entry mark. The geometry below is plain
// arithmetic with no number of the game in it.
//
// No number of the game is typed here.
import { TAU, atan2, cos, hypot, sin } from '../../core/math';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, cueNumber, cueNumberHas, kitCard, proseNumber, soundCues, soundTriggers, views } from '../../data/index';
import type { CueNumberCue, CueNumberName, KitCardCode, SettingName } from '../../data/index';
import { addEnemy, firstHit, moveRound, placeFree, shapeBox, solidGap, solidNormal, solidsOf } from '../contract/index';
import type { AnyShape, BossFight, Bounds, BoxShape, Ctx, DamageClass, DataId, Enemy, EnemyForm, EnemyHit, Hazard, HazardMark, Json, JsonObject, Shape, SimData, Solid, SolidShape, State, Tick, Vec } from '../contract/index';
import { sayMoment } from './beats';

/** The roles of this hand, by the word the level's row gives them (LevelFight.row.role). */
export type RoleName = 'Skylord' | 'Warlord' | 'Runner' | 'Marksman' | 'Bombardier' | 'Breaker';

/** What the frame hands a role. */
export interface Frame {
  /**
   * The way-out check of one mark (lead ruling LR29; ENEMIES-bosses.md l.144), run at the moment the mark
   * locks: true when the rider can reach, in the tell less boss_reach_margin_s, a place where a clear disk
   * fits off the mark and off every solid the frame counts. The mark is the list of the shapes that lock
   * together and are checked as one: a circle, a capsule or a box (a lane), a sector (a cone), or several of them
   * (the two sides of the Muster Line's aisle, the knives of one flick).
   * `raised`: the shapes of the solids this mark will raise (BALANCE-feel.md l.326 "boss way-out checks
   * treat pillars as solid so an attack's only safe gap never hides behind one"). The check counts each as
   * a solid that already stands, from the lock on; the state's list is not written. Left out: none.
   * `inGap`: restrict the counted disk centres to a card's required opening, not the whole safe floor.
   */
  wayOut(state: State, ctx: Ctx, fight: BossFight, rider: Vec, tellS: number, marks: AnyShape[], raised?: readonly SolidShape[], inGap?: (centre: Vec) => boolean): boolean;
  /** The damage of a class on this level before armour (Hazard.raw). */
  raw(state: State, ctx: Ctx, cls: DamageClass): number;
  /**
   * A helper of the land's regular body of a behaviour ("Flier", "Swarmer"), put on its entry mark, or, when
   * the rider stands nearer the mark than boss_helper_clearance_L, at the frame's place for it (l.108). Null
   * when the land has no such body or no place is free. The role keeps the cap.
   */
  helper(state: State, ctx: Ctx, fight: BossFight, behaviour: string, mark: Vec): Enemy | null;
}

/** What the frame reads of every role's kit. */
export interface RoleKit {
  /** The walk in from the ring wall before the first attack (LR108), in seconds. */
  entryS: number;
  bodyR: number;
  hurtR: number;
  /** The share of extra damage while the boss is open (open_bonus_boss). */
  openBonus: number;
}

export interface Role<K extends RoleKit = RoleKit> {
  role: RoleName;
  /** The key of fight.own under which the role keeps its state. */
  key: string;
  kitOf(data: SimData, land: number): K;
  /** The radius of the fight's ring, in L. */
  ringR(data: SimData): number;
  bodySize(data: SimData, land: number): { bodyR: number; hurtR: number };
  begin(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  move(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /**
   * A tick of the entry, before the role's loop is played: for the frame to call on every tick from the one
   * `begin` was called on until the entry ends (ENEMIES-bosses.md l.227), so that a role can say a moment its
   * plan names by an entry key. ASKED of the frame (index.ts, the boss builder's): until it calls this, a
   * moment of an entry key is not said in a fight.
   */
  entry?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  rest(state: State, ctx: Ctx, fight: BossFight, body: Enemy, seconds: number): void;
  /**
   * A hit that lowered the health of a body of the fight (the boss's own, or a part's) and left the boss
   * alive. `hit`: the hit as boss.damage was handed it, where the frame hands it (BUILD-57 point 4): a role
   * reads there whether it is a weapon's own hit or a tick of a status (`isTick`). Left out: read as a
   * weapon's own hit, as every hit was before.
   */
  hit?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, dealt: number, hit?: EnemyHit): void;
  died?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /**
   * The kit card a word of the role's loop belongs to (a joint's `next`, Interlude.next): the code of the
   * card of an attack's word, and of a word that names a part of one card (the Skylord's `recovery`, the
   * Rookery Call's); '' for a word of no card (`rest`, `opening`, `perch`, `flight`) and for no word of the
   * loop. `stamped` gives it to every role of the kit.
   */
  cardOf?(word: string): KitCardCode | '';
  /**
   * True while the plan calls this body invulnerable (LA4-scorched-wastes.md l.187, the dive, "invulnerable
   * while submerged"): no tick of a status pays on it. Left out, or false: a tick pays, as on a body that is
   * no target for another cause (the Marksman's unseen leap, the Skylord out of the view). The frame asks it
   * of a status's tick on the boss's own body that is no target (the boss's builder's ask of Dec 4, 2026,
   * 2:37 PM MT, by the lead's ruling R117). A reading alone: it writes nothing and no state moves by it.
   */
  shut?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean;
  /**
   * LR67 (game-plan/BALANCE-build.md l.96, "A Freeze attempt during a committed tell or strike instead
   * applies the hard-body slow"; the lead's ruling ct77 of Dec 10, 2026, 5:43 PM MT: "A WINDUP IS
   * COMMITTED"): is the role's body committed to a hostile tell or strike on this tick? The roles' side of
   * the contract's word (src/sim/contract/modules.ts, BossModule.committed), for the frame to hand through
   * its door (index.ts, the boss builder's). true from the first step of a wind-up to the end of its strike,
   * a beat's tell and strike with them; false in every other phase of the loop (the walks, the rests, the
   * recoveries, the opening: where a Freeze holds the body, `held`); undefined where the role says nothing
   * (`committedOf`, `stamped`). A reading alone: it writes nothing, sends no event and draws from no stream.
   * `stamped` gives it to every role of the kit.
   */
  committed?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean | undefined;
  /**
   * O158, clause 4: THE RIDE IS TAKEN UP FROM THE STORE (game-plan/GAME-PLAN-exact-rules.md l.125, H4: "If a
   * boss or lord fight was in progress ... replay its full warning and start the same boss at full health
   * and the opening phase, not its recorded tell or old helper positions"; work/INTEGRATION.md, "O158, the
   * row for the mapper": "THE BOSS ROLES ...: their helpers, marks and calling cards go with the fight;
   * none of an old helper's places is kept"; the contract's door, src/sim/contract/modules.ts, Resumable).
   * The roles' side of the frame's `resumed` (index.ts, the boss builder's; settled with him on Dec 12,
   * 2026, 6:53 to 7:32 PM MT). The frame asks it once at a take-up, in the warning and in the fight, BEFORE
   * it fades anything: `body` is the boss's own where it stands and is not gone, null in the warning. After
   * it, in a fight under way, the frame clears what the boss made (its parts, its helpers, every hazard of
   * owner 'boss', the entry marks), fades the body with no kill and lays the warning anew with a bag made
   * WHOLE NEW: nothing of `fight.own[role.key]` is left. The role's `begin` runs again when the new body
   * stands.
   * WHAT THE ROLE DOES HERE: it lowers what the frame's clearing does not reach, which is every solid it
   * raised (`lowerRaised`), and it GIVES BACK what H4 says outlives the fight, plain data, or nothing. What
   * it gives back the frame lays under `fight.own['kept']` of the new bag (KEPT_KEY) and reads no more; the
   * role's `begin` takes it out as it reads it (`takeKept`). Asked in a warning whose bag still holds a
   * `kept` no `begin` has read (a ride saved again in the warning a take-up replayed), the role gives that
   * back as it stands.
   * THE DOOR'S RULES (Resumable): own keys alone; no tick is run and no checkpoint asked; the same save
   * asked twice gives the same answer and the same state; it may send events.
   * `stamped` gives the door to every role of the kit; a role writes one of its own only where it keeps a
   * thing (the Runner, runner.ts).
   */
  resumed?(state: State, ctx: Ctx, fight: BossFight, body: Enemy | null): JsonObject | void;
}

/**
 * O158: the key of the fight's bag under which the frame lays what a role's `resumed` gave back (index.ts,
 * BossOwn.kept; the boss builder's word of Dec 12, 2026, 7:24 PM MT). The answer is a bag of bags: what a
 * role keeps lies in it under the role's own key, so that a land's signature can keep a thing beside it
 * under its own.
 */
export const KEPT_KEY = 'kept';

function isBag(said: Json | undefined): said is JsonObject {
  return typeof said === 'object' && said !== null && !Array.isArray(said);
}

/** What a take-up kept and no `begin` has read yet: the whole answer as the frame laid it, or undefined. */
export function keptOf(fight: BossFight): JsonObject | undefined {
  const kept = fight.own[KEPT_KEY];
  return isBag(kept) ? kept : undefined;
}

/**
 * A role's `begin` reads what its `resumed` kept: the bag under `key`, or undefined where nothing was kept.
 * The frame's key is taken out of the fight's bag on this reading, so that a `kept` that stands is one no
 * `begin` has read (Role.resumed) and no word of an old fight rides on in the new one.
 */
export function takeKept(fight: BossFight, key: string): JsonObject | undefined {
  const kept = keptOf(fight);
  delete fight.own[KEPT_KEY];
  const mine = kept?.[key];
  return isBag(mine) ? mine : undefined;
}

/**
 * O158: every solid the boss of this fight raised is taken off the field on this tick, through the field's
 * own door (field.lower: one event barrierEnded each, 'lowered'): the Runner's wall, the Skylord's fallen
 * blocks, the stakes, the mirrors and the spike clusters of the lands' signatures. The frame's clearing
 * reaches no solid (index.ts, clearMade: parts, helpers, hazards, entry marks), and one raised with no end
 * of its own whose maker has left would stand for the rest of the level
 * (tests/sim/integration/barrier-no-end.test.ts). Read off the field's own list by the owner's word, so
 * that no bag need be right for it. Only a role of this kit calls it, in its own fight: the Breaker's
 * solids are the frame's to lower (the boss builder's word of Dec 12, 2026, 6:55 PM MT), and a lord's the
 * lords'.
 */
export function lowerRaised(state: State, ctx: Ctx): void {
  for (const id of (state.field.barriers ?? []).filter((b) => b.owner === 'boss').map((b) => b.id)) ctx.modules.field.lower?.(state, ctx, id);
}

/**
 * The contract's words on the hazards of a boss that carry none yet (CONTRACT 3, H6 and H8): `tellAt`, the
 * tick its tell began, which is the tick it was laid; and `card`, the code of the kit card it plays, where
 * its `attack` is the name of one of the role's cards (a land's signature is no kit card and says none).
 */
export function stampHazards(state: State, codes: readonly KitCardCode[]): void {
  const tick = state.clock.tick;
  for (const h of state.hazards) {
    if (h.owner !== 'boss' || (h.tellAt !== undefined && h.card !== undefined)) continue;
    if (h.tellAt === undefined) h.tellAt = tick;
    if (h.card !== undefined) continue;
    const code = codes.find((c) => kitCard(c).name === h.attack);
    if (code !== undefined) h.card = code;
  }
}

/**
 * The card of the attack under way, in the bag (`LoopOwn.card`; the frame writes it into Enemy.act, R19):
 * the code of the kit card the bag's attack plays while a tell, a strike or a recovery of it runs, '' in
 * every other phase and where the attack is no card of the kit (a signature's beat).
 */
export function sayCard(fight: BossFight, key: string, cards: Readonly<Record<string, KitCardCode>>): void {
  const own = fight.own[key] as unknown as LoopOwn | undefined;
  if (!own) return;
  const playing = own.phase === 'tell' || own.phase === 'strike' || own.phase === 'recovery';
  own.card = (playing && Object.hasOwn(cards, own.attack) ? cards[own.attack] : undefined) ?? '';
}

/**
 * A role whose every call ends with the contract's words on what it laid and plays: the hazards stamped
 * (`stampHazards`) and the bag's card said (`sayCard`). `cards` gives the kit card of each attack word of
 * the role's bag; `parts`, the attack word of each word of its loop that names a part of one card. Both are
 * the role's `cardOf`.
 */
export function stamped<K extends RoleKit>(role: Role<K>, cards: Readonly<Record<string, KitCardCode>>, parts: Readonly<Record<string, string>> = {}): Role<K> {
  const { begin, move, entry, rest, hit, died, resumed } = role;
  const codes = Object.values(cards);
  const key = role.key;
  const codeOf = (word: string): KitCardCode | '' => (Object.hasOwn(cards, word) ? cards[word] : undefined) ?? '';
  const say = (state: State, fight: BossFight): void => {
    stampHazards(state, codes);
    sayCard(fight, key, cards);
  };
  const out: Role<K> = {
    ...role,
    cardOf: (word) => codeOf(Object.hasOwn(parts, word) ? parts[word]! : word),
    begin(state, ctx, fight, body) {
      const was = fight.open;
      begin.call(role, state, ctx, fight, body);
      say(state, fight);
      sayOpen(ctx, fight, was);
    },
    move(state, ctx, fight, body) {
      const was = fight.open;
      move.call(role, state, ctx, fight, body);
      say(state, fight);
      sayOpen(ctx, fight, was);
    },
    rest(state, ctx, fight, body, seconds) {
      const was = fight.open;
      rest.call(role, state, ctx, fight, body, seconds);
      say(state, fight);
      sayOpen(ctx, fight, was);
    },
  };
  /*
   * LR67, whether the body is committed (Role.committed): the bag's own word, the one `held` is handed.
   * PICK (game-plan/BALANCE-build.md l.96 names "a move, rest or recovery" and "a committed hostile tell or
   * strike", and no entry): before the role's loop begins (`start`: the entry, in which the frame does not
   * call the role's move, so the role neither holds a Freeze nor marks it unheld) the role says nothing,
   * and where its bag is not laid. What stands there is the frame's to say, whose the entry is.
   */
  out.committed = (_state, _ctx, fight) => {
    const own = fight.own[key] as unknown as LoopOwn | undefined;
    return own === undefined || own.phase === START ? undefined : committedOf(own);
  };
  /*
   * O158, the take-up from the store (Role.resumed). In the warning no bag of the role is laid: what an
   * earlier take-up kept and no `begin` has read is given back as it stands, and nothing is touched. In the
   * fight the solids the boss raised are lowered, and the role's own door, where it has one, says what
   * outlives the fight. Nothing is stamped and no opening told: the frame makes the fight anew after it.
   */
  out.resumed = (state, ctx, fight, body) => {
    if (fight.own[key] === undefined) return keptOf(fight);
    lowerRaised(state, ctx);
    return resumed?.call(role, state, ctx, fight, body);
  };
  if (entry) {
    // The entry's tick is the role's call as the others are: what it opens or closes is told as it ends.
    out.entry = (state, ctx, fight, body) => {
      const was = fight.open;
      entry.call(role, state, ctx, fight, body);
      sayOpen(ctx, fight, was);
    };
  }
  if (hit) {
    out.hit = (state, ctx, fight, body, dealt, blow) => {
      const was = fight.open;
      hit.call(role, state, ctx, fight, body, dealt, blow);
      say(state, fight);
      sayOpen(ctx, fight, was);
    };
  }
  if (died) {
    out.died = (state, ctx, fight, body) => {
      const was = fight.open;
      died.call(role, state, ctx, fight, body);
      say(state, fight);
      sayOpen(ctx, fight, was);
    };
  }
  return out;
}

/**
 * ONE STRETCH OF OPEN, ONE `bossOpen` TRUE AND ONE FALSE (the lead's en20 of Dec 9, 2026, 7:35 PM MT: "one
 * bossOpen true at the start of a stretch of open and one false at its end, none between while
 * state.boss.open stays true"; the keeper's row O2473): the event of a role's call, sent as the call ends
 * where the fight's `open` is not what it was as the call began (`was`). A role, its beats (beat.ts) and its
 * land's signature write the fight's `open` through `setOpen`, which sends nothing: a stand's opening that
 * closes and the loop's own that opens in the same call are no change, and nothing is sent between them
 * (found in the Bombardier of Land 6, the Marksman of Land 8 and the Runner of Lands 3 and 6; held by
 * tests/sim/boss/open-stretch-roles.test.ts). The sound asks the open cue at each true.
 */
function sayOpen(ctx: Ctx, fight: BossFight, was: boolean): void {
  if (fight.open !== was) ctx.emit({ type: 'bossOpen', fight: fight.fight, open: fight.open });
}

// ---------------------------------------------------------------------------------------------------
// A land's signature

/**
 * A land card's signature (game-plan/BOSS-CARD-FORMAT.md l.46, l.47; ENEMIES-bosses.md l.674): "the one thing
 * this body does that no other boss in the game does", written on its land card in four lines: Sees, Happens,
 * Can do, Never. It is a file of its own beside its role (`<role>-la<land>.ts`) and this object is all that
 * file gives the role. The role calls the seams at the moments it names (each role has its own interface of
 * seams, every seam of it optional) and plays its plain kit where a seam is absent and in every fight of
 * another land. A signature that keeps state keeps it under its own `key` of fight.own, plain data as a
 * role's. It reads its numbers by name, as a role does.
 */
export interface Signature<Seams> {
  /** The land of its card, from 1, and the role of the body that carries it. */
  land: number;
  role: RoleName;
  /** Its name on the land card ("Stone on Stone"). */
  name: string;
  /** The key of fight.own it keeps its state under; a signature with no state lays nothing there. */
  key: string;
  seams: Seams;
}

/** A signature's own state under its key of fight.own: laid at the fight's start, read after. */
export function laySignOwn<T extends Record<string, Json>>(fight: BossFight, key: string, own: T): T {
  fight.own[key] = own;
  return fight.own[key] as unknown as T;
}

export function signOwn<T>(fight: BossFight, key: string): T {
  const own = fight.own[key];
  if (own === undefined) throw new Error(`the fight holds no state of a signature under ${key}`);
  return own as unknown as T;
}

/** The seams of a role's signature in a land; null where the land has none among those handed in. */
export function seamsOf<Seams>(signs: readonly Signature<Seams>[], role: RoleName, land: number): Seams | null {
  for (const sign of signs) if (sign.role === role && sign.land === land) return sign.seams;
  return null;
}

// ---------------------------------------------------------------------------------------------------
// The state every role keeps of its loop

/** The part of a role's bag every role has. Each role adds its own fields. */
export type LoopOwn = {
  phase: string;
  /** The attack under way; '' when none. */
  attack: string;
  /** The place of the attack in the loop, from 0, and the loops played through, from 0. */
  step: number;
  loop: number;
  /** The tick the phase began and the tick it ends. */
  from: Tick;
  until: Tick;
  /** The locked aim of the attack, in radians (atan2(y, x)). */
  aim: number;
  /** The code of the kit card the attack plays, while its tell, strike or recovery runs; '' else (`sayCard`). */
  card?: string;
  /**
   * The pose now running, where it is another than the phase's own word: a role writes it for a stretch its
   * body's painter must tell from another of the same phase (the Runner's `gored`, `shied`, `spilled`) and
   * takes the key away when the stretch ends. Absent: the phase is the pose. No rule reads it; the frame
   * hands it to the scene in the place of the phase (the boss builder's line of showFight, `fight.pose`).
   */
  pose?: string;
  /** True once the rider rose again in this fight: the loop it starts again tells plain (LR34; l.146). */
  rose: boolean;
  /** The latest freeze that fell in a tell or a strike: it holds nothing (LR67). */
  unheld: Tick;
};

/** The bag of a role, by its key of fight.own. */
export function ownOf<T extends LoopOwn>(fight: BossFight, key: string): T {
  return fight.own[key] as unknown as T;
}

/** Lay a role's bag under its key. */
export function layOwn<T extends LoopOwn>(fight: BossFight, key: string, own: T): T {
  fight.own[key] = own as unknown as Json;
  return ownOf<T>(fight, key);
}

/**
 * The opening opens or closes: the fight's `open` and the tick it stands until are written, and nothing is
 * sent. The event `bossOpen` is the call's, once a change of a call of the role (`stamped`, sayOpen): a close
 * and an opening inside one call are one stretch of open and send nothing (the lead's en20, O2473). Until
 * Dec 9, 2026 this sent the event at each change, so a stand's opening that ended where the loop's own began
 * said false and true on one tick. `ctx` is kept in its place: every caller hands it.
 */
export function setOpen(state: State, _ctx: Ctx, fight: BossFight, open: boolean, until: Tick): void {
  fight.open = open;
  fight.openUntil = open ? until : state.clock.tick;
}

/** The phase of a role's bag before its loop begins: the entry. */
const START = 'start';
/** The phases of a role's loop in which its body is committed (LR67): a wind-up, where a role has one, a tell and a strike. */
const COMMITTED: readonly string[] = ['windup', 'tell', 'strike'];

/**
 * LR67 (game-plan/BALANCE-build.md l.96; the lead's ruling ct77 of Dec 10, 2026, 5:43 PM MT, "A WINDUP IS
 * COMMITTED"): is a role committed to a hostile tell or strike, by its bag? Yes from the first step of a
 * wind-up to the end of its strike, and in the tell and the strike of a beat of its land's signature (the
 * bag's `inter`, beat.ts); no in every other phase. The ONE reading of it: a role hands this to `held`, so
 * that what the role does not hold and what it says it is committed to are one thing, and `stamped` answers
 * the frame's asking (Role.committed) with it. It reads the bag and writes nothing.
 */
export function committedOf(own: LoopOwn): boolean {
  const part = (own as LoopOwn & { inter?: { part: string } | null }).inter?.part;
  return COMMITTED.includes(own.phase) || part === 'tell' || part === 'strike';
}

/**
 * A Freeze on a boss (lead ruling LR67; ENEMIES-bosses.md l.161): it holds the body only while it walks,
 * rests or recovers; the clock of that phase stands for the tick, so an opening is longer by the hold. A
 * freeze that falls in a tell or a strike holds nothing, then or after it. Gives true when this tick is held.
 * The same rule as the frame's own (index.ts, `frozen`), on a role's bag.
 */
export function held(state: State, fight: BossFight, body: Enemy, own: LoopOwn, attacking: boolean): boolean {
  const tick = state.clock.tick;
  if (attacking) {
    own.unheld = Math.max(own.unheld, body.stunUntil);
    return false;
  }
  if (tick >= body.stunUntil || body.stunUntil <= own.unheld) return false;
  own.until += 1;
  own.from += 1;
  if (fight.open) fight.openUntil += 1;
  return true;
}

/**
 * The seconds of a tell: the first loop of a boss's first fight plays every tell longer by
 * boss_first_loop_extra_tell_s, each tell of a two-part attack included (l.146, l.159); a loop begun again
 * after a Rise again tells plain (LR34).
 */
export function tellSeconds(data: SimData, own: LoopOwn, tellS: number): number {
  return tellS + (own.loop === 0 && !own.rose ? data.number('boss_first_loop_extra_tell_s') : 0);
}

/** A hazard of the boss's is spent: it hurts no more and the clean-up takes it. */
export function spend(state: State, id: number): void {
  if (id < 0) return;
  const h = state.hazards.find((x) => x.id === id);
  if (h) h.phase = 'spent';
}

/**
 * T49, a call in the contract's word (src/sim/contract/types.ts, BossFight.entryMarks; card S3,
 * game-plan/ENEMIES-bosses.md l.453 "Edge markers show where the helpers will enter", and the Warlord's W1,
 * l.490): the role calls this on the tick its call's tell starts, with the marks its bag keeps, the tick
 * and the tick the tell ends. The key's marks are a list and points of its own, in the bag's order, the
 * order the helpers take them; a role's call has no strike of its own (the helpers step in as the tell
 * ends), so the marks' end is the tell's: `endAt` is left out. The beats call it for a beat that tells its
 * helpers' marks (beat.ts, Beat.helpers.marks, keepTold), whose helpers come at its strike's end: `endAt`
 * is that tick. No marks: no key ("never empty").
 * The frame writes a giant's call and takes every fight's key off at the fight's end (index.ts, keepMarks,
 * clearMade); a role's is the role's own to write and to take off (`keepEntryMarks`), and while the role's
 * phase is 'beat' the key is the beats' to keep.
 * The lead's ruling of Dec 6, 2026, 2:19 AM MT: "a helper that enters during a fight enters on a mark that
 * was told through the beat's tell, unless the land's card says by name that it does not": a signature's
 * beat that brings helpers asks the beats' word.
 * The lead's ruling of Dec 6, 2026, 2:37 AM MT, on the seat's two questions: the Bombardier's loop-start
 * helpers have no mark and no key, the plan names their way in (l.362 "called at the start of each loop in
 * through the ring wall"; bombardier.ts, loopStart); and land 5's Runner's two Snow Stalkers of Cut Loose
 * (runner-la5.ts) stay as they are, no mark: they were in sight in the traces and the 0.9 s release ring is
 * their tell.
 */
export function tellEntryMarks(fight: BossFight, marks: readonly Vec[], from: Tick, liveAt: Tick, endAt: Tick = liveAt): void {
  if (marks.length === 0) {
    delete fight.entryMarks;
    return;
  }
  fight.entryMarks = { marks: marks.map((p) => ({ x: p.x + 0, y: p.y + 0 })), from, liveAt, endAt: endAt < liveAt ? liveAt : endAt };
}

/**
 * T49, the same: the role calls this last on every tick of its own (and with `telling` false where a call is
 * given up outside its tick: a Rise again, the death). `telling`: its bag says the tell of a call is under
 * way; `liveAt`: the tick that tell ends. The key goes, deleted, on the tick the tell ends, the tick the
 * helpers step in ("A role's call ... loses it on the tick its helpers step in": the state of the tick
 * `endAt` is the first without it, entryMarksStray of state.ts asked with the tick), and at once where the
 * tell was broken off (a stagger, a beat, a stand); while the tell runs the key keeps the tell's end.
 * Not called while the role's phase is 'beat': the key is then the beats' own (beat.ts, keepTold), which
 * take a call's off where a beat or a stand is laid.
 */
export function keepEntryMarks(fight: BossFight, telling: boolean, liveAt: Tick, tick: Tick): void {
  const told = fight.entryMarks;
  if (!told) return;
  if (!telling || tick >= liveAt) {
    delete fight.entryMarks;
    return;
  }
  told.liveAt = liveAt;
  told.endAt = liveAt;
}

/** True for a fight of the stronger form (the level's row says it). */
export function strongerForm(state: State, ctx: Ctx, fight: BossFight): boolean {
  return ctx.data.level(state.meta.start.level).fights[fight.fight]?.row.strongerForm === true;
}

// ---------------------------------------------------------------------------------------------------
// The card's words

/**
 * A number of a role's own words in the plan (not of a card), read by its name: its value when a setting
 * of that name stands in the data, null on a data set that holds none. What needs it is off there; no
 * stand-in is typed. The names the five roles' own files read so (`bombardier.*`, `warlord.*`) are all
 * in src/data/settings.json on main 739c642a; a signature's file answers for the names it reads.
 */
export function namedOrNull(data: SimData, name: string): number | null {
  try {
    const value = data.number(name as SettingName);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * A number the plan's sound list names in the row of a cue ("last five seconds"), by the data's name of it
 * (views.cueNumbers): of the cue the data keys to this moment of every body. It stops aloud where the data
 * keys no cue to the moment or the cue's row names no such number: no nought stands in for a number the
 * plan's words no longer give.
 */
export function momentCount(moment: string, name: CueNumberName): number {
  for (const [cue, lines] of Object.entries(soundTriggers.cues)) {
    if (!lines.some((l) => l.trigger === 'bossBeat' && l.key === SOUND_KEY_ANY + SOUND_KEY_JOIN + moment)) continue;
    if (isNumbered(cue) && cueNumberHas(cue, name)) return cueNumber(cue, name);
  }
  throw new Error('no cue of the moment ' + moment + ' names ' + name);
}

/** Whether the data names a number in this cue's row at all (views.cueNumbers). */
function isNumbered(cue: string): cue is CueNumberCue {
  return (views.cueNumbers.order as readonly string[]).includes(cue);
}

// ---------------------------------------------------------------------------------------------------
// The moments of a family's cue whose bodies more than one role plays (beats.ts, sayMoment: a cue is named at
// one place of the folder; the lead's ruling of Dec 4, 2026, 8:58 PM MT). Each is sent for a body the data
// keys the cue to, for no other; the roles call these where the moment is theirs.

/**
 * The family caltrop (game-plan/sound/cues.tsv: "small spikes scattered on the ground (Marksman Fall Back,
 * Runner Caltrop Spill)", "the patch is thrown and lands"): said on the tick the caltrops land in their rings.
 */
export function sayCaltrops(ctx: Ctx, body: { id: number; body: DataId }): void {
  sayMoment(ctx, body, 'B428');
}

/** The data's name of the entry key a cue plays on (views.cueNumbers). */
const ENTRY_KEY: CueNumberName = 'entryKey';

/**
 * The entry key a cue of the plan's sound list plays on, by the data's name of it (views.cueNumbers: the
 * place of the key pose, from one); none (0) where the cue's row names no entry key.
 */
export function entryKeyOf(cue: string): number {
  return isNumbered(cue) && cueNumberHas(cue, ENTRY_KEY) ? cueNumber(cue, ENTRY_KEY) : 0;
}

/**
 * Whether this tick is the first of the entry key the cue's row names, of an entry begun on `from`: "each
 * entry key is held `boss_entry_key_s`" (ENEMIES-bosses.md l.227), one after another from the tick the ring
 * locks. A role that asks it of a cue whose row names no entry key is stopped aloud.
 */
export function entryKeyBegins(ctx: Ctx, cue: CueNumberCue, tick: Tick, from: Tick): boolean {
  return tick === from + ctx.ticks((cueNumber(cue, ENTRY_KEY) - 1) * ctx.data.number('boss_entry_key_s'));
}

/**
 * The data's door of a number that a cue's row holds by the body that plays it (the keeper's row O3496; the
 * data builder's `cueNumberOfBody(cue, name, body)`, as he wrote it on Dec 12, 2026): the number, or none
 * where the row names none for that body. This tree holds no such door of the data yet, so the caller hands
 * it in; where it stands it is this word's own default (the lead's br223 (2) and (4), 11:25 PM MT).
 */
export type NumberByBody = (cue: CueNumberCue, name: CueNumberName, body: DataId) => number | undefined;

/**
 * The entry key a cue plays on at the entry of this body: the body's own where the data holds the cue's key
 * by body (one cue that two bodies play, each at a key pose of its own entry), else the cue's own as
 * entryKeyOf reads it; none (0) where neither names one. A cue the view does not hold is not asked of the
 * door.
 */
export function entryKeyOfBody(cue: string, body: DataId, byBody: NumberByBody): number {
  if (!isNumbered(cue)) return 0;
  return byBody(cue, ENTRY_KEY, body) ?? entryKeyOf(cue);
}

/**
 * entryKeyBegins, for the body whose entry it is: the first tick of the entry key the data names for this
 * body at the cue, else of the cue's own. A role that asks it of a cue whose row names an entry key
 * neither for this body nor of its own is stopped aloud.
 */
export function entryKeyBeginsFor(ctx: Ctx, cue: CueNumberCue, body: DataId, tick: Tick, from: Tick, byBody: NumberByBody): boolean {
  const key = byBody(cue, ENTRY_KEY, body) ?? cueNumber(cue, ENTRY_KEY);
  return tick === from + ctx.ticks((key - 1) * ctx.data.number('boss_entry_key_s'));
}

/** The ticks a cue of the plan's sound list plays, by its own length there; 0 where the list holds no such cue or names no length. */
export function cueTicks(ctx: Ctx, cue: string): number {
  const s = Number((soundCues as Record<string, Record<string, string | number | null>>)[cue]?.['length_s'] ?? 0);
  return Number.isFinite(s) && s > 0 ? ctx.ticks(s) : 0;
}

/**
 * Whether this tick is the one on which the cue of a thing that falls begins: of a thing thrown or let go
 * on `from` that lands on `landsAt` (`from` null on a tick after the throw's, where the asker keeps no tick
 * of the throw: the throw's own tick was asked with it).
 * PICK (game-plan/sound/cues.tsv, the cues of a falling thing, "between the throw or drop and the landing",
 * name no tick between the two; the cues' own rows: "ending just before it lands", "cut just before it
 * lands"): the cue begins its own length before the thing lands, so that it ends as the thing lands; on
 * the tick of the throw where the fall is shorter than the cue.
 */
export function fallBegins(ctx: Ctx, cue: string, tick: Tick, from: Tick | null, landsAt: Tick): boolean {
  const at = landsAt - cueTicks(ctx, cue);
  return tick === (from === null ? at : Math.max(from, at));
}

/** The family falling_whistle's own word. */
const FALL = 'B437';

/**
 * The family falling_whistle (game-plan/sound/cues.tsv: "a thrown or dropped thing falls toward its mark",
 * "between the throw or drop and the landing"): said on the tick its fall's cue begins (`fallBegins`), of a
 * thing thrown or let go on `from` that lands on `landsAt`. A role calls it on every tick of the fall.
 */
export function sayFall(ctx: Ctx, body: { id: number; body: DataId }, tick: Tick, from: Tick | null, landsAt: Tick): void {
  if (fallBegins(ctx, FALL, tick, from, landsAt)) sayMoment(ctx, body, FALL);
}

// ---------------------------------------------------------------------------------------------------
// Geometry (angles in radians, atan2(y, x); y grows down the screen)

export function dist(a: Vec, b: Vec): number {
  return hypot(a.x - b.x, a.y - b.y);
}

/** The step of length one along an angle. */
export function unitOf(angle: number): Vec {
  return { x: cos(angle), y: sin(angle) };
}

/** The angle from a place to another; the fallback when the two are one place. */
export function angleTo(from: Vec, to: Vec, fallback: number): number {
  return dist(from, to) > 0 ? atan2(to.y - from.y, to.x - from.x) : fallback;
}

export interface Ring {
  x: number;
  y: number;
  r: number;
}

/** How far a point may go along an aim before it meets the ring wall (as the frame's own). */
export function toRingWall(ring: Ring, from: Vec, aim: number): number {
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const b = ox * cos(aim) + oy * sin(aim);
  const c = ox * ox + oy * oy - ring.r * ring.r;
  const disc = b * b - c;
  return disc <= 0 ? 0 : Math.max(0, -b + Math.sqrt(disc));
}

/**
 * A hazard's shape as a mark of a role, as it was laid: a circle, a ring, a sector, a capsule, or a box (a
 * lane's rectangle: contract 3, H1, AnyShape; BUILD-36, the box readers). The frame's way-out check reads
 * every one of them (Frame.wayOut). Asked where a role reads back the shape of a hazard it laid.
 */
export function ownShape(shape: AnyShape): AnyShape {
  return shape;
}

/**
 * What lies at a Rise again (ENEMIES-bosses.md l.196: "every enemy attack in flight (bolts, kegs, dives,
 * charges, travelling bands) is removed, and every mark is cleared. Lingering pools, clouds and caltrop
 * patches stay but cannot hurt during the safety window"; LEAD-RULINGS.md LR34, "pools stay";
 * GAME-PLAN-exact-rules.md G2, "existing pools keep their remaining lives"; the lead's ruling of
 * Dec 11, 2026, 2:14 PM MT, row O3173): of the hazards a role keeps as ground on its own clock (`ids`),
 * those that lie, which is live and staying (`once` false). A patch still in its tell is a mark and goes
 * with the marks; one whose time is over lies no more. The rider's safety keeps what stays harmless
 * (src/sim/rider, the rise).
 * PICK (l.196 names what stays by its kind, "Lingering pools, clouds and caltrop patches", and what goes by
 * its kind, "every enemy attack in flight", "every mark"; a hazard carries no such word): what lies is told
 * by the role's own books, the ground it keeps on a clock of its own, and of that only what is live and
 * stays. Live and staying alone does not tell it: a charge's lane and a dive's line are live and stay while
 * they strike, and are attacks in flight. To undo: hand `spendButLying` no id.
 * PICK (the same line, "every mark is cleared"): a patch still in its tell is a mark and goes, and ground
 * spent by its first hit (`once`) is a strike and goes. To undo: read the phase and `once` no more here.
 */
export function lyingOf(state: State, ids: readonly number[]): number[] {
  if (ids.length === 0) return [];
  const lies: number[] = [];
  for (const h of state.hazards) if (h.phase === 'live' && !h.once && ids.includes(h.id)) lies.push(h.id);
  return lies;
}

/**
 * A Rise again (l.196; LR34): every hazard of the body is spent but the ground that lies (`stays`, of
 * `lyingOf`): the attacks in flight and the marks go, the pools, clouds and caltrop patches stay.
 */
export function spendButLying(state: State, body: Enemy, stays: readonly number[]): void {
  for (const h of state.hazards) if (h.owner === 'boss' && h.ownerId === body.id && !stays.includes(h.id)) h.phase = 'spent';
}

/**
 * Lingering ground (ENEMIES-bosses.md l.158: "Lingering ground (caltrops, pools, clouds): touching any number
 * of patches of the same attack is one Graze at most once a second, on one shared clock"): the patches of
 * one cast are one group (contract 3, H2: the number is the first patch's id) and land again at most once
 * in `lingering_ground_every_s`, by the group's clock (H3). The rider keeps the clock. Asked of the patches
 * that stay (`once` false), when they are laid.
 */
export function lingering(ctx: Ctx, patches: readonly Hazard[]): void {
  const first = patches[0];
  if (!first) return;
  const every = Math.max(1, ctx.ticks(ctx.data.number('lingering_ground_every_s')));
  for (const h of patches) {
    h.group = first.id;
    h.again = { every };
  }
}

/**
 * How far a shot or a thing that rolls goes along an aim before the first wall: the ring's wall, or a wall
 * of the map where the field wrote one (contract 3, S3: state.field.bounds). ENEMIES-bosses.md l.154, "a
 * mark that would pass the ring wall, a map wall or a solid block is drawn only up to it", and l.156, "a
 * shot ... stops at the first solid thing"; ENEMIES-behaviours.md l.246, a shot is "stopped at first wall".
 * The solid props stop no shot and no mark (LR71, LEAD-RULINGS.md l.97), so none is asked here. With no
 * wall of a map it is the length to the ring's wall, bit for bit.
 */
export function toFirstWall(bounds: Bounds | null, ring: Ring, from: Vec, aim: number): number {
  const most = toRingWall(ring, from, aim);
  if (bounds === null) return most;
  const u = unitOf(aim);
  let least = most;
  // A wall the aim runs toward: `inward` is the way from the wall into the ground.
  const wall = (edge: number | null, at: number, d: number, inward: number): void => {
    if (edge === null || d * inward >= 0) return;
    least = Math.min(least, Math.max(0, (edge - at) / d));
  };
  wall(bounds.x1, from.x, u.x, -1);
  wall(bounds.x0, from.x, u.x, 1);
  wall(bounds.y1, from.y, u.y, -1);
  wall(bounds.y0, from.y, u.y, 1);
  return least;
}

/** A lane from ring wall to ring wall through a place, along an aim: its two ends on the wall and its length. */
export function chord(ring: Ring, through: Vec, aim: number): { x0: number; y0: number; x1: number; y1: number; length: number } {
  const u = unitOf(aim);
  const ahead = toRingWall(ring, through, aim);
  // The way back is the same line the other way: the step of the aim, turned about.
  const ox = through.x - ring.x;
  const oy = through.y - ring.y;
  const b = -(ox * u.x + oy * u.y);
  const disc = b * b - (ox * ox + oy * oy - ring.r * ring.r);
  const behind = disc <= 0 ? 0 : Math.max(0, -b + Math.sqrt(disc));
  return {
    x0: through.x - u.x * behind,
    y0: through.y - u.y * behind,
    x1: through.x + u.x * ahead,
    y1: through.y + u.y * ahead,
    length: behind + ahead,
  };
}

/** The body is held inside the ring wall (l.84, l.421 "it stays inside"). */
export function holdInRing(ring: Ring, body: Enemy): void {
  const out = hypot(body.pos.x - ring.x, body.pos.y - ring.y);
  const most = ring.r - body.radius;
  if (out > most && out > 0) {
    body.pos.x = ring.x + ((body.pos.x - ring.x) / out) * most;
    body.pos.y = ring.y + ((body.pos.y - ring.y) / out) * most;
  }
}

/** Where a fleeing body stands and how it rides: its place, where it heads, the side it keeps along the wall, and whether its last stride was along the wall. */
export interface Flight {
  x: number;
  y: number;
  head: number;
  turn: number;
  wall: boolean;
  /** The turn it keeps round a solid prop (roundSolids); left out where the stride is reckoned with no footing. */
  round?: Round;
}

/**
 * One stride of a body that flees the rider (the Runner's flight, ENEMIES-bosses.md l.541: "always away from the rider, curving along the inside of the
 * ring wall so it never corners itself"). The Runner's own rule, as a plain reckoning from a place: the role
 * rides by it, and a signature that shows the way ahead reckons the way by it.
 * PICK (the same line names no rule of the curve): it rides straight away from the rider; where that
 * stride would carry it into the wall it rides along the wall instead, to the side its way from the rider
 * leans. Along the wall it keeps the side it rides to, and turns back only when the rider is more ahead of
 * it than beside it: when its way from him leans against its ride by more than it leans out to the wall.
 * So a rider who comes straight at it does not pin it where the wall is farthest from him: it breaks along
 * the wall, and it neither stands nor dithers there.
 * With a footing the solid props are rounded (roundSolids), and on a walled map a wall of the map is a wall
 * to it as the ring's is: it rides along the one its way presses on harder, and from the one on along the
 * next in their corner. With none (a reckoning of the bare ring) the answer is as it ever was.
 * PICK (l.541 "curving along the inside of the ring wall so it never corners itself"; l.144 lets a prop
 * stand `way_out_clear_L` from a ring's wall, less than a Runner is wide; the plan names no rule for a
 * prop that shuts the way along the wall): where the wall turned it about at a prop on its ride along the
 * wall, it goes on round that prop's other side with the wish it had, the ride along the wall the side it
 * kept, on the prop's own edge (roundSolids, `hug`), until that wish no longer meets the prop; then it
 * flees as ever. So it comes round the prop and on, and it does not turn its side along the wall while it
 * rounds the prop. On the edge itself the wish opens where the body is level with the prop's inner end; a
 * feeler's length off the edge it opened sooner, on the side it came from, and the straight way from the
 * rider took it back along that side (MEASURED, the same file: the riders far round the ring). MEASURED before it
 * (tests/sim/boss/flee-prop-by-wall.test.ts, red first; the lords' builder's real ride of LA5.7): two
 * strides round the prop its stride had left the wall, its wish was the straight way from the rider, which
 * did not meet the prop; the turn was let go, the straight way led back to the wall and the wall's ride
 * back to the prop, for ever. To undo: `shut` below false.
 */
export function fleeStep(ring: Ring, bodyR: number, rider: Vec, from: Flight, stride: number, footing: Footing | null = null): Flight {
  const away = angleTo(rider, from, from.head);
  let u = unitOf(away);
  let turn = from.turn;
  const out = dist(from, ring);
  const bounds = footing === null ? null : footing.bounds;
  let wall = false;
  // The wall this stride would carry it into, by its unit way outward (nx, ny), and how hard its way
  // from the rider presses on it. The ring's wall; on a walled map a wall of the map too, where it presses
  // on that one harder.
  let nx = 0;
  let ny = 0;
  let outward = 0;
  if (out > 0) {
    const rx = (from.x - ring.x) / out;
    const ry = (from.y - ring.y) / out;
    const press = u.x * rx + u.y * ry;
    if (out + press * stride > ring.r - bodyR) {
      wall = true;
      nx = rx;
      ny = ry;
      outward = press;
    }
  }
  if (bounds !== null) {
    const pressed = (wx: number, wy: number, gap: number): void => {
      const press = u.x * wx + u.y * wy;
      if (press * stride > gap && (!wall || press > outward)) {
        wall = true;
        nx = wx;
        ny = wy;
        outward = press;
      }
    };
    if (bounds.x1 !== null) pressed(1, 0, bounds.x1 - bodyR - from.x);
    if (bounds.x0 !== null) pressed(-1, 0, from.x - bounds.x0 - bodyR);
    if (bounds.y1 !== null) pressed(0, 1, bounds.y1 - bodyR - from.y);
    if (bounds.y0 !== null) pressed(0, -1, from.y - bounds.y0 - bodyR);
  }
  // Round a prop the wall shut (see the PICK of the note above): it rode along a wall, the wall turned it
  // about at a prop (roundSolids, `turned`) and it keeps that turn. Its stride has left the wall, and its
  // wish is still the ride along the wall, the side it kept: along the wall nearest it.
  const shut = !wall && footing !== null && from.wall && from.round !== undefined && from.round.turned && from.round.turn !== 0 && out > 0;
  if (shut) {
    wall = true;
    nx = (from.x - ring.x) / out;
    ny = (from.y - ring.y) / out;
    if (bounds !== null) {
      let least = ring.r - bodyR - out;
      const nearer = (wx: number, wy: number, gap: number): void => {
        if (gap < least) {
          least = gap;
          nx = wx;
          ny = wy;
        }
      };
      if (bounds.x1 !== null) nearer(1, 0, bounds.x1 - bodyR - from.x);
      if (bounds.x0 !== null) nearer(-1, 0, from.x - bounds.x0 - bodyR);
      if (bounds.y1 !== null) nearer(0, 1, bounds.y1 - bodyR - from.y);
      if (bounds.y0 !== null) nearer(0, -1, from.y - bounds.y0 - bodyR);
    }
    u = { x: -ny * turn, y: nx * turn };
  } else if (wall) {
    // Along the wall: the step at right angles to the wall's way outward.
    const lean = u.y * nx - u.x * ny;
    if (from.wall) {
      if (-lean * turn > outward) turn = -turn;
    } else if (lean !== 0) {
      turn = lean > 0 ? 1 : -1;
    }
    u = { x: -ny * turn, y: nx * turn };
    if (bounds !== null) {
      // The corner of two walls (a map's wall and the ring's, or two of the map's): where the stride along
      // the one runs into the next it rides on along that one, the same way round.
      const next = (wx: number, wy: number, gap: number): boolean => {
        if ((wx === nx && wy === ny) || (u.x * wx + u.y * wy) * stride <= gap) return false;
        u = { x: -wy * turn, y: wx * turn };
        return true;
      };
      const along = { x: u.x, y: u.y };
      const turnedOn =
        (bounds.x1 !== null && next(1, 0, bounds.x1 - bodyR - from.x)) ||
        (bounds.x0 !== null && next(-1, 0, from.x - bounds.x0 - bodyR)) ||
        (bounds.y1 !== null && next(0, 1, bounds.y1 - bodyR - from.y)) ||
        (bounds.y0 !== null && next(0, -1, from.y - bounds.y0 - bodyR));
      if (!turnedOn && out > 0) {
        const rx = (from.x - ring.x) / out;
        const ry = (from.y - ring.y) / out;
        if ((rx !== nx || ry !== ny) && out + (along.x * rx + along.y * ry) * stride > ring.r - bodyR) u = { x: -ry * turn, y: rx * turn };
      }
    }
  }
  let x = from.x + u.x * stride;
  let y = from.y + u.y * stride;
  // It stays inside the ring wall (holdInRing).
  const far = dist({ x, y }, ring);
  const most = ring.r - bodyR;
  if (far > most && far > 0) {
    x = ring.x + ((x - ring.x) / far) * most;
    y = ring.y + ((y - ring.y) / far) * most;
  }
  if (bounds !== null) {
    const held = inBounds(bounds, bodyR, { x, y });
    x = held.x;
    y = held.y;
  }
  const plain: Flight = { x: x + 0, y: y + 0, head: angleTo({ x: 0, y: 0 }, u, from.head) + 0, turn, wall };
  if (footing === null) return plain;
  // Among the solid props (roundSolids): the stride above is the way it wishes; a prop felt on that way is
  // rounded, and the turn it keeps round it rides with the flight. It has no goal: the prop is behind it
  // when the way it wishes no longer meets it within the feelers' length.
  const round: Round = from.round ? { of: from.round.of, turn: from.round.turn, turned: from.round.turned } : noRound();
  const at = roundSolids(footing, ring, bodyR, from, plain, footing.aheadL, round, shut);
  if (at === plain) return { x: plain.x, y: plain.y, head: plain.head, turn, wall, round };
  return { x: at.x + 0, y: at.y + 0, head: angleTo(from, at, plain.head) + 0, turn, wall, round };
}

/** The Runner, on the frame's hand. */
/** One stride toward a place, no farther than the place. Gives true when the body stands on it. */
export function stepToward(body: Enemy, to: Vec, stride: number): boolean {
  const away = dist(body.pos, to);
  if (away <= stride || away <= 0) {
    body.pos.x = to.x;
    body.pos.y = to.y;
    return true;
  }
  body.pos.x += ((to.x - body.pos.x) / away) * stride;
  body.pos.y += ((to.y - body.pos.y) / away) * stride;
  return false;
}

// ---------------------------------------------------------------------------------------------------
// The solid props and a role's ground body
//
// GAME-PLAN-systems.md l.449 and LR71 (LEAD-RULINGS.md l.97): the props "stop bodies (the knight, ground
// enemies, bosses)"; they stay when a ring forms. ENEMIES-behaviours.md l.25: a ground body "walks straight
// if clear, and otherwise keeps the nearer free side of a solid object until the goal opens. If both sides
// are equally clear, keep the side picked on arrival". BALANCE-feel.md l.331: "lightweight local avoidance
// (tangent slide plus two forward feeler rays at 1.2 L ahead, steering toward the clearer side)".
// ENEMIES-bosses.md l.154: "A travelling body stops with its front edge at the first solid thing on its
// lane." A role's ground body moves by the helpers below; a flier's (the Skylord's) asks none of them.
// The reckoning is the frame's own for a boss that walks at the rider (index.ts, wayRound and walk), written
// again here for a body that flees, keeps off or rides to a place: that one is the frame's, inside its file.

/** No measure of the game: the rounding two bodies that touch may differ by (as the frame's own EDGE). */
const EDGE = 1 / (1 << 30);

/** True where two places are one, to the rounding two bodies that touch may differ by. */
export function samePlace(a: Vec, b: Vec): boolean {
  return dist(a, b) <= EDGE;
}

/** No measure of the game: how many times a place is put clear of a solid and back inside the wall (freeSpot). */
const FREE_TRIES = 8;

/**
 * What a role's ground body steers by: the solids that stand now, the legal ground of a walled map, and the
 * feelers of the plan (l.331).
 */
export interface Footing {
  solids: readonly Solid[];
  /**
   * The edges of the legal ground on a walled map (contract 3, S3: state.field.bounds, the field's to
   * write; BALANCE-feel.md l.304 to l.306, the Courtyard's walls and the Bridge's two); null on an open field.
   */
  bounds: Bounds | null;
  /** `ground_enemy_feeler_ahead_L`. */
  aheadL: number;
  /** `ground_enemy_feeler_rays`. */
  rays: number;
}

/**
 * The turn a body keeps round a solid, in its role's bag: the solid's id (-1: none), the turn along its
 * edge (1 or -1; 0: none kept), and whether the ring's wall has turned it about once at that solid.
 */
export type Round = { of: number; turn: number; turned: boolean };

export function noRound(): Round {
  return { of: -1, turn: 0, turned: false };
}

/** True for a solid that is the map's own edge: a wall or a gate (the contract's classes, types.ts SolidClass). */
function ofMapEdge(s: Solid): boolean {
  return s.class === 'wall' || s.class === 'gate';
}

/**
 * The solids a role's ground body goes round, is put clear of and ends a lane on: those that stand, less the
 * map's own edge. The contract's walls' seam (README.md, Dec 3, 2026, 10:57 PM MT): on a walled map the field
 * lays each edge of state.field.bounds as a solid of class `wall` too (a `gate` in its line, later), and "A
 * reader holds a body by the solid or by the bounds, never by both." A role's body is held by the bounds
 * (inBounds, the strides' walls, toSolid), so it reads no wall as a solid. MEASURED with both
 * (tests/sim/boss/role-map-walls.test.ts, red first): every ground role's ride parted from its ride on the
 * bounds alone. The list itself comes back where it holds no edge, so an open field makes nothing.
 */
function standing(solids: readonly Solid[]): readonly Solid[] {
  for (let i = 0; i < solids.length; i++) if (ofMapEdge(solids[i]!)) return solids.filter((s) => !ofMapEdge(s));
  return solids;
}

/**
 * The footing of this tick: the solids that stand (solidsOf: a cleared prop is left out; the map's own walls
 * are left out, `standing`), the map's walls where the field wrote them as bounds, and the plan's feelers.
 */
export function footingOf(state: State): Footing {
  return {
    solids: standing(solidsOf(state)),
    bounds: state.field.bounds ?? null,
    aheadL: proseNumber('ground_enemy_feeler_ahead_L'),
    rays: proseNumber('ground_enemy_feeler_rays'),
  };
}

/** A footing with nothing on it: no solid and no wall of a map. A body on it moves as on bare ground. */
function bare(g: Footing): boolean {
  return g.solids.length === 0 && g.bounds === null;
}

/**
 * A body of radius `r` held inside a map's walls: the place itself where its edge is through none, else
 * the nearest place where it touches the wall. Each wall is straight, so the way along it is kept.
 */
export function inBounds(bounds: Bounds | null, r: number, at: Vec): Vec {
  if (bounds === null) return at;
  let x = at.x;
  let y = at.y;
  if (bounds.x0 !== null && x < bounds.x0 + r) x = bounds.x0 + r;
  if (bounds.x1 !== null && x > bounds.x1 - r) x = bounds.x1 - r;
  if (bounds.y0 !== null && y < bounds.y0 + r) y = bounds.y0 + r;
  if (bounds.y1 !== null && y > bounds.y1 - r) y = bounds.y1 - r;
  return x === at.x && y === at.y ? at : { x, y };
}

/** Held inside the ring's wall, and then inside the map's walls (the ring's middle stands between them). */
function heldIn(g: Footing, ring: Ring | null, r: number, at: Vec): Vec {
  let p = at;
  if (ring !== null) {
    const out = hypot(at.x - ring.x, at.y - ring.y);
    const most = ring.r - r;
    if (out > most && out > 0) p = { x: ring.x + ((at.x - ring.x) / out) * most, y: ring.y + ((at.y - ring.y) / out) * most };
  }
  return inBounds(g.bounds, r, p);
}

/**
 * The body is held on the ground it may stand on: inside the ring's wall (holdInRing) and inside the map's
 * walls. A net under a move of a role's own (a travelling body's place on its lane, a leap's): the strides
 * of this file hold it themselves.
 */
export function holdOnGround(g: Footing, ring: Ring, body: Enemy): void {
  holdInRing(ring, body);
  const at = inBounds(g.bounds, body.radius, body.pos);
  if (at !== body.pos) {
    body.pos.x = at.x;
    body.pos.y = at.y;
  }
}

/**
 * The way a ground body takes on a stride (ENEMIES-behaviours.md l.25; BALANCE-feel.md l.331): the straight
 * way (ux, uy) where nothing is felt over `feelL`, else the way along the edge of the solid felt first, on
 * its nearer free side. The side is kept as the turn round that solid until the goal opens: until the body,
 * swept straight for `openL`, no longer meets that solid.
 * PICK (l.331 gives the feelers' length and their count and no more): as the frame's own for a boss that
 * walks (index.ts, wayRound): the feelers leave the body's two sides, level with the straight way, and the
 * body itself is felt for over the same length; the nearer free side is the side of the straight way the
 * solid's middle does not lie on. With its middle on the way itself the side is the one of the turn it last
 * kept, and with none kept the way's left. To undo: answer (ux, uy).
 */
function steer(g: Footing, r: number, from: Vec, ux: number, uy: number, feelL: number, openL: number, round: Round): Vec {
  const solids = g.solids;
  if (round.turn !== 0) {
    const kept = solids.find((s) => s.id === round.of);
    if (kept !== undefined && firstHit([kept], from.x, from.y, from.x + ux * openL, from.y + uy * openL, r - EDGE) !== null) {
      const n = solidNormal(kept.shape, from.x, from.y);
      return { x: (0 - n.y) * round.turn, y: n.x * round.turn };
    }
    round.turn = 0;
    round.of = -1;
    round.turned = false;
  }
  let near = firstHit(solids, from.x, from.y, from.x + ux * feelL, from.y + uy * feelL, r - EDGE);
  for (let i = 0; i < g.rays; i++) {
    const off = g.rays > 1 ? r * ((2 * i) / (g.rays - 1) - 1) : 0;
    const x0 = from.x - uy * off;
    const y0 = from.y + ux * off;
    const hit = firstHit(solids, x0, y0, x0 + ux * feelL, y0 + uy * feelL);
    if (hit !== null && (near === null || hit.t < near.t)) near = hit;
  }
  if (near === null) return { x: ux, y: uy };
  const met = near.solid;
  // Which side of the straight way the solid's middle lies on: over 0 the side +1.
  const mid = (met.shape.y - from.y) * ux - (met.shape.x - from.x) * uy;
  const side = mid < 0 ? 1 : mid > 0 ? -1 : 1;
  const out = solidNormal(met.shape, from.x, from.y);
  const lateral = (out.x * ux + out.y * uy) * side;
  // A way along the solid's own edge (the body on the edge, its goal on the same edge) has no nearer side:
  // within the rounding of two unit ways it is the way's own. MEASURED before it
  // (tests/sim/boss/runner-gap-hunt.test.ts, THE WEDGE, red first): there the sign of a sum of rounding
  // chose the side anew on each stride, and a Runner a third of a length from its gate stepped to and fro.
  const along = Math.abs(lateral) <= EDGE;
  round.of = met.id;
  round.turned = false;
  round.turn = (!along && lateral > 0) || (along && out.x * uy - out.y * ux >= 0) ? 1 : -1;
  return { x: (0 - out.y) * round.turn, y: out.x * round.turn };
}

/**
 * A stride of a ground body among the solid props: the body of radius `r` stood at `from` and its role
 * wishes it at `to`; the answer is where it stands. With no solid felt on its way and `to` free the answer
 * is `to` itself, bit for bit, so a body that meets nothing moves as it did. Else it takes the stride's
 * length along the way of `steer`, slid past the solid it would enter (the contract's moveRound) and held
 * inside the ring's wall and the map's walls. `openL` is how far the straight way is swept for the goal's opening: the way left
 * to a goal, the feelers' length for a body with none.
 * In the corner of a solid and a wall (the ring's or the map's) the wall may put it back into the solid: it
 * then stands where it stood. Where a wall holds it on a stride round a solid that side is shut: it turns to the
 * solid's other side, once for that solid (the frame's own rule for a boss that walks, index.ts, walk).
 * `hug` (left out: as it was, bit for bit): while it keeps a turn round a solid, the stride's end is drawn
 * in to that solid's own edge and the stride keeps its length, so it goes along the edge itself and not a
 * feeler's length off it. MEASURED (tests/sim/boss/runner-gate-prop.test.ts, THE FINE SWEEP): a body a
 * feeler's length off a long prop was held by the ring's wall on the prop's OPEN side, where the room is
 * wider than the body and narrower than the body and the feeler, took the side for shut, turned about,
 * and stood for ever in the dead end on the far side. A body on the edge itself is held by the wall only
 * where the room is less than its own width. The Runner's ride for its gate asks it (runner.ts).
 */
export function roundSolids(g: Footing, ring: Ring | null, r: number, from: Vec, to: Vec, openL: number, round: Round, hug = false): Vec {
  const solids = g.solids;
  if (bare(g)) return to;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const stride = hypot(dx, dy);
  if (!(stride > 0)) return to;
  const ux = dx / stride;
  const uy = dy / stride;
  const way = steer(g, r, from, ux, uy, Math.min(g.aheadL, openL), openL, round);
  const straight = way.x === ux && way.y === uy;
  if (straight && placeFree(solids, to.x, to.y, r)) {
    // Nothing felt: the role's own stride, held inside a map's wall where it would pass one (the way along
    // the wall is kept: the tangent slide of l.331).
    const held = inBounds(g.bounds, r, to);
    if (held === to || placeFree(solids, held.x, held.y, r, -EDGE)) return held;
  }
  let wx = way.x * stride;
  let wy = way.y * stride;
  if (hug && !straight && round.turn !== 0) {
    // Along the solid's own edge: the stride's end is drawn in to the solid, and the stride keeps its length.
    const kept = solids.find((s) => s.id === round.of);
    const gap = kept === undefined ? 0 : solidGap(kept.shape, from.x + wx, from.y + wy, r);
    if (kept !== undefined && gap > 0) {
      const n = solidNormal(kept.shape, from.x + wx, from.y + wy);
      const px = wx - n.x * gap;
      const py = wy - n.y * gap;
      const length = hypot(px, py);
      if (length > 0) {
        wx = (px / length) * stride;
        wy = (py / length) * stride;
      }
    }
  }
  const slid = straight ? moveRound(solids, from.x, from.y, r, dx, dy) : moveRound(solids, from.x, from.y, r, wx, wy);
  let at = heldIn(g, ring, r, slid);
  const walled = at !== slid;
  if (!placeFree(solids, at.x, at.y, r, -EDGE)) at = { x: from.x, y: from.y };
  if (walled && round.turn !== 0 && !round.turned) {
    round.turn = -round.turn;
    round.turned = true;
  }
  return at;
}

/**
 * A place a ground body can stand on, as near the place asked as the solids let it: the place itself where
 * it is free, else put inside the map's walls, clear of the solid it lies in and back inside the ring's wall.
 * PICK (the plan names no rule for a goal that lies in a solid; l.449 lets no body stand there): the goal is
 * the nearest free place to it, found by the contract's push-out, so a body is at its goal when it stands
 * as near to it as a prop lets it. A goal beyond a map's wall is taken the same way: the nearest place inside.
 * Where the push-out runs out (a prop and a wall that leave the body no room between them) the place is
 * reckoned (`nearestFree`); and with `from`, the place a body stands on, a place that body cannot come to
 * is passed over for the nearest it can (`reachOf`). rideToward hands `from`.
 */
export function freeSpot(g: Footing, ring: Ring | null, r: number, at: Vec, from?: Vec): Vec {
  // `from`: where the body stands. With it, a place it cannot come to is no goal (`reachOf`).
  return freeSpotBy(g, ring, r, at, from === undefined ? null : reachOf(g, ring, r, from));
}

/** freeSpot with the word of the ground the body stands on reckoned already (`reachOf`; null: every place). */
function freeSpotBy(g: Footing, ring: Ring | null, r: number, at: Vec, reach: ((p: Vec) => boolean) | null): Vec {
  let p = inBounds(g.bounds, r, at);
  for (let i = 0; i < FREE_TRIES; i++) {
    if (placeFree(g.solids, p.x, p.y, r, i === 0 ? 0 : -EDGE)) {
      if (reach === null || reach(p)) return p;
      break;
    }
    p = heldIn(g, ring, r, moveRound(g.solids, p.x, p.y, r, 0, 0));
  }
  // The push-out ran out between a solid and a wall that leave the body no room where it was put, or it
  // gave a place the body cannot come to: the place is found.
  return nearestFree(g, ring, r, at, reach) ?? p;
}

/** A circle of the ground's edges, as a body's middle meets it: a solid's round edge grown by the body, or the ring's wall drawn in by it. */
interface EdgeCircle {
  x: number;
  y: number;
  r: number;
}

/** A straight edge of the ground, as a body's middle meets it: a point on it and its unit way. */
interface EdgeLine {
  x: number;
  y: number;
  ux: number;
  uy: number;
}

/** The edges of one thing: its circles and its lines. */
interface Edges {
  circles: EdgeCircle[];
  lines: EdgeLine[];
}

/** No measure of the game: how near an edge a reckoned meeting of two edges is taken to lie on it (nearestFree, reachOf). */
const ON_EDGE = 1 / (1 << 20);

/** The edge of a solid grown by a body's radius: a circle, or a capsule's two round ends (whole circles) and its two straight sides (whole lines). */
function grown(shape: SolidShape, r: number): Edges {
  const reach = shape.r + r;
  const half = shape.kind === 'capsule' ? hypot(shape.hx, shape.hy) : 0;
  if (shape.kind !== 'capsule' || !(half > 0)) return { circles: [{ x: shape.x, y: shape.y, r: reach }], lines: [] };
  const ux = shape.hx / half;
  const uy = shape.hy / half;
  return {
    circles: [
      { x: shape.x - shape.hx, y: shape.y - shape.hy, r: reach },
      { x: shape.x + shape.hx, y: shape.y + shape.hy, r: reach },
    ],
    lines: [
      { x: shape.x - uy * reach, y: shape.y + ux * reach, ux, uy },
      { x: shape.x + uy * reach, y: shape.y - ux * reach, ux, uy },
    ],
  };
}

/** The edge of the ground a ring and a map's walls leave a body's middle: the ring's wall drawn in by `r`, each wall's line drawn in by `r`. */
function ground(g: Footing, ring: Ring | null, r: number): Edges {
  const b = g.bounds;
  const out: Edges = { circles: [], lines: [] };
  if (ring !== null) out.circles.push({ x: ring.x, y: ring.y, r: ring.r - r });
  if (b !== null) {
    const x = ring === null ? 0 : ring.x;
    const y = ring === null ? 0 : ring.y;
    if (b.x0 !== null) out.lines.push({ x: b.x0 + r, y, ux: 0, uy: 1 });
    if (b.x1 !== null) out.lines.push({ x: b.x1 - r, y, ux: 0, uy: 1 });
    if (b.y0 !== null) out.lines.push({ x, y: b.y0 + r, ux: 1, uy: 0 });
    if (b.y1 !== null) out.lines.push({ x, y: b.y1 - r, ux: 1, uy: 0 });
  }
  return out;
}

/** Where two circles meet: told to `ask`, a place a time. */
function circlesMeet(a: EdgeCircle, c: EdgeCircle, ask: (x: number, y: number) => void): void {
  const dx = c.x - a.x;
  const dy = c.y - a.y;
  const d = hypot(dx, dy);
  if (!(d > 0) || d > a.r + c.r + EDGE) return;
  const along = (d * d + a.r * a.r - c.r * c.r) / (d + d);
  const up2 = a.r * a.r - along * along;
  if (up2 < 0 - EDGE) return;
  const up = Math.sqrt(Math.max(0, up2));
  const mx = a.x + (dx / d) * along;
  const my = a.y + (dy / d) * along;
  ask(mx - (dy / d) * up, my + (dx / d) * up);
  ask(mx + (dy / d) * up, my - (dx / d) * up);
}

/** Where a circle meets a line. */
function circleMeetsLine(c: EdgeCircle, l: EdgeLine, ask: (x: number, y: number) => void): void {
  const t = (c.x - l.x) * l.ux + (c.y - l.y) * l.uy;
  const fx = l.x + l.ux * t;
  const fy = l.y + l.uy * t;
  const off = hypot(c.x - fx, c.y - fy);
  const up2 = c.r * c.r - off * off;
  if (up2 < 0 - EDGE) return;
  const up = Math.sqrt(Math.max(0, up2));
  ask(fx - l.ux * up, fy - l.uy * up);
  ask(fx + l.ux * up, fy + l.uy * up);
}

/** Where two lines meet. */
function linesMeet(a: EdgeLine, c: EdgeLine, ask: (x: number, y: number) => void): void {
  const cross = a.ux * c.uy - a.uy * c.ux;
  if (cross === 0) return;
  const t = ((c.x - a.x) * c.uy - (c.y - a.y) * c.ux) / cross;
  ask(a.x + a.ux * t, a.y + a.uy * t);
}

/** Every meeting of the edges of one thing with the edges of another. */
function edgesMeet(a: Edges, c: Edges, ask: (x: number, y: number) => void): void {
  for (const p of a.circles) for (const q of c.circles) circlesMeet(p, q, ask);
  for (const p of a.circles) for (const l of c.lines) circleMeetsLine(p, l, ask);
  for (const p of c.circles) for (const l of a.lines) circleMeetsLine(p, l, ask);
  for (const l of a.lines) for (const m of c.lines) linesMeet(l, m, ask);
}

/** Is a body's middle inside the ring's wall and the map's walls here, by `slack` or less beyond. */
function onGround(g: Footing, ring: Ring | null, r: number, p: Vec, slack: number): boolean {
  const b = g.bounds;
  if (ring !== null && hypot(p.x - ring.x, p.y - ring.y) > ring.r - r + slack) return false;
  if (b !== null) {
    if (b.x0 !== null && p.x < b.x0 + r - slack) return false;
    if (b.x1 !== null && p.x > b.x1 - r + slack) return false;
    if (b.y0 !== null && p.y < b.y0 + r - slack) return false;
    if (b.y1 !== null && p.y > b.y1 - r + slack) return false;
  }
  return true;
}

/** The solids that shape a ring's ground: those that reach into the ring (all of them where there is no ring). */
function inRing(g: Footing, ring: Ring | null): readonly Solid[] {
  return ring === null ? g.solids : g.solids.filter((s) => solidGap(s.shape, ring.x, ring.y, ring.r) < 0);
}

/**
 * Which places of a ring's ground a body that stands on `from` can come to: a word that says of a free
 * place whether it lies on the same piece of ground as `from`; null where the ground is of one piece (and
 * where there is no ring: the ground is then not shut in).
 * A ring's ground is a rounded piece (the ring drawn in, inside the map's walls drawn in) less the solids
 * grown by the body, and no two solids of a field stand nearer than prop_min_gap_L, wider than any body
 * (BALANCE-feel.md l.324): so a piece of ground is cut off by ONE solid and the ground's own edge, never
 * by two solids together. A solid cuts a piece off where it covers the ground's edge on two stretches or
 * more (a long prop along the ring's wall, each end nearer the wall than the body is wide, its middle
 * not: the room over its middle is shut on both sides). Seen from a place within the solid, every way out
 * to the ground's edge either ends on ground or under the solid; the ways that end under it part the
 * others into runs, and two places lie on one piece where their ways lie in one run.
 * PICK (ENEMIES-bosses.md l.542 "it steers round it along the wall" gives a blocked way a way round, and
 * BALANCE-feel.md l.324 "guaranteeing no dead-end pockets" is said of two props and of a prop and a
 * map's wall, not of a prop and a ring's wall, kit/addenda/007, rule 2): a place the body cannot come to
 * is no place for it to ride for. MEASURED in the sweep of tests/sim/boss/runner-gate-prop.test.ts: a
 * long prop along the wall before the gate leaves room over its middle that is nearer the gate than any
 * place beside it, and a Runner that rode for it stood beside the prop for ever. To undo: answer null.
 */
function reachOf(g: Footing, ring: Ring | null, r: number, from: Vec): ((p: Vec) => boolean) | null {
  if (ring === null || !(ring.r - r > 0)) return null;
  const edge = ground(g, ring, r);
  const cuts: { x: number; y: number; ends: number[]; run: number[]; shape: SolidShape }[] = [];
  for (const s of inRing(g, ring)) {
    const shape = s.shape;
    // Where the solid's grown edge crosses the ground's edge.
    const met: Vec[] = [];
    edgesMeet(edge, grown(shape, r), (x, y) => {
      const p = { x, y };
      const gap = solidGap(shape, x, y, r);
      if (gap > ON_EDGE || gap < 0 - ON_EDGE || !onGround(g, ring, r, p, ON_EDGE)) return;
      if (!met.some((q) => hypot(q.x - x, q.y - y) <= ON_EDGE)) met.push(p);
    });
    // Two stretches covered or more have four crossings or more.
    if (met.length < 4) continue;
    // A place within the solid and within the ground: the middle of the crossings (both are rounded).
    let cx = 0;
    let cy = 0;
    for (const p of met) {
      cx += p.x / met.length;
      cy += p.y / met.length;
    }
    const ends = met.map((p) => atan2(p.y - cy, p.x - cx)).sort((a, b) => a - b);
    // Each stretch between two crossings, by its middle way: covered (-1) or ground; the runs of ground
    // are numbered, and the last stretch and the first are one run where both are ground.
    const run: number[] = [];
    let count = 0;
    for (let i = 0; i < ends.length; i++) {
      const next = i + 1 < ends.length ? ends[i + 1]! : ends[0]! + TAU;
      const mid = (ends[i]! + next) / 2;
      const out = outTo(g, ring, r, cx, cy, cos(mid), sin(mid));
      const covered = solidGap(shape, out.x, out.y, r) < 0;
      if (covered) run.push(-1);
      else {
        if (i === 0 || run[i - 1] === -1) count += 1;
        run.push(count);
      }
    }
    const last = run.length - 1;
    if (run[0] !== -1 && run[last] !== -1 && run[0] !== run[last]) {
      const was = run[last]!;
      for (let i = 0; i < run.length; i++) if (run[i] === was) run[i] = run[0]!;
    }
    if (new Set(run.filter((k) => k !== -1)).size < 2) continue;
    cuts.push({ x: cx, y: cy, ends, run, shape });
  }
  if (cuts.length === 0) return null;
  // The run a place lies in, seen from a cut's middle: a place on a crossing itself is of the ground beside it.
  const runOf = (cut: (typeof cuts)[number], p: Vec): number => {
    const a = atan2(p.y - cut.y, p.x - cut.x);
    const n = cut.ends.length;
    let found = -1;
    for (let i = 0; i < n; i++) {
      const lo = cut.ends[i]!;
      const hi = i + 1 < n ? cut.ends[i + 1]! : cut.ends[0]! + TAU;
      for (const turn of [a, a + TAU]) {
        if (turn >= lo - ON_EDGE && turn <= hi + ON_EDGE && cut.run[i] !== -1) found = cut.run[i]!;
      }
    }
    return found;
  };
  const stood = cuts.map((cut) => runOf(cut, from));
  return (p) => cuts.every((cut, i) => stood[i] === -1 || runOf(cut, p) === stood[i]);
}

/** Where the way (ux, uy) from a place of the ground leaves it: at the ring's wall drawn in by `r`, or at a map's wall before it. */
function outTo(g: Footing, ring: Ring, r: number, x: number, y: number, ux: number, uy: number): Vec {
  const b = g.bounds;
  const most = ring.r - r;
  const ox = x - ring.x;
  const oy = y - ring.y;
  const half = ox * ux + oy * uy;
  let t = Math.sqrt(Math.max(0, half * half - (ox * ox + oy * oy - most * most))) - half;
  if (b !== null) {
    if (b.x0 !== null && ux < 0) t = Math.min(t, (b.x0 + r - x) / ux);
    if (b.x1 !== null && ux > 0) t = Math.min(t, (b.x1 - r - x) / ux);
    if (b.y0 !== null && uy < 0) t = Math.min(t, (b.y0 + r - y) / uy);
    if (b.y1 !== null && uy > 0) t = Math.min(t, (b.y1 - r - y) / uy);
  }
  return { x: x + ux * t, y: y + uy * t };
}

/**
 * The nearest free place to a place, FOUND: the nearest place to `at` at which a body of radius `r` stands
 * inside the ring's wall and the map's walls and clear of every solid (and, with `reach`, that the body
 * can come to); null where the ground holds none.
 * The ground a body's middle may stand on is the ring drawn in by `r`, inside the map's walls drawn in by
 * `r`, less every solid grown by `r`: its edge is made of arcs and straight lines. The nearest place of
 * such a ground to a place outside it is on that edge: at the foot of the place on one arc or line, or
 * where two of them meet. So every foot and every meeting is reckoned, each is asked whether a body stands
 * free on it, and the nearest that is free is the answer: a place is missed by no count of tries. A line
 * is reckoned whole and a capsule's round ends as whole circles: what that adds is a place of the ground
 * or it is not, and the nearest free place is among them either way.
 * PICK (ENEMIES-bosses.md l.542 "If its way to the gate is blocked by a solid block, it steers round it
 * along the wall", l.543 "it rides through the gate and is gone"; kit/addenda/007, rule 2, lets a prop
 * stand way_out_clear_L from a ring's wall, less than a Runner is wide, and rule 8 leaves "whether one of
 * its two gates may face a prop" unruled): a body that rides for a place no body can stand on is at it
 * when it stands on the nearest free place to it, as the PICK of freeSpot says, and that place is found
 * and not tried: MEASURED on LA6.5, seed 3 (the weapons' builder, Dec 4, 2026, 9:09 AM MT), eight
 * push-outs ran out between a prop and the ring's wall, the place given was free of neither, and the
 * Runner stood beside the prop for ever. Where the push-out finds a free place the body can come to, it
 * stands as it stood, so no ride that came through changes by a bit. To undo: answer null.
 */
function nearestFree(g: Footing, ring: Ring | null, r: number, at: Vec, reach: ((p: Vec) => boolean) | null): Vec | null {
  if (ring !== null && !(ring.r - r >= 0)) return null;
  const solids = inRing(g, ring);
  let best: Vec | null = null;
  let least = Infinity;
  const ask = (x: number, y: number): void => {
    // A meeting reckoned a hair beyond a wall is drawn back inside it.
    const p = heldIn(g, ring, r, { x, y });
    const d = hypot(p.x - at.x, p.y - at.y);
    if (d < least && onGround(g, ring, r, p, EDGE) && placeFree(solids, p.x, p.y, r, -EDGE) && (reach === null || reach(p))) {
      best = p;
      least = d;
    }
  };
  // The place itself, and its foot on each edge.
  ask(at.x, at.y);
  const edge = ground(g, ring, r);
  for (const c of edge.circles) {
    const out = hypot(at.x - c.x, at.y - c.y);
    if (out > 0) ask(c.x + ((at.x - c.x) / out) * c.r, c.y + ((at.y - c.y) / out) * c.r);
  }
  for (const l of edge.lines) {
    const t = (at.x - l.x) * l.ux + (at.y - l.y) * l.uy;
    ask(l.x + l.ux * t, l.y + l.uy * t);
  }
  const all: Edges[] = [edge];
  for (const s of solids) {
    const gap = solidGap(s.shape, at.x, at.y, r);
    const n = solidNormal(s.shape, at.x, at.y);
    ask(at.x - n.x * gap, at.y - n.y * gap);
    all.push(grown(s.shape, r));
  }
  // Every meeting of two edges: of the ground's own, of the ground's and a solid's, of two solids'.
  linesOf(edge, ask);
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) edgesMeet(all[i]!, all[j]!, ask);
  return best;
}

/** Every meeting of the edges of one thing among themselves (a map's corner, a wall and the ring's wall). */
function linesOf(e: Edges, ask: (x: number, y: number) => void): void {
  for (const c of e.circles) for (const l of e.lines) circleMeetsLine(c, l, ask);
  for (let i = 0; i < e.lines.length; i++) for (let j = i + 1; j < e.lines.length; j++) linesMeet(e.lines[i]!, e.lines[j]!, ask);
}

/**
 * The place a ride for `to` ends on (`rideToward` heads for this and no other): `to` itself on a ground
 * with no solid and no wall of a map, else the nearest place to it a body of radius `r` can stand on and,
 * with `from` (where the body stands), can come to (`freeSpot`). One reckoning for the ride and for
 * whoever must know beforehand where the ride ends (the ring's lock, the boss agent's).
 */
export function rideGoal(g: Footing, ring: Ring | null, r: number, to: Vec, from?: Vec): Vec {
  return bare(g) ? to : freeSpot(g, ring, r, to, from);
}

/**
 * One stride of a ground body toward a place, round the solid props in its way; no farther than the place.
 * Gives true when the body stands on it: on the nearest free place to it (freeSpot). On bare ground (no
 * solid, no wall of a map) it is stepToward, bit for bit. `hug`: round a solid it keeps to the solid's own
 * edge (roundSolids); left out, it rides as it rode.
 * It keeps to the piece of ground it stands on (`reachOf`): a stride that would end on another piece is
 * not taken, and that side of the solid it rounds is shut, as where a wall holds it (roundSolids). Its goal
 * lies on its own piece, so such a stride leads away from it. MEASURED before it
 * (tests/sim/boss/runner-gap-hunt.test.ts, ABOUT THE GATE, red first): between a long prop and the ring's
 * wall, where the room is the body's own width to within the rounding of a stride, the Runner on the
 * prop's edge was let through by the stride and was then, by the reckoning of the ground, in a room no way
 * leads out of: it was through its gate at the far end of that room, beside the gate's own place.
 */
export function rideToward(g: Footing, ring: Ring | null, body: Enemy, to: Vec, stride: number, round: Round, hug = false): boolean {
  if (bare(g)) return stepToward(body, to, stride);
  const from = { x: body.pos.x, y: body.pos.y };
  const reach = reachOf(g, ring, body.radius, from);
  const goal = freeSpotBy(g, ring, body.radius, to, reach);
  const away = dist(from, goal);
  if (away <= stride || away <= 0) {
    // The last stride: it stands on the goal, put clear of a solid that touches the goal's own place.
    let at = placeFree(g.solids, goal.x, goal.y, body.radius) ? goal : heldIn(g, ring, body.radius, moveRound(g.solids, goal.x, goal.y, body.radius, 0, 0));
    if (!placeFree(g.solids, at.x, at.y, body.radius, -EDGE)) at = from;
    body.pos.x = at.x;
    body.pos.y = at.y;
    return true;
  }
  const wished = { x: from.x + ((goal.x - from.x) / away) * stride, y: from.y + ((goal.y - from.y) / away) * stride };
  let at = roundSolids(g, ring, body.radius, from, wished, away, round, hug);
  if (reach !== null && !reach(at)) {
    // Off its own piece of ground: it stands, and turns to the solid's other side, once for that solid.
    at = from;
    if (round.turn !== 0 && !round.turned) {
      round.turn = -round.turn;
      round.turned = true;
    }
  }
  body.pos.x = at.x;
  body.pos.y = at.y;
  return false;
}

/**
 * How far a travelling body goes along its lane before a solid stops it (ENEMIES-bosses.md l.154: "A
 * travelling body stops with its front edge at the first solid thing on its lane"; l.449: the props stop
 * a boss's body): the lane's `length`, or less. `at` is the body's middle, (ux, uy) the lane's way, `frontL`
 * how far before its middle its front edge is, `r` its body.
 * PICK (l.154 names the front edge and no width of the body behind it): the lesser of two lengths: the
 * front edge's middle point up to the solid, and the body's own circle up to the solid, so that a prop
 * beside the lane's middle line that the body's side would enter stops it too. A prop in the lane's width
 * that the body passes clear of does not stop it. A map's wall stops it by the same two lengths.
 */
export function toSolid(g: Footing, at: Vec, ux: number, uy: number, frontL: number, r: number, length: number): number {
  if (bare(g) || !(length > 0)) return length;
  const solids = g.solids;
  let most = length;
  if (g.bounds !== null) {
    // A map's wall is a solid thing on the lane as a prop is (l.154; ENEMIES-behaviours.md l.246, a wall
    // ends a shot): the front edge stops at it, and so does the body's side where the lane runs along it.
    const b = g.bounds;
    const wall = (edge: number | null, from: number, u: number, inward: number): void => {
      if (edge === null || u * inward >= 0) return;
      most = Math.min(most, (edge - from) / u - frontL, (edge + inward * r - from) / u);
    };
    wall(b.x1, at.x, ux, -1);
    wall(b.x0, at.x, ux, 1);
    wall(b.y1, at.y, uy, -1);
    wall(b.y0, at.y, uy, 1);
    most = Math.max(0, most);
  }
  const fx = at.x + ux * frontL;
  const fy = at.y + uy * frontL;
  const edge = firstHit(solids, fx, fy, fx + ux * length, fy + uy * length);
  if (edge !== null) most = Math.min(most, edge.t * length);
  const hull = firstHit(solids, at.x, at.y, at.x + ux * length, at.y + uy * length, r - EDGE);
  if (hull !== null) most = Math.min(most, hull.t * length);
  return most;
}

/**
 * One tick of a body of the boss's: where it stood is kept, the role moves it, and its speed is what it
 * moved (as the frame's own loop does round its phases).
 */
export function stepBody(ctx: Ctx, body: Enemy, move: () => void): void {
  body.prev.x = body.pos.x;
  body.prev.y = body.pos.y;
  move();
  // Adding zero turns a minus zero into zero: the state is saved and hashed, and a minus zero does not
  // survive the save.
  body.pos.x += 0;
  body.pos.y += 0;
  body.vel.x = (body.pos.x - body.prev.x) * ctx.data.stepHz + 0;
  body.vel.y = (body.pos.y - body.prev.y) * ctx.data.stepHz + 0;
}

/** A lane's middle line as a role keeps it: its two ends and its length. */
export interface LaneLine { x0: number; y0: number; x1: number; y1: number; length: number }

/**
 * The part of a lane from `back` to `front` along it, as wide as the lane, cut at the lane's own two ends:
 * the card's rectangle, corners and all, as the contract's box (ENEMIES-bosses.md l.155, "a band as wide as
 * the lane"; GAME-PLAN-settings.md l.133, the hit tests "the card's shape"; types.ts, BoxShape: "a lane as
 * the plan draws it"). It is what hurts, what is told and what the way-out asks of a lane.
 * Until Dec 10, 2026 this was a STAND-IN, a capsule drawn in at both ends with its four corners short
 * (BUILD-36 1 (e); the lead's words of Dec 3, 2026, 5:25 and 5:27 PM MT), kept until every reader of a
 * hazard's shape took a box (tests/sim/integration/box-readers.test.ts; the keeper's row O783, the lead's
 * YES of Dec 10, 2026, 7:54 AM MT). A Bolt line is no lane and keeps its round ends: `boltOn`.
 * PICK (types.ts, BoxShape: a box whose half length is nought "has no normal, and so no way for its width
 * to lie", and is read as its middle point alone): a part with depth carries its half length along the
 * lane, as the mark's box does (`laneBox`), so that a whole lane as told is the mark's very box; a part
 * with no depth (a band on the tick its front stands on the lane's start) carries the lane's half width as
 * its half length and no width, the line across the lane, as the capsule before it did. To undo: the one
 * branch.
 */
export function bandOn(lane: LaneLine, wide: number, back: number, front: number): BoxShape {
  const ux = lane.length > 0 ? (lane.x1 - lane.x0) / lane.length : 1;
  const uy = lane.length > 0 ? (lane.y1 - lane.y0) / lane.length : 0;
  // Nothing of it behind the lane's start or beyond its end.
  const to = Math.min(Math.max(front, 0), lane.length);
  const from = Math.min(Math.max(back, 0), to);
  const half = wide / 2;
  // The lane's own far end where the part reaches it, so that the whole lane is the mark's very box.
  const ex = to === lane.length ? lane.x1 : lane.x0 + ux * to;
  const ey = to === lane.length ? lane.y1 : lane.y0 + uy * to;
  if (to > from) return shapeBox(lane.x0 + ux * from + 0, lane.y0 + uy * from + 0, ex + 0, ey + 0, half);
  const cx = ex;
  const cy = ey;
  return shapeBox(cx + uy * half + 0, cy - ux * half + 0, cx - uy * half + 0, cy + ux * half + 0, 0);
}

/**
 * The leading part of a travelling body on its lane: a band as wide as the lane and `deep` long whose front
 * stands `front` along the lane from its start (l.155; the card S1 gives its own depth). On the travel's
 * first ticks, while the front has gone less than `deep`, the band is cut at the lane's start: nothing of it
 * hurts behind the card's near end (BUILD-36; the lead's word of Dec 3, 2026, 5:25 PM MT: "the band is cut
 * at the lane's start ... its depth, its width and its place at the front are otherwise untouched").
 */
export function leadingBand(lane: LaneLine, wide: number, deep: number, front: number): BoxShape {
  return bandOn(lane, wide, front - deep, front);
}

/** A whole lane as it is told and as the way-out check asks it: the card's rectangle, end to end (the mark's own box, `laneBox`). */
export function laneTold(lane: LaneLine, wide: number): BoxShape {
  return bandOn(lane, wide, 0, lane.length);
}

/**
 * What a thing that rolls a lane hurts on a tick (the Sky-Lord's drum, LA4-scorched-wastes.md l.123: "rolling
 * drum travel pose along the attached 3.0 L lane"): the part it went through since the last tick, from `was`
 * to `is` along the lane, with half its width before and behind it as its body, and nothing of it behind
 * the lane's start or beyond its end. A lane's part: the box.
 */
export function rolledPart(lane: LaneLine, wide: number, was: number, is: number): BoxShape {
  return bandOn(lane, wide, was - wide / 2, is + wide / 2);
}

/**
 * The part of a Bolt line from `back` to `front` along it: the path the shot's disc sweeps
 * (GAME-PLAN-settings.md l.146: "A Bolt line's footprint is the path swept by the shot's disk"; l.154: "The
 * track's two ends are round, a half circle of the track's width"), a capsule as wide as the line that
 * reaches past neither end of the line (the lead's words of Dec 3, 2026, 5:25 and 5:27 PM MT: "drawn in at
 * both ends so it reaches past neither end of the card").
 * PICK (ENEMIES-bosses.md l.156 "a shot covers its whole line" names no shape of a part shorter than the
 * line is wide): where the part is at least as long as the line is wide the capsule lies along the line
 * with the line's half width as its radius, its two rims on the part's two ends; a shorter part lies
 * across the line with half its length as its radius.
 */
export function boltOn(lane: LaneLine, wide: number, back: number, front: number): Shape {
  const ux = lane.length > 0 ? (lane.x1 - lane.x0) / lane.length : 1;
  const uy = lane.length > 0 ? (lane.y1 - lane.y0) / lane.length : 0;
  // Nothing of it behind the line's start or beyond its end.
  const to = Math.min(Math.max(front, 0), lane.length);
  const from = Math.min(Math.max(back, 0), to);
  const deep = to - from;
  const fx = lane.x0 + ux * to;
  const fy = lane.y0 + uy * to;
  const half = wide / 2;
  if (deep >= wide) {
    // Along the line: the caps' rims are the part's front and back.
    return { kind: 'capsule', x0: fx - ux * (deep - half) + 0, y0: fy - uy * (deep - half) + 0, x1: fx - ux * half + 0, y1: fy - uy * half + 0, r: half };
  }
  const r = deep / 2;
  const cx = fx - ux * r;
  const cy = fy - uy * r;
  const side = Math.max(0, half - r);
  return { kind: 'capsule', x0: cx + uy * side + 0, y0: cy - ux * side + 0, x1: cx - uy * side + 0, y1: cy + ux * side + 0, r };
}

/** A whole Bolt line as it is told and as the way-out check asks it: `boltOn`, end to end. */
export function boltTold(lane: LaneLine, wide: number): Shape {
  return boltOn(lane, wide, 0, lane.length);
}

/**
 * The printed footprint of a shot that is one Bolt line: a bolt of the Marksman, a knife of the Runner (the
 * contract's Hazard.mark; the keeper's row O2442, found by the marks' painter, Dec 9, 2026). The plan names
 * each a Bolt line ("five Bolt lines", l.315; "three single Bolt lines", l.326; "ten Bolt lines", l.349; the
 * knives, "three Bolt lines in a fan", l.568), and a Bolt's track is shown whole from the first frame of the
 * tell with round ends (rulings/LR490.md, (12) 2). The word is the maker's (types.ts, DANGER_MARK_KINDS), and
 * the one the elites' shots and the Breaker's Venom Spray say (src/sim/enemies/elites/play.ts;
 * breaker-la4.ts): under it the scene lists the ground from the mark and over it the shot from the shape
 * that hurts (src/scenes/level/footprint.ts, GROUND_AND_SHOT), and the marks' painter rounds its ends. The
 * shape is the line as it is told, a thing of the mark's own: the hazard's shape is written anew on each
 * tick of its flight (flownPart, below). `from` is the tick it locks. A piece of a bent bolt says none: its
 * picture is the path of its pieces (types.ts, Hazard.pieceOf).
 */
export function boltMark(told: Shape, from: Tick): HazardMark {
  return { kind: 'boltLine', shape: { ...told }, from };
}

/**
 * What a shot that flies a Bolt line hurts on a tick: the part it went through since the last tick, from
 * `was` to `is` along the line, with half its width before and behind it as its body, and nothing of it
 * behind the line's start or beyond its end (`boltOn`).
 */
export function flownPart(lane: LaneLine, wide: number, was: number, is: number): Shape {
  return boltOn(lane, wide, was - wide / 2, is + wide / 2);
}

/**
 * The card's rectangle of a lane, for the paint: a box from the lane's start to its end, as wide as the
 * card (contract 3, H1; shapeBox). It rides in the hazard's mark; what is told of the lane is the same box
 * (`laneTold`) and what hurts is a part of it (`leadingBand`, `rolledPart`).
 */
export function laneBox(lane: LaneLine, wide: number): BoxShape {
  return shapeBox(lane.x0, lane.y0, lane.x1, lane.y1, wide / 2);
}

// A signature's beats, stands and ground are beat.ts's; their types are given on from here.
export type { Beat, BeatEnd, BeatMark, BeatNow, BeatSeams, Ground, Joint } from './beat';

// ---------------------------------------------------------------------------------------------------
// A boss's part

/**
 * A boss's part (the mapper's CONTRACT-3 ask B15): a body of the fight that the rider's weapons aim at and
 * hit and that is neither the boss nor a helper (the Warchief's planted standard, LA1 l.148). It is
 * `owner: 'boss'`, `targetable` while its role says so, never hurts by touch, never blocks riding, pays no
 * reward and has no place in any cap. Its bar is its `hp` over its `maxHp`, which its role writes. The
 * frame's `boss.damage` lowers its health by the hit and never removes it; its role reads what it lost.
 * Its form is the contract's word `'part'` (CONTRACT 3, B15; src/sim/contract/types.ts, EnemyForm: "a boss's
 * part that is a target and is neither the boss nor a helper ... A reader that sorts by form treats a part as
 * the boss's: aimed at and hit like the boss, drawn by its `body`"). So the weapons read it as a hard body,
 * as they read its boss (src/sim/weapons/frame.ts, `hardBody`), and no hold and no push moves it (`thing`).
 * It is NOT big (the lead's ruling of Dec 5, 2026, 3:53 AM MT, O1229; src/sim/weapons/frame.ts, `isBig`): the
 * big-first weapons and the flash's order read bodies, and a part is big only as a body of the fight's one bar.
 * A part that is a thing is not its boss in two things, by the lead's rulings of Dec 4, 2026: it pays no
 * kill effect by a bar of its own (1:01 PM MT; the weapons' `stepped`), and it takes no Smite (4:28 PM MT,
 * on BALANCE-build.md l.89; the weapons' `smites`): "a part says for itself whether it takes Smite, and the
 * default is NO, so nothing is written where a part is made". Nothing of either is written here.
 * It carries no health class and no form the mount stands against (the rider's standOf): the mount rides
 * through it. It is no `'helper'`: it is counted in no helper cap.
 */
export const PART_FORM: EnemyForm = 'part';

/** The word a part carries in its `ai` bag under `part`: which part of its boss it is ("standard"). */
export function partName(e: Enemy): string | null {
  const name = e.ai['part'];
  return e.owner === 'boss' && typeof name === 'string' ? name : null;
}

/**
 * True for a tick of a status (a Bleed, a Burn and the like): damage, and never a hit (BUILD-57 point 4,
 * "Where a card counts hits, or asks for a hit made from a place, a status tick is none"). A hit that names
 * no kind, or none handed, is a weapon's own.
 */
export function isTick(hit: EnemyHit | undefined): boolean {
  return hit?.kind === 'status';
}

/** True for a part of this fight's boss. */
export function isPart(fight: BossFight, e: Enemy): boolean {
  return e.id !== fight.enemyId && partName(e) !== null;
}

/**
 * Put a part of a boss on the field: a circle of a radius about a place, with a bar of that much health.
 * It carries its boss's catalogue id (a part is drawn by its `body`, B15; the data names no id of its own).
 */
export function addPart(state: State, ctx: Ctx, boss: Enemy, name: string, pos: Vec, radiusL: number, hp: number): Enemy {
  const part = addEnemy(state, {
    body: boss.body, role: boss.role, hpClass: '', form: PART_FORM, owner: 'boss',
    pos: { x: pos.x + 0, y: pos.y + 0 }, prev: { x: pos.x + 0, y: pos.y + 0 }, vel: { x: 0, y: 0 },
    radius: radiusL, hurtRadius: radiusL, hp, maxHp: hp,
    spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: false, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: { part: name },
  });
  ctx.emit({ type: 'enemySpawned', id: part.id, body: part.body, form: part.form, pos: { x: part.pos.x, y: part.pos.y } });
  return part;
}

/** A part leaves the field with no kill and no reward (its boss died, or its role lays it by). */
export function fadePart(state: State, ctx: Ctx, part: Enemy): void {
  if (part.gone) return;
  part.targetable = false;
  ctx.modules.enemies.remove(state, ctx, part.id, 'faded');
}
