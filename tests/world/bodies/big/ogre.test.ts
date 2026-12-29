// The Siege-Breaker Ogre's clips (src/world/bodies/big/ogre.ts): timed by the rules' own kit of a Breaker, key by
// key as its card orders them. Every number here is read by name from the data, from the kit or from the clips.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../../src/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { drawnLengthL, edgeAndShadow, regularClipTable, stepHz } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { attackOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { OGRE_PART, ogreBody } from '../../../../src/world/bodies/big/ogre';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { bigTimes, bossChargePoseRate, codeMotionOfBig, kitOfLand, landOf, partKeys } from '../../../../src/world/bodies/big/plan';

/**
 * The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT: such a test names
 * a time of its own, at least a minute, and none stands on the runner's own). A time of the test runner, no number of
 * the game.
 */
const FILE_MS = 60_000;
const body = ogreBody();
it('keeps the wall stun visible over the reeling helm between impact and the bowed pose', () => {
  const stun = body.clips.own!.wallStun!.clip;
  const paint = bigPainter(body, () => ({ wL: 1, hL: 1, ax: .5, ay: 1 }));
  const wings = (now: number, flags = 0) => {
    const xs: number[] = [];
    paint({ id: 1, state: 'wallStun', until: stun.ticks, x: 0, y: 0, size: body.radiusL, facing: 1, flags } as WorldItem,
      { now, picture: (key: string, x: number) => { if (key === 'fx-steel/dust-1') xs.push(x); } } as WorldSink);
    return xs;
  };
  const reel = Math.floor(stun.starts[2]! * .75);
  expect(wings(reel)).toHaveLength(6);
  expect(Math.max(...wings(reel))).toBeLessThan(0);
  expect(wings(reel + 1)).not.toEqual(wings(reel));
  expect(wings(reel, FLAG.reduceMotion)).toEqual(wings(reel + 1, FLAG.reduceMotion));
  expect(wings(stun.ticks - 1)).toEqual([]);
});
const clips = body.clips;
const times = clips.times;
const motion = codeMotionOfBig();
const kit = kitOfLand(landOf(body.id));
const b = kit.breaker;
const keys = partKeys(OGRE_PART).clips;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, ...over });
const EPS = 1e-9;
/** The frames a state shows from its first tick to its last, each once, in order. */
function shown(moment: BigMoment, from: number, to: number): string[] {
  const out: string[] = [];
  for (let now = from; now < to; now++) {
    const f = bigPoseAt(clips, moment, now).frame;
    if (out[out.length - 1] !== f) out.push(f);
  }
  return out;
}
const named = (clip: string) => Array.from({ length: keys[clip]! }, (_, k) => `${clip}-${k + 1}`);

