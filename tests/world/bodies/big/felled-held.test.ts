// A GIANT OR A BOSS FELLED INSIDE A FREEZE, AS IT IS LAID, by the giants' painter, Dec 12, 2026 (under row O2614).
// THE SCENE keeps the bit of the hold on the dead item of a body that died inside a Freeze (src/scenes/level/
// model.ts, "A body that died inside a Freeze (kit/REQUESTS.md R105; bodies.ts, DeadBody.frozen): its dead item
// keeps the bit of the hold, so its painter plays the death in ice"), and a big body's painter reads the bit on a
// dead item as on a living one (src/world/bodies/big/big.ts, bigMomentOf, `held`). freeze-still.test.ts asked the
// freeze of a death of dead items WITHOUT the bit alone; held-still.test.ts asked living held bodies alone. Here,
// by THE PAINTER THE GAME INSTALLS (`LINES` of src/world/bodies/big/index.ts), a body killed while the rules held
// it: its dead item says the bit, the word it died in as `diedIn`, the card, the clock and the aim as its living
// item said them (src/contracts/world.ts: "The moment of the blow is your own form: {...at, deadAt: undefined,
// state: at.state ?? at.diedIn} at `deadAt`"). Held: (1) through the death's freeze (ENEMIES-bosses.md l.223, "a
// tiny freeze") every tick, and every share of a tick, is laid as the tick of the blow; (2) the tick of the blow
// is laid as the living held body was laid on it: the key it stood in in the ice, with no recoil of the blow that
// killed it and no flinch key; (3) the bit is what does it: the same death without the bit is laid otherwise on
// the tick of the blow. Asked: no state, a rest with an end, an opening (with the bit `open`, as the scene lays
// it for a death in that word), a stand of the bag (the word `beat`), every card's recovery at its first, middle and last tick; three aims on both
// sides. NOT IN IT: the two named elites (a dead elite is not held and has no freeze: ./elite.ts; held-every.test.ts
// "dies as before: a dead elite is not held") and the Warchief's standard (`standard.test.ts`).
// MEASURED on agent/world-giants-lean c27d9a33 with this file, Dec 12, 2026: 79 of 79, no fault found. THAT IT
// BITES, four controls by hand, each set back: the bit not read on a dead item (bigMomentOf of ./big.ts): 52 failed
// (every body: the tick of the blow against the living held one, and the bit's own clause); the freeze's pose by
// the screen's clock in ./big.ts: 22 failed (the 21 giants and the Ogre, the freeze); the same in ./badger.ts,
// ./warchief.ts and ./fox.ts: 3 failed (those three); the same in layeredPoseAt of ./layered.ts: 1 failed (the
// Quarrelmaster).
// Needs no picture and no pack: a book of the test's own answers every frame of a body. Every tick is read by name
// from the body's clips; a number typed here is the test's own asking, no number of the game.
// TURNED on Dec 13, 2026 (row O3647, ./giants-in-ice.test.ts): the book answers NO PIECE OF THE PAINTED ICE. Since
// that day a LIVING giant or boss held on a book that holds the ice's pieces is laid IN the painted ice (the ice's
// half under it, the veil on its shape, the half over it) and a dead one wears none (the lead's gp244: "the ice
// leaves at the deaths first step"; asked by giants-in-ice.test.ts, its case (6)). On the book that answered every
// name, the pieces' too, clause (2) read red at all 26 bodies, 7:56:53 AM MT (MEASURED; its cause READ in
// ./painter.ts and ./layered.ts, not measured apart: the ice and the veil of the living one). It asks the body's
// own key, recoil and flinch: on this book the painter lays no ice of either body (the ice of code is the scene's
// item's), as on every book before that day, and the clause asks what it asked.
import { describe, expect, it } from 'vitest';
import type { FrameBook, FrameFacts } from '../../../../src/world/bodies/regular';
import { LINES } from '../../../../src/world/bodies/big/index';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import { giantBody, GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART } from '../../../../src/world/bodies/big/giant';
import { flankerGiantBody, GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART } from '../../../../src/world/bodies/big/flanker';
import { heavyGiantBody, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART } from '../../../../src/world/bodies/big/heavy';
import { chargerGiantBody, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART } from '../../../../src/world/bodies/big/charger';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import { badgerBody } from '../../../../src/world/bodies/big/badger';
import { warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { foxBody } from '../../../../src/world/bodies/big/fox';
import { quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';
import { STANDARD_PART } from '../../../../src/world/bodies/big/standard';
import { CAPTAIN_PART } from '../../../../src/world/bodies/big/captain';
import { HOUNDMASTER_PART } from '../../../../src/world/bodies/big/houndmaster';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { GLASS } from '../../../../src/world/bodies/ice';
import type { BigClips } from '../../../../src/world/bodies/big/big';

/** A frame of the test: every picture of every part, and the shadow, answer it; no piece of the painted ice does (the head of this file, TURNED). */
const FACTS: FrameFacts = { wL: 2, hL: 3, ax: 0.5, ay: 0.875 };
const book: FrameBook = (name) => (name.startsWith(`${GLASS.part}/`) ? null : FACTS);

/** What the rules held a body in when it was felled: the words its item said of a state, with the ticks the state lasts and how far in it was. */
interface Held { readonly name: string; readonly state: string | undefined; readonly card: string | undefined; readonly ticks: number; readonly into: number; readonly bits: number }
/** The first, the middle and the last tick of a state of `ticks` ticks. */
const three = (ticks: number): number[] => [...new Set([0, Math.floor(ticks / 2), ticks - 1])];
const RESTS = 24;

/** The holds a giant or a boss is felled in: no state, a rest with an end, an opening, a stand of the bag, every card's recovery. */
function holdsOf(clips: BigClips): Held[] {
  const out: Held[] = [
    { name: 'no state', state: undefined, card: undefined, ticks: 0, into: 0, bits: 0 },
    ...three(RESTS).map((into) => ({ name: `rest, ${into} ticks in`, state: 'rest', card: undefined, ticks: RESTS, into, bits: 0 })),
    ...three(RESTS).map((into) => ({ name: `opening, ${into} ticks in`, state: 'opening', card: undefined, ticks: RESTS, into, bits: FLAG.open })),
    // a stand of the bag, whose word on the item is `beat` with no card (src/sim/boss/beat.ts; the Quarrelmaster's jam poses by it)
    ...three(RESTS).map((into) => ({ name: `a stand of the bag (beat), ${into} ticks in`, state: 'beat', card: undefined, ticks: RESTS, into, bits: 0 })),
  ];
  for (const a of clips.attacks) {
    const ticks = Math.ceil(a.recovery.ticks);
    for (const into of three(ticks)) out.push({ name: `recovery of ${a.names[0]!}, ${into} ticks in`, state: 'recovery', card: a.names[0]!, ticks, into, bits: 0 });
  }
  return out;
}

/** Every giant and boss by its part, with its clips. */
const BODIES: readonly (readonly [string, BigClips])[] = [
  ...[GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART].map((p) => { const b = giantBody(p); return [b.part, b.clips] as const; }),
  ...[GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART].map((p) => { const b = flankerGiantBody(p); return [b.part, b.clips] as const; }),
  ...[GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => { const b = heavyGiantBody(p); return [b.part, b.clips] as const; }),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART].map((p) => { const b = chargerGiantBody(p); return [b.part, b.clips] as const; }),
  ...[ogreBody(), badgerBody(), warchiefBody(), foxBody(), quarrelmasterBody()].map((b) => [b.part, b.clips] as const),
];
/** A line of the game with its clips: the look and form the rules say, and the painter the game installs. */
const ASKED = BODIES.map(([part, clips]) => {
  const keys = partKeys(part as Parameters<typeof partKeys>[0]);
  const line = LINES.find((l) => l.look === keys.look && l.form === keys.form);
  return { name: `${keys.look} ${keys.form}`, look: keys.look, form: keys.form, clips, holds: holdsOf(clips), paint: line?.painter(book) };
});
type Asked = (typeof ASKED)[number];
/** The lines of LINES not asked here, by the look and form of their parts: the standard, and the lines an elite's painter lays (the head of this file, NOT IN IT). */
const LEFT_OUT = [STANDARD_PART, CAPTAIN_PART, HOUNDMASTER_PART].map((p) => partKeys(p)).map((k) => `${k.look} ${k.form}`);

/** The tick of the blow, far from 0, and the shares of a tick a picture may be drawn at. The test's own. */
const DIED = 7000;
const SHARES = [0, 1 / 4, 1 / 2, 3 / 4];
const deg = (d: number): number => (d * Math.PI) / 180;
/** The aims asked, each with the side the scene has turned the body to. */
const AIMS: readonly (readonly [number, number])[] = [[deg(25), 1], [deg(-40), 1], [Math.PI - deg(25), -1]];

const item = (b: Asked, over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: b.look, form: b.form, t: 0, value: 1, flags: 0, speed: 0, since: 0, ...over } as unknown as WorldItem);
/** The clock of a state the body was `into` ticks into on the tick of the blow. */
const clockOf = (h: Held): Record<string, unknown> => (h.state === undefined ? {} : { card: h.card, stateSince: DIED - h.into, until: DIED - h.into + h.ticks });
/** The living held item on the tick of the blow: the bit of the stun, the words of its state, the blow's tick. */
const living = (b: Asked, h: Held, angle: number, facing: number): WorldItem =>
  item(b, { ...(h.state === undefined ? {} : { state: h.state }), ...clockOf(h), hitAt: DIED, angle, facing, flags: FLAG.stunned | h.bits });
