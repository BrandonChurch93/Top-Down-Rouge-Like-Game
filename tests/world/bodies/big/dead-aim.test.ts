// A BODY PAINTED IN LAYERS, KILLED IN A CARD, KEEPS ITS AIM THROUGH THE FREEZE (work/OWED.md, O2614; the keeper's lot
// QS of Dec 12, 2026, 12:33 AM MT: "where src/world/bodies/big/layered.ts reads the dead body's angle and, for a
// body of a fight, diedIn ... and the test of main that holds each, or NONE").
// WHAT STOOD: ./died-in.test.ts holds the POSE a dead big body shows through the freeze (the Quarrelmaster among
// them, by `layeredPoseAt`) and, for the Fox, the side his dead item's aim lays him on. NO TEST HELD WHAT
// `layeredPainter` LAYS of a dead item: the weapon, hung on the shoulder and turned to the item's `angle`
// (src/world/bodies/big/layered.ts, `aimOf(item.angle, item.facing, margin)`).
// THE WORD (the contract builder's, src/contracts/world.ts, as ./died-in.test.ts quotes it): "YOU MAY READ on the
// dead item of a body of a fight ...: `diedIn` (the living item's last word of `state`), `card`, `stateSince`,
// `until`, and `angle` (the living item's aim at the blow ...)." "NOT GRANTED: `spin`."
// THE PLAN: the freeze of a death is the picture of the tick it died (game-plan/ENEMIES-bosses.md l.223, "a tiny
// freeze"; the PICK in bigPoseAt, src/world/bodies/big/big.ts).
// WHAT IS HELD HERE, of the Brigand Quarrelmaster, the one body painted in layers: killed in the tell, the strike
// or the recovery of any of his cards, his dead item saying the word, the card, the clock and the aim, the painter
// lays on every tick of the freeze exactly what it laid of the living item on the tick he died: the same pictures
// in the same order, each at its place, its size, its turn, its tint and its strength; and the knuckle of his
// crank hand stands where it stood (`knuckleOf`, read by the effects' painter).
// THE FAULT THIS FILE FOUND, RED FIRST (Dec 12, 2026, on d5928f96: 2 of 5 failed): the layers were laid by the
// clock of the screen, not of the blow, so a Quarrelmaster killed in the strike of his Tracking Burst went on
// kicking his bow from bolt to bolt through the freeze, and the knuckle with it (./quarrelmaster.ts, layPlain: the
// kick of a burst is read from `now - at.stateSince`, and the dead item keeps `stateSince`): 105 lays moved, every
// one of them in that strike, on every tick of the freeze after its first. THE CURE: layClock of layered.ts.
// THE CONTROL, by hand and set back: an aim not read off a dead item fails the second clause and the fourth.
// Needs no picture and no pack: a book of the test's own answers every frame. Every tick is read by name from his
// clips; an angle typed here is an angle of the test's own asking, no number of the game.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook, FrameFacts } from '../../../../src/world/bodies/regular';
import type { BigAttack } from '../../../../src/world/bodies/big/big';
import { knuckleOf, layeredPainter } from '../../../../src/world/bodies/big/layered';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';

const P = QUARRELMASTER_PART;
const body = quarrelmasterBody();
const clips = body.clips;
/** A frame of the test: every picture of the part, and the shadow, answer it. */
const FACTS: FrameFacts = { wL: 2, hL: 3, ax: 0.5, ay: 0.875 };
const book: FrameBook = () => FACTS;
const paint = layeredPainter(body, book);
const deg = (d: number): number => (d * Math.PI) / 180;

/** A tick far from 0 at which the tests begin a state. The test's own, no number of the game. */
const T0 = 7000;
const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, since: 0, ...over } as unknown as WorldItem);
/** The living item in a state of a card, hit on the tick `died`, aiming at `angle`. */
const living = (word: string, card: string, ticks: number, died: number, angle: number, facing: number): WorldItem =>
  item({ state: word, card, stateSince: T0, until: T0 + ticks, hitAt: died, angle, facing });
/** Its dead item as the contract has the scene say it: the last word as `diedIn`, the card, the clock and the aim; no state. */
const dead = (word: string | undefined, card: string, ticks: number, died: number, angle: number, facing: number): WorldItem =>
  item({ ...(word === undefined ? {} : { diedIn: word }), card, stateSince: T0, until: T0 + ticks, hitAt: died, deadAt: died, angle, facing });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
/** Every picture the painter lays of an item at a tick, in its order. */
function laidBy(it: WorldItem, now: number): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now, add: () => { throw new Error('a painted body lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { laid.push({ frame: frame === SHADOW_FRAME ? 'shadow' : frame.slice(P.length + 1), x, y, sx, sy, rot, tint, alpha }); },
    shapeOf: () => { throw new Error('no hit is asked here: the item says no flash'); },
  } as unknown as WorldSink;
  paint(it, sink);
  return laid;
}