describe('the Ogre\'s clips are timed by the rules\' kit of a Breaker', () => {
  it('reads the body, the radius, the shadow and the times of the data', () => {
    expect(body.id).toBe('enemy_la1_siege_breaker_ogre');
    expect(body.radiusL).toBe(b.bodyR);
    expect(body.shadowShare).toBe(Math.max(1, drawnLengthL('Boss') / edgeAndShadow().shadowWL));
    expect(times).toEqual(bigTimes(landOf(body.id)));
    // the entry's keys, each for boss_entry_key_s, fill the entry the kit gives a Breaker
    expect(clips.entry.ticks).toBe(keys.entry! * ticksOf(settingNumber('boss_entry_key_s')));
    expect(clips.entry.ticks).toBe(ticksOf(b.entryS));
    expect(clips.move.ticks).toBeCloseTo((keys.move! * stepHz()) / regularClipTable().movePoseRate.Walk, 9);
    expect(clips.rest.ticks).toBe(ticksOf(kit.restS));
  });

  it('gives each of its three attacks the card\'s own tell and recovery, by the rules\' name and by the card\'s', () => {
    const cards = [['charge', b.charge], ['smash', b.smash], ['quake', b.quake]] as const;
    expect(clips.attacks).toHaveLength(cards.length);
    for (const [code, card] of cards) {
      const a = attackOf(clips, code)!;
      expect(a.prefix).toBe(code);
      expect(attackOf(clips, card.name)).toBe(a);
      expect(a.tell.ticks).toBe(ticksOf(card.tellS));
      expect(a.recovery.ticks).toBe(ticksOf(card.recoveryS));
      const need = Math.max(settingNumber('boss_tell_pose_min'), Math.ceil(card.tellS / settingNumber('boss_tell_pose_every_s')));
      expect(a.tell.starts.length).toBeGreaterThanOrEqual(need);
      expect(a.tell.starts.length).toBe(keys[`${code}-tell`]);
      // the keys a strike shows: its starts, or where its steps repeat (the Charge) the keys they name
      expect(new Set(a.strikeKeys ?? a.strike.starts.map((_, k) => k)).size).toBe(keys[`${code}-strike`]);
      expect(a.recovery.starts.length).toBe(keys[`${code}-recovery`]);
      if (card.strikeS !== null) expect(a.strike.ticks).toBe(Math.max(1, ticksOf(card.strikeS)));
    }
  });

  it('answers to the code the rules write on the fight\'s body (Enemy.act.card), which the scene\'s item says: no attack is drawn with another\'s keys', () => {
    const cards = [['charge', b.charge], ['smash', b.smash], ['quake', b.quake]] as const;
    expect(new Set(cards.map(([, card]) => card.code)).size).toBe(cards.length);
    for (const [prefix, card] of cards) {
      expect(card.code).not.toBe('');
      const a = attackOf(clips, card.code)!;
      expect(a.prefix).toBe(prefix);
      for (const state of ['tell', 'strike', 'recovery'] as const) {
        expect(bigPoseAt(clips, at({ state, until: a[state].ticks, card: card.code }), 0).frame.startsWith(`${prefix}-${state}-`)).toBe(true);
      }
    }
  });

  it('plays every attack key by key, from the tell to the recovery', () => {
    for (const a of clips.attacks) {
      const code = a.names[0]!;
      expect(shown(at({ state: 'tell', until: a.tell.ticks, card: code }), 0, a.tell.ticks)).toEqual(named(`${a.prefix}-tell`));
      // every strike key, in its order; the Charge's steps come round more than once
      expect([...new Set(shown(at({ state: 'strike', until: a.strike.ticks, card: code }), 0, a.strike.ticks))]).toEqual(named(`${a.prefix}-strike`));
      expect(shown(at({ state: 'recovery', until: a.recovery.ticks, card: code }), 0, a.recovery.ticks)).toEqual(named(`${a.prefix}-recovery`));
    }
  });
});

describe('the Breaker Charge\'s run', () => {
  const charge = attackOf(clips, 'charge')!;
  const run = ticksOf(b.charge.lengthL / b.charge.paceLs);
  const edge = ticksOf(kit.leadingEdgeL / b.charge.paceLs);
  const all = named('charge-strike'), steps = all.slice(0, -1), impact = all[all.length - 1]!;
  const step = stepHz() / bossChargePoseRate();

  it('is as long as the card\'s lane at its pace, and shows the impact while it covers its last leading edge', () => {
    expect(charge.strike.ticks).toBe(run);
    expect(charge.strike.starts[charge.strike.starts.length - 1]).toBe(run - edge);
    expect(edge).toBeGreaterThan(0);
    expect(edge).toBeLessThan(run);
  });

  it('runs: the steps of the Move row, again and again at the gait Sprint\'s poses a second, then the impact', () => {
    expect(steps.length).toBe(regularClipTable().moveKeys);
    expect(bossChargePoseRate()).toBe(regularClipTable().movePoseRate.Sprint);
    const starts = charge.strike.starts, shown = charge.strikeKeys!;
    expect(shown.length).toBe(starts.length);
    expect(shown[shown.length - 1]).toBe(all.length - 1);
    for (let k = 0; k + 1 < starts.length; k++) {
      expect(starts[k]).toBeCloseTo(k * step, 9);
      expect(shown[k]).toBe(k % steps.length);
      expect(starts[k]!).toBeLessThan(run - edge);
    }
    // it steps more than one whole stride on the card's lane, so no step is held as a slide
    expect(starts.length - 1).toBeGreaterThan(steps.length);
    const m = at({ state: 'strike', until: 1000 + run, card: 'charge' });
    const seen: string[] = [];
    for (let t = 1000; t < 1000 + run; t++) {
      const f = bigPoseAt(clips, m, t).frame;
      if (seen[seen.length - 1] !== f) seen.push(f);
    }
    expect(seen[seen.length - 1]).toBe(impact);
    seen.slice(0, -1).forEach((f, k) => expect(f).toBe(steps[k % steps.length]));
  });

  it('ends on the tick the run ends, however short the lane: steps, then the impact', () => {
    for (const lane of [run, Math.ceil(run / 2), edge + 1]) {
      const m = at({ state: 'strike', until: 1000 + lane, card: 'charge' });
      expect(steps).toContain(bigPoseAt(clips, m, 1000 + lane - edge - 1).frame);
      expect(bigPoseAt(clips, m, 1000 + lane - edge).frame).toBe(impact);
      expect(bigPoseAt(clips, m, 1000 + lane - 1).frame).toBe(impact);
    }
    // a lane no longer than the leading edge is all impact
    expect(shown(at({ state: 'strike', until: 1000 + edge, card: 'charge' }), 1000, 1000 + edge)).toEqual([impact]);
  });
});

