// Land 7's three giants (src/world/bodies/big/giant.ts, flanker.ts, heavy.ts): the Giant Redcap Cutthroat, the Giant
// Gloam Hound and the Giant Blackthorn Knight (game-plan/boss-cards/LA7-gloaming-glade.md l.204 to l.242), held to
// what land 5's are held to (tests/world/bodies/big/land5.test.ts) and, the Knight, to what land 4's Giant Sandstone
// Golem is held to (tests/world/bodies/big/land4.test.ts), body for body. Which key shows is read from the body's
// state and its card's times, as the rules say them in the body's own land; every number here is read by name from
// the data or from the clips themselves. Every check has a red control beside it.
// THE HOUND'S BOUND (the card l.228: "Strike 3 per bound, the Cut-in set: drive; travel; landing crouch"; the lead's
// ruling of Dec 6, 2026, 5:50 PM MT: "a part may name the keys of another clip for a clip it lacks (the Hound:
// pounce-strike reads the three cutin-strike keys), red first, no new picture"): its part paints no strike of the
// Pounce Chain, and each bound shows the Cut-in's three strike keys.
// THE HOUND'S STEP (the card l.227, "Step keys (to be drawn)"; the same ruling: "laid when a painter of the step
// exists; a line in your report, nothing built now"): its three `step` keys stand in the part and no state asks them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../../src/data';
import { planTable } from '../../../../src/data/plan-tables';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { attackOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { need } from '../../../../src/world/bodies/big/cards';
import { chargerGiantBody } from '../../../../src/world/bodies/big/charger';
import { GIANT_GLOAM_PART, GIANT_STALKER_PART, flankerGiantBody } from '../../../../src/world/bodies/big/flanker';
import { GIANT_REDCAP_PART, giantBody } from '../../../../src/world/bodies/big/giant';
import { GIANT_KNIGHT_PART, heavyGiantBody } from '../../../../src/world/bodies/big/heavy';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import { bigTimes, gaitLs, giantGait, giantMovePoseRate, kitOfLand, landOf, partKeys, regularOfGiant, walkPoseRate } from '../../../../src/world/bodies/big/plan';
import { stepHz } from '../../../../src/world/bodies/plan';

/**
 * The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT: such a test names
 * a time of its own, at least a minute, and none stands on the runner's own). A time of the test runner, no number of
 * the game.
 */
const FILE_MS = 60_000;
/** A tick far past every clip's end, for a state whose end the test names. The test's own, no number of the game. */
const UNTIL = 400;
/**
 * The end of an opening asked for its held key alone: far past the window asked, so that the window holds none of
 * the keys a body that names a recovery into its opening shows as the opening closes (BigClips.openInto;
 * tests/world/bodies/big/into-opening.test.ts). The test's own, no number of the game.
 */
const LONG = 2 * UNTIL;

const redcap = giantBody(GIANT_REDCAP_PART), hound = flankerGiantBody(GIANT_GLOAM_PART), knight = heavyGiantBody(GIANT_KNIGHT_PART);
const boar = giantBody(), stalker = flankerGiantBody(GIANT_STALKER_PART), rammer = chargerGiantBody();
const kit = kitOfLand(landOf(hound.id)), g = kit.giant;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, ...over });
const clipsOf = (body: BigBody): Record<string, number> => partKeys(body.part as Parameters<typeof partKeys>[0]).clips;
/** The frames a body shows through a state that ends at `until`, tick by tick from `from`. */
const framesOf = (body: BigBody, moment: Partial<BigMoment>, from: number, until: number): string[] => {
  const out: string[] = [];
  for (let now = from; now < until; now++) out.push(bigPoseAt(body.clips, at({ ...moment, until }), now).frame);
  return out;
};
/**
 * The frames that name a key of an attack's recovery, through the recovery and through the opening the rules lay
 * after it: a body that names a recovery into its opening (src/world/bodies/big/big.ts, BigClips.openInto;
 * tests/world/bodies/big/into-opening.test.ts) shows the first keys in the recovery and the keys left out as the
 * opening closes; every other body shows them all in the recovery and none in the opening.
 */
