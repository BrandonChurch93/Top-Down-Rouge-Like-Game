// THE SEAM OF THE LORDS: where a lord's fight meets the contract (src/sim/contract/). Before CONTRACT 3 all of
// what a lord needed and the contract did not carry stood here; with CONTRACT 3 (the asks' rows are named at
// each line) most of it is the contract's own, written here once, and what the contract still does not carry
// stays here and nowhere else.
//
// ON THE CONTRACT NOW, written by `shows` and `owe` below and by the frame:
// - the phase of the fight and how many it has (B1: BossFight.phase, phases), its role (B7: 'lord', on the
//   fight, on bossWarning and on ringLocked) and its pose (B11: the step's word);
// - the events `lordPhase` and `lordKilled` (B3) and the state's record of a victory (B4:
//   state.stats.lordKilled: the mount won and the land opened; ENEMIES-lords.md l.43 "First win unlocks the
//   listed cosmetic mount and the next land"). Whether the win is the first is the save's to know;
// - the gate's side (B6: BossRing.gate, from the warning's first tick);
// - the end of the ring (V9: ringFell, once) and the moments of the frame and of the cards (V3: bossBeat);
// - props that block (S1): V3's upright pikes are barriers of the field (frame.ts, standProp), where the
//   field has `raise`;
// - the field's clearing of solid props at the lock (addendum 009: FieldModule.clearSolids?), read guarded:
//   a field that has no such call clears nothing;
// - the shove's way out of his body (R12: RiderModule.shoveWay?), read guarded in frame.ts.
//
// - the stages 'break' and 'dying' (B2): written by `shows` behind the switch
//   LORD_WRITES_BREAK_AND_DYING_STAGES, on since LORD 36, with its readers named at the switch.
//
// WHAT STILL WAITS HERE:
// - the shield (the break's, l.38 and l.42, and a card's own, the manager's ruling C.3): the contract has no
//   field for it. A reader outside tells it from the contract alone: after the lock, the lord's body is not
//   targetable and the pose is not 'dying'. `lordView(...).shield` says the same (tests: contract3.test.ts);
// - the notches' health, the card under way, the neutral marks and the props for the picture: `lordView`;
// - neutral marks: an entry circle of a helper "is non-damaging" (l.41) and takes no danger fill (l.32).
//   Each is a hazard that hurts nobody (CONTRACT 3, H4: Hazard.effect 'none') under the neutral mark `spot`
//   (R71), laid by the frame's `neutralMark` (O126): the picture reads it from the state's hazards like
//   every other mark. The bag's `marks` and `lordView(...).marks` name the same marks by their hazard's id,
//   for the frame's own memory; a reader that draws takes the hazard and not the view, or it draws twice;
// - a helper held outside its window: the frame holds it back from a tell by Enemy.holdAttackUntil (E7 (c);
//   frame.ts, holdHelper) and it paces by its own gait. One thing is NOT DONE: the contract has no word by
//   which a lord ends a card of the enemies' that is under way, so a helper whose own mark still stands at
//   the lord's next tell is stopped by `stunUntil` (frame.ts, cutHelper);
// - the events with their ticks, for a reader that came after the tick: the bag's `owed` list (`owedSince`).
import type { BossFight, Ctx, DataId, Shape, Solid, State, Tick } from '../../contract/index';
import { gateAngle } from './geometry';
import { gateHealth, lordKit } from './numbers';
import type { LordOwn } from './frame';
import type { Enemy, SimData } from '../../contract/index';

/**
 * A mark that hurts nobody: a helper's entry ring (FX6 "broken neutral entry cues"). It stands in the state
 * as a hazard with the effect `none` (O126); `id` is that hazard's.
 */
export type LordMark = {
  id: number;
  card: string;
  kind: 'entry';
  x: number;
  y: number;
  r: number;
  from: number;
  until: number;
};

/**
 * The shape of a prop: any shape of the contract, the box among them (CONTRACT 3, H1), as a hazard's shape
 * is. It is the contract's AnyShape field for field; the box is written out here as a plain type because a
 * prop is kept in the fight's own bag (BossFight.own, a JsonObject) and the contract's BoxShape is an
 * interface, which no JSON bag takes. An AnyShape is a PropShape and a PropShape is an AnyShape.
 */
export type PropShape = Shape | { kind: 'box'; x: number; y: number; hx: number; hy: number; w: number };