describe('the states of its own', () => {
  const stun = ticksOf(b.wallStunS), open = ticksOf(settingNumber('ogre.wrongfoot_open_s')), quick = ticksOf(settingNumber('boss_flinch_s'));

  // THE WALL STUN IS TOLD FROM HIS STANDING (O1899; the lead's ruling of Dec 6, 2026, 11:45 PM MT: "key 1 (the impact
  // recoil) and key 4 (shakes its head and lifts the club) each as short as a key of his flinch, keys 2 and 3 share
  // the rest of the stun; the shares are a pick of the build"). The card orders the four keys and times none
  // (game-plan/boss-cards/LA1-borderland-keep.md l.42). No number typed: the stun's and the flinch's are the data's.
  it('plays the Wall Stun to the tick it ends: the impact and the end each as short as a key of his flinch, the reel and the daze sharing the rest', () => {
    const c = clips.own!.wallStun!, n = keys.wallstun!, key = clips.flinch.ticks / keys.flinch!, each = (stun - 2 * key) / (n - 2);
    expect(n).toBeGreaterThan(2);
    expect(c.clip.ticks).toBe(stun);
    expect(c.clip.starts).toEqual(Array.from({ length: n }, (_, k) => (k === 0 ? 0 : k === n - 1 ? stun - key : key + each * (k - 1))));
    const m = at({ state: 'wallStun', until: 500 + stun, open: true });
    expect(shown(m, 500, 500 + stun)).toEqual(named('wallstun'));
    // the club up of the impact is gone when a key of his flinch has passed: he reels, and is told from his standing
    expect(bigPoseAt(clips, m, 500).frame).toBe('wallstun-1');
    expect(bigPoseAt(clips, m, 500 + Math.ceil(key)).frame).toBe('wallstun-2');
    // he lifts the club only as the stun ends
    expect(bigPoseAt(clips, m, 500 + stun - Math.ceil(key) - 1).frame).toBe(`wallstun-${n - 1}`);
    expect(bigPoseAt(clips, m, 500 + stun - 1).frame).toBe(`wallstun-${n}`);
    // each key of the reel and the daze stands longer than the impact and the end together
    expect(each).toBeGreaterThan(2 * key);
    // red control: the keys split evenly, as they stood, are another clip
    expect(c.clip.starts).not.toEqual(named('wallstun').map((_, k) => (stun * k) / n));
  });

  it('stumbles through the Wrong Foot\'s first keys, holds the knee as the opening and pushes up as it ends', () => {
    const c = clips.own!.wrongFoot!, n = keys.wrongfoot!;
    expect(c.clip.ticks).toBe(open);
    expect(c.clip.starts).toEqual([0, quick, open - quick]);
    const m = at({ state: 'wrongFoot', until: 500 + open, open: true });
    expect(shown(m, 500, 500 + open)).toEqual(named('wrongfoot').slice(2));
    // the held key is the one before the last, and it stands longer than all the others together
    expect(open - quick * 2).toBeGreaterThan(quick * 2);
    expect(bigPoseAt(clips, m, 500 + quick).frame).toBe(`wrongfoot-${n - 1}`);
    expect(bigPoseAt(clips, m, 500 + open - quick - 1).frame).toBe(`wrongfoot-${n - 1}`);
    expect(bigPoseAt(clips, m, 500 + open - quick).frame).toBe(`wrongfoot-${n}`);
  });

  it('shows the opening\'s one key where the moment does not say when the state ends, and in the loop\'s opening', () => {
    expect(bigPoseAt(clips, at({ state: 'wallStun', open: true }), 7).frame).toBe('open-1');
    expect(bigPoseAt(clips, at({ state: 'wrongFoot', open: true }), 7).frame).toBe('open-1');
    expect(bigPoseAt(clips, at({ state: 'opening', until: 100, open: true }), 7).frame).toBe('open-1');
    expect(bigPoseAt(clips, at({ open: true }), 7).frame).toBe('open-1');
  });

  it('never stands frozen longer than boss_max_still_s and stays within the plan\'s squash and tilt, hit or not', () => {
    for (const [state, ticks] of [['wallStun', stun], ['wrongFoot', open]] as const) {
      let still = 0, before = '';
      for (let now = 0; now < ticks; now++) {
        const p = bigPoseAt(clips, at({ state, until: ticks }), now), word = `${p.frame} ${p.squash} ${p.tilt}`;
        still = word === before ? still + 1 : 0;
        before = word;
        expect(still, `${p.frame} at ${now}`).toBeLessThanOrEqual(times.hold);
        for (const hitAt of [undefined, 0, now]) {
          const q = bigPoseAt(clips, at({ state, until: ticks, hitAt }), now);
          expect(q.frame).toBe(p.frame);
          expect(Math.abs(q.squash)).toBeLessThanOrEqual(motion.squashShare + EPS);
          expect(Math.abs(q.tilt)).toBeLessThanOrEqual(motion.tiltRad + EPS);
        }
      }
    }
  });
});