const recoveryAndUp = (body: BigBody, moment: Partial<BigMoment>): string[] => {
  const a = attackOf(body.clips, moment.card)!;
  return [
    ...framesOf(body, { ...moment, state: 'recovery' }, UNTIL - a.recovery.ticks, UNTIL),
    ...framesOf(body, { state: 'opening' }, UNTIL - body.clips.times.opening, UNTIL).filter((f) => f.startsWith(`${a.prefix}-recovery-`)),
  ];
};
const runs = (frames: readonly string[]): string[] => frames.filter((f, k) => k === 0 || f !== frames[k - 1]);
const names = (body: BigBody, clip: string): string[] => Array.from({ length: clipsOf(body)[clip]! }, (_, k) => `${clip}-${k + 1}`);
/** The clip the Hound's part paints no key of, and the clip whose keys each bound shows (the card l.228). */
const BOUND = 'pounce-strike', LENT = 'cutin-strike';
/** The clip of the Hound's step of the land rule, which no state asks yet (the card l.227). */
const STEP = 'step';

/** The attacks the plan gives a giant: the columns of its table of the giants beside the giant's name (game-plan/ENEMIES-bosses.md, "| Giant | Inherited move at giant size ... | Added attack |"), read and not typed. */
// PICK (the giants painter's, RULE 24): the columns beside the giant's name in that table ARE a giant's attacks; the plan gives their count in no sentence of its own.
// To undo: the digit typed by hand again (`.toBe(2)`) at the expect that reads ATTACKS_OF_A_GIANT, and these lines and the import of planTable out.
const PLAN_GIANTS = planTable('ENEMIES-bosses').tables.find((t) => t.header[0] === 'Giant' && t.header.includes('Added attack'));
if (!PLAN_GIANTS) throw new Error('the plan holds no table of the giants and their attacks');
const ATTACKS_OF_A_GIANT = PLAN_GIANTS.header.filter((h) => h !== 'Giant');

