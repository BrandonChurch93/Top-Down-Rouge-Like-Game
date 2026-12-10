// CONTRACT 3C: the shape with a hole (types.ts, HoledShape and HazardShape) and the one rule of what
// touches it. The contract owns no test of a circle, a ring, a sector, a capsule or a box against a body:
// each reader has its own, with its own radius and its own sweep. So the rule is laid over the reader's
// own test of the whole shape, and only the hole is tested here.
//
// Pure functions; no rule reads the machine; the only maths is src/core/math.ts.
import { hypot } from '../../core/math';
import type { Ctx } from './modules';
import type { AnyShape, BoxShape, HazardShape, HoledShape, State, WeaponShape } from './types';

/** A shape with a hole: the whole shape and the box cut out of it (shapeBox of state.ts makes the box). */
export function shapeHoled(of: AnyShape, hole: BoxShape): HoledShape {
  return { kind: 'holed', of, hole };
}

/** True for the shape with a hole: the one question a reader of a HazardShape asks first. */
export function isHoled(shape: HazardShape): shape is HoledShape {
  return shape.kind === 'holed';
}

/**
 * True when a round body, its centre at (x, y) and its radius `r`, lies WHOLLY inside the box: no part of
 * it over an edge, its rim on an edge counting as inside. No angle is worked: the box carries its half
 * length as a vector. Which end of the box was handed first to shapeBox makes no difference: the box has a
 * middle and a half vector, no first end, and a box laid from its far end holds the same bodies.
 * A box whose half length is zero has no normal, and so no way for its width to lie (types.ts, BoxShape). It
 * is read as the rider's readers read it (src/sim/rider/geometry.ts, boxTouchesRider and the three beside
 * it): its middle point alone, with no width. So it holds a body only where that body has no radius and
 * stands on the very point; a body with a radius is never wholly inside it.
 * RULED (the lead's order of Dec 3, 2026, 4:12 PM MT, on BUILD-32B 3 (c): "V1's box with no length: yes, if
 * every reader of the box reads it so"). Until then the pick here was that such a box holds no body at
 * all, which differed from the rider's reading for the one body of no radius on the point.
 */
export function bodyInBox(box: BoxShape, x: number, y: number, r: number): boolean {
  const len = hypot(box.hx, box.hy);
  const dx = x - box.x;
  const dy = y - box.y;
  if (len === 0) return hypot(dx, dy) + r <= 0;
  const along = (dx * box.hx + dy * box.hy) / len;
  const across = (dy * box.hx - dx * box.hy) / len;
  return Math.abs(along) + r <= len && Math.abs(across) + r <= box.w;
}

/**
 * THE RULE of a shape with a hole: a round body touches it when it touches the whole shape and does not
 * lie wholly inside the hole. `touches` is the reader's own test of an AnyShape against its own body (its
 * radius, and its sweep where it has one); (x, y) and `r` are that body where it is on this tick.
 *
 * Why wholly: the hit rule is a touch of the rider's hurt circle on the shape that hurts (LEAD-RULINGS.md
 * LR333), and the shape that hurts here is the whole less the hole, so a body with any part outside the
 * hole and on the whole is hit. The floor that is seen clear is therefore narrower than the hole by the
 * body on each side (LA7-gloaming-glade.md l.53: a strip 2.1 L wide shows 1.16 L of clear floor).
 * PICK (LA7-gloaming-glade.md l.53, l.54 say what is safe and name no test): the test is the two above
 * and not the true cut of two shapes. It differs from the true cut only for a body across an edge of the
 * hole at a place where the whole shape lies inside the hole alone (an end of the strip), and there it
 * says a hit where the true cut says none: it never spares a body the true cut would hit. To undo: this
 * one function.
 */
export function touchesHoled(shape: HoledShape, x: number, y: number, r: number, touches: (whole: AnyShape) => boolean): boolean {
  return touches(shape.of) && !bodyInBox(shape.hole, x, y, r);
}

/**
 * The whole shape, the hole filled: every AnyShape as it is, a holed shape as its `of`. For a reader that
 * wants the shape's reach (a cull, a bound, a far edge), or that takes the hole for no shelter. Filling
 * the hole is wrong toward danger only: it never shows or counts a safe place that is not one. It is a
 * choice said by name, so that the list of the readers that fill the hole is one grep of this word.
 */
export function wholeOf(shape: HazardShape): AnyShape {
  return shape.kind === 'holed' ? shape.of : shape;
}

