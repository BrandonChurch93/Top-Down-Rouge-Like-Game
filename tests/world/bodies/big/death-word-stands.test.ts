// A BIG BODY KILLED WHERE ITS FIGHT IS OPEN AND IT STANDS (the Ogre's wall stun and wrong foot), ONCE THE SCENE
// LAYS THE WORD `diedIn` ON ITS DEAD ITEM (src/world/bodies/big/big.ts, blowMoment).
// THE FAULT (the landing builder's dry cut of Dec 10, 2026, 5:59 PM MT, 56 heads over main, the scene's head
// 441f48b3e2f3b8e083d4553e0d7ba33eb843a42a and mine in it): tests/world/bodies/big/death-in-opening.test.ts
// l.260, 4 failed of 105, "body-la1-giant-boar-raider, tick 63: open-1: expected true to be false". THE CAUSE,
// READ in that head's src/scenes/level/model.ts, layDead: the dead item of a fight's body now says `diedIn`, the
// word of state its living item said last, with that item's two ticks; `blowMoment` read that word alive again
// whatever it was, and the words `wallStun` and `wrongFoot` are words of the opening's key (big.ts, STATES), so
// the freeze of such a death held the opening's key. RULED by the lead on Dec 8, 2026, 4:45 AM MT: "A death in
// an open recovery or a wall stun is the death of before ... falls from the first picture with no openings key
// in the freeze"; and the scene lays the bit `open` for a death in the word `opening` alone.
// THE CURE: a word of the opening's key is read from `diedIn` only where the dead item says the bit; without
// the bit the moment says no state, which is the death of before.
// The scene's own path is held by death-in-opening.test.ts (it kills through the scene's model); here the dead
// moment is made by hand with the words the scene's head lays, so the clause is red without the scene's head
// too. Every number is read by name from the body's clips; a tick typed here is a tick of the test's own asking.
import { describe, expect, it } from 'vitest';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigClips, BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import type { LayeredBody } from '../../../../src/world/bodies/big/layered';
import { layeredPoseAt } from '../../../../src/world/bodies/big/layered';
import { giantBody, GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART } from '../../../../src/world/bodies/big/giant';
import { flankerGiantBody, GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART } from '../../../../src/world/bodies/big/flanker';
import { heavyGiantBody, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART } from '../../../../src/world/bodies/big/heavy';
import { chargerGiantBody, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import { badgerBody } from '../../../../src/world/bodies/big/badger';
import { warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import { FIST, holdsPaintedStandard } from '../../../../src/world/bodies/big/carried';
import { foxBody } from '../../../../src/world/bodies/big/fox';
import { quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';

/** A body as the test asks it, as death-in-opening.test.ts asks it: its part, its clips, and the key it shows of a moment. */
interface Asked { readonly part: string; readonly clips: BigClips; readonly key: (m: BigMoment, now: number) => string }
const whole = (body: BigBody): Asked => {
  const pose = (m: BigMoment, now: number): BigPose => (body.poseAt ? body.poseAt(m, now) : bigPoseAt(body.clips, m, now));
  return { part: body.part, clips: body.clips, key: (m, now) => pose(m, now).frame };
};
const layered = (body: LayeredBody): Asked => {
  const pose = (m: BigMoment, now: number): BigPose => layeredPoseAt(body, m, now);
  return { part: body.part, clips: body.clips, key: (m, now) => body.lay(pose(m, now), body.momentOf ? body.momentOf(m) : m, 0, now).body };
};
const BODIES: readonly Asked[] = [
  ...[GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART].map((p) => whole(giantBody(p))),
  ...[GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART].map((p) => whole(flankerGiantBody(p))),
  ...[GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => whole(heavyGiantBody(p))),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART].map((p) => whole(chargerGiantBody(p))),
  whole(ogreBody()), whole(badgerBody()), whole(warchiefBody()), whole(foxBody()), layered(quarrelmasterBody()),
];

/** The tick the test kills a body at, and how long before it the word began and after it the word was to end: ticks of the test's own asking. */
const DIED = 1000, BEGAN = 12, LEFT = 40;
/** A dead moment as before the word: it stands, it says its last hit and its death, no state and no bit. */
const before = (): BigMoment => ({ id: 0, speed: 0, since: 0, hitAt: DIED, deadAt: DIED, open: false });
/** The same as the scene's head lays it for a death in the word `word`: the word and the living item's two ticks; no bit, the word not being the opening. */
const worded = (word: string): BigMoment => ({ ...before(), diedIn: word, stateSince: DIED - BEGAN, until: DIED + LEFT });
/** The keys shown tick by tick from the blow to the fall's end. */
function keysOf(b: Asked, m: BigMoment): string[] {
  const out: string[] = [], t = b.clips.times;
  for (let now = DIED; now < DIED + t.deathHitstop + t.deathFall; now++) out.push(b.key(m, now));
  return out;
}

describe('a big body killed where its fight is open and it stands, the word of its last state on its dead item', () => {
  it.each(['wallStun', 'wrongFoot'])('died in %s, no bit: no body shows a key of its opening in the freeze or the fall, and every tick shows the key of the death of before', (word) => {
    for (const b of BODIES) {
      const now = keysOf(b, worded(word));
      for (let i = 0; i < b.clips.times.deathHitstop; i++) expect(now[i]!.startsWith('open-'), `${b.part}, tick ${i} after the blow: ${now[i]}`).toBe(false);
      expect(now, b.part).toEqual(keysOf(b, before()));
    }
  });

  it('died in the word `opening` WITH the bit: the freeze holds a key of the opening, as before this cure (the word is read where the bit stands)', () => {
    for (const b of BODIES) {
      const m: BigMoment = { ...before(), open: true, diedIn: 'opening' };
      for (let now = DIED; now < DIED + b.clips.times.deathHitstop; now++) expect(b.key(m, now).startsWith('open-'), `${b.part}, tick ${now}: ${b.key(m, now)}`).toBe(true);
    }
  });
});

// THE WARCHIEF KILLED IN A CARD THAT HOLDS THE STANDARD (src/world/bodies/big/warchief.ts, poseAt; ./carried.ts,
// layCarried, THE FREEZE). HISTORY: on the landing builder's cuts of Dec 10, 2026, 6:13 PM MT, the first trees
// with the scene's `diedIn` and this code together, the word read him into the Roar's key through the freeze
// with his fist raised and EMPTY, the dead part's painter laying the standard on the ground beside him
// (tests/world/bodies/big/carried-death-scene.test.ts, 6 of 6); cured that evening by not reading the word (the
// death of before). NOW (the row the lead gave on Dec 10, 2026, 6:35 PM MT: "the Warchief holding his standard
// through the freeze: yes"): the word IS read, he stands through the freeze as on the tick he died, and his
// painter lays the standard in that fist (carried.test.ts and carried-death-scene.test.ts hold the standard;
// here his own keys). From the freeze's end, the keys of the death of before.
describe('the Warchief killed in his Roar or his Muster Line, the word of his last state on his dead item', () => {
  const b = whole(warchiefBody());
  it.each(['roar', 'muster'].flatMap((card) => ['tell', 'strike'].flatMap((word) => [false, true].map((strong) => [card, word, strong] as const))))('died in the %s, its %s, the stronger picture %s: through the freeze the key he showed alive on that tick, a key that holds the standard; from its end the keys of the death of before', (card, word, strong) => {
    const names = attackOf(b.clips, card)!.names, stop = b.clips.times.deathHitstop;
    for (const name of names) {
      const picture = strong ? { picture: STRONGER_PICTURE } : {};
      const alive = b.key({ id: 0, speed: 0, since: 0, open: false, state: word, card: name, stateSince: DIED - BEGAN, until: DIED + LEFT, ...picture }, DIED);
      expect(alive in FIST || holdsPaintedStandard(alive), `${name}: alive he shows ${alive}`).toBe(true);
      const now = keysOf(b, { ...worded(word), card: name, ...picture });
      for (let i = 0; i < stop; i++) expect(now[i], `${name}, tick ${i} after the blow`).toBe(alive);
      const after = keysOf(b, { ...before(), ...picture });
      expect(now.slice(stop), name).toEqual(after.slice(stop));
      for (const key of now.slice(stop)) expect(key in FIST || holdsPaintedStandard(key), `${name}: ${key} after the freeze`).toBe(false);
    }
  });

  it('red control: alive in the Roar\'s tell he shows a key of FIST; a dead item that says no word shows none; and killed in a card that holds no standard the word is read too', () => {
    const roar = attackOf(b.clips, 'roar')!, reave = attackOf(b.clips, 'reave')!;
    const alive: BigMoment = { id: 0, speed: 0, since: 0, open: false, state: 'tell', card: roar.names[0]!, stateSince: DIED - BEGAN, until: DIED + LEFT };
    expect(b.key(alive, DIED) in FIST, b.key(alive, DIED)).toBe(true);
    for (const key of keysOf(b, before())) expect(key in FIST || holdsPaintedStandard(key), key).toBe(false);
    const inReave = keysOf(b, { ...worded('tell'), card: reave.names[0]! });
    expect(inReave[0], 'the freeze holds the key he showed at the blow').toBe(b.key({ ...alive, card: reave.names[0]! }, DIED));
    expect(inReave[0]).not.toBe(keysOf(b, before())[0]);
  });
});
