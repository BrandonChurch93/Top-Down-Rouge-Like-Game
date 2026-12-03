// THE SEAM OF THE LORDS: everything a lord's fight needs that today's contract (src/sim/contract/, before
// CONTRACT 3) does not carry stands here and nowhere else. Each line names the ask it waits for (the asks are
// in work/CONTRACT-3-ASKS.md, kept by the mapper; mine are listed in work/reports/lords_builder.md). When
// CONTRACT 3 lands, this file is the one place that moves: `lordView` becomes fields of BossFight, the owed
// events become events of the contract, the marks and the props become things of the state.
//
// What waits here:
// - the phase of the fight, its count, the break's shield and the dying (asks 1a, 1b): read from the lord's
//   own bag by `lordView`, for the HUD's notches, its phase indicator and its shield hatch
//   (ENEMIES-lords.md l.42);
// - the events `lordPhase` and `lordKilled` (asks 1c, 1d): the contract's SimEvent has neither, so the frame
//   writes them to the bag's `owed` list, each with its tick; a reader takes them with `owedSince`. The mount
//   won and the land opened ride on `lordKilled` and stand in `lordView(...).won` once victory is locked
//   (ENEMIES-lords.md l.43 "First win unlocks the listed cosmetic mount and the next land"). Whether the win
//   is the first is the save's to know, not the fight's;
// - the gate's direction (ask 1g): `lordView(...).gate`, an angle of the state's ground;
// - neutral marks (asks 2b, 2c): an entry circle of a helper "is non-damaging" (l.41) and takes no danger
//   fill (l.32). A Hazard has a damage class and is read by the rider as a danger, so a neutral mark is not a
//   hazard: it stands in the bag's `marks`;
// - props that block (ask 1h): V3's upright pikes "block but do not hurt". The contract gives a fight no
//   solid of its own, so the pikes stand in the bag's `props` for the picture and BLOCK NOTHING (NOT DONE);
// - a helper held outside its window (ask 1e): the frame holds it by `stunUntil` (frame.ts, holdHelper);
// - the field's clearing of solid props (addendum 009; the lead's two mails of Dec 3, 2026, 3:06 and 3:08 AM
//   MT; ASKS rev 21): `FieldModule.clearSolids?(state, ctx, x, y, r): Solid[]` is the field agent's and comes
//   with CONTRACT 3 or 3B. Until the contract names it the frame reaches it through `clearSolids` below, and
//   a field that has no such call clears nothing.
import type { BossFight, Ctx, DataId, Shape, Solid, State, Tick } from '../../contract/index';
import { gateAngle } from './geometry';
import { gateHealth, lordKit } from './numbers';
import type { LordOwn } from './frame';
import type { Enemy, SimData } from '../../contract/index';

/** A mark that hurts nobody: a helper's entry ring (FX6 "broken neutral entry cues"). */
export type LordMark = {
  card: string;
  kind: 'entry';
  x: number;
  y: number;
  r: number;
  from: number;
  until: number;
};

/** A thing a card stands in the ring for a while: V3's pikes. */
export type LordProp = {
  card: string;
  kind: string;
  shape: Shape;
  from: number;
  until: number;
  /** True when the plan makes it solid. Nothing reads this today: the prop blocks nothing (ask 1h). */
  solid: boolean;
};

/** An event the contract does not have yet, with the tick it happened on. */
export type LordOwed =
  | { type: 'lordPhase'; tick: number; fight: number; card: string; phase: number }
  | { type: 'lordKilled'; tick: number; fight: number; card: string; land: number; mount: string | null; opensLand: number | null };

/**
 * The field's clearing, as the lead's mail of 3:08 AM MT writes it: every solid prop of which any part lies
 * within `r` of (x, y) stops blocking for the rest of the level; the field keeps which and gives back the ones
 * it cleared by this call, in id order.
 */
export type ClearSolids = (state: State, ctx: Ctx, x: number, y: number, r: number) => Solid[];

/** Ask the field to clear the solid props within `r` of a place; what it cleared. None where the field has no such call. */
export function clearSolids(state: State, ctx: Ctx, x: number, y: number, r: number): Solid[] {
  const field = ctx.modules.field as { clearSolids?: ClearSolids };
  return field.clearSolids ? field.clearSolids(state, ctx, x, y, r) : [];
}

/** The frame's one way to write an owed event. */
export function owe(own: LordOwn, event: LordOwed): void {
  own.owed.push(event);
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