describe('land 7\'s three giants are the bodies of the data, on the rules\' kit of their own land', () => {
  it('reads the id, the land and the radius of the data, and the regular each grows from', () => {
    expect(redcap.id).toBe('enemy_la7_giant_redcap_cutthroat');
    expect(hound.id).toBe('enemy_la7_giant_gloam_hound');
    expect(knight.id).toBe('enemy_la7_giant_blackthorn_knight');
    for (const body of [redcap, hound, knight]) {
      expect(landOf(body.id), body.id).toBe(landOf(hound.id));
      expect(landOf(body.id), body.id).not.toBe(landOf(boar.id));
      expect(landOf(body.id), body.id).not.toBe(landOf(stalker.id));
      expect(body.radiusL, body.id).toBe(g.bodyR);
      expect(body.shadowShare, body.id).toBeGreaterThan(0);
      expect(landOf(regularOfGiant(body.id).id), body.id).toBe(landOf(body.id));
      // the times no card times are the body's own land's (the land's rest)
      expect(body.clips.times, body.id).toEqual(bigTimes(landOf(body.id)));
      expect(body.clips.rest.ticks, body.id).toBe(ticksOf(kit.restS));
    }
    expect(regularOfGiant(redcap.id).id).toBe('enemy_la7_redcap_cutthroat');
    expect(regularOfGiant(hound.id).id).toBe('enemy_la7_gloam_hound');
    expect(regularOfGiant(knight.id).id).toBe('enemy_la7_blackthorn_knight');
  });

  const cards = [
    [redcap, 'hook', g.hook, 'hook'], [redcap, 'warcry', g.warcry, 'cry'],
    [hound, 'cutin', g.cutin, 'cutin'], [hound, 'pounce', g.pounce, 'pounce'],
    [knight, 'shove', g.shove, 'shove'], [knight, 'bulwark', g.bulwark, 'slam'],
  ] as const;

  it('gives each attack its card\'s own tell and recovery, and answers to the module\'s name, the card\'s name and the code the rules write on the body', () => {
    for (const [body, name, card, prefix] of cards) {
      const a = attackOf(body.clips, name)!;
      expect(a.prefix, name).toBe(prefix);
      expect(attackOf(body.clips, card.name), name).toBe(a);
      expect(attackOf(body.clips, card.code), name).toBe(a);
      expect(a.tell.ticks, name).toBe(ticksOf(card.tellS));
      expect(a.strike.ticks, name).toBe(Math.max(1, ticksOf(card.strikeS ?? 0)));
      expect(a.recovery.ticks, name).toBe(ticksOf(card.recoveryS));
    }
    // a body's attacks are as many as the plan's table gives a giant, and the added one is not drawn with the inherited one's keys
    for (const body of [redcap, hound, knight]) {
      expect(body.clips.attacks.length, body.id).toBe(ATTACKS_OF_A_GIANT.length);
      expect(attackOf(body.clips, body.clips.attacks[1]!.names[2]), body.id).not.toBe(body.clips.attacks[0]);
    }
    // red control: a name no card has is the first attack, so a wrong name would show the inherited keys
    expect(attackOf(knight.clips, 'no such attack')).toBe(attackOf(knight.clips, 'shove'));
    // red control: the Pack Flanker's names are not the Heavy's
    expect(attackOf(knight.clips, 'pounce')).toBe(attackOf(knight.clips, 'shove'));
    expect(attackOf(hound.clips, 'bulwark')).toBe(attackOf(hound.clips, 'cutin'));
    // red control: nor the Swarmer's
    expect(attackOf(redcap.clips, 'pounce')).toBe(attackOf(redcap.clips, 'hook'));
  });

  it('has a tell key for every boss_tell_pose_every_s of each tell and never fewer than boss_tell_pose_min, all of them painted', () => {
    for (const [body, name, card] of cards) {
      const a = attackOf(body.clips, name)!, keys = clipsOf(body);
      const want = Math.max(settingNumber('boss_tell_pose_min'), Math.ceil(card.tellS / settingNumber('boss_tell_pose_every_s')));
      expect(a.tell.starts.length, name).toBeGreaterThanOrEqual(want);
      expect(a.tell.starts.length, name).toBe(keys[`${a.prefix}-tell`]);
      expect(a.recovery.starts.length, name).toBe(keys[`${a.prefix}-recovery`]);
      expect(runs(framesOf(body, { state: 'tell', card: card.code }, UNTIL - a.tell.ticks, UNTIL)), name).toEqual(names(body, `${a.prefix}-tell`));
      expect(runs(recoveryAndUp(body, { card: card.code })), name).toEqual(names(body, `${a.prefix}-recovery`));
    }
  });

  it('plays the strike of the Hook, the Warcry Rally, the Cut-in, the Shield Shove and the Bulwark Slam key by key, each for the same share of the strike', () => {
    for (const [body, name, card] of cards.filter(([, n]) => n !== 'pounce')) {
      const a = attackOf(body.clips, name)!;
      const frames = framesOf(body, { state: 'strike', card: card.code }, UNTIL - a.strike.ticks, UNTIL);
      const want = names(body, `${a.prefix}-strike`);
      // a strike shorter in ticks than it has keys cannot show them all: the card's time holds every key here
      expect(a.strike.ticks, name).toBeGreaterThanOrEqual(want.length);
      expect(runs(frames), name).toEqual(want);
      const counts = want.map((f) => frames.filter((x) => x === f).length);
      expect(Math.max(...counts) - Math.min(...counts), name).toBeLessThanOrEqual(1);
    }
  });
});

