// The beats of a lord's attacks and the ends of his marks, said as the contract's events (contract 3: V1 and
// V6, `attackBeat`; V2 and V7, `hazardEnded`; src/sim/contract/events.ts). The frame calls it round each of
// the module's three steps for a lord (frame.ts: lordMove, lordDamage, lordRest); no card says a beat itself.
//
// HOW: a lord's marks are the contract's hazards, laid by `lay` alone, and the frame keeps the ones that
// stand in two lists of the fight's own (`LordOwn.hazards`, the card under way; `LordOwn.held`, the marks kept
// past their card). What stood before a step and what stands after it are compared:
//   - a mark that stands now and did not before: its 'tell', or its 'strike' when it was laid live; its
//     'preview' in the tell's place when its mark is a preview yet (types.ts HazardMark.preview; events.ts
//     "'preview' when such an outline is first shown");
//   - a mark that stood as a preview and stands in its tell with the key cleared: its 'tell' (events.ts "for
//     a lane shown as a preview first: when its fill starts"); a card clears the key, the frame only looks;
//   - a mark that stood as a tell and stands live now: its 'strike', on the tick it goes live, hit or miss
//     (a preview cleared on that very tick says the strike and no tell after it);
//   - a mark that stood and stands no more: `hazardEnded`.
// So a mark a card lays and takes back on the same tick (a placement tried and given up, a card swapped for
// the plain fallback by the way-out check) says nothing, and a mark of any lord says its beats without a line
// in his cards. Nothing is kept for it in the state: the two lists are the memory.
//
// `liveAt` is left off a mark's 'tell' ("on a 'tell' whose sender knows it", events.ts): the frame does not
// know it. A card lays each mark with the tick its STRIKE begins (`lay`, Hazard.liveAt), and a stamp, a far
// part or a second beat goes live at its own instant inside the strike (cards.ts stampCard: "keep the floor
// warning fully visible until the named contact key", l.46). MEASURED on a whole fight of each of the eight
// (tests/sim/boss/lords/beats.test.ts logs it): the mark went live after its `Hazard.liveAt` on 195 of
// the 410 marks that went live. The tell of a card that hurts nobody carries it: its strike begins when its tell ends.
//
// `hit` of `hazardEnded`: true where the mark was spent by a step that is not the lord's (the rider's step
// spends a hazard that landed), which the frame finds at its next look, a tick after the hit (the rider's
// step 10 runs after this module's step 6); false where the frame or the card ended it.
// A MARK LAID TO BE SEEN TO ITS STRIKE'S END (the contract's Hazard.seen; frame.ts, seenToItsEnd): the rider's
// rule spends it by the word and leaves it standing, so it is over when the strike ends it and not before:
// its ONE end is said then, and as a hit where the word says its hit had landed (seenSpent, `landed`).
// ONE HIT A CAST (ENEMIES-lords.md l.34 "One damage event per card, even if more than one patch overlaps the
// rider"; the contract's Hazard.group, types.ts H2: "A landed hit spends every live `once` hazard of its
// group"): the marks of one play of a card carry one number (frame.ts, `lay`), so the rider's step spends
// the live fellows of the mark that landed on the tick of its hit, and they are found gone with it. Of the
// marks of one cast found so at one look ONE ends as a hit, the rest as not hit: the rider took one blow,
// and `riderHit` said one. Where a mark of the cast is seen to its strike's end with the hit landed (its own
// or a fellow's: the rider's rule gives it the word either way), that mark says the cast's one hit at its
// end and its fellows end as not hit.
// PICK (the event names an attack and no mark): which of the fellows says the hit is not told apart, the
// first in the lists' order. To undo: drop `cast` of StoodMark.
// PICK (events.ts: "a hazard is over: a shot ended, hit or missed; a lasting thing is gone"; "the end of a
// boss's lasting thing ends its loop of the sound"): the end waits for the strike's last tick, since the
// blade is seen crossing until then; `riderHit` has said the blow on its own tick. To undo: say the end at
// the hit and none at the strike's end, by a mark of its own in the frame's memory.
// PICK (ENEMIES-lords.md l.43 "Clear every attack in flight and its mark" at a Rise again; the event has one `hit`):
// at a Rise again's rest every mark ends as not hit, the one that felled him too: the rider's own step
// spends his marks at his death, and `riderHit` has said the blow. To undo: drop `cancelled` in `sayMarks`.
import { seenSpent, wholeOf } from '../../contract/index';
import type { AnyShape, Ctx, DamageClass, DataId, Hazard, State, Tick, Vec } from '../../contract/index';
import type { AttackBeat } from '../../contract/index';
import { cos, sin } from '../../../core/math';

