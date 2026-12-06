// The Camp Looter (EN2-5; game-plan/ENEMIES-rosters.md l.114 to l.120; his card game-plan/ENEMIES-behaviours.md
// l.486 to l.500, Back Kick, Plunderer), a `Size: 1x` regular of Light health that runs from the rider and
// "can Sprint" in bursts (l.488): what the plan gives his painter (his class, his gait, the gait of his bursts,
// his card and its times), and the run he shows at each of the two gaits. He has no picture yet: nothing here
// reads a pack. PICK (the clip table gives a Regular one move clip of 4 keys and a pose rate for each gait,
// ENEMIES-behaviours.md l.624): the burst plays the SAME keys at the Sprint's rate; the item says no gait, so a
// burst is read off the item's speed, nearer the Sprint's than the Run's (both read by name).
import { describe, expect, it, vi } from 'vitest';
import { attackCard } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { clipsOf, frameOf, keyAt, poseAt } from '../../../src/world/bodies/clip';
import { bodyOfPlan, drawnLengthL, gaitSpeedL, regularClipTable, stepHz } from '../../../src/world/bodies/plan';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const LOOTER = { id: 'enemy_la1_camp_looter', role: 'Plunderer', card: 'Back Kick, Plunderer' } as const;
const SAPPER = 'enemy_la1_siege_sapper';

describe('the Camp Looter as the plan gives him to his painter', () => {
  const body = bodyOfPlan(LOOTER.id);

  it('is a Light regular of the role Plunderer at the Run, with the one card of his role', () => {
    expect(body.role).toBe(LOOTER.role);
    expect(body.className).toBe('Light');
    expect(body.drawnClass).toBe('Light');
    expect(body.heavy).toBe(false);
    expect(body.flier).toBe(false);
    expect(body.gait).toBe('Run');
    expect(body.cards).toEqual([LOOTER.card]);
    expect(drawnLengthL(body.drawnClass)).toBeGreaterThan(0);
  });

  it('bursts at the Sprint, as the roster writes after his speed; a body whose roster names no burst has none', () => {
    expect(body.burst).toBe('Sprint');
    expect(bodyOfPlan(SAPPER).burst).toBeUndefined();
    // every body of the Plunderer's role bursts the same way in every land (the roster's own words)
    expect(gaitSpeedL('Sprint')).toBeGreaterThan(gaitSpeedL('Run'));
  });

  it('plays his card by the card\'s own times, three keys a part', () => {
    const card = attackCard('behaviours', LOOTER.card), table = regularClipTable();
    const a = clipsOf(body).attacks.get(LOOTER.card)!;
    expect(a.times.tell).toBe(ticksOf(card.tell_s!));
    expect(a.times.strike).toBe(ticksOf(card.strike_s!));
    expect(a.times.recovery).toBe(ticksOf(card.recovery_s!));
    expect(a.windup.starts).toHaveLength(table.tellKeys);
    expect(a.strike.starts).toHaveLength(table.strikeKeys);
    expect(a.recovery.starts).toHaveLength(table.recoveryKeys);
  });
});

describe('the Looter\'s run at his two gaits', () => {
  const body = bodyOfPlan(LOOTER.id), table = regularClipTable(), hz = stepHz(), clips = clipsOf(body);
  const run = gaitSpeedL('Run'), sprint = gaitSpeedL('Sprint');

  it('has a burst clip of the move\'s own keys at the Sprint\'s pose rate, and the Run\'s for the move', () => {
    expect(clips.burst).toBeDefined();
    const burst = clips.burst!;
    expect(burst.clip.name).toBe('move');
    expect(burst.clip.loop).toBe(true);
    expect(burst.clip.starts).toHaveLength(table.moveKeys);
    expect(burst.clip.ticks).toBeCloseTo((table.moveKeys * hz) / table.movePoseRate.Sprint, 9);
    expect(clips.move.ticks).toBeCloseTo((table.moveKeys * hz) / table.movePoseRate.Run, 9);
    expect(burst.clip.ticks).toBeLessThan(clips.move.ticks);
    // the line between the two gaits lies between their speeds: a Run is under it, a Sprint over it
    expect(burst.aboveL).toBeGreaterThan(run);
    expect(burst.aboveL).toBeLessThan(sprint);
  });

  it('shows the move\'s keys by the Run\'s clock at the Run\'s speed and by the Sprint\'s at the Sprint\'s', () => {
    const burst = clips.burst!.clip;
    let differ = 0;
    for (let now = 0; now < Math.ceil(clips.move.ticks) * 3; now++) {
      const slow = poseAt(clips, { id: 0, speed: run }, now), fast = poseAt(clips, { id: 0, speed: sprint }, now);
      expect(slow.clip).toBe('move');
      expect(fast.clip).toBe('move');
      expect(slow.key).toBe(keyAt(clips.move, now));
      expect(fast.key).toBe(keyAt(burst, now));
      expect(frameOf(fast)).toMatch(/^move-\d+$/);
      if (slow.key !== fast.key) differ++;
    }
    expect(differ).toBeGreaterThan(0);
  });

  it('runs by the Run\'s clock when the item says no speed, and stands idle at speed 0', () => {
    for (let now = 0; now < Math.ceil(clips.move.ticks); now++) expect(poseAt(clips, { id: 0 }, now).key).toBe(keyAt(clips.move, now));
    expect(poseAt(clips, { id: 0, speed: 0 }, 0).clip).toBe(clips.idle.name);
  });

  it('gives no burst clip to a body whose roster names none: its run is one clock at any speed', () => {
    const sapper = clipsOf(bodyOfPlan(SAPPER));
    expect(sapper.burst).toBeUndefined();
    for (let now = 0; now < Math.ceil(sapper.move.ticks); now++) expect(poseAt(sapper, { id: 0, speed: sprint }, now).key).toBe(keyAt(sapper.move, now));
  });
});
