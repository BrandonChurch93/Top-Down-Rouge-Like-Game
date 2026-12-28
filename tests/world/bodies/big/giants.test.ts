// The two further giants of LA1.1 (src/world/bodies/big/flanker.ts, charger.ts): the Giant Gargoyle Hound and the
// Giant Battering Rammer. Which key shows is read from the body's state and its card's times, as the rules say
// them; every number here is read by name from the data or from the clips themselves. Every check has a red
// control beside it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../../src/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { attackOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { chargerGiantBody, GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';
import { flankerGiantBody } from '../../../../src/world/bodies/big/flanker';
import { giantBody } from '../../../../src/world/bodies/big/giant';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import { gaitLs, giantGait, giantMovePoseRate, kitOfLand, landOf, partKeys, walkPoseRate } from '../../../../src/world/bodies/big/plan';
import { stepHz } from '../../../../src/world/bodies/plan';

/**
 * The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT: such a test names
 * a time of its own, at least a minute, and none stands on the runner's own). A time of the test runner, no number of
 * the game.
 */
const FILE_MS = 60_000;
/** A tick far past every clip's end, for a state whose end the test names. The test's own, no number of the game. */
const UNTIL = 400;

const hound = flankerGiantBody(), rammer = chargerGiantBody();
const kit = kitOfLand(landOf(hound.id)), g = kit.giant;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, ...over });
const clipsOf = (body: BigBody): Record<string, number> => partKeys(body.part as Parameters<typeof partKeys>[0]).clips;
/** The frames a body shows through a state that ends at `until`, tick by tick from `from`. */
const framesOf = (body: BigBody, moment: Partial<BigMoment>, from: number, until: number): string[] => {
  const out: string[] = [];
  for (let now = from; now < until; now++) out.push(bigPoseAt(body.clips, at({ ...moment, until }), now).frame);
  return out;
};
const runs = (frames: readonly string[]): string[] => frames.filter((f, k) => k === 0 || f !== frames[k - 1]);

it('Iron Juggernaut strides down both lanes and saves each blow for its own finish', () => {
  const body = chargerGiantBody(GIANT_JUGGERNAUT_PART);
  const { ram, wallbreaker } = kitOfLand(landOf(body.id)).giant;
  const lane = (card: typeof ram | typeof wallbreaker) => framesOf(body, { state: 'strike', card: card.code }, UNTIL - ticksOf(card.strikeS!), UNTIL);
  const charge = lane(ram), breaker = lane(wallbreaker);
  expect(runs(charge).slice(0, 3)).toEqual(['ram-strike-1', 'breaker-strike-1', 'ram-strike-1']);
  expect(charge.indexOf('ram-strike-2')).toBeGreaterThan(charge.length / 2);
  expect(charge.at(-1)).toBe('ram-strike-2');
  expect(runs(breaker).slice(0, 3)).toEqual(['breaker-strike-1', 'ram-strike-1', 'breaker-strike-1']);
  expect(new Set(breaker)).toEqual(new Set(['breaker-strike-1', 'ram-strike-1']));
  expect(framesOf(body, { state: 'slam', card: wallbreaker.code }, UNTIL - ticksOf(wallbreaker.ringS), UNTIL)[0]).toBe('breaker-strike-2');
});