/** A mark of the lord's lists at one look: its hazard's id, its card's name, and how the hazard stood. */
export interface StoodMark {
  id: number;
  attack: string;
  /** 'gone': the hazard is spent or already swept out of the state's list. */
  phase: 'tell' | 'live' | 'gone';
  /** True while the hazard's mark is a preview (types.ts, HazardMark.preview). */
  preview: boolean;
  /**
   * True where the hazard stands, seen and hurting no more (the contract's Hazard.seen, read by seenSpent):
   * its one hit landed and it is seen to its strike's end. Absent says the same as false.
   */
  landed?: boolean;
  /**
   * The number of its cast (the contract's Hazard.group, as the frame's memory keeps it: the hazard may be
   * swept out of the state's list by the look that finds it gone). Absent: it is a cast of its own.
   */
  cast?: number;
}

/** The marks the two lists hold now. `nameOf` gives a card's name by its code (the name its hazards carry). */
export function marksOf(
  state: State, hazards: readonly number[], card: string, cast: number | undefined,
  held: readonly { id: number; card: string; cast?: number }[], nameOf: (code: string) => string,
): StoodMark[] {
  const out: StoodMark[] = [];
  const look = (id: number, code: string, of: number | undefined): void => {
    const h = state.hazards.find((x) => x.id === id);
    out.push({
      id, attack: h ? h.attack : nameOf(code), phase: !h || h.phase === 'spent' ? 'gone' : h.phase, preview: h?.mark?.preview === true,
      landed: h !== undefined && seenSpent(h), ...(of === undefined ? {} : { cast: of }),
    });
  };
  for (const id of hazards) look(id, card, cast);
  for (const m of held) look(m.id, m.card, m.cast);
  return out;
}

/**
 * Where a mark lies, for `attackBeat.pos` ("`pos` at 'strike' is where the strike lands, not where the body
 * stands", events.ts).
 * PICK (the event carries one point and a mark is a shape): a circle's and a ring's middle; the middle of a
 * capsule's two ends; of a sector, the point on its heading halfway between its inner and its outer rim; a
 * box's middle (CONTRACT 3, H1: a hazard's shape is any shape of the contract; no lord lays a box).
 */
export function placeOf(shape: AnyShape): Vec {
  switch (shape.kind) {
    case 'circle':
    case 'ring':
    case 'box':
      return { x: shape.x, y: shape.y };
    case 'capsule':
      return { x: (shape.x0 + shape.x1) / 2, y: (shape.y0 + shape.y1) / 2 };
    case 'sector': {
      const away = (shape.rInner + shape.rOuter) / 2;
      return { x: shape.x + cos(shape.dir) * away, y: shape.y + sin(shape.dir) * away };
    }
  }
}

/** One beat of a card that lays no mark with it (`hazard: -1`): a call's tell and strike, every card's recovery. */
export function sayBeat(ctx: Ctx, body: { id: number; body: DataId; pos: Vec }, attack: string, cls: DamageClass | null, beat: AttackBeat, liveAt?: Tick): void {
  ctx.emit({
    type: 'attackBeat', id: body.id, hazard: -1, body: body.body, attack, class: cls ?? 'none', beat, pos: { x: body.pos.x, y: body.pos.y },
    ...(liveAt === undefined ? {} : { liveAt }),
  });
}

/** What changed between two looks is said (the head of this file). */
export function sayMarks(state: State, ctx: Ctx, body: { id: number; body: DataId }, was: readonly StoodMark[], now: readonly StoodMark[], cancelled: boolean): void {
  const before = new Map<number, StoodMark>();
  for (const m of was) before.set(m.id, m);
  const after = new Set<number>();
  for (const m of now) after.add(m.id);
  // One hit a cast (the head of this file): the casts whose hit a mark seen to its strike's end says, and
  // the casts whose hit this look has said.
  const seenSays = new Set<number>();
  for (const m of [...was, ...now]) if (m.landed === true && m.cast !== undefined) seenSays.add(m.cast);
  const said = new Set<number>();
  for (const m of was) {
    if (after.has(m.id)) continue;
    let hit = !cancelled && (m.phase === 'gone' || m.landed === true);
    if (hit && m.cast !== undefined) {
      if ((m.landed !== true && seenSays.has(m.cast)) || said.has(m.cast)) hit = false;
      else said.add(m.cast);
    }
    ctx.emit({ type: 'hazardEnded', attack: m.attack, hit, id: body.id, body: body.body });
  }
  const say = (h: Hazard, beat: AttackBeat): void => {
    ctx.emit({ type: 'attackBeat', id: body.id, hazard: h.id, body: body.body, attack: h.attack, class: h.class, beat, pos: placeOf(wholeOf(h.shape)) });
  };
  for (const m of now) {
    if (m.phase === 'gone') continue;
    const h = state.hazards.find((x) => x.id === m.id)!;
    const old = before.get(m.id);
    // events.ts: 'preview' "when such an outline is first shown", and 'tell' for such a mark "when its fill starts".
    if (!old) say(h, m.phase === 'tell' ? (m.preview ? 'preview' : 'tell') : 'strike');
    else if (old.phase === 'tell' && m.phase === 'live') say(h, 'strike');
    else if (old.preview && !m.preview && m.phase === 'tell') say(h, 'tell');
  }
}
