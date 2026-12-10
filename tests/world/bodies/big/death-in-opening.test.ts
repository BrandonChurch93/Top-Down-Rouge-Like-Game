// A BIG BODY KILLED IN ITS OPENING (src/world/bodies/big/big.ts, bigPoseAt; ./quarrelmaster.ts; ./fox.ts).
// RULED by the lead on Dec 8, 2026, 3:31 AM MT on the look's sheets: "HIS DEATH IN THE OPENING: THE WAY OF THE
// LOOK, YES, TO BE BUILT. Today a body on its knee stands up to die; the winded key kept through the hitstop and
// the fall begun on the kneeling key reads right. The bow tipping is NOT painted now." And at 3:41 AM MT: "the
// hitstop once, as big.ts stands; the first key of the fall BODY BY BODY through ONE door in big.ts (the clips of
// a body may name the key its fall begins on out of an opening; absent: death-1, as today). Named NOW for the
// Quarrelmaster alone (death-2) ... The Fox Plunder-Rider, whose own code in fox.ts keeps flinch-1: mended in the
// same sha, YES ... The kept test asks every big body with an opening key, the three not asked by the test of
// the moment among them (the Rammer, the Glacial Ram, the Dawn Lancer)."
// RULED by the lead on Dec 8, 2026, 4:21 AM MT on nine sheets, one a body (`assets-src/<part>/proof/KNEE-FALL.json`):
// "THE RULE I TOOK: a key is named where the body is DOWN in its opening (kneeling, squatting, sitting, lying, on
// its fists) and death-1 stands it up on its legs; not where it stands on its feet and death-1 throws its trunk
// back, and not where naming leaves the fall with near-alike keys. NAMED, YES as you picked: Blackthorn Knight
// death-2; Marble Acolyte death-2; Redcap Cutthroat death-2; Gloam Hound death-2; Jackal Raider death-3; Sandstone
// Golem death-3; Powder-Badger death-2 ... NOT NAMED: the Giant Boar Raider ... the Snow Stalker ... a test names
// each body and its key". NAMED below is that list and the Quarrelmaster: the bodies' own clips are held to it.
// RULED by the lead on Dec 9, 2026, 7:58 PM MT on the three sheets of land 6's giants (working looks, in no door
// of the game): "YES to your pick. The Giant Hellhound and the Giant Iron Juggernaut begin the fall out of an
// opening at death-2 (death-1 stands each of them up ...); the Giant Ash Thrall is not named (death-1 ... reads
// as his knees giving)."
// THE WORD is the scene's bit `open` on the dead item (src/world/index.ts, FLAG.open), read by bigMomentOf into
// `open`: a dead moment says no state. A dead moment without the bit is every death of before.
// THE WORD IS READ FROM THE ITEM AS THE SCENE LAYS IT (the last tests of this file): the scene builder's sha
// 8993eec9 (src/scenes/level/model.ts, layDead: `if (d.open) it.flags |= FLAG.open`; bodies.ts, DeadBody.open),
// the lead's order of Dec 8, 2026, 3:31 AM MT: "Then yours: ONE sha over it, the word read from the item, red
// first". Those tests kill the demo scene's giant and its boss through the scene's own model and hand the dead
// item it lists to bigMomentOf: no item is made by hand there.
// THE WORD IS KEPT FOR A DEATH IN THE STAND ALONE. FOUND by me in the rides after 4:34 AM MT and RULED by the lead
// on Dec 8, 2026, 4:45 AM MT: "The scene keeps the bit for the death only where the living items state on its
// last step alive was the word opening ... A death in an open recovery or a wall stun is the death of before ...
// your test holds the three deaths you found (the Quarrelmaster in his open recovery, the Ogre twice in the wall
// stun) as falls from the first picture with no openings key in the freeze." The fight of a boss is open in its
// recoveries too and in the Ogre's wall stun and wrong foot (src/sim/boss/marksman.ts, src/sim/boss/index.ts):
// there the body stands, and a body named would fall from its low key. The words are the fight's own
// (src/sim/contract/types.ts, B11 `pose`), which the scene lays on the living item as its state.
// Every number is read by name from the body's clips; a tick typed here is a tick of the test's own asking.
import { afterEach, describe, expect, it } from 'vitest';
import keysJson from '../../../../src/world/bodies/big/keys.json';
import { ANY, FLAG, register, unregister } from '../../../../src/world/index';
import type { WorldItem } from '../../../../src/contracts/world';
import { bigMomentOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigClips, BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import type { LayeredBody } from '../../../../src/world/bodies/big/layered';
import { layeredPoseAt } from '../../../../src/world/bodies/big/layered';
import { giantBody, GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART } from '../../../../src/world/bodies/big/giant';
import { flankerGiantBody, GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART } from '../../../../src/world/bodies/big/flanker';
import { heavyGiantBody, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART } from '../../../../src/world/bodies/big/heavy';
import { chargerGiantBody, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import { badgerBody, BADGER_PART } from '../../../../src/world/bodies/big/badger';
import { warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { foxBody, FOX_PART } from '../../../../src/world/bodies/big/fox';
import { quarrelmasterBody, QUARRELMASTER_PART } from '../../../../src/world/bodies/big/quarrelmaster';
import type { SimEvent } from '../../../../src/sim/contract/index';
import { demoScene } from '../../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from '../../../scenes/level/run';

/** A body as the test asks it: its part, its clips, and the key it shows of a moment (a layered body: its body's key as it is laid). */
interface Asked { readonly part: string; readonly clips: BigClips; readonly pose: (m: BigMoment, now: number) => BigPose; readonly key: (m: BigMoment, now: number) => string }
const whole = (body: BigBody): Asked => {
  const pose = (m: BigMoment, now: number): BigPose => (body.poseAt ? body.poseAt(m, now) : bigPoseAt(body.clips, m, now));
  return { part: body.part, clips: body.clips, pose, key: (m, now) => pose(m, now).frame };
};
const layered = (body: LayeredBody): Asked => {
  const pose = (m: BigMoment, now: number): BigPose => layeredPoseAt(body, m, now);
  return { part: body.part, clips: body.clips, pose, key: (m, now) => body.lay(pose(m, now), body.momentOf ? body.momentOf(m) : m, 0, now).body };
};

const BODIES: readonly Asked[] = [
  ...[GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART].map((p) => whole(giantBody(p))),
  ...[GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART].map((p) => whole(flankerGiantBody(p))),
  ...[GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => whole(heavyGiantBody(p))),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART].map((p) => whole(chargerGiantBody(p))),
  whole(ogreBody()), whole(badgerBody()), whole(warchiefBody()), whole(foxBody()), layered(quarrelmasterBody()),
];
const QUARRELMASTER = BODIES.find((b) => b.part === QUARRELMASTER_PART)!;

/** THE BODIES NAMED AND THE KEY EACH ONE'S FALL BEGINS ON OUT OF ITS OPENING, counted as the frames name it (death-<n>): the lead's rulings of Dec 8, 2026, 3:41 AM MT (the Quarrelmaster) and 4:21 AM MT (the seven), and of Dec 9, 2026, 7:58 PM MT (the two of land 6). */
const NAMED: ReadonlyMap<string, number> = new Map([
  [QUARRELMASTER_PART, 2],
  [GIANT_KNIGHT_PART, 2],
  [GIANT_ACOLYTE_PART, 2],
  [GIANT_REDCAP_PART, 2],
  [GIANT_GLOAM_PART, 2],
  [GIANT_JACKAL_PART, 3],
  [GIANT_GOLEM_PART, 3],
  [BADGER_PART, 2],
  [GIANT_HELLHOUND_PART, 2],
  [GIANT_JUGGERNAUT_PART, 2],
]);
/** The three the lead looked at and did NOT name (Dec 8, 4:21 AM MT; the Giant Ash Thrall on Dec 9, 7:58 PM MT): each falls from its first key, as every death. */
const LOOKED_AT_AND_NOT_NAMED: readonly string[] = [GIANT_BOAR_PART, GIANT_STALKER_PART, GIANT_ASH_PART];
const namedBodies = BODIES.filter((b) => NAMED.has(b.part)).map((b) => [b.part, b, NAMED.get(b.part)!] as const);
/** The keys of a body's fall out of an opening: from the key it names on. */
const fallOutOfAnOpening = (b: Asked): string[] => keysOfDeath(b).slice((NAMED.get(b.part) ?? 1) - 1);

/** The tick the tests kill a body at, and a dead moment as the scene hands one: it stands, it says its last hit and its death and no state; `open` is the scene's bit. */
const DIED = 1000;
const dead = (open: boolean, over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, speed: 0, since: 0, hitAt: DIED, deadAt: DIED, open, ...over });
/** The moment of the tick it died in its opening, alive: what the hitstop holds. */
const openingAt = (): BigMoment => ({ id: 0, speed: 0, since: 0, hitAt: DIED, open: true, state: 'opening' });
/** The keys shown tick by tick through the fall, each once in the order it first shows. */
function fallOf(b: Asked, m: BigMoment): string[] {
  const seen: string[] = [], t = b.clips.times;
  for (let now = DIED + t.deathHitstop; now < DIED + t.deathHitstop + t.deathFall; now++) { const k = b.key(m, now); if (seen[seen.length - 1] !== k) seen.push(k); }
  return seen;
}
const keysOfDeath = (b: Asked): string[] => Array.from({ length: b.clips.deathKeys }, (_, i) => `death-${i + 1}`);

describe('the big bodies that hold an opening key', () => {
  it('are every part of keys.json with a key of the opening and a death, each asked here once', () => {
    const parts = Object.entries(keysJson.parts).filter(([, p]) => (p.clips as Record<string, number>)['open'] !== undefined && (p.clips as Record<string, number>)['death'] !== undefined).map(([name]) => name);
    expect(BODIES.map((b) => b.part).sort()).toEqual([...parts].sort());
    for (const b of BODIES) { expect(b.clips.times.deathHitstop, b.part).toBeGreaterThan(0); expect(b.clips.deathKeys, b.part).toBeGreaterThan(1); }
  });
});

describe('a big body killed with no word of an opening on its item, as before', () => {
  it.each(BODIES.map((b) => [b.part, b] as const))('%s: stands hit through the hitstop and falls through its keys from the first', (_, b) => {
    for (let now = DIED; now < DIED + b.clips.times.deathHitstop; now++) expect(b.key(dead(false), now), `tick ${now}`).toBe('flinch-1');
    expect(fallOf(b, dead(false))).toEqual(keysOfDeath(b));
  });
});

describe('a big body killed in its opening: the dead item keeps the scene\'s bit open', () => {
  it('is read off the item by bigMomentOf: the bit, and no state', () => {
    const item = { kind: 'enemy', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: QUARRELMASTER.part, form: 'boss', t: 0, value: 1, flags: FLAG.open, speed: 0, since: 0, hitAt: DIED, deadAt: DIED } as WorldItem;
    const m = bigMomentOf(item, FLAG.open, FLAG.stunned);
    expect(m.open).toBe(true);
    expect(m.state).toBeUndefined();
    expect(bigMomentOf({ ...item, flags: 0 }, FLAG.open, FLAG.stunned).open).toBe(false);
  });

  it.each(BODIES.map((b) => [b.part, b] as const))('%s: keeps through every tick of the hitstop the opening\'s key of the tick it died, recoiled as the opening recoils it', (_, b) => {
    const alive = b.pose(openingAt(), DIED);
    expect(alive.frame.startsWith('open-'), alive.frame).toBe(true);
    for (let now = DIED; now < DIED + b.clips.times.deathHitstop; now++) {
      const pose = b.pose(dead(true), now);
      expect(b.key(dead(true), now), `tick ${now}`).toBe(alive.frame);
      // the picture of the tick it died, held: the same squash, tilt and strength on every tick of the hitstop
      expect([pose.squash, pose.tilt, pose.alpha], `tick ${now}`).toEqual([alive.squash, alive.tilt, alive.alpha]);
    }
  });

  it('a key is named for the fall out of an opening by the ten bodies the lead named and by no other, each its own key, a key the body holds and not its first', () => {
    expect(NAMED.size).toBe(namedBodies.length);
    expect(new Map(BODIES.filter((b) => b.clips.openFall !== undefined).map((b) => [b.part, b.clips.openFall]))).toEqual(NAMED);
    for (const [part, b, key] of namedBodies) { expect(key, part).toBeGreaterThan(1); expect(key, part).toBeLessThanOrEqual(b.clips.deathKeys); }
    for (const part of LOOKED_AT_AND_NOT_NAMED) expect(BODIES.find((b) => b.part === part)!.clips.openFall, part).toBeUndefined();
  });

  it.each(BODIES.filter((b) => !NAMED.has(b.part)).map((b) => [b.part, b] as const))('%s names no key: its fall is the fall of every death, pose for pose', (_, b) => {
    expect(fallOf(b, dead(true))).toEqual(keysOfDeath(b));
    const t = b.clips.times;
    for (let now = DIED + t.deathHitstop; now <= DIED + t.deathHitstop + t.deathFall; now++) expect(b.pose(dead(true), now), `tick ${now}`).toEqual(b.pose(dead(false), now));
  });

  it.each(namedBodies)('%s: no key before the one it names from its death to the fall\'s end; that key stands through the ticks of the keys before it and its own', (_, b, key) => {
    const t = b.clips.times, before = keysOfDeath(b).slice(0, key - 1);
    expect(fallOf(b, dead(true))).toEqual(keysOfDeath(b).slice(key - 1));
    const shown: string[] = [];
    for (let now = DIED; now < DIED + t.deathHitstop + t.deathFall; now++) shown.push(b.key(dead(true), now));
    expect(shown.filter((k) => k === 'flinch-1' || before.includes(k) || k.startsWith('rest-'))).toEqual([]);
    for (let now = DIED + t.deathHitstop; now <= DIED + t.deathHitstop + t.deathFall; now++) {
      const was = b.pose(dead(false), now), is = b.pose(dead(true), now);
      expect(is.frame, `tick ${now}`).toBe(before.includes(was.frame) ? `death-${key}` : was.frame);
      // the fall takes the ticks it took and pales as it paled
      expect([is.clip, is.alpha, is.squash, is.tilt], `tick ${now}`).toEqual([was.clip, was.alpha, was.squash, was.tilt]);
    }
  });

  it('the Quarrelmaster kneels from his death to the fall\'s end: the kneeling key, then the lying one', () => {
    expect(fallOf(QUARRELMASTER, dead(true))).toEqual(['death-2', 'death-3']);
  });

  it('the Fox Plunder-Rider killed in an opening shows no boar thrown up through the hitstop', () => {
    const b = BODIES.find((x) => x.part === FOX_PART)!;
    for (let now = DIED; now < DIED + b.clips.times.deathHitstop; now++) expect(b.pose(dead(true), now).clip === 'flinch' || b.key(dead(true), now).startsWith('flinch-'), `tick ${now}`).toBe(false);
  });
});

describe('the door in big.ts: the key a body\'s clips name for the fall out of an opening', () => {
  const clips = QUARRELMASTER.clips, t = clips.times;
  const first = (c: BigClips, open: boolean): string => bigPoseAt(c, dead(open), DIED + t.deathHitstop).frame;

  it('begins the fall on the key named, counted from 1 as the frames name it, and on the first where none is named', () => {
    for (let n = 1; n <= clips.deathKeys; n++) expect(first({ ...clips, openFall: n }, true), `key ${n}`).toBe(`death-${n}`);
    expect(first({ ...clips, openFall: undefined }, true)).toBe('death-1');
  });

  it('is asked by no death but one in an opening, and never names a key the body does not hold', () => {
    for (let n = 1; n <= clips.deathKeys; n++) expect(first({ ...clips, openFall: n }, false), `key ${n}`).toBe('death-1');
    expect(first({ ...clips, openFall: clips.deathKeys + 1 }, true)).toBe(`death-${clips.deathKeys}`);
    expect(first({ ...clips, openFall: 0 }, true)).toBe('death-1');
  });

  it('ends on the last key and pales as every death pales', () => {
    const c = { ...clips, openFall: 2 };
    for (let now = DIED + t.deathHitstop; now <= DIED + t.deathHitstop + t.deathFall; now++) expect(bigPoseAt(c, dead(true), now).alpha, `tick ${now}`).toBe(bigPoseAt(c, dead(false), now).alpha);
    expect(bigPoseAt(c, dead(true), DIED + t.deathHitstop + t.deathFall - 1).frame).toBe(`death-${clips.deathKeys}`);
  });
});

describe('the word as the scene lays it on the dead item of its giant and of its boss (src/scenes/level/model.ts, layDead)', () => {
  /** The limit of a test here, in milliseconds: it builds the demo scene and reads no pack (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
  const SCENE_MS = 60_000;
  const FORMS = ['giant', 'boss'] as const;
  /** The fight's word of a stand open (B11), the one word the scene keeps the bit for. */
  const STAND = 'opening';
  /** The words met in the rides with the fight open and the body NOT in its stand: the Quarrelmaster's open recovery, the Ogre's wall stun and wrong foot. */
  const OPEN_AND_STANDING = ['recovery', 'wallStun', 'wrongFoot'] as const;
  afterEach(() => unregister('enemy', ANY, ANY));

  /** The dead item the scene lists of its own `form`'s body, the fight open on it or not at its last living tick and saying `word` there (absent: no word), and over at the tick of its death. */
  function killedByTheScene(form: (typeof FORMS)[number], open: boolean, word?: string): WorldItem {
    // the dead are listed for a painter alone: one stands in
    register('enemy', ANY, ANY, () => {});
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state, model = new SceneModel();
    const one = state.enemies.find((e) => e.form === form && !e.gone && e.hp > 0)!;
    expect(one, `the demo scene holds a ${form}`).toBeDefined();
    state.boss!.enemyId = one.id;
    if (word !== undefined) state.boss!.pose = word;
    for (const now of [false, open]) { state.clock.tick++; state.boss!.open = now; model.tick(state, []); }
    const alive = copy(model.list(state, 0)).find((d) => d.kind === 'enemy' && d.id === one.id);
    expect(alive?.state, 'the living item says the word of its fight').toBe(word);
    state.clock.tick++;
    const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
    state.enemies = state.enemies.filter((e) => e.id !== one.id);
    state.boss!.open = false;
    model.tick(state, [killed]);
    const item = copy(model.list(state, 0)).find((d) => d.kind === 'enemy' && d.id === one.id && d.deadAt !== undefined);
    expect(item, 'the dead body is listed').toBeDefined();
    expect(item!.deadAt).toBe(state.clock.tick);
    return item!;
  }
  /** The keys a body shows tick by tick through the fall of a moment, each once in the order it first shows. */
  function fallFrom(b: Asked, m: BigMoment): string[] {
    const seen: string[] = [], t = b.clips.times, died = m.deadAt!;
    for (let now = died + t.deathHitstop; now < died + t.deathHitstop + t.deathFall; now++) { const k = b.key(m, now); if (seen[seen.length - 1] !== k) seen.push(k); }
    return seen;
  }

  it.each(FORMS)('a %s killed in the stand of its opening (the fight open, its word opening): the item says the bit and no state; read by bigMomentOf, every big body holds its opening key through the hitstop, and each body named falls from the key it names', (form) => {
    const m = bigMomentOf(killedByTheScene(form, true, STAND), FLAG.open, FLAG.stunned);
    expect(m.open).toBe(true);
    expect(m.state).toBeUndefined();
    for (const b of BODIES) {
      for (let now = m.deadAt!; now < m.deadAt! + b.clips.times.deathHitstop; now++) expect(b.key(m, now).startsWith('open-'), `${b.part}, tick ${now}: ${b.key(m, now)}`).toBe(true);
      expect(fallFrom(b, m), b.part).toEqual(fallOutOfAnOpening(b));
    }
  }, SCENE_MS);

  it.each(FORMS.flatMap((form) => OPEN_AND_STANDING.map((word) => [form, word] as const)))('a %s killed with its fight open and its word %s, where it stands: the item says no bit; no big body shows a key of its opening in the freeze, and each falls through its keys from the first, the bodies named too', (form, word) => {
    const m = bigMomentOf(killedByTheScene(form, true, word), FLAG.open, FLAG.stunned);
    expect(m.open).toBe(false);
    expect(m.state).toBeUndefined();
    for (const b of BODIES) {
      for (let now = m.deadAt!; now < m.deadAt! + b.clips.times.deathHitstop; now++) expect(b.key(m, now).startsWith('open-'), `${b.part}, tick ${now}: ${b.key(m, now)}`).toBe(false);
      expect(fallFrom(b, m), b.part).toEqual(keysOfDeath(b));
    }
  }, SCENE_MS);

  it.each(FORMS)('a %s killed outside its opening: the item says no bit; no big body shows a key of its opening, and each falls through its keys from the first', (form) => {
    const m = bigMomentOf(killedByTheScene(form, false), FLAG.open, FLAG.stunned);
    expect(m.open).toBe(false);
    expect(m.state).toBeUndefined();
    for (const b of BODIES) {
      for (let now = m.deadAt!; now < m.deadAt! + b.clips.times.deathHitstop; now++) expect(b.key(m, now).startsWith('open-'), `${b.part}, tick ${now}: ${b.key(m, now)}`).toBe(false);
      expect(fallFrom(b, m), b.part).toEqual(keysOfDeath(b));
    }
  }, SCENE_MS);
});