/** A thing a card stands in the ring for a while: V3's pikes. */
export type LordProp = {
  card: string;
  kind: string;
  shape: PropShape;
  from: number;
  until: number;
  /** True when the plan makes it solid: the frame then lays it with the field (frame.ts `standProp`). */
  solid: boolean;
  /**
   * Contract 3 (S1): the id of the barrier the field laid for a solid prop (field.raise). Absent where the
   * prop is not solid or the field has no `raise`: the prop then stands for the picture and blocks nothing.
   */
  barrier?: number;
  /**
   * The moment said (contract 3, V3: bossBeat) when the prop is taken off, at its card's end or by a gate, a
   * death or a Rise again alike, so that a reader who began a thing at its rise always hears its end.
   */
  sinks?: string;
};

/** An event the contract does not have yet, with the tick it happened on. */
export type LordOwed =
  | { type: 'lordPhase'; tick: number; fight: number; card: string; phase: number }
  | { type: 'lordKilled'; tick: number; fight: number; card: string; land: number; mount: string | null; opensLand: number | null };

/**
 * Ask the field to clear the solid props within `r` of a place; what it cleared (contract 3,
 * `FieldModule.clearSolids?`; kit/addenda/009-a-lords-ring.md). None where the field has no such call.
 */
export function clearSolids(state: State, ctx: Ctx, x: number, y: number, r: number): Solid[] {
  return ctx.modules.field.clearSolids?.(state, ctx, x, y, r) ?? [];
}

/**
 * The frame's one way to say a gate reached or victory locked. Contract 3 (B3, B4): the event of the contract
 * is sent on that tick, and at a victory the same three values are kept in `state.stats.lordKilled`, "so that
 * Results, the mount won and the save's receipt read the state and not a past event". The bag's `owed` list
 * keeps each with its tick as before (`owedSince`), for a reader that came after the tick.
 */
export function owe(state: State, ctx: Ctx, own: LordOwn, event: LordOwed): void {
  own.owed.push(event);
  if (event.type === 'lordPhase') {
    ctx.emit({ type: 'lordPhase', fight: event.fight, card: event.card, phase: event.phase });
    return;
  }
  ctx.emit({ type: 'lordKilled', fight: event.fight, card: event.card, land: event.land, mount: event.mount, opensLand: event.opensLand });
  state.stats.lordKilled = { card: event.card, mount: event.mount, opensLand: event.opensLand };
}

/** Contract 3 (B7): the role word of a lord's fight, on the fight and on its bossWarning and ringLocked. */
export const LORD_ROLE = 'lord';

/**
 * Contract 3 (B2): `BossStage` has 'break' and 'dying' for a lord. The frame writes them behind this switch.
 * ON SINCE LORD 36 (the lead's rulings of Dec 4, 2026: O1182, "the switch is not put on by the lords alone",
 * and the two readers' shas named at 10:11 PM and 10:14 PM MT). It was off while the readers outside this
 * folder read `stage === 'fight'` alone for "the fight is on": with it on, the bar and the ring's mark would
 * have gone for the length of a break and through the death. The readers that now read the three stages of a
 * fight that is on, each with its own test that names this switch:
 *  - the field and the rider (8b81c94a: tests/sim/field/receipt-stages.test.ts);
 *  - the scene (78a66a82: `drawnStage`, src/scenes/level/kinds.ts; tests/scenes/level/lord-stages.test.ts);
 *  - the screens (src/ui/flow.ts; tests/ui/bar-kinds.test.ts).
 * On: the stage is 'break' from the tick of the hit that reaches a gate to the tick the next phase's first
 * tell begins, 'dying' from the killing hit to the tick the ring breaks ('dead'), and 'fight' otherwise after
 * the lock; `BossFight.pose` ('break', 'dying') says the same, as it did with the switch off. Off, the stage
 * stays 'fight' through both. Tests: tests/sim/boss/lords/contract3.test.ts ("the stage says 'break' ...").
 */
export const LORD_WRITES_BREAK_AND_DYING_STAGES: boolean = true;

/**
 * Contract 3 (B11): "the role's pose, a named word for the scene, so that it need not read `own` ... a lord's
 * are his steps (approach, tell, strike, recovery, rest, break, dying)".
 * PICK (types.ts, BossFight.pose, lists no word for a lord's entrance or for his wait): the entrance is
 * 'entry', the word phase 1's roles gave theirs; the wait for an old mark to drain (l.33) is 'rest', which is
 * what he shows. To undo: other words here.
 */