describe('the two giants are the bodies of the data, on the rules\' kit', () => {
  it('reads the id, the land and the radius of the data, as the Giant Boar Raider does', () => {
    expect(hound.id).toBe('enemy_la1_giant_gargoyle_hound');
    expect(rammer.id).toBe('enemy_la1_giant_battering_rammer');
    expect(landOf(hound.id)).toBe(landOf(giantBody().id));
    expect(landOf(rammer.id)).toBe(landOf(giantBody().id));
    expect(hound.radiusL).toBe(g.bodyR);
    expect(rammer.radiusL).toBe(g.bodyR);
    expect(hound.shadowShare).toBeGreaterThan(0);
    expect(rammer.shadowShare).toBeGreaterThan(0);
  });

  it('gives each attack its card\'s own tell, strike and recovery, and answers to the module\'s name, the card\'s name and the code the rules write on the body', () => {
    const cards = [
      [hound, 'cutin', g.cutin, 'cutin'], [hound, 'pounce', g.pounce, 'pounce'],
      [rammer, 'ram', g.ram, 'ram'], [rammer, 'wallbreaker', g.wallbreaker, 'breaker'],
    ] as const;
    for (const [body, name, card, prefix] of cards) {
      const a = attackOf(body.clips, name)!;
      expect(a.prefix, name).toBe(prefix);
      expect(attackOf(body.clips, card.name), name).toBe(a);
      expect(attackOf(body.clips, card.code), name).toBe(a);
      expect(a.tell.ticks, name).toBe(ticksOf(card.tellS));
      expect(a.strike.ticks, name).toBe(Math.max(1, ticksOf(card.strikeS ?? 0)));
      expect(a.recovery.ticks, name).toBe(ticksOf(card.recoveryS));
    }
    // the two attacks of a body are two: the added one is not drawn with the inherited one's keys
    expect(g.cutin.code).not.toBe(g.pounce.code);
    expect(attackOf(hound.clips, g.pounce.code)).not.toBe(attackOf(hound.clips, g.cutin.code));
    expect(g.ram.code).not.toBe(g.wallbreaker.code);
    expect(attackOf(rammer.clips, g.wallbreaker.code)).not.toBe(attackOf(rammer.clips, g.ram.code));
    // red control: a name no card has is the first attack, so a wrong name would show the inherited keys
    expect(attackOf(hound.clips, 'no such attack')).toBe(attackOf(hound.clips, 'cutin'));
  });

  it('has a tell key for every boss_tell_pose_every_s of each tell and never fewer than boss_tell_pose_min, all of them painted', () => {
    for (const [body, name, card] of [[hound, 'cutin', g.cutin], [hound, 'pounce', g.pounce], [rammer, 'ram', g.ram], [rammer, 'wallbreaker', g.wallbreaker]] as const) {
      const a = attackOf(body.clips, name)!, keys = clipsOf(body);
      const need = Math.max(settingNumber('boss_tell_pose_min'), Math.ceil(card.tellS / settingNumber('boss_tell_pose_every_s')));
      expect(a.tell.starts.length, name).toBeGreaterThanOrEqual(need);
      expect(a.tell.starts.length, name).toBe(keys[`${a.prefix}-tell`]);
      expect(a.recovery.starts.length, name).toBe(keys[`${a.prefix}-recovery`]);
    }
  });
});