/** Its dead item as the scene says it: the last word as `diedIn`, the card, the clock and the aim; no state; the bits `flags`. */
const dead = (b: Asked, h: Held, angle: number, facing: number, flags: number): WorldItem =>
  item(b, { ...(h.state === undefined ? {} : { diedIn: h.state }), ...clockOf(h), hitAt: DIED, deadAt: DIED, angle, facing, flags });

/** Everything the painter lays of an item at a moment, in its order: pictures and shapes, each with all it was laid by. */
function laidBy(b: Asked, it: WorldItem, now: number): string {
  const laid: string[] = [];
  const push = (kind: string) => (...all: unknown[]): void => { laid.push(`${kind} ${JSON.stringify(all)}`); };
  b.paint!(it, { now, flashing: 'on', add: push('add'), picture: push('picture'), shapeOf: push('shapeOf') } as unknown as WorldSink);
  return JSON.stringify(laid);
}
/** The first few of a list of faults, and how many there are: a red names its cases without a wall of them. */
const told = (moved: readonly string[]): { n: number; first: readonly string[] } => ({ n: moved.length, first: moved.slice(0, 6) });

describe('a giant or a boss felled inside a Freeze, by the game\'s own painters', () => {
  it('asks every line of LINES that a big body\'s painter lays, each with a freeze at its death and a recovery to be felled in', () => {
    expect(ASKED.filter((b) => !b.paint).map((b) => b.name)).toEqual([]);
    // what is left of LINES is the lines named above, each by its part, and no line more (as ./freeze-still.test.ts asks it of its own)
    expect(LINES.map((l) => `${l.look} ${l.form}`).filter((n) => !ASKED.some((b) => b.name === n)).sort()).toEqual([...LEFT_OUT].sort());
    for (const b of ASKED) {
      expect(b.clips.times.deathHitstop, b.name).toBeGreaterThan(1);
      expect(b.holds.filter((h) => h.state === 'recovery').length, b.name).toBeGreaterThan(0);
    }
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s, felled inside a Freeze: every tick of the death\'s freeze, and every share of a tick, is laid as the tick of the blow', (_name, b) => {
    const moved: string[] = [];
    let seen = 0;
    for (const h of b.holds) for (const [angle, facing] of AIMS) {
      const it0 = dead(b, h, angle, facing, FLAG.stunned | h.bits);
      const first = laidBy(b, it0, DIED);
      expect(first.length, h.name).toBeGreaterThan(2);
      for (let k = 0; k < b.clips.times.deathHitstop; k++) for (const share of SHARES) {
        if (k + share >= b.clips.times.deathHitstop) continue;
        if (laidBy(b, it0, DIED + k + share) !== first) moved.push(`${h.name}, aim ${angle.toFixed(3)} facing ${facing}: tick ${k} of the freeze, share ${share}`);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(told(moved)).toEqual(told([]));
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s, felled inside a Freeze: the tick of the blow is laid as the living held body was laid on it', (_name, b) => {
    const moved: string[] = [];
    let seen = 0;
    for (const h of b.holds) for (const [angle, facing] of AIMS) {
      if (laidBy(b, dead(b, h, angle, facing, FLAG.stunned | h.bits), DIED) !== laidBy(b, living(b, h, angle, facing), DIED)) moved.push(`${h.name}, aim ${angle.toFixed(3)} facing ${facing}`);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
    expect(told(moved)).toEqual(told([]));
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s: the bit is what does it: the same death without the bit of the hold is laid otherwise on the tick of the blow', (_name, b) => {
    let other = 0;
    for (const h of b.holds) for (const [angle, facing] of AIMS) {
      if (laidBy(b, dead(b, h, angle, facing, h.bits), DIED) !== laidBy(b, dead(b, h, angle, facing, FLAG.stunned | h.bits), DIED)) other += 1;
    }
    expect(other).toBeGreaterThan(0);
  });
});
