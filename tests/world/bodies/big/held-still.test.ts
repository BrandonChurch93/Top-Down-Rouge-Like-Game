// EVERY BIG BODY HELD, AS IT IS LAID, by the giants' painter, Dec 12, 2026 (row O2614's own question asked of a
// hold: tests/world/bodies/big/held.test.ts and held-every.test.ts hold the POSE of a held body, the lead's ruling
// of Dec 6, 2026, 7:48 AM MT, "A HELD GIANT HOLDS HIS KEY as a regular does"; the fault of dead-aim.test.ts lay
// past the pose, in a layer that read the screen's clock). Here, by THE PAINTER THE GAME INSTALLS for every giant,
// boss and named elite (`LINES` of src/world/bodies/big/index.ts), a body the rules hold (the item's bit of a
// stun: game-plan/GAME-PLAN-systems.md l.175, "it cannot move or attack") is laid, on every tick of the hold and
// at every share of a tick between two, exactly as on the hold's first tick: every picture and shape, in order,
// with all it is laid by. The hold is played as the rules play it: the state's first tick and its end move on by
// one each held tick (src/sim/boss/role.ts, `held`: "own.until += 1; own.from += 1"; src/sim/enemies/index.ts,
// `standStill`), the speed told is none, and a blow lands every few ticks (the item says its tick; the flash's
// bit is not set, so what is asked is the body alone). Asked: no state (it stood or walked), a rest with an end,
// an opening, and the recovery of every card at its first, middle and last tick; of the two named elites, whom
// the rules hold in a tell and a strike too, those as well. NOT ASKED of a giant or a boss: a tell or a strike,
// which no hold stops (src/world/bodies/big/big.ts, FREE_OF_A_HOLD). NOT HELD HERE: the Warchief's standard
// (`standard.test.ts`). The aim stands through the hold: what the rules say of a held body's aim is theirs.
// MEASURED on agent/world-giants-lean 81b3df28 with this file, Dec 12, 2026: 85 of 85, no fault found. THAT IT
// BITES, three controls by hand, each set back: the hold not read in `alive` of ./big.ts: 52 failed (the 26 giants
// and bosses, held and held-and-struck); `held` false in eliteMomentOf of ./elite.ts: 4 failed (the two elites,
// both); the blow's tick left on a held moment in `alive` of ./big.ts: 25 failed (every giant and boss held and
// struck but the Fox, whose own pose drops the blow, ./fox.ts).
// Needs no picture and no pack: a book of the test's own answers every frame. Every tick is read by name from the
// body's clips; a number typed here is the test's own asking, no number of the game.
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
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import type { BigClips } from '../../../../src/world/bodies/big/big';
import type { EliteClips } from '../../../../src/world/bodies/big/elite';
import { CAPTAIN_PART, captainBody } from '../../../../src/world/bodies/big/captain';
import { HOUNDMASTER_PART, houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';

/** A frame of the test: every picture of every part, and the shadow, answer it. */
const FACTS: FrameFacts = { wL: 2, hL: 3, ax: 0.5, ay: 0.875 };
const book: FrameBook = () => FACTS;

/** What a hold asks of a body: the words its item says of a state, with the ticks the state lasts. */
interface Held { readonly name: string; readonly state: string | undefined; readonly card: string | undefined; readonly ticks: number; readonly into: number }
/** The first, the middle and the last tick of a state of `ticks` ticks. */
const three = (ticks: number): number[] => [...new Set([0, Math.floor(ticks / 2), ticks - 1])];
const RESTS = 24;

/** The holds asked of a giant or a boss: no state, a rest with an end, an opening, every card's recovery. */
function holdsOfBig(clips: BigClips): Held[] {
  const out: Held[] = [
    { name: 'no state', state: undefined, card: undefined, ticks: 0, into: 0 },
    ...three(RESTS).map((into) => ({ name: `rest, ${into} ticks in`, state: 'rest', card: undefined, ticks: RESTS, into })),
    ...three(RESTS).map((into) => ({ name: `opening, ${into} ticks in`, state: 'opening', card: undefined, ticks: RESTS, into })),
  ];
  for (const a of clips.attacks) {
    const ticks = Math.ceil(a.recovery.ticks);
    for (const into of three(ticks)) out.push({ name: `recovery of ${a.names[0]!}, ${into} ticks in`, state: 'recovery', card: a.names[0]!, ticks, into });
  }
  return out;
}
/** The holds asked of a named elite: no state, and the tell, the strike and the recovery of every card. */
function holdsOfElite(clips: EliteClips): Held[] {
  const out: Held[] = [{ name: 'no state', state: undefined, card: undefined, ticks: 0, into: 0 }];
  for (const a of clips.attacks) for (const [state, clip] of [['tell', a.tell], ['strike', a.strike], ['recover', a.recovery]] as const) {
    const ticks = Math.ceil(clip.ticks);
    for (const into of three(ticks)) out.push({ name: `${state} of ${a.names[0]!}, ${into} ticks in`, state, card: a.names[0]!, ticks, into });
  }
  return out;
}

/** Every giant and boss by its part with the holds asked of it, then the two named elites. */
const BODIES: readonly (readonly [string, Held[]])[] = [
  ...[GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART].map((p) => { const b = giantBody(p); return [b.part, holdsOfBig(b.clips)] as const; }),
  ...[GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART].map((p) => { const b = flankerGiantBody(p); return [b.part, holdsOfBig(b.clips)] as const; }),
  ...[GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => { const b = heavyGiantBody(p); return [b.part, holdsOfBig(b.clips)] as const; }),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART].map((p) => { const b = chargerGiantBody(p); return [b.part, holdsOfBig(b.clips)] as const; }),
  ...[ogreBody(), badgerBody(), warchiefBody(), foxBody(), quarrelmasterBody()].map((b) => [b.part, holdsOfBig(b.clips)] as const),
  ...[captainBody(CAPTAIN_PART), houndmasterBody(HOUNDMASTER_PART)].map((b) => [b.part, holdsOfElite(b.clips)] as const),
];
/** The line not held here, by the look and form of its part (the head of this file says why). */
const LEFT_OUT = [STANDARD_PART].map((p) => partKeys(p)).map((k) => `${k.look} ${k.form}`);
/** A line of the game with its holds: the look and form the rules say, and the painter the game installs. */
const ASKED = BODIES.map(([part, holds]) => {
  const keys = partKeys(part as Parameters<typeof partKeys>[0]);
  const line = LINES.find((l) => l.look === keys.look && l.form === keys.form);
  return { name: `${keys.look} ${keys.form}`, look: keys.look, form: keys.form, holds, paint: line?.painter(book) };
});
type Asked = (typeof ASKED)[number];