describe('the opening painted breathing in and breathing out', () => {
  for (const body of [redcap, hound, knight]) {
    it(`shows the breath in while the code draws the ${body.id} taller and the breath out while it sinks, half a breath each`, () => {
      // no count of the opening's keys is typed (O3752): the code names `open-1` and `open-2` and no other (big.ts, the state
      // `open`), the second where a body holds more than one; a part with a third key fails this file's last clause
      expect(body.clips.openKeys).toBe(clipsOf(body)['open']);
      const poses = Array.from({ length: UNTIL }, (_, now) => bigPoseAt(body.clips, at({ state: 'opening', until: LONG }), now));
      expect(new Set(poses.map((p) => p.frame))).toEqual(new Set(['open-1', 'open-2']));
      // the sine's own rounding where the breath turns, and nothing more
      const TURNING = 1e-12;
      for (const p of poses) {
        if (p.frame === 'open-1') expect(p.squash).toBeGreaterThanOrEqual(-TURNING);
        else expect(p.squash).toBeLessThanOrEqual(TURNING);
      }
      // each key stands half a breath and no longer, and the code moves it through every tick of it (the breath)
      let longest = 0, since = 0;
      poses.forEach((p, k) => { if (k > 0 && p.frame !== poses[k - 1]!.frame) since = k; longest = Math.max(longest, k - since + 1); });
      expect(longest).toBeLessThanOrEqual(Math.ceil(2 * body.clips.times.hold));
      // half the time each: the two differ by no more than the one half breath the window cuts
      const inTicks = poses.filter((p) => p.frame === 'open-1').length;
      expect(Math.abs(2 * inTicks - UNTIL)).toBeLessThanOrEqual(longest);
      // and the runs take turns, each as long as the other but the two the window cuts
      const lengths: number[] = [];
      poses.forEach((p, k) => { if (k === 0 || p.frame !== poses[k - 1]!.frame) lengths.push(1); else lengths[lengths.length - 1]! += 1; });
      expect(new Set(lengths.slice(1, -1)).size).toBe(1);
      expect(new Set(poses.map((p) => p.squash)).size).toBeGreaterThan(body.clips.times.hold);
      // the scene's flag alone opens it the same
      expect(new Set(Array.from({ length: UNTIL }, (_, now) => bigPoseAt(body.clips, at({ open: true }), now).frame))).toEqual(new Set(['open-1', 'open-2']));
    });
  }

  it('red control: a body painted with one opening key holds it, and a body told it has one shows one', () => {
    // no count is typed (O3752): a body that held a second key would show it in the line below, as the three of the clause above do
    expect(new Set(Array.from({ length: UNTIL }, (_, now) => bigPoseAt(rammer.clips, at({ state: 'opening', until: LONG }), now).frame))).toEqual(new Set(['open-1']));
    expect(new Set(Array.from({ length: UNTIL }, (_, now) => bigPoseAt({ ...knight.clips, openKeys: undefined }, at({ state: 'opening', until: LONG }), now).frame))).toEqual(new Set(['open-1']));
  });
});