describe('the Ogre\'s painter', () => {
  it('asks only for frames the part holds, through every state of a fight and the death, and shows every painted key', () => {
    const part = JSON.parse(readFileSync(`assets-src/${OGRE_PART}/part.json`, 'utf8')) as { frames: { name: string }[] };
    const held = new Set(part.frames.map((f) => `${OGRE_PART}/${f.name}`));
    held.add(SHADOW_FRAME);
    const asked = new Set<string>();
    const book: FrameBook = (name) => { asked.add(name); return held.has(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9 } : null; };
    const paint = bigPainter(body, book);
    const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: FLAG.flash, ...over } as WorldItem);
    const lay = (it: WorldItem, now: number): number => {
      let n = 0;
      paint(it, { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: () => { n += 1; }, shapeOf: () => { n += 1; } } as WorldSink); // the sink has the word, as the scene's has: the hit's shape is made of the key's own frame (shape.ts), the part holds no stored one
      return n;
    };
    const states: [string, string | undefined, number][] = [['entry', undefined, clips.entry.ticks], ['approach', undefined, clips.move.ticks], ['rest', undefined, clips.rest.ticks], ['opening', undefined, times.opening]];
    for (const [state, o] of Object.entries(clips.own!)) states.push([state, undefined, o.clip.ticks]);
    for (const a of clips.attacks) for (const state of ['tell', 'strike', 'recovery'] as const) states.push([state, a.names[0], a[state].ticks]);
    for (const [state, card, ticks] of states) for (let now = 0; now < ticks; now++) {
      expect(lay(item({ state, until: ticks, card }), now), `${state} at ${now}`).toBe(4);
      expect(lay(item({ state, until: ticks, card, hitAt: 0 }), now), `${state} hit at ${now}`).toBe(4);
    }
    for (let now = 0; now < times.deathHitstop + clips.deathKeys * times.deathKey; now++) expect(lay(item({ deadAt: 0 }), now)).toBe(4);
    for (const name of asked) expect(held.has(name), name).toBe(true);
    const painted = part.frames.map((f) => f.name).filter((n) => !n.startsWith('edge-') && !n.startsWith('flash-'));
    for (const k of painted) expect(asked.has(`${OGRE_PART}/${k}`), k).toBe(true);
  }, FILE_MS);

  it('is the same body asked again', () => {
    expect(ogreBody().clips).toEqual(clips);
  });
});
