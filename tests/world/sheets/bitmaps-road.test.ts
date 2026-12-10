// The roads of the bitmaps' check (tests/world/sheets/bitmaps-check.mjs) as words: what it judges, and that the
// Defeat moment is among it (the lead's R52 of Dec 9, 2026, 4:16 PM MT: "THE LOSS IS NOT LEFT ... the sheets
// bitmaps are judged at Defeat again, reached as a player reaches it: a stored ride that ends in a death, ridden
// on the page"). The count itself is a browser's work, run by hand; held here is that the script reads these
// words and that the stored ride it rides is one a first launch can ride to a death.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEATH_RIDE, DEATH_ROUTE, DEFEAT, DRIVEN_MOMENTS, HAND_CARD, JUDGED_DRIVEN, JUDGED_LEFT, JUDGED_PLAYED_DEFEAT, JUDGED_STANDING, LIVE_MOMENTS, PAUSE_RESUME, PLAYED_DEATH_MOMENTS, ROAD_DEFEAT, drivenAddress } from './bitmaps-road.mjs';

const ROOT = process.cwd();
const SCRIPT = readFileSync(join(ROOT, 'tests/world/sheets/bitmaps-check.mjs'), 'utf8');

describe('the roads of the bitmaps\' check', () => {
  it('judges the sheets\' bitmaps at Defeat again, after a death, beside the land laid and the land left', () => {
    const defeat = (DRIVEN_MOMENTS as string[]).filter((m) => m.startsWith('the Defeat screen'));
    expect(defeat.length).toBe(1);
    // at Defeat against the land laid on the same driven page: the death brings no sheet's bitmap
    expect(JUDGED_DRIVEN.at).toBe(defeat[0]);
    expect(DRIVEN_MOMENTS).toContain(JUDGED_DRIVEN.from);
    expect((DRIVEN_MOMENTS as string[]).indexOf(JUDGED_DRIVEN.from)).toBeLessThan((DRIVEN_MOMENTS as string[]).indexOf(JUDGED_DRIVEN.at));
    // the live road's lines stand as they were
    expect(JUDGED_STANDING).toEqual([LIVE_MOMENTS[1], LIVE_MOMENTS[2]]);
    expect(LIVE_MOMENTS).toContain(JUDGED_LEFT);
    expect(DEFEAT).toBe('defeat');
  });

  it('judges that none is alive at Defeat on the played page too, reached by the stored ride (the lead\'s YES of Dec 9, 2026, 7:35 PM MT)', () => {
    const defeat = (PLAYED_DEATH_MOMENTS as string[]).filter((m) => m.startsWith('the Defeat screen'));
    expect(defeat).toEqual([JUDGED_PLAYED_DEFEAT]);
    // a moment of its own: neither the driven Defeat (said, not judged for none alive) nor a moment of the live road
    expect([...(LIVE_MOMENTS as string[]), ...(DRIVEN_MOMENTS as string[])]).not.toContain(JUDGED_PLAYED_DEFEAT);
    // the script reads the words, judges the moment with the land's standing ones (none alive), rides the played address
    for (const word of ['PLAYED_DEATH_MOMENTS', 'JUDGED_PLAYED_DEFEAT', 'PAUSE_RESUME', 'HAND_CARD']) expect(SCRIPT, word).toContain(word);
    expect(SCRIPT).toContain('standing([JUDGED_PLAYED_DEFEAT]);');
    expect(SCRIPT.includes(`'${JUDGED_PLAYED_DEFEAT}'`)).toBe(false);
    expect(SCRIPT.includes(`'${PAUSE_RESUME}'`) || SCRIPT.includes(`'${HAND_CARD}'`)).toBe(false);
    // the played road hands the ride by the contract's own words and never turns the devices off
    for (const word of ['window.game.seedNextRun', 'window.game.queueInputs', 'window.game.replay()']) expect(SCRIPT, word).toContain(word);
    expect(SCRIPT.includes('playback')).toBe(false);
  });

  it('rides the played road to a Defeat by its own command alone, in no whole list (the lead\'s ruling of Dec 9, 2026, 10:52 PM MT)', () => {
    expect(ROAD_DEFEAT).toBe('defeat');
    expect(SCRIPT).toContain("const ROAD = arg('road');");
    // the third road and its judge stand inside the asked road's branch, which ends the window; the other two roads' judge names the standing moments alone
    const branch = SCRIPT.slice(SCRIPT.indexOf('if (ROAD === ROAD_DEFEAT) {'), SCRIPT.indexOf("const pressed = await press('title', TITLE_RIDE, false);"));
    expect(branch.length).toBeGreaterThan(0);
    for (const word of ['PLAYED_DEATH_MOMENTS[0]', 'standing([JUDGED_PLAYED_DEFEAT]);', 'window.game.seedNextRun', 'window.game.queueInputs', 'continue;\n    }']) expect(branch, word).toContain(word);
    const rest = SCRIPT.replace(branch, '').split('\n').filter((line) => !line.trim().startsWith('//')).join('\n');
    for (const word of ['PLAYED_DEATH_MOMENTS[', 'JUDGED_PLAYED_DEFEAT]', 'window.game.seedNextRun', 'window.game.queueInputs']) expect(rest.includes(word), word).toBe(false);
    expect(rest).toContain('standing(JUDGED_STANDING);');
    // no script of package.json names the long road (a landing's closing checks are the landing builder's list: told to him)
    expect(readFileSync(join(ROOT, 'package.json'), 'utf8').includes(`road=${ROAD_DEFEAT}`)).toBe(false);
  });

  it('is read by the script: every moment it counts and judges is one of these lists, none typed beside them', () => {
    expect(SCRIPT).toContain("from './bitmaps-road.mjs'");
    for (const word of ['LIVE_MOMENTS', 'DRIVEN_MOMENTS', 'JUDGED_STANDING', 'JUDGED_DRIVEN', 'JUDGED_LEFT', 'DEATH_RIDE', 'DEATH_ROUTE', 'DEFEAT', 'drivenAddress']) expect(SCRIPT, word).toContain(word);
    // no moment's name stands in the script as a text of its own
    for (const moment of [...(LIVE_MOMENTS as string[]), ...(DRIVEN_MOMENTS as string[])]) expect(SCRIPT.includes(`'${moment}'`), moment).toBe(false);
  });

  it('rides a stored ride that begins on a first launch and ends in a death; its numbers are read from the file', () => {
    expect(existsSync(join(ROOT, DEATH_RIDE)), DEATH_RIDE).toBe(true);
    const ride = JSON.parse(readFileSync(join(ROOT, DEATH_RIDE), 'utf8')) as { seed: number; steps: number; inputs: unknown[]; start: { firstRun: boolean }; end: { route: string } };
    expect(ride.end.route).toBe(DEATH_ROUTE);
    expect(ride.start.firstRun).toBe(true);
    expect(ride.inputs.length).toBeGreaterThan(0);
    expect(Number.isInteger(ride.seed) && Number.isInteger(ride.steps)).toBe(true);
    // the script holds neither the ride's steps nor its seed as a number
    expect(SCRIPT.includes(String(ride.steps))).toBe(false);
  });

  it('opens the driven page that keeps a save, in the window asked', () => {
    expect(drivenAddress('http://x/', 'wide')).toBe('http://x/?mode=capture&window=wide&scene=game&save=page');
  });
});