describe('the Giant Gargoyle Hound\'s Pounce Chain', () => {
  const pounce = attackOf(hound.clips, 'pounce')!, keys = clipsOf(hound);
  const lunge = pounce.strike.ticks, crouch = ticksOf(g.pounce.crouchS);

  it('shows a lunge as its travel and its impact, each for the same share of the lunge', () => {
    expect(pounce.strike.starts.length).toBe(keys['pounce-strike']);
    const frames = framesOf(hound, { state: 'strike', card: g.pounce.code }, UNTIL - lunge, UNTIL);
    expect(runs(frames)).toEqual(Array.from({ length: keys['pounce-strike']! }, (_, k) => `pounce-strike-${k + 1}`));
    const counts = runs(frames).map((f) => frames.filter((x) => x === f).length);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });

  it('crouches between two lunges in the last pose of the Cut-in\'s strike, held, whatever the crouch\'s length', () => {
    const last = `cutin-strike-${keys['cutin-strike']}`;
    expect(crouch).toBeGreaterThan(0);
    expect(new Set(framesOf(hound, { state: 'crouch', card: g.pounce.code }, UNTIL - crouch, UNTIL))).toEqual(new Set([last]));
    // a crouch the rules hold longer (the next lane's tell) stays the one pose
    expect(new Set(framesOf(hound, { state: 'crouch', card: g.pounce.code }, 0, UNTIL))).toEqual(new Set([last]));
    // red control: a body without the state's clip shows what a body shows that the item says nothing of, not the crouch
    const none = { ...hound.clips, own: undefined };
    expect(bigPoseAt(none, at({ state: 'crouch', card: g.pounce.code, until: UNTIL }), UNTIL - 1).frame).not.toBe(last);
  });

  it('plays the chain as the rules say it: the first lane\'s tell, then a lunge and a crouch a lane, then the recovery', () => {
    const shown: string[] = [];
    shown.push(...framesOf(hound, { state: 'tell', card: g.pounce.code }, UNTIL - pounce.tell.ticks, UNTIL));
    for (let lane = 0; lane < g.pounce.lanes; lane++) {
      shown.push(...framesOf(hound, { state: 'strike', card: g.pounce.code }, UNTIL - lunge, UNTIL));
      if (lane < g.pounce.lanes - 1) shown.push(...framesOf(hound, { state: 'crouch', card: g.pounce.code }, UNTIL - crouch, UNTIL));
    }
    shown.push(...framesOf(hound, { state: 'recovery', card: g.pounce.code }, UNTIL - pounce.recovery.ticks, UNTIL));
    const names = (clip: string) => Array.from({ length: keys[clip]! }, (_, k) => `${clip}-${k + 1}`);
    const want = [...names('pounce-tell')];
    for (let lane = 0; lane < g.pounce.lanes; lane++) {
      want.push(...names('pounce-strike'));
      if (lane < g.pounce.lanes - 1) want.push(`cutin-strike-${keys['cutin-strike']}`);
    }
    want.push(...names('pounce-recovery'));
    expect(runs(shown)).toEqual(want);
  });
});

describe('the Giant Gargoyle Hound\'s two gaits', () => {
  const pace = hound.clips.pace!, keys = clipsOf(hound);
  const walking = (speed: number | undefined) => new Set(Array.from({ length: Math.ceil(pace.clip.ticks + hound.clips.move.ticks) }, (_, now) => bigPoseAt(hound.clips, at({ state: 'approach', speed }), now).clip));

  it('walks on the walk\'s keys at the speed the rules walk a giant at, and lopes on the lope\'s keys at its card\'s gait', () => {
    expect(giantGait(hound.id)).not.toBe('Walk');
    expect(gaitLs(giantGait(hound.id))).toBeGreaterThan(kit.walkLs);
    expect(gaitLs('Walk')).toBe(kit.walkLs);
    expect(pace.maxLs).toBeGreaterThan(kit.walkLs);
    expect(pace.maxLs).toBeLessThan(gaitLs(giantGait(hound.id)));
    expect(walking(kit.walkLs)).toEqual(new Set(['pace']));
    expect(walking(undefined)).toEqual(new Set(['pace']));
    expect(walking(pace.maxLs)).toEqual(new Set(['pace']));
    expect(walking(gaitLs(giantGait(hound.id)))).toEqual(new Set(['move']));
    // red control: a body without the walk's keys lopes at the rules' Walk
    expect(new Set([bigPoseAt({ ...hound.clips, pace: undefined }, at({ state: 'approach', speed: kit.walkLs }), 0).clip])).toEqual(new Set(['move']));
  });

  it('shows the walk\'s keys there and back in a stride, at the pose rate of the gait Walk, and the lope\'s at its own gait\'s', () => {
    const n = keys['pace']!;
    expect(pace.keys).toEqual([...Array.from({ length: n }, (_, k) => k), ...Array.from({ length: n - 2 }, (_, k) => n - 2 - k)]);
    expect(pace.clip.starts.length).toBe(pace.keys!.length);
    expect(pace.clip.ticks / pace.clip.starts.length).toBeCloseTo(stepHz() / walkPoseRate(), 9);
    expect(hound.clips.move.ticks / hound.clips.move.starts.length).toBeCloseTo(stepHz() / giantMovePoseRate(hound.id), 9);
    const frames = Array.from({ length: Math.ceil(pace.clip.ticks) }, (_, now) => bigPoseAt(hound.clips, at({ state: 'approach', speed: kit.walkLs }), now).frame);
    expect(runs(frames)).toEqual(pace.keys!.map((k) => `pace-${k + 1}`));
  });

  it('the Giant Boar Raider and the Giant Battering Rammer hold one walk', () => {
    expect(giantBody().clips.pace).toBeUndefined();
    expect(rammer.clips.pace).toBeUndefined();
  });
});

