// A signature's neutral ground (kit/REQUESTS.md R26; the mapper's row O275; Dec 6, 2026, 5:02 PM MT): the
// ONE reading and the guard of the key `BossFight.grounds` of types.ts, so that the signature's test, the
// bed and the scene hold one form.
//
// Pure functions: they read the fight and write nothing; no rule reads the machine, and no rule reads the key.
import type { BossFight, FightGround, Tick } from './types';

const NONE: readonly FightGround[] = [];

/** The numbers each kind of shape must say: its places, then what may not lie under nought. */
const SHAPE_NUMBERS: Record<string, { all: readonly string[]; reach: readonly string[] }> = {
  circle: { all: ['x', 'y', 'r'], reach: ['r'] },
  capsule: { all: ['x0', 'y0', 'x1', 'y1', 'r'], reach: ['r'] },
  sector: { all: ['x', 'y', 'rInner', 'rOuter', 'dir', 'halfAngle'], reach: ['rInner', 'rOuter', 'halfAngle'] },
  ring: { all: ['x', 'y', 'rInner', 'rOuter'], reach: ['rInner', 'rOuter'] },
};
/** The shape that is a line, and so has two sides. */
const LINE = 'capsule';

/** A tick of a state: a whole number, nought or more. */
function isTick(v: unknown): v is Tick {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

/** The neutral grounds the fight's signature shows now (BossFight.grounds), or an empty list: no fight, or none shown. */
export function groundsOf(fight: BossFight | null): readonly FightGround[] {
  return fight?.grounds ?? NONE;
}

/**
 * What the fight breaks of the form of BossFight.grounds, a line a fault, each naming its ground; none where
 * the fight says no key and where there is no fight. A fault: the key is no list, or an empty one (absent
 * says none); a ground is no thing of its own; its `id` is no whole number of nought or more, or is said
 * twice in the list; its `kind` is no word (a string that is not empty); its `shape` is none of the four
 * kinds, holds a number that has no end or is none, a reach under nought, or an inner reach beyond its
 * outer; its `since` or its `until` is no tick, or `until` lies before `since`; its `state` is given and is
 * no word; its `stateSince` is given with no `state`, is no tick, or lies before `since` or past `until`; its
 * `side` is given and is neither 1 nor -1, or stands on a shape that is no capsule.
 * Asked with the world's tick (state.clock.tick, which between two steps is the tick last stepped): a fault
 * also where a ground's `since` lies ahead of that tick, where its `until` is that tick or behind it (the
 * ground is taken out in the step of the tick `until`: the sentence at FightGround), and where its
 * `stateSince` lies ahead of it. With no tick the form alone is judged.
 */
export function groundStrays(fight: BossFight | null, tick?: Tick): string[] {
  const faults: string[] = [];
  const grounds: unknown = fight?.grounds;
  if (grounds === undefined) return faults;
  if (!Array.isArray(grounds)) return ["the fight's grounds are no list"];
  if (grounds.length === 0) return ["the fight's grounds are an empty list: a fight that shows no ground says no key"];
  const ids = new Set<unknown>();
  grounds.forEach((ground: unknown, turn) => {
    if (ground === null || typeof ground !== 'object') {
      faults.push(`ground at the turn ${turn}: it is no ground`);
      return;
    }
    const { id, kind, shape, since, until, state, stateSince, side } = ground as { [K in keyof FightGround]?: unknown };
    const name = `ground ${String(id)} (${String(kind)})`;
    if (!isTick(id)) faults.push(`${name}: its id is no whole number of nought or more`);
    else if (ids.has(id)) faults.push(`${name}: its id is said twice in the list`);
    ids.add(id);
    if (typeof kind !== 'string' || kind.length === 0) faults.push(`${name}: its kind is no word (${JSON.stringify(kind)})`);
    const shapeKind: unknown = shape === null || typeof shape !== 'object' ? undefined : (shape as { kind?: unknown }).kind;
    const numbers = typeof shapeKind === 'string' && Object.hasOwn(SHAPE_NUMBERS, shapeKind) ? SHAPE_NUMBERS[shapeKind] : undefined;
    if (numbers === undefined) faults.push(`${name}: its shape is none of ${Object.keys(SHAPE_NUMBERS).join(', ')} (${JSON.stringify(shapeKind)})`);
    else {
      const of = shape as Record<string, unknown>;
      for (const key of numbers.all) if (!Number.isFinite(of[key])) faults.push(`${name}: its shape's ${key} is no number with an end (${String(of[key])})`);
      for (const key of numbers.reach) if (Number.isFinite(of[key]) && (of[key] as number) < 0) faults.push(`${name}: its shape's ${key} lies under nought (${String(of[key])})`);
      if (Number.isFinite(of['rInner']) && Number.isFinite(of['rOuter']) && (of['rInner'] as number) > (of['rOuter'] as number)) faults.push(`${name}: its shape's inner reach lies beyond its outer (${String(of['rInner'])}, ${String(of['rOuter'])})`);
    }
    const ticks = isTick(since) && isTick(until);
    if (!ticks) faults.push(`${name}: its since or its until is no tick (${String(since)}, ${String(until)})`);
    else if (until < since) faults.push(`${name}: its until lies before its since (${since}, ${until})`);
    else if (tick !== undefined && since > tick) faults.push(`${name}: it is said before it is shown (since ${since}, at the world tick ${tick})`);
    else if (tick !== undefined && until <= tick) faults.push(`${name}: it is over and still in the list (until ${until}, at the world tick ${tick})`);
    if (state !== undefined && (typeof state !== 'string' || state.length === 0)) faults.push(`${name}: its state is no word (${JSON.stringify(state)})`);
    if (stateSince !== undefined) {
      if (state === undefined) faults.push(`${name}: it says the tick of a state and no state`);
      if (!isTick(stateSince)) faults.push(`${name}: the tick of its state is no tick (${String(stateSince)})`);
      else if (ticks && (stateSince < since || stateSince > until)) faults.push(`${name}: the tick of its state lies outside its own ticks (${stateSince}; ${since} to ${until})`);
      else if (tick !== undefined && stateSince > tick) faults.push(`${name}: the tick of its state lies ahead (${stateSince}, at the world tick ${tick})`);
    }
    if (side !== undefined) {
      if (side !== 1 && side !== -1) faults.push(`${name}: its side is neither 1 nor -1 (${String(side)})`);
      if (shapeKind !== LINE) faults.push(`${name}: it says a side and its shape is no ${LINE}`);
    }
  });
  return faults;
}