/** Every card of his in its three phases, three ticks of each: the first, the middle, the last. */
function* blows(): Generator<readonly [string, string, number, number]> {
  for (const a of clips.attacks) for (const [word, clip] of [['tell', a.tell], ['strike', a.strike], ['recovery', a.recovery]] as readonly (readonly [string, BigAttack['tell']])[]) {
    const ticks = Math.ceil(clip.ticks);
    for (const died of new Set([T0, T0 + Math.floor(ticks / 2), T0 + ticks - 1])) yield [word, a.names[0]!, ticks, died];
  }
}
/** The aims asked, each with the side the scene has turned him to: before him up and down, and the same to his other side. */
const AIMS: readonly (readonly [number, number])[] = [[deg(25), 1], [deg(-40), 1], [deg(70), 1], [Math.PI - deg(25), -1], [-Math.PI + deg(40), -1]];
const freeze = clips.times.deathHitstop;

describe('the Quarrelmaster killed in a card, his dead item saying the word, the card, the clock and the aim', () => {
  it('has a freeze to hold, cards to die in, and a bow that the living aim turns', () => {
    expect(freeze).toBeGreaterThan(1);
    expect([...blows()].length).toBeGreaterThan(0);
    // the living painter turns the weapon with the aim: two aims, two turns, at the end of a tell
    const a = clips.attacks[0]!, ticks = Math.ceil(a.tell.ticks), last = T0 + ticks - 1;
    expect(laidBy(living('tell', a.names[0]!, ticks, last, deg(25), 1), last)).not.toEqual(laidBy(living('tell', a.names[0]!, ticks, last, deg(-40), 1), last));
  });

  it('is laid on every tick of the freeze as he was laid alive on the tick he died: the body\'s key and the bow at its aim', () => {
    let seen = 0;
    const moved: string[] = [];
    for (const [word, card, ticks, died] of blows()) for (const [angle, facing] of AIMS) {
      const alive = laidBy(living(word, card, ticks, died, angle, facing), died);
      expect(alive.length, `${word} ${card}`).toBeGreaterThan(1);
      for (let now = died; now < died + freeze; now++) {
        const laid = laidBy(dead(word, card, ticks, died, angle, facing), now);
        if (JSON.stringify(laid) !== JSON.stringify(alive)) moved.push(`${word} ${card}, died ${died - T0} ticks in, aim ${angle.toFixed(3)} facing ${facing}, tick ${now - died} of the freeze`);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(moved).toEqual([]);
  });

  it('keeps the knuckle of his crank hand where it stood on the tick he died', () => {
    let seen = 0, told = 0;
    for (const [word, card, ticks, died] of blows()) for (const [angle, facing] of AIMS) {
      const alive = knuckleOf(body, living(word, card, ticks, died, angle, facing), died, book);
      if (alive) told += 1;
      for (let now = died; now < died + freeze; now++) {
        expect(knuckleOf(body, dead(word, card, ticks, died, angle, facing), now, book), `${word} ${card}, died ${died - T0} ticks in, tick ${now - died} of the freeze`).toEqual(alive);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
    // not empty: the layer shown says a knuckle in some of these blows
    expect(told).toBeGreaterThan(0);
  });

  it('RED CONTROL: the aim is read off the dead item: another angle on it turns the bow, and no word on it shows no key of the card', () => {
    const a = clips.attacks[0]!, ticks = Math.ceil(a.tell.ticks), last = T0 + ticks - 1, card = a.names[0]!;
    const alive = laidBy(living('tell', card, ticks, last, deg(25), 1), last);
    expect(laidBy(dead('tell', card, ticks, last, deg(25), 1), last)).toEqual(alive);
    const other = laidBy(dead('tell', card, ticks, last, deg(-40), 1), last);
    expect(other).not.toEqual(alive);
    // the same key of the body under the shadow, laid alike: the aim moved the weapon alone
    expect(other.slice(0, 2)).toEqual(alive.slice(0, 2));
    // the dead item of before the word: the flinch of a body that stood, as ./died-in.test.ts holds of every body
    expect(laidBy(dead(undefined, card, ticks, last, deg(25), 1), last)).not.toEqual(alive);
  });

  it('then falls as before: past the freeze the dead item that says the word is laid as the one that says none', () => {
    const a = clips.attacks[0]!, ticks = Math.ceil(a.strike.ticks), card = a.names[0]!, died = T0;
    for (let now = died + freeze; now < died + freeze + clips.times.deathFall; now++) {
      expect(laidBy(dead('strike', card, ticks, died, deg(25), 1), now), `tick ${now - died}`).toEqual(laidBy(dead(undefined, card, ticks, died, deg(25), 1), now));
    }
  });
});