const POSE: Record<LordOwn['step'], string> = {
  warning: 'entry',
  approach: 'approach',
  tell: 'tell',
  strike: 'strike',
  recovery: 'recovery',
  rest: 'rest',
  wait: 'rest',
  break: 'break',
  dying: 'dying',
};

/**
 * Contract 3 (B1, B2, B7, B11): what the fight says of itself outside the bag, written by the frame at the end
 * of each of its steps: the phase and how many there are (the bar's notches read `phases`), the role, the pose.
 */
export function shows(data: SimData, fight: BossFight): void {
  if (fight.own['kind'] !== 'lord') return;
  const own = fight.own as LordOwn;
  fight.phase = own.phase;
  fight.phases = lordKit(data, own.land).phases;
  fight.role = LORD_ROLE;
  fight.pose = POSE[own.step];
  if (LORD_WRITES_BREAK_AND_DYING_STAGES && fight.stage !== 'warning' && fight.stage !== 'dead') {
    fight.stage = own.step === 'break' ? 'break' : own.step === 'dying' ? 'dying' : 'fight';
  }
}

/** What a reader outside the lords may know of a lord's fight today. */
export interface LordView {
  land: number;
  /** The phase from 1, and how many there are. */
  phase: number;
  phases: number;
  /** The health each gate stands at, highest first: the bar's notches. */
  notches: number[];
  /** True in a phase break: unhittable and harmless (the HUD's shield hatch). */
  shield: boolean;
  /** True once victory is locked and until the ring breaks. */
  dying: boolean;
  /** The direction from the ring's middle to the gate, in the state's radians. */
  gate: number;
  /** The card under way (its code), '' when none; its step. */
  card: string;
  step: LordOwn['step'];
  marks: LordMark[];
  props: LordProp[];
  /** What the win gives, once victory is locked; null before. */
  won: { mount: DataId | null; opensLand: number | null } | null;
}

/** The owed events of a fight that happened at or after a tick. */
export function owedSince(fight: BossFight | null, tick: Tick): LordOwed[] {
  if (fight === null || fight.own['kind'] !== 'lord') return [];
  return (fight.own as LordOwn).owed.filter((e) => e.tick >= tick);
}

/** The one empty list of props, handed for every fight that is no lord's: frozen, so no reader writes in it. */
const NO_PROPS: readonly LordProp[] = Object.freeze([]);

/**
 * The props of a lord's fight for the picture, by the fight alone (the scene's NEED, the mapper's O773: "A
 * reader of the props that takes the fight alone and allocates nothing"): the fight's own list as it stands
 * at the call, the list `lordView` hands as `props`; the one empty list when there is no fight or the fight
 * is no lord's. Nothing is built: no data, no view, no array. The list is the fight's: a reader reads it on
 * the tick it asked and writes nothing in it (a card may hand the fight a new list on a later tick, so a
 * reader asks again each picture and keeps none).
 */
export function lordProps(fight: BossFight | null): readonly LordProp[] {
  if (fight === null || fight.own['kind'] !== 'lord') return NO_PROPS;
  return (fight.own as LordOwn).props;
}

/** The view of a lord's fight; null when the fight is no lord's. `body` is the lord's body (for the notches). */
export function lordView(data: SimData, fight: BossFight | null, body: Enemy | undefined): LordView | null {
  if (fight === null || fight.own['kind'] !== 'lord') return null;
  const own = fight.own as LordOwn;
  const kit = lordKit(data, own.land);
  const notches: number[] = [];
  if (body) for (let phase = 1; phase < kit.phases; phase++) notches.push(gateHealth(body.maxHp, phase, kit.phases));
  const killed = own.owed.find((e) => e.type === 'lordKilled');
  return {
    land: own.land,
    phase: own.phase,
    phases: kit.phases,
    notches,
    // A break's shield (l.38, l.42) and a card's own (`LordOwn.shielded`: "shown as one (shield hatch and
    // text cue, l.42)", the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, C.3).
    shield: own.step === 'break' || own.shielded === true,
    dying: own.step === 'dying',
    gate: gateAngle(),
    card: own.card,
    step: own.step,
    marks: own.marks,
    props: own.props,
    won: killed && killed.type === 'lordKilled' ? { mount: killed.mount, opensLand: killed.opensLand } : null,
  };
}