/** A tick far from 0 at which a hold begins, its length, a blow every so many ticks, and the shares of a tick a picture may be drawn at. The test's own. */
const FROM = 7000, TICKS = 24, HIT_EVERY = 5;
const SHARES = [0, 1 / 4, 1 / 2, 3 / 4];
const deg = (d: number): number => (d * Math.PI) / 180;
/** The aims asked, each with the side the scene has turned the body to. */
const AIMS: readonly (readonly [number, number])[] = [[deg(25), 1], [deg(-40), 1], [Math.PI - deg(25), -1]];

/** The item of a held body on the `k`-th tick of its hold: the state's first tick and its end moved on by `k`. */
function heldItem(b: Asked, h: Held, k: number, hitAt: number | undefined, angle: number, facing: number, flags: number): WorldItem {
  const words = h.state === undefined ? {} : { state: h.state, card: h.card, stateSince: FROM - h.into + k, until: FROM - h.into + h.ticks + k };
  return { kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle, arc: 0, facing, look: b.look, form: b.form, t: 0, value: 1, flags, speed: 0, since: 0, hitAt, ...words } as unknown as WorldItem;
}

/** Everything the painter lays of an item at a moment, in its order: pictures and shapes, each with all it was laid by. */
function laidBy(b: Asked, it: WorldItem, now: number): string {
  const laid: string[] = [];
  const push = (kind: string) => (...all: unknown[]): void => { laid.push(`${kind} ${JSON.stringify(all)}`); };
  b.paint!(it, { now, flashing: 'on', add: push('add'), picture: push('picture'), shapeOf: push('shapeOf') } as unknown as WorldSink);
  return JSON.stringify(laid);
}

/** The moments of a hold that are not laid as its first: the hold played with the bits `flags`, a blow every `hitEvery` ticks (0: none). */
function movedIn(b: Asked, flags: number, hitEvery: number): { seen: number; moved: string[] } {
  const moved: string[] = [];
  let seen = 0;
  for (const h of b.holds) for (const [angle, facing] of AIMS) {
    const first = laidBy(b, heldItem(b, h, 0, undefined, angle, facing, flags), FROM);
    expect(first.length, h.name).toBeGreaterThan(2);
    let hitAt: number | undefined;
    for (let k = 0; k < TICKS; k++) {
      if (hitEvery > 0 && k > 0 && k % hitEvery === 0) hitAt = FROM + k;
      for (const share of SHARES) {
        if (laidBy(b, heldItem(b, h, k, hitAt, angle, facing, flags), FROM + k + share) !== first) moved.push(`${h.name}, aim ${angle.toFixed(3)} facing ${facing}: tick ${k} of the hold, share ${share}`);
        seen += 1;
      }
    }
  }
  return { seen, moved };
}
/** The first few of a list of faults, and how many there are: a red names its cases without a wall of them. */
const told = (moved: readonly string[]): { n: number; first: readonly string[] } => ({ n: moved.length, first: moved.slice(0, 6) });

describe('a hold by the game\'s own painters of the giants, the bosses and the named elites', () => {
  it('asks every line of LINES but the standard, each by a painter of the game, with a recovery to be held in', () => {
    expect(ASKED.filter((b) => !b.paint).map((b) => b.name)).toEqual([]);
    expect(LINES.map((l) => `${l.look} ${l.form}`).filter((n) => !ASKED.some((b) => b.name === n)).sort()).toEqual([...LEFT_OUT].sort());
    for (const b of ASKED) expect(b.holds.filter((h) => h.state === 'recovery' || h.state === 'recover').length, b.name).toBeGreaterThan(0);
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s, held: every tick of the hold, and every share of a tick, is laid as its first', (_name, b) => {
    const { seen, moved } = movedIn(b, FLAG.stunned, 0);
    expect(seen).toBeGreaterThan(0);
    expect(told(moved)).toEqual(told([]));
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s, held and struck every few ticks: still laid as on the hold\'s first tick', (_name, b) => {
    const { seen, moved } = movedIn(b, FLAG.stunned, HIT_EVERY);
    expect(seen).toBeGreaterThan(0);
    expect(told(moved)).toEqual(told([]));
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s, free (the bit not set), the same words: it is NOT laid as one still (the hold is the bit\'s doing, and the test can see a body move)', (_name, b) => {
    const { seen, moved } = movedIn(b, 0, 0);
    expect(seen).toBeGreaterThan(0);
    expect(moved.length).toBeGreaterThan(0);
  });
});