describe('the Giant Gloam Hound\'s Pounce Chain, each bound on the Cut-in\'s own strike keys', () => {
  const pounce = attackOf(hound.clips, 'pounce')!, keys = clipsOf(hound);
  const bound = pounce.strike.ticks, crouch = ticksOf(g.pounce.crouchS);
  const boundOf = (run: number | undefined) => framesOf(hound, { state: 'strike', card: g.pounce.code, run }, UNTIL - bound, UNTIL);
  // the card, LA7-gloaming-glade.md l.228: "Strike 3 per bound, the Cut-in set: drive; travel; landing crouch"
  const SET = names(hound, LENT);

  it('paints no strike, no travel and no landing key of the chain: the part holds the Cut-in\'s three strike keys and lends them', () => {
    expect(keys[BOUND]).toBeUndefined();
    expect(keys['pounce-travel']).toBeUndefined();
    expect(keys['pounce-crouch']).toBeUndefined();
    expect(keys[LENT]).toBe(SET.length);
    expect(SET.length).toBeGreaterThan(1);
    // one run of frames for every lane, the lent clip's keys in their order
    expect(pounce.strikeFrames).toEqual([SET]);
    expect(pounce.strike.starts.length).toBe(SET.length);
    // red control: asked by its own name the clip is not there, and a body is not built on a clip its part lacks
    expect(() => need(keys, BOUND, hound.part)).toThrow();
    // red control: a part that paints the chain's strike (the Giant Snow Stalker) lends nothing
    expect(clipsOf(stalker)[BOUND]).toBeGreaterThan(0);
    for (const run of attackOf(stalker.clips, 'pounce')!.strikeFrames!) expect(run.filter((f) => f.startsWith(`${LENT}-`))).toEqual([]);
  });

  it('shows each bound as the drive, the travel and the landing crouch, the card\'s order, each for the same share of the bound', () => {
    expect(bound).toBeGreaterThanOrEqual(SET.length);
    for (let lane = 0; lane < g.pounce.lanes; lane++) {
      const frames = boundOf(lane);
      expect(runs(frames), `lane ${lane}`).toEqual(SET);
      const counts = SET.map((f) => frames.filter((x) => x === f).length);
      expect(Math.max(...counts) - Math.min(...counts), `lane ${lane}`).toBeLessThanOrEqual(1);
    }
    // whatever run the item names, or none
    for (const run of [undefined, -1, g.pounce.lanes]) expect(runs(boundOf(run)), `run ${run}`).toEqual(SET);
    // no frame of a clip the part lacks is ever asked in the chain
    for (let run = 0; run < g.pounce.lanes; run++) for (const state of ['tell', 'strike', 'recovery', 'crouch']) for (let now = 0; now < UNTIL; now++) {
      expect(bigPoseAt(hound.clips, at({ state, card: g.pounce.code, run, until: UNTIL }), now).frame.startsWith(`${BOUND}-`), `${state} ${run} ${now}`).toBe(false);
    }
    // red control: the Cut-in's strike is its own keys whatever the run, and names no frames of another clip
    const cutin = attackOf(hound.clips, 'cutin')!;
    expect(cutin.strikeFrames).toBeUndefined();
    expect(runs(framesOf(hound, { state: 'strike', card: g.cutin.code, run: 2 }, UNTIL - cutin.strike.ticks, UNTIL))).toEqual(SET);
  });

  it('crouches between two bounds in the last key of the Cut-in\'s strike, held, whatever the crouch\'s length', () => {
    expect(crouch).toBeGreaterThan(0);
    const last = SET[SET.length - 1]!;
    expect(new Set(framesOf(hound, { state: 'crouch', card: g.pounce.code }, UNTIL - crouch, UNTIL))).toEqual(new Set([last]));
    expect(new Set(framesOf(hound, { state: 'crouch', card: g.pounce.code }, 0, UNTIL))).toEqual(new Set([last]));
    // red control: a body with a landing key of its own (the Giant Snow Stalker) crouches in it
    expect(new Set(framesOf(stalker, { state: 'crouch', card: g.pounce.code }, UNTIL - crouch, UNTIL))).toEqual(new Set(['pounce-crouch-1']));
  });

  it('plays the chain as the rules say it: the tell, then a bound and a crouch a lane, then the recovery', () => {
    const shown: string[] = [], want: string[] = [...names(hound, 'pounce-tell')];
    shown.push(...framesOf(hound, { state: 'tell', card: g.pounce.code, run: 0 }, UNTIL - pounce.tell.ticks, UNTIL));
    for (let lane = 0; lane < g.pounce.lanes; lane++) {
      shown.push(...boundOf(lane));
      want.push(...SET);
      // the crouch holds the bound's last key: no new run begins between the two
      if (lane < g.pounce.lanes - 1) shown.push(...framesOf(hound, { state: 'crouch', card: g.pounce.code, run: lane + 1 }, UNTIL - crouch, UNTIL));
    }
    shown.push(...recoveryAndUp(hound, { card: g.pounce.code, run: g.pounce.lanes - 1 }));
    want.push(...names(hound, 'pounce-recovery'));
    expect(runs(shown)).toEqual(want);
  });
});

