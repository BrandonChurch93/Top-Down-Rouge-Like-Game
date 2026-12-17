// THE FREEZE OF A DEATH, BY THE GAME'S OWN PAINTERS OF EVERY GIANT AND BOSS (work/OWED.md, O2614; my pick of the next
// row to the keeper, Dec 12, 2026, 12:59 AM MT, rule 24 (6)).
// THE PLAN: the freeze of a death is the picture of the tick it died, held without motion (game-plan/ENEMIES-bosses.md
// l.223, "a tiny freeze"; the PICK in bigPoseAt, src/world/bodies/big/big.ts).
// WHAT STOOD: ./died-in.test.ts holds the POSE a dead big body shows through the freeze. A pose is not all a painter
// lays: ./dead-aim.test.ts found the Quarrelmaster kicking his bow on through the freeze, his pose still, because a
// LAYER read the screen's clock (cured in ./layered.ts, layClock). This file asks the same of every other painter.
// WHAT IS HELD HERE: for every line of LINES (src/world/bodies/big/index.ts) that is a giant or a boss, by the
// painter the game itself installs: killed in the tell, the strike or the recovery of any of its cards (the dead
// item saying the word, the card, the clock and the aim, as the contract has the scene say them, ./died-in.test.ts),
// or killed with no word, on every tick of the freeze the painter lays exactly what it lays on the tick of the blow:
// the same pictures and shapes in the same order, each at its place, its size, its turn, its tint and its strength.
// And for a death in a card: what it lays on the tick of the blow is what it laid of the living item on that tick.
// NOT HELD HERE, named: the two named elites (the Ironclad Captain, the Houndmaster: an elite's clips are of
// ./elite.ts, another shape) and the Warchief's standard (an item of its own under the form `part`,
// ./standard.test.ts).
// MEASURED Dec 12, 2026 on 2b7ed4eb: 79 of 79 on its first ride: NO FAULT FOUND in a painter beside the one of
// ./dead-aim.test.ts. THAT IT BITES, four controls by hand, each set back md5-equal: layClock of ./layered.ts off:
// 1 failed (the Quarrelmaster's freeze); the pose of the freeze by the screen's clock in ./big.ts: 44 failed (the
// 21 giants and the Ogre, whose pose is bigPoseAt's, both ways of dying); the same in ./badger.ts,
// ./warchief.ts and ./fox.ts: 6 failed (those three, both ways); the word of the dead item not read (blowMoment of
// ./big.ts): 26 failed (every body, the tick of the blow against the living one).
// Needs no picture and no pack: a book of the test's own answers every frame. Every tick is read by name from the
// body's clips; an angle typed here is an angle of the test's own asking, no number of the game.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import type { FrameBook, FrameFacts } from '../../../../src/world/bodies/regular';
import type { BigAttack, BigClips } from '../../../../src/world/bodies/big/big';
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
import { CAPTAIN_PART } from '../../../../src/world/bodies/big/captain';
import { HOUNDMASTER_PART } from '../../../../src/world/bodies/big/houndmaster';
import { STANDARD_PART } from '../../../../src/world/bodies/big/standard';

/** A frame of the test: every picture of every part, and the shadow, answer it. */
const FACTS: FrameFacts = { wL: 2, hL: 3, ax: 0.5, ay: 0.875 };
const book: FrameBook = () => FACTS;

/** The clips of every giant and boss, by its part. */
const CLIPS: readonly (readonly [string, BigClips])[] = [
  ...[GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART].map((p) => { const b = giantBody(p); return [b.part, b.clips] as const; }),
  ...[GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART].map((p) => { const b = flankerGiantBody(p); return [b.part, b.clips] as const; }),
  ...[GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => { const b = heavyGiantBody(p); return [b.part, b.clips] as const; }),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART].map((p) => { const b = chargerGiantBody(p); return [b.part, b.clips] as const; }),
  ...[ogreBody(), badgerBody(), warchiefBody(), foxBody(), quarrelmasterBody()].map((b) => [b.part, b.clips] as const),
];
/** The lines not held here, by the look and form of their parts (the head of this file says why). */
const LEFT_OUT = [CAPTAIN_PART, HOUNDMASTER_PART, STANDARD_PART].map((p) => partKeys(p)).map((k) => `${k.look} ${k.form}`);
/** A line of the game with its clips: the look and form the rules say, and the painter the game installs. */
const ASKED = CLIPS.map(([part, clips]) => {
  const keys = partKeys(part as Parameters<typeof partKeys>[0]);
  const line = LINES.find((l) => l.look === keys.look && l.form === keys.form);
  return { name: `${keys.look} ${keys.form}`, look: keys.look, form: keys.form, clips, paint: line?.painter(book) };
});

/** A tick far from 0 at which the tests begin a state. The test's own, no number of the game. */
const T0 = 7000;
type Asked = (typeof ASKED)[number];
const item = (b: Asked, over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: b.look, form: b.form, t: 0, value: 1, flags: 0, speed: 0, since: 0, ...over } as unknown as WorldItem);
/** The living item in a state of a card, hit on the tick `died`, aiming at `angle`. */
const living = (b: Asked, word: string, card: string, ticks: number, died: number, angle: number, facing: number): WorldItem =>
  item(b, { state: word, card, stateSince: T0, until: T0 + ticks, hitAt: died, angle, facing });
