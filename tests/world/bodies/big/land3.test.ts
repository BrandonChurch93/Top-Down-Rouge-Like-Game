// Land 3's three giants (src/world/bodies/big/giant.ts, flanker.ts, heavy.ts): the Giant Bog Drowned, the Giant
// Marsh Leech and the Giant Mire Troll (game-plan/boss-cards/LA3-blighted-mire.md l.187 to l.210), held to what
// land 2's three are held to (tests/world/bodies/big/land2.test.ts), body for body. Which key
// shows is read from the body's state and its card's times, as the rules say them in the body's own land; every
// number here is read by name from the data or from the clips themselves. Every check has a red control beside it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../../src/data';
import { planTable } from '../../../../src/data/plan-tables';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { attackOf, bigMomentOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import type { WorldItem } from '../../../../src/contracts/world';
import { GIANT_LEECH_PART, flankerGiantBody } from '../../../../src/world/bodies/big/flanker';
import { GIANT_DROWNED_PART, giantBody } from '../../../../src/world/bodies/big/giant';
import { GIANT_TROLL_PART, heavyGiantBody } from '../../../../src/world/bodies/big/heavy';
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

const drowned = giantBody(GIANT_DROWNED_PART), leech = flankerGiantBody(GIANT_LEECH_PART), troll = heavyGiantBody(GIANT_TROLL_PART);
const boar = giantBody(), hound = flankerGiantBody();
const kit = kitOfLand(landOf(leech.id)), g = kit.giant;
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

/** The attacks the plan gives a giant: the columns of its table of the giants beside the giant's name (game-plan/ENEMIES-bosses.md, "| Giant | Inherited move at giant size ... | Added attack |"), read and not typed. */
// PICK (the giants painter's, RULE 24): the columns beside the giant's name in that table ARE a giant's attacks; the plan gives their count in no sentence of its own.
// To undo: the digit typed by hand again (`.toBe(2)`) at the expect that reads ATTACKS_OF_A_GIANT, and these lines and the import of planTable out.
const PLAN_GIANTS = planTable('ENEMIES-bosses').tables.find((t) => t.header[0] === 'Giant' && t.header.includes('Added attack'));
if (!PLAN_GIANTS) throw new Error('the plan holds no table of the giants and their attacks');
const ATTACKS_OF_A_GIANT = PLAN_GIANTS.header.filter((h) => h !== 'Giant');

describe('land 3\'s three giants are the bodies of the data, on the rules\' kit of their own land', () => {
  it('reads the id, the land and the radius of the data, and the regular each grows from', () => {
    expect(drowned.id).toBe('enemy_la3_giant_bog_drowned');
    expect(leech.id).toBe('enemy_la3_giant_marsh_leech');
    expect(troll.id).toBe('enemy_la3_giant_mire_troll');
    for (const body of [drowned, leech, troll]) {
      expect(landOf(body.id), body.id).toBe(landOf(drowned.id));
      expect(landOf(body.id), body.id).not.toBe(landOf(boar.id));
      expect(body.radiusL, body.id).toBe(g.bodyR);
      expect(body.shadowShare, body.id).toBeGreaterThan(0);
      expect(landOf(regularOfGiant(body.id).id), body.id).toBe(landOf(body.id));
      // the times no card times are the body's own land's (the land's rest)
      expect(body.clips.times, body.id).toEqual(bigTimes(landOf(body.id)));
      expect(body.clips.rest.ticks, body.id).toBe(ticksOf(kit.restS));
    }
    expect(regularOfGiant(drowned.id).id).toBe('enemy_la3_bog_drowned');
    expect(regularOfGiant(leech.id).id).toBe('enemy_la3_marsh_leech');
    expect(regularOfGiant(troll.id).id).toBe('enemy_la3_mire_troll');
  });

  const cards = [
    [drowned, 'hook', g.hook, 'hook'], [drowned, 'warcry', g.warcry, 'cry'],
    [leech, 'cutin', g.cutin, 'cutin'], [leech, 'pounce', g.pounce, 'pounce'],
    [troll, 'shove', g.shove, 'shove'], [troll, 'bulwark', g.bulwark, 'slam'],
  ] as const;

  it('gives each attack its card\'s own tell, strike and recovery, and answers to the module\'s name, the card\'s name and the code the rules write on the body', () => {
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
    for (const body of [drowned, leech, troll]) {
      expect(body.clips.attacks.length, body.id).toBe(ATTACKS_OF_A_GIANT.length);
      expect(attackOf(body.clips, body.clips.attacks[1]!.names[2]), body.id).not.toBe(body.clips.attacks[0]);
    }
    // red control: a name no card has is the first attack, so a wrong name would show the inherited keys
    expect(attackOf(troll.clips, 'no such attack')).toBe(attackOf(troll.clips, 'shove'));
    // red control: the Swarmer's names are not the Heavy's
    expect(attackOf(troll.clips, 'hook')).toBe(attackOf(troll.clips, 'shove'));
    expect(attackOf(drowned.clips, 'bulwark')).toBe(attackOf(drowned.clips, 'hook'));
  });

  it('has a tell key for every boss_tell_pose_every_s of each tell and never fewer than boss_tell_pose_min, all of them painted', () => {
    for (const [body, name, card] of cards) {
      const a = attackOf(body.clips, name)!, keys = clipsOf(body);
      const need = Math.max(settingNumber('boss_tell_pose_min'), Math.ceil(card.tellS / settingNumber('boss_tell_pose_every_s')));
      expect(a.tell.starts.length, name).toBeGreaterThanOrEqual(need);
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
  for (const body of [drowned, leech, troll]) {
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
    expect(new Set(Array.from({ length: UNTIL }, (_, now) => bigPoseAt(boar.clips, at({ state: 'opening', until: LONG }), now).frame))).toEqual(new Set(['open-1']));
    expect(new Set(Array.from({ length: UNTIL }, (_, now) => bigPoseAt({ ...leech.clips, openKeys: undefined }, at({ state: 'opening', until: LONG }), now).frame))).toEqual(new Set(['open-1']));
  });
});

describe('the Giant Marsh Leech\'s Pounce Chain', () => {
  const pounce = attackOf(leech.clips, 'pounce')!, keys = clipsOf(leech);
  const lunge = pounce.strike.ticks, crouch = ticksOf(g.pounce.crouchS);
  const lungeOf = (run: number | undefined) => framesOf(leech, { state: 'strike', card: g.pounce.code, run }, UNTIL - lunge, UNTIL);

  it('paints an impact a lane, as many as the card has lanes, and gives the impact and each travel key a start in the lunge', () => {
    expect(keys['pounce-strike']).toBe(g.pounce.lanes);
    // no count of a key is typed (O3752): a second travel key would stand in a lunge of the next clause, and with none the part
    // has no run of frames of its own (the line of `strikeFrames`); a second landing key would never be shown (this file's last
    // clause), and with none the crouch shows a key of another clip (the crouch's clause)
    expect(pounce.strikeFrames!.length).toBe(g.pounce.lanes);
    expect(pounce.strike.starts.length).toBe(1 + keys['pounce-travel']!);
  });

  it('shows each lunge as its own lane\'s impact and then the travel, each for the same share of the lunge', () => {
    for (let lane = 0; lane < g.pounce.lanes; lane++) {
      const frames = lungeOf(lane);
      expect(runs(frames), `lane ${lane}`).toEqual([`pounce-strike-${lane + 1}`, 'pounce-travel-1']);
      const counts = runs(frames).map((f) => frames.filter((x) => x === f).length);
      expect(Math.max(...counts) - Math.min(...counts), `lane ${lane}`).toBeLessThanOrEqual(1);
    }
    // the three impacts are three pictures
    expect(new Set(Array.from({ length: g.pounce.lanes }, (_, lane) => lungeOf(lane)[0])).size).toBe(g.pounce.lanes);
  });

  it('shows the first lane\'s impact where the item names no run, and the last where it names one past the last', () => {
    expect(runs(lungeOf(undefined))).toEqual(['pounce-strike-1', 'pounce-travel-1']);
    expect(runs(lungeOf(g.pounce.lanes))).toEqual([`pounce-strike-${g.pounce.lanes}`, 'pounce-travel-1']);
    expect(runs(lungeOf(-1))).toEqual(['pounce-strike-1', 'pounce-travel-1']);
    // the item's own word `run` reaches the moment; an item without it names none
    const item = { kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: leech.id, form: 'giant', t: 0, value: 1, flags: 0 } as unknown as WorldItem;
    expect(bigMomentOf(item, 0).run).toBeUndefined();
    expect(bigMomentOf({ ...item, run: 2 } as unknown as WorldItem, 0).run).toBe(2);
    // red control: the run is read in the Pounce Chain alone; the Cut-in's strike is its own keys whatever the run
    const cutin = attackOf(leech.clips, 'cutin')!;
    expect(cutin.strikeFrames).toBeUndefined();
    expect(runs(framesOf(leech, { state: 'strike', card: g.cutin.code, run: 2 }, UNTIL - cutin.strike.ticks, UNTIL))).toEqual(names(leech, 'cutin-strike'));
  });

  it('crouches between two lunges in its own landing key, held, whatever the crouch\'s length', () => {
    expect(crouch).toBeGreaterThan(0);
    expect(new Set(framesOf(leech, { state: 'crouch', card: g.pounce.code }, UNTIL - crouch, UNTIL))).toEqual(new Set(['pounce-crouch-1']));
    expect(new Set(framesOf(leech, { state: 'crouch', card: g.pounce.code }, 0, UNTIL))).toEqual(new Set(['pounce-crouch-1']));
    // red control: a body with no landing key of its own (the Giant Gargoyle Hound) crouches in the last key of its Cut-in's strike
    expect(clipsOf(hound)['pounce-crouch']).toBeUndefined();
    expect(new Set(framesOf(hound, { state: 'crouch', card: g.pounce.code }, UNTIL - crouch, UNTIL))).toEqual(new Set([`cutin-strike-${clipsOf(hound)['cutin-strike']}`]));
    // red control: and with no travel key of its own it shows its strike's keys in every lunge, whatever the run
    expect(attackOf(hound.clips, 'pounce')!.strikeFrames).toBeUndefined();
  });

  it('plays the chain as the rules say it: the first lane\'s tell, then a lunge and a crouch a lane, then the recovery', () => {
    const shown: string[] = [], want: string[] = [...names(leech, 'pounce-tell')];
    shown.push(...framesOf(leech, { state: 'tell', card: g.pounce.code, run: 0 }, UNTIL - pounce.tell.ticks, UNTIL));
    for (let lane = 0; lane < g.pounce.lanes; lane++) {
      shown.push(...lungeOf(lane));
      want.push(`pounce-strike-${lane + 1}`, 'pounce-travel-1');
      if (lane < g.pounce.lanes - 1) {
        shown.push(...framesOf(leech, { state: 'crouch', card: g.pounce.code, run: lane + 1 }, UNTIL - crouch, UNTIL));
        want.push('pounce-crouch-1');
      }
    }
    shown.push(...recoveryAndUp(leech, { card: g.pounce.code, run: g.pounce.lanes - 1 }));
    want.push(...names(leech, 'pounce-recovery'));
    expect(runs(shown)).toEqual(want);
  });
});

describe('the Giant Marsh Leech\'s two gaits, and the one walk of the other two', () => {
  const pace = leech.clips.pace!, keys = clipsOf(leech);
  const walking = (speed: number | undefined) => new Set(Array.from({ length: Math.ceil(pace.clip.ticks + leech.clips.move.ticks) }, (_, now) => bigPoseAt(leech.clips, at({ state: 'approach', speed }), now).clip));

  it('walks on the walk\'s keys at the speed the rules walk a giant at, and runs on the run\'s keys at its card\'s gait', () => {
    expect(giantGait(leech.id)).toBe('Run');
    expect(gaitLs(giantGait(leech.id))).toBeGreaterThan(kit.walkLs);
    expect(pace.maxLs).toBeGreaterThan(kit.walkLs);
    expect(pace.maxLs).toBeLessThan(gaitLs(giantGait(leech.id)));
    expect(walking(kit.walkLs)).toEqual(new Set(['pace']));
    expect(walking(undefined)).toEqual(new Set(['pace']));
    expect(walking(gaitLs(giantGait(leech.id)))).toEqual(new Set(['move']));
    // red control: a body without the walk's keys runs at the rules' Walk
    expect(new Set([bigPoseAt({ ...leech.clips, pace: undefined }, at({ state: 'approach', speed: kit.walkLs }), 0).clip])).toEqual(new Set(['move']));
  });

  it('shows the walk\'s keys there and back in a stride, at the pose rate of the gait Walk, and the run\'s at its own gait\'s', () => {
    const n = keys['pace']!;
    expect(pace.keys).toEqual([...Array.from({ length: n }, (_, k) => k), ...Array.from({ length: n - 2 }, (_, k) => n - 2 - k)]);
    expect(pace.clip.ticks / pace.clip.starts.length).toBeCloseTo(stepHz() / walkPoseRate(), 9);
    expect(leech.clips.move.ticks / leech.clips.move.starts.length).toBeCloseTo(stepHz() / giantMovePoseRate(leech.id), 9);
    const frames = Array.from({ length: Math.ceil(pace.clip.ticks) }, (_, now) => bigPoseAt(leech.clips, at({ state: 'approach', speed: kit.walkLs }), now).frame);
    expect(runs(frames)).toEqual(pace.keys!.map((k) => `pace-${k + 1}`));
  });

  it('the Giant Bog Drowned and the Giant Mire Troll hold one walk, at the pose rate of the gait of the regular each grows from', () => {
    for (const body of [drowned, troll]) {
      expect(body.clips.pace, body.id).toBeUndefined();
      expect(body.clips.move.ticks / body.clips.move.starts.length, body.id).toBeCloseTo(stepHz() / giantMovePoseRate(body.id), 9);
      const frames = Array.from({ length: Math.ceil(body.clips.move.ticks) }, (_, now) => bigPoseAt(body.clips, at({ state: 'approach' }), now).frame);
      expect(runs(frames), body.id).toEqual(names(body, 'move'));
    }
    expect(giantGait(drowned.id)).toBe('Walk');
    // red control: the Troll's gait is not the Drowned's, so its walk's keys stand longer
    expect(giantGait(troll.id)).not.toBe(giantGait(drowned.id));
    expect(giantMovePoseRate(troll.id)).toBeLessThan(giantMovePoseRate(drowned.id));
  });
});

describe('every painted key of land 3\'s three giants', () => {
  for (const body of [drowned, leech, troll]) {
    it(`is shown by a state of the fight, and no state asks for a key the part of ${body.id} lacks`, () => {
      const part = JSON.parse(readFileSync(`assets-src/${body.part}/part.json`, 'utf8')) as { pack: string; frames: { name: string }[] };
      expect(part.pack).toBe(`la${landOf(body.id)}`);
      const painted = part.frames.map((f) => f.name).filter((n) => !n.startsWith('edge-') && !n.startsWith('flash-'));
      const asked = new Set<string>();
      const moments: Partial<BigMoment>[] = [{ state: 'entry' }, { state: 'approach' }, { state: 'rest' }, { state: 'opening' }, { state: 'crouch' }, { state: 'approach', speed: kit.walkLs }, { state: 'approach', speed: gaitLs(giantGait(body.id)) }, { state: 'rest', hitAt: 0 }];
      for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) moments.push({ state, card: a.names[0] });
      const lanes: Partial<BigMoment>[] = body.clips.attacks.flatMap((a) => (a.strikeFrames ?? []).map((_, run) => ({ state: 'strike', card: a.names[0], run })));
      for (const m of [...moments, ...lanes]) for (let now = 0; now < UNTIL; now++) asked.add(bigPoseAt(body.clips, at({ ...m, until: UNTIL }), now).frame);
      for (let now = 0; now < UNTIL; now++) asked.add(bigPoseAt(body.clips, at({ deadAt: 0 }), now).frame);
      expect([...asked].filter((f) => !painted.includes(f))).toEqual([]);
      expect(painted.filter((k) => !asked.has(k))).toEqual([]);
      // red control: without its strikes a painted key is never shown
      const plain = new Set<string>();
      for (const m of moments.filter((x) => x.state !== 'strike')) for (let now = 0; now < UNTIL; now++) plain.add(bigPoseAt(body.clips, at({ ...m, until: UNTIL }), now).frame);
      expect(painted.filter((k) => !plain.has(k)).length).toBeGreaterThan(0);
    }, FILE_MS);
  }

  it('red control: the Giant Marsh Leech\'s impacts after the first are shown only where the moment names the run', () => {
    const asked = new Set<string>();
    for (const state of ['tell', 'strike', 'recovery', 'crouch']) for (let now = 0; now < UNTIL; now++) asked.add(bigPoseAt(leech.clips, at({ state, card: g.pounce.code, until: UNTIL }), now).frame);
    // the impacts are a lane's each, as many as the kit's card has lanes (the clause of `paints an impact a lane`), and
    // none of them is typed here (the lead's gp247 (3) (b)): the first is shown, and every one after it is not
    expect(g.pounce.lanes).toBeGreaterThan(1);
    expect(asked.has('pounce-strike-1')).toBe(true);
    for (let lane = 1; lane < g.pounce.lanes; lane++) expect(asked.has(`pounce-strike-${lane + 1}`), `impact ${lane + 1}`).toBe(false);
  });
});
