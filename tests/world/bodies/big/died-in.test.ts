// THE BLOW OF A DEAD BIG BODY, READ FROM THE WORD ITS LIVING ITEM LAST SAID (src/world/bodies/big/big.ts,
// `blowMoment`; ./fox.ts, ./badger.ts, ./warchief.ts, ./layered.ts).
// THE FAULT: the freeze of a death is "the picture of the tick it died" (game-plan/ENEMIES-bosses.md l.223, "a tiny
// freeze"; the PICK in bigPoseAt), and a dead item said no state, no card and no clock: a body killed in a wind-up,
// a strike or a recovery was drawn for the freeze as a body that stands and was hit, the flinch's first key, one
// switch of a key at the blow. And the Fox Plunder-Rider, laid AWAY from his aim through the tell and the strike of
// a card aimed behind him (./fox-away.test.ts, O1840), turned to the scene's side at the blow.
// THE WORD (the contract builder's sha 55453da89870e61c4fb8fc46a0f7e5e99c1a3d15 on agent/door-cover,
// src/contracts/world.ts l.416 to l.428, as he wrote it to me on Dec 10, 2026, 2:55 AM MT): "YOU MAY READ on the
// dead item of a body of a fight ..., once the scene lays them over this sha: `diedIn` (the living item's last
// word of `state`), `card`, `stateSince`, `until`, and `angle` (the living item's aim at the blow ...). The moment
// of the blow is your own form: {...at, deadAt: undefined, state: at.state ?? at.diedIn} at `deadAt`. `state`
// itself stays 'aloft' or none." "NOT GRANTED: `spin`." "`diedIn` is absent where the living item said no state;
// the three are absent without it. The bit `open` still stands and such an item says `diedIn` 'opening'."
// The key is read off the item as the living words are, by no type of a contract that is not under this branch.
// ABSENT-SAFE: the scene has not written it; an item that says no `diedIn` is drawn as before, held here.
// WHAT IS HELD: the freeze holds the pose the living painter drew on that tick, for every big body's every card in
// its tell, strike and recovery; the fall after it is the fall of before; the Fox killed in the tell or the strike
// of a card aimed behind him keeps the side he was drawn to through the freeze AND the fall (PICK, mine: the blow
// turns no body; to undo: `away` off the fall in fox.ts); a death in the opening with the new word is the death
// of the clause before it (./death-in-closing.test.ts).
// KNOWN LIMIT, held as it is: a body killed walking says speed 0 on its dead item and shows the flinch's key at
// the blow, as before (the walk's key is chosen by the speed, which the dead item does not keep).
// Every number is read by name from the body's clips; a tick typed here is a tick of the test's own asking.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data/index';
import { runnerKit } from '../../../../src/sim/boss/runner';
import { buildData } from '../../../../src/sim/contract/data';
import { FLAG } from '../../../../src/world/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { attackOf, bigMomentOf, bigPoseAt, deathTicks } from '../../../../src/world/bodies/big/big';
import type { BigAttack, BigClips, BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import type { LayeredBody } from '../../../../src/world/bodies/big/layered';
import { layeredPoseAt } from '../../../../src/world/bodies/big/layered';
import { landOf } from '../../../../src/world/bodies/big/plan';
import { giantBody, GIANT_BOAR_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART } from '../../../../src/world/bodies/big/giant';
import { flankerGiantBody, GIANT_HOUND_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART } from '../../../../src/world/bodies/big/flanker';
import { heavyGiantBody, GIANT_GOLEM_PART, GIANT_KNIGHT_PART } from '../../../../src/world/bodies/big/heavy';
import { chargerGiantBody, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import { badgerBody } from '../../../../src/world/bodies/big/badger';
import { PLAIN, WARCHIEF_PART, warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { foxBody, FOX_PART } from '../../../../src/world/bodies/big/fox';
import { quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';

/** A body as the test asks it: its part, its clips and the pose it shows of a moment. */
interface Asked { readonly part: string; readonly clips: BigClips; readonly pose: (m: BigMoment, now: number) => BigPose }
const whole = (body: BigBody): Asked => ({ part: body.part, clips: body.clips, pose: (m, now) => (body.poseAt ? body.poseAt(m, now) : bigPoseAt(body.clips, m, now)) });
const layered = (body: LayeredBody): Asked => ({ part: body.part, clips: body.clips, pose: (m, now) => layeredPoseAt(body, m, now) });
const GIANTS: readonly Asked[] = [
  ...[GIANT_BOAR_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART].map((p) => whole(giantBody(p))),
  ...[GIANT_HOUND_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART].map((p) => whole(flankerGiantBody(p))),
  ...[GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => whole(heavyGiantBody(p))),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART].map((p) => whole(chargerGiantBody(p))),
];
const fox = foxBody();
const BOSSES: readonly Asked[] = [whole(ogreBody()), whole(badgerBody()), whole(warchiefBody()), whole(fox), layered(quarrelmasterBody())];
const BODIES = [...GIANTS, ...BOSSES].map((b) => [b.part, b] as const);

/** A tick far from 0 at which the tests begin a state. The test's own, no number of the game. */
const T0 = 7000;
/** The living body in a state of a card, hit on the tick `hitAt`, standing (the dead item says speed 0). */
const living = (word: string, card: string | undefined, ticks: number, hitAt: number, over: Partial<BigMoment> = {}): BigMoment =>
  ({ id: 0, open: false, speed: 0, since: 0, state: word, card, stateSince: T0, until: T0 + ticks, hitAt, ...over });
/** Its dead item as the contract has the scene say it: the last word of `state` as `diedIn`, the card and the clock, no state. */
const dead = (word: string, card: string | undefined, ticks: number, died: number, over: Partial<BigMoment> = {}): BigMoment =>
  ({ id: 0, open: false, speed: 0, since: 0, diedIn: word, card, stateSince: T0, until: T0 + ticks, hitAt: died, deadAt: died, ...over } as BigMoment);
/** The dead item of today: no word. */
const bare = (died: number, over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, speed: 0, since: 0, hitAt: died, deadAt: died, ...over });
/** Every card of a body in its three phases, and three ticks of each: the first, the middle, the last. */
function* blows(b: Asked): Generator<readonly [string, string, number, number]> {
  for (const a of b.clips.attacks) for (const [word, clip] of [['tell', a.tell], ['strike', a.strike], ['recovery', a.recovery]] as readonly (readonly [string, BigAttack['tell']])[]) {
    const ticks = Math.ceil(clip.ticks);
    for (const died of new Set([T0, T0 + Math.floor(ticks / 2), T0 + ticks - 1])) yield [word, a.names[0]!, ticks, died];
  }
}
/** A pose with the two words the freeze writes over it taken off. */
const bared = (p: BigPose): Omit<BigPose, 'clip' | 't'> => { const { clip: _c, t: _t, ...rest } = p; return rest; };

describe('the word is read off the dead item', () => {
  it('by bigMomentOf: a string, as the living words are; anything else is no word', () => {
    const item = { kind: 'enemy', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: GIANT_HELLHOUND_PART, form: 'giant', t: 0, value: 1, flags: 0, speed: 0, since: 0, hitAt: T0 + 9, deadAt: T0 + 9, diedIn: 'tell', card: 'G2', stateSince: T0, until: T0 + 40 } as unknown as WorldItem;
    const m = bigMomentOf(item, FLAG.open, FLAG.stunned);
    expect([m.diedIn, m.state, m.card, m.stateSince, m.until, m.deadAt]).toEqual(['tell', undefined, 'G2', T0, T0 + 40, T0 + 9]);
    expect(bigMomentOf({ ...item, diedIn: 3 } as unknown as WorldItem, FLAG.open, FLAG.stunned).diedIn).toBeUndefined();
    expect(bigMomentOf({ ...item, diedIn: undefined } as unknown as WorldItem, FLAG.open, FLAG.stunned).diedIn).toBeUndefined();
  });
});

describe('a big body killed in the tell, the strike or the recovery of a card, its dead item saying the word, the card and the clock', () => {
  it.each(BODIES)('%s holds through the freeze the pose it showed alive on that tick', (_part, b) => {
    let seen = 0, held = 0;
    for (const [word, card, ticks, died] of blows(b)) {
      const alive = b.pose(living(word, card, ticks, died), died);
      // THE WARCHIEF IN A KEY THAT HOLDS THE STANDARD (the Roar's and the Muster Line's tell and strike): the dead
      // hold nothing, so that word is not read and he shows the death of before (src/world/bodies/big/warchief.ts,
      // poseAt, THE DEAD HOLD NOTHING; Dec 10, 2026; tests/world/bodies/big/death-word-stands.test.ts).
      const clip = alive.frame.slice(0, alive.frame.lastIndexOf('-'));
      const inHands = b.part === WARCHIEF_PART && (clip in PLAIN || Object.values(PLAIN).includes(clip));
      if (inHands) held += 1;
      for (let now = died; now < died + b.clips.times.deathHitstop; now++) {
        expect(bared(b.pose(dead(word, card, ticks, died), now)), `${word} ${card}, died ${died}, tick ${now}`).toEqual(bared(inHands ? b.pose(bare(died), now) : alive));
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
    // red control of the clause above: it is met on the Warchief and on no other, and not on all his blows
    expect(held > 0, b.part).toBe(b.part === WARCHIEF_PART);
    if (b.part === WARCHIEF_PART) expect(held).toBeLessThan([...blows(b)].length);
  });

  it.each(GIANTS.map((b) => [b.part, b] as const))('%s red control: the dead item that says no word shows no key of the card through the freeze, as before', (_part, b) => {
    for (const [word, card, ticks, died] of blows(b)) {
      const alive = b.pose(living(word, card, ticks, died), died);
      expect(alive.frame, `${word} ${card}`).not.toBe('flinch-1');
      expect(b.pose(bare(died), died).frame).toBe('flinch-1');
    }
  });

  it.each(BODIES.filter(([part]) => part !== FOX_PART))('%s then falls as before: every pose of the fall is the pose of the dead item that says no word', (_part, b) => {
    for (const [word, card, ticks, died] of blows(b)) {
      const from = died + b.clips.times.deathHitstop;
      for (let now = from; now < died + deathTicks(b.clips) + 2; now++) expect(b.pose(dead(word, card, ticks, died), now), `${word} ${card}, tick ${now}`).toEqual(b.pose(bare(died), now));
    }
  });
});

describe('a giant killed in its opening, its dead item saying the word `opening` beside the bit', () => {
  it.each(GIANTS.map((b) => [b.part, b] as const))('%s is drawn at every tick as by the bit and the clock alone', (_part, b) => {
    const ticks = b.clips.times.opening;
    for (let died = T0; died < T0 + ticks; died++) {
      for (let now = died; now < died + deathTicks(b.clips) + 2; now++) {
        const clause = bare(died, { open: true, stateSince: T0, until: T0 + ticks });
        expect(b.pose(dead('opening', undefined, ticks, died, { open: true }), now), `died ${died}, tick ${now}`).toEqual(b.pose(clause, now));
      }
    }
  });
});

describe('the Fox Plunder-Rider killed in the tell or the strike of a card aimed behind him', () => {
  const kit = runnerKit(buildData(), landOf(fox.id));
  const clips = fox.clips, share = settingNumber('enemy_mirror_deadzone_share');
  const flick = attackOf(clips, 'R2')!, caltrop = attackOf(clips, 'R1')!;
  const pose = (m: BigMoment, now: number): BigPose => fox.poseAt!(m, now);
  const part = JSON.parse(readFileSync(`assets-src/${FOX_PART}/part.json`, 'utf8')) as { frames: { name: string }[] };
  const held = new Set(part.frames.map((f) => `${FOX_PART}/${f.name}`));
  held.add(SHADOW_FRAME);
  const book: FrameBook = (name) => (held.has(name) ? { wL: 1, hL: 2, ax: 0.3, ay: 0.9 } : null);
  const paint = bigPainter(fox, book);
  const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: fox.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, since: 0, ...over } as WorldItem);
  const sides = (it: WorldItem, now: number): number[] => {
    const calls: { name: string; w: number }[] = [];
    const push = (name: string, _x: number, _y: number, w: number): void => { calls.push({ name, w }); };
    paint(it, { now, flashing: 'on', add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: push, shapeOf: push } as unknown as WorldSink);
    return calls.filter((c) => c.name !== SHADOW_FRAME).map((c) => Math.sign(c.w));
  };
  /** Aims that lean to a side past the data's dead share, and the side each leans to. */
  const AIMS = Array.from({ length: 24 }, (_, k) => ((k + 1 / 3) / 24) * 2 * Math.PI - Math.PI).filter((a) => Math.abs(Math.cos(a)) >= share);

  it('says `away` through the freeze and through the whole fall, and the freeze holds the riding pose he showed', () => {
    for (const [word, clip] of [['tell', flick.tell], ['strike', flick.strike]] as const) {
      const ticks = Math.ceil(clip.ticks), died = T0 + Math.floor(ticks / 2);
      // alive he rides (the scene says his speed); his dead item says speed 0.
      // THE LEAN OF THE FREEZE (O2633; src/world/bodies/big/way.ts, leanAt): he leans by the way he rides, and
      // the freeze holds that lean WHERE THE DEAD ITEM SAYS THE WAY HE WENT. A dead item that says none is a
      // body that stands (speed 0, the lead's ruling gp176) and is laid upright: every other word of the pose
      // is held, the lean is not. NAMED, not cured here: the scene's dead item says no way today (the scene
      // builder's head 441f48b3, model.ts: the way is written of a living body alone); asked of the lead for
      // kit/REQUESTS.md, Dec 10, 2026.
      for (const way of [undefined, Math.PI / 2, -Math.PI / 2, 0, Math.PI / 4, -3 * Math.PI / 4]) {
        const alive = pose(living(word, 'R2', ticks, died, { speed: kit.runLs, way }), died);
        expect(alive.away).toBe(true);
        for (let now = died; now < died + deathTicks(clips); now++) {
          const p = pose(dead(word, 'R2', ticks, died, { way }), now);
          expect(p.away, `${word}, way ${way}, tick ${now}`).toBe(true);
          if (now >= died + clips.times.deathHitstop) expect(p.frame).toMatch(/^death-/);
          else if (way !== undefined) expect(bared(p), `${word}, way ${way}, tick ${now}`).toEqual(bared(alive));
          else expect({ ...bared(p), tilt: 0 }, `${word}, no way, tick ${now}`).toEqual({ ...bared(alive), tilt: 0 });
        }
      }
    }
  });

  it('but for `away` falls as before, and killed in the recovery of that card or in another card says none', () => {
    const ticks = Math.ceil(flick.tell.ticks), died = T0 + 2;
    for (let now = died + clips.times.deathHitstop; now < died + deathTicks(clips) + 2; now++) {
      const { away: _a, ...rest } = pose(dead('tell', 'R2', ticks, died), now);
      expect(rest).toEqual(pose(bare(died), now));
    }
    for (const [word, card, n] of [['recovery', 'R2', Math.ceil(flick.recovery.ticks)], ['tell', 'R1', Math.ceil(caltrop.tell.ticks)], ['strike', 'R1', Math.ceil(caltrop.strike.ticks)]] as const)
      for (let now = T0 + 1; now < T0 + 1 + deathTicks(clips); now++) expect(pose(dead(word, card, n, T0 + 1), now).away, `${word} ${card}`).toBeUndefined();
    for (let now = died; now < died + deathTicks(clips); now++) expect(pose(bare(died), now).away).toBeUndefined();
  });

  it('is laid by the painter on the side he was drawn to alive, away from the aim his dead item keeps, from the blow to the fall\'s end', () => {
    let seen = 0;
    for (const [word, clip] of [['tell', flick.tell], ['strike', flick.strike]] as const) {
      const ticks = Math.ceil(clip.ticks), died = T0 + Math.floor(ticks / 2);
      for (const angle of AIMS) {
        const toAim = Math.cos(angle) < 0 ? -1 : 1;
        // the scene turned him to his aim on the wind-up's first step and his dead item keeps that side
        const laidDead = { facing: toAim, angle, hitAt: died, deadAt: died, diedIn: word, card: 'R2', stateSince: T0, until: T0 + ticks };
        const alive = sides(item({ facing: toAim, angle, hitAt: died, state: word, card: 'R2', stateSince: T0, until: T0 + ticks, speed: kit.runLs }), died);
        expect(new Set(alive)).toEqual(new Set([-toAim]));
        for (let now = died; now < died + deathTicks(clips); now++) {
          const drawn = sides(item(laidDead), now);
          if (drawn.length === 0) continue;
          expect(new Set(drawn), `${word} aim ${angle}, tick ${now}`).toEqual(new Set([-toAim]));
          seen += 1;
        }
        // red control: the dead item of today, no word and no aim: the scene's side
        expect(new Set(sides(item({ facing: toAim, hitAt: died, deadAt: died }), died))).toEqual(new Set([toAim]));
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