/** Its dead item as the contract has the scene say it: the last word as `diedIn`, the card, the clock and the aim; no state. */
const dead = (b: Asked, word: string | undefined, card: string | undefined, ticks: number, died: number, angle: number, facing: number): WorldItem =>
  item(b, { ...(word === undefined ? {} : { diedIn: word, card, stateSince: T0, until: T0 + ticks }), hitAt: died, deadAt: died, angle, facing });

/** Everything the painter lays of an item at a tick, in its order: pictures and shapes, each with all it was laid by. */
function laidBy(b: Asked, it: WorldItem, now: number): string[] {
  const laid: string[] = [];
  const push = (kind: string) => (...all: unknown[]): void => { laid.push(`${kind} ${JSON.stringify(all)}`); };
  b.paint!(it, { now, flashing: 'on', add: push('add'), picture: push('picture'), shapeOf: push('shapeOf') } as unknown as WorldSink);
  return laid;
}

/** Every card of a body in its three phases, three ticks of each: the first, the middle, the last. */
function* blows(clips: BigClips): Generator<readonly [string, string, number, number]> {
  for (const a of clips.attacks) for (const [word, clip] of [['tell', a.tell], ['strike', a.strike], ['recovery', a.recovery]] as readonly (readonly [string, BigAttack['tell']])[]) {
    const ticks = Math.ceil(clip.ticks);
    for (const died of new Set([T0, T0 + Math.floor(ticks / 2), T0 + ticks - 1])) yield [word, a.names[0]!, ticks, died];
  }
}
const deg = (d: number): number => (d * Math.PI) / 180;
/** The aims asked, each with the side the scene has turned the body to. */
const AIMS: readonly (readonly [number, number])[] = [[deg(25), 1], [deg(-40), 1], [Math.PI - deg(25), -1]];
/** The first few of a list of faults, and how many there are: a red names its cases without a wall of them. */
const told = (moved: readonly string[]): { n: number; first: readonly string[] } => ({ n: moved.length, first: moved.slice(0, 6) });

describe('the freeze of a death by the game\'s own painters of the giants and the bosses', () => {
  it('asks every line of LINES but the two named elites and the standard, each by a painter of the game, with a freeze and a card to die in', () => {
    expect(ASKED.filter((b) => !b.paint).map((b) => b.name)).toEqual([]);
    expect(LINES.map((l) => `${l.look} ${l.form}`).filter((n) => !ASKED.some((b) => b.name === n)).sort()).toEqual([...LEFT_OUT].sort());
    for (const b of ASKED) {
      expect(b.clips.times.deathHitstop, b.name).toBeGreaterThan(1);
      expect([...blows(b.clips)].length, b.name).toBeGreaterThan(0);
    }
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s, killed in a card: every tick of the freeze is laid as the tick of the blow', (_name, b) => {
    const moved: string[] = [];
    let seen = 0;
    for (const [word, card, ticks, died] of blows(b.clips)) for (const [angle, facing] of AIMS) {
      const it0 = dead(b, word, card, ticks, died, angle, facing);
      const first = laidBy(b, it0, died);
      expect(first.length, `${word} ${card}`).toBeGreaterThan(0);
      for (let now = died + 1; now < died + b.clips.times.deathHitstop; now++) {
        if (JSON.stringify(laidBy(b, it0, now)) !== JSON.stringify(first)) moved.push(`${word} ${card}, died ${died - T0} ticks in, aim ${angle.toFixed(3)} facing ${facing}, tick ${now - died} of the freeze`);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(told(moved)).toEqual(told([]));
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s, killed in a card: the tick of the blow is laid as the living body was laid on it', (_name, b) => {
    const moved: string[] = [];
    let seen = 0;
    for (const [word, card, ticks, died] of blows(b.clips)) for (const [angle, facing] of AIMS) {
      if (JSON.stringify(laidBy(b, dead(b, word, card, ticks, died, angle, facing), died)) !== JSON.stringify(laidBy(b, living(b, word, card, ticks, died, angle, facing), died))) moved.push(`${word} ${card}, died ${died - T0} ticks in, aim ${angle.toFixed(3)} facing ${facing}`);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
    expect(told(moved)).toEqual(told([]));
  });

  it.each(ASKED.map((b) => [b.name, b] as const))('%s, killed with no word on its dead item: every tick of the freeze is laid as the tick of the blow', (_name, b) => {
    const moved: string[] = [];
    for (const [angle, facing] of AIMS) {
      const it0 = dead(b, undefined, undefined, 0, T0, angle, facing);
      const first = laidBy(b, it0, T0);
      expect(first.length).toBeGreaterThan(0);
      for (let now = T0 + 1; now < T0 + b.clips.times.deathHitstop; now++) if (JSON.stringify(laidBy(b, it0, now)) !== JSON.stringify(first)) moved.push(`aim ${angle.toFixed(3)} facing ${facing}, tick ${now - T0} of the freeze`);
    }
    expect(told(moved)).toEqual(told([]));
  });
});