/**
 * THE READER OF A WEAPON'S SHAPE (the mapper's row O580; the lead's ruling of Dec 5, 2026, 4:39 AM MT;
 * modules.ts, WeaponsModule.shapeHits): is this shape of state.shapes a box of a rider's weapon that hits,
 * as it stands in the list? The one way to the weapons' answer for a rule that is not the weapons', so that
 * no rule keeps guesses of its own about which shape is a picture, and no module imports another.
 * PICK (game-plan/ENEMIES-behaviours.md l.597, "a swept rider weapon hitbox", names the box and no way to
 * know one where the weapons say nothing): with no door filled (the stubs, a test's weapons) the answer is
 * the word of WeaponShape.phase, "'live' while it hits": a live shape hits, one in its tell or armed does
 * not. The weapons' builder's pick was true for every shape; this one never lets a shape in its tell pop a
 * copy. To undo: the right side of the `??`, one line.
 * It reads the shape and asks the door; it writes nothing.
 */
export function shapeHits(state: State, ctx: Ctx, shape: WeaponShape): boolean {
  return ctx.modules.weapons.shapeHits?.(state, shape) ?? shape.phase === 'live';
}

/**
 * WeaponShape.sinceTurn: what a list's shapes break of the word, a line a fault, each naming its shape;
 * none where no shape is in flight and none says the key. A fault: a word that is no length (a number
 * that is not finite, or no number) or a length under nought; the word on a shape that does not say
 * `flight`; and WHO OWES IT (the lead's ruling of Dec 7, 2026, 10:37 AM MT, and his yes of 11:53 AM MT to
 * the guard taking both halves): a CIRCLE in flight that says none, and a CAPSULE in flight that says one
 * (its two ends tell its way on the tick).
 * PICK (game-plan/BALANCE-weapons.md l.703 names the turn and no kind of shape; the ruling names circles
 * and capsules alone): a sector in flight owes nothing and may say the word; it is asked for the form
 * alone. To undo: one line of this guard.
 * Not asked: that the length is the true one (the turn is its weapon's own). The bed asks it of every
 * state of every ride. It reads the list and writes nothing.
 */
export function sinceTurnStrays(shapes: readonly WeaponShape[]): string[] {
  const faults: string[] = [];
  for (const shape of shapes) {
    const said: unknown = shape.sinceTurn;
    const name = `shape ${shape.id} (${shape.weapon})`;
    if (said === undefined) {
      if (shape.flight === true && shape.shape.kind === 'circle') faults.push(`${name}: it is a circle in flight and says no way since its turn: a circle in flight owes the word on every tick it is listed`);
      continue;
    }
    if (typeof said !== 'number' || !Number.isFinite(said) || said < 0) faults.push(`${name}: its way since its turn is ${typeof said === 'number' ? String(said) : JSON.stringify(said)}: the word is a length in L, nought or more`);
    else if (shape.flight !== true) faults.push(`${name}: it says a way since its turn (${said}) and says no flight: the word is a shape's in flight alone`);
    else if (shape.shape.kind === 'capsule') faults.push(`${name}: it is a capsule in flight and says a way since its turn (${said}): a capsule in flight says none, its two ends tell its way on the tick`);
  }
  return faults;
}

/**
 * WeaponShape.what (the lead's order ct31 of Dec 9, 2026): what a list of shapes breaks of the
 * key's sentence in types.ts, one line for each; empty where it breaks none, and where no shape holds the
 * key: as before the word. A shape that holds the key holds a word of one letter or more; a shape that says
 * no word holds no key. Not asked: which word (the words are the weapon's own, and no list of them stands
 * in the contract). The bed asks it of every state of every ride. It reads the list and writes nothing.
 */
export function shapeWhatStrays(shapes: readonly WeaponShape[]): string[] {
  const faults: string[] = [];
  for (const shape of shapes) {
    if (!('what' in shape)) continue;
    const said: unknown = shape.what;
    if (typeof said !== 'string' || said.length === 0) faults.push(`shape ${shape.id} (${shape.weapon}): its word of which shape it is is ${JSON.stringify(said) ?? String(said)}: the word is a word of one letter or more, and a shape that says none holds no key`);
  }
  return faults;
}

/**
 * T51, WeaponShape.show: true when a shape of `now` holds the key `show` with anything but true, says it
 * is a show and a shot in flight at once, is a show listed again with a later `until` than `was` held for
 * its id, or says the word where `was` did not for its id, or no longer says it where `was` did (the word
 * is the shape's on every tick it is listed). False where no shape of either list holds the key: as
 * before the word. `was` is the list of the tick before, empty where there was none; a show gone from the
 * list does not stray. The bed asks it of every state of every ride. It reads the two lists and writes
 * nothing.
 */
export function shapeShowStrays(was: readonly WeaponShape[], now: readonly WeaponShape[]): boolean {
  for (const shape of now) {
    const told = 'show' in shape;
    if (told && (shape.show !== true || shape.flight === true)) return true;
    const before = was.find((w) => w.id === shape.id);
    if (before === undefined) continue;
    if (told !== (before.show === true)) return true;
    if (told && shape.until > before.until) return true;
  }
  return false;
}