describe('the Giant Gloam Hound\'s two gaits, and the one walk of the other two', () => {
  const pace = hound.clips.pace!, keys = clipsOf(hound);
  const walking = (speed: number | undefined) => new Set(Array.from({ length: Math.ceil(pace.clip.ticks + hound.clips.move.ticks) }, (_, now) => bigPoseAt(hound.clips, at({ state: 'approach', speed }), now).clip));

  it('walks on the walk\'s keys at the speed the rules walk a giant at, and lopes on the lope\'s keys at its card\'s gait', () => {
    expect(giantGait(hound.id)).toBe('Run');
    expect(gaitLs(giantGait(hound.id))).toBeGreaterThan(kit.walkLs);
    expect(pace.maxLs).toBeGreaterThan(kit.walkLs);
    expect(pace.maxLs).toBeLessThan(gaitLs(giantGait(hound.id)));
    expect(walking(kit.walkLs)).toEqual(new Set(['pace']));
    expect(walking(undefined)).toEqual(new Set(['pace']));
    expect(walking(gaitLs(giantGait(hound.id)))).toEqual(new Set(['move']));
    // red control: a body without the walk's keys lopes at the rules' Walk
    expect(new Set([bigPoseAt({ ...hound.clips, pace: undefined }, at({ state: 'approach', speed: kit.walkLs }), 0).clip])).toEqual(new Set(['move']));
  });

  it('shows the walk\'s keys there and back in a stride, at the pose rate of the gait Walk, and the lope\'s at its own gait\'s', () => {
    const n = keys['pace']!;
    expect(pace.keys).toEqual([...Array.from({ length: n }, (_, k) => k), ...Array.from({ length: n - 2 }, (_, k) => n - 2 - k)]);
    expect(pace.clip.ticks / pace.clip.starts.length).toBeCloseTo(stepHz() / walkPoseRate(), 9);
    expect(hound.clips.move.ticks / hound.clips.move.starts.length).toBeCloseTo(stepHz() / giantMovePoseRate(hound.id), 9);
    const frames = Array.from({ length: Math.ceil(pace.clip.ticks) }, (_, now) => bigPoseAt(hound.clips, at({ state: 'approach', speed: kit.walkLs }), now).frame);
    expect(runs(frames)).toEqual(pace.keys!.map((k) => `pace-${k + 1}`));
  });

  it('the Giant Redcap Cutthroat and the Giant Blackthorn Knight hold one walk, at the pose rate of the gait of the regular each grows from', () => {
    for (const body of [redcap, knight]) {
      expect(body.clips.pace, body.id).toBeUndefined();
      expect(body.clips.move.ticks / body.clips.move.starts.length, body.id).toBeCloseTo(stepHz() / giantMovePoseRate(body.id), 9);
      const frames = Array.from({ length: Math.ceil(body.clips.move.ticks) }, (_, now) => bigPoseAt(body.clips, at({ state: 'approach' }), now).frame);
      expect(runs(frames), body.id).toEqual(names(body, 'move'));
      // red control: the Hound's gait is neither's, so its lope's keys stand shorter
      expect(giantGait(hound.id), body.id).not.toBe(giantGait(body.id));
      expect(giantMovePoseRate(hound.id), body.id).toBeGreaterThan(giantMovePoseRate(body.id));
    }
  });
});

describe('every painted key of land 7\'s three giants', () => {
  for (const body of [redcap, hound, knight]) {
    it(`is shown by a state of the fight but the Hound's step, and no state asks for a key the part of ${body.id} lacks`, () => {
      const part = JSON.parse(readFileSync(`assets-src/${body.part}/part.json`, 'utf8')) as { pack: string; frames: { name: string }[] };
      expect(part.pack).toBe(`la${landOf(body.id)}`);
      const painted = part.frames.map((f) => f.name).filter((n) => !n.startsWith('edge-') && !n.startsWith('flash-'));
      const asked = new Set<string>();
      const moments: Partial<BigMoment>[] = [{ state: 'entry' }, { state: 'approach' }, { state: 'rest' }, { state: 'opening' }, { state: 'crouch' }, { state: 'slam' }, { state: 'approach', speed: kit.walkLs }, { state: 'approach', speed: gaitLs(giantGait(body.id)) }, { state: 'rest', hitAt: 0 }];
      for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) moments.push({ state, card: a.names[0] });
      const lanes: Partial<BigMoment>[] = body.clips.attacks.flatMap((a) => (a.strikeFrames ?? []).map((_, run) => ({ state: 'strike', card: a.names[0], run })));
      for (const m of [...moments, ...lanes]) for (let now = 0; now < UNTIL; now++) asked.add(bigPoseAt(body.clips, at({ ...m, until: UNTIL }), now).frame);
      for (let now = 0; now < UNTIL; now++) asked.add(bigPoseAt(body.clips, at({ deadAt: 0 }), now).frame);
      expect([...asked].filter((f) => !painted.includes(f))).toEqual([]);
      // the keys no state shows: none, but the three of the Hound's step, which wait for a painter of the step
      const unlaid = body === hound ? names(hound, STEP) : [];
      expect(painted.filter((k) => !asked.has(k)).sort()).toEqual(unlaid);
      if (body === hound) expect(unlaid.length).toBeGreaterThan(0);
      else expect(clipsOf(body)[STEP]).toBeUndefined();
      // red control: without the fight's own states a painted key is never shown
      const plain = new Set<string>();
      for (const m of moments.filter((x) => x.state !== 'crouch' && x.state !== 'slam' && x.state !== 'strike')) for (let now = 0; now < UNTIL; now++) plain.add(bigPoseAt(body.clips, at({ ...m, until: UNTIL }), now).frame);
      expect(painted.filter((k) => !plain.has(k)).length).toBeGreaterThan(unlaid.length);
    }, FILE_MS);
  }
});