describe('the Giant Battering Rammer\'s Wall Breaker', () => {
  const breaker = attackOf(rammer.clips, 'wallbreaker')!, keys = clipsOf(rammer);
  const last = `breaker-strike-${keys['breaker-strike']}`;

  it('runs the lane on the keys before the strike\'s last, and drives the ram into the ground in the last, through the end ring\'s time', () => {
    const run = framesOf(rammer, { state: 'strike', card: g.wallbreaker.code }, UNTIL - breaker.strike.ticks, UNTIL);
    expect(runs(run)).toEqual(Array.from({ length: keys['breaker-strike']! - 1 }, (_, k) => `breaker-strike-${k + 1}`));
    expect(run).not.toContain(last);
    const slam = ticksOf(g.wallbreaker.ringS);
    expect(slam).toBeGreaterThan(0);
    expect(new Set(framesOf(rammer, { state: 'slam', card: g.wallbreaker.code }, UNTIL - slam, UNTIL))).toEqual(new Set([last]));
    // red control: a body without the state's clip does not show the impact there
    expect(bigPoseAt({ ...rammer.clips, own: undefined }, at({ state: 'slam', card: g.wallbreaker.code, until: UNTIL }), UNTIL - 1).frame).not.toBe(last);
  });

  it('plays the Ram by its own keys, every strike key for the same share of the lane', () => {
    const ram = attackOf(rammer.clips, 'ram')!;
    const frames = framesOf(rammer, { state: 'strike', card: g.ram.code }, UNTIL - ram.strike.ticks, UNTIL);
    expect(runs(frames)).toEqual(Array.from({ length: keys['ram-strike']! }, (_, k) => `ram-strike-${k + 1}`));
    const counts = runs(frames).map((f) => frames.filter((x) => x === f).length);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });
});

describe('every painted key of the two giants', () => {
  for (const body of [hound, rammer]) {
    it(`is shown by a state of the fight, and no state asks for a key the part of ${body.id} lacks`, () => {
      const part = JSON.parse(readFileSync(`assets-src/${body.part}/part.json`, 'utf8')) as { frames: { name: string }[] };
      const painted = part.frames.map((f) => f.name).filter((n) => !n.startsWith('edge-') && !n.startsWith('flash-'));
      const asked = new Set<string>();
      const moments: Partial<BigMoment>[] = [{ state: 'entry' }, { state: 'approach' }, { state: 'rest' }, { state: 'opening' }, { state: 'crouch' }, { state: 'slam' }, { state: 'approach', speed: kit.walkLs }, { state: 'approach', speed: gaitLs(giantGait(body.id)) }, { state: 'rest', hitAt: 0 }];
      for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) moments.push({ state, card: a.names[0] });
      for (const m of moments) for (let now = 0; now < UNTIL; now++) asked.add(bigPoseAt(body.clips, at({ ...m, until: UNTIL }), now).frame);
      for (let now = 0; now < UNTIL; now++) asked.add(bigPoseAt(body.clips, at({ deadAt: 0 }), now).frame);
      expect([...asked].filter((f) => !painted.includes(f))).toEqual([]);
      expect(painted.filter((k) => !asked.has(k))).toEqual([]);
      // red control: without the fight's own states a painted key is never shown
      const plain = new Set<string>();
      for (const m of moments.filter((x) => x.state !== 'crouch' && x.state !== 'slam' && x.state !== 'strike')) for (let now = 0; now < UNTIL; now++) plain.add(bigPoseAt(body.clips, at({ ...m, until: UNTIL }), now).frame);
      expect(painted.filter((k) => !plain.has(k)).length).toBeGreaterThan(0);
    }, FILE_MS);
  }
});
