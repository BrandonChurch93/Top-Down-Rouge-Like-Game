// A STAND-IN ON A SCREEN THAT STANDS OVER AN ENDED RIDE, told by the pictures marked over (row O732; the lead's
// ruling of Dec 10, 2026, 3:24 PM MT, pr46: "(a) measure the Upgrades anew in tests/doorways/stand-in-check.mjs
// (its carried files name the kits parts today; the measure of Dec 3 is old); (b) YES to a fourth ride ... a
// screen after a WON ride").
// WHY: the ruling of O732 names "Results, the death screen or the menu". The stand-in check told the menu's
// pictures alone (by the sizes no other picture has), and of the Defeat screen only that it stood. Its header
// said of the Upgrades, the Defeat screen's other way out, "holds no picture of a size the count can tell,
// MEASURED Dec 3, 2026". MEASURED anew Dec 10, 2026, 4:44 to 4:52 PM MT, alone, the iPad's window, the slowed
// network of the check, main caf5e0f3's built page (a scratch probe, whole in my record): Defeat lays four
// pictures marked over and holds four textures of sizes no picture of another group has; the Upgrades opened
// from it lays five more and holds nine; Victory after a ride won by the probe's hand holds four. So the count
// tells them today, by the sizes of the pictures marked over.
// HELD HERE, on made rows: the judging the check takes from tests/doorways/over-stood.mjs.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { overStood } from './over-stood.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
// the runner's default).
const OWN_MS = 60_000;

const frame = (laid: string, over: number, t = 0, more: Partial<{ controls: number; ride: boolean }> = {}) => ({ t, laid: `${laid}/a_moment`, over, controls: more.controls ?? 1, ride: more.ride ?? true });

describe('a screen over an ended ride stands whole, by the pictures marked over', () => {
  it('a screen whose every frame holds what its last frame holds, and more than was held before it, stands with no fault', () => {
    const frames = [frame('before', 4, 10, { controls: 0 }), frame('before', 4, 20, { controls: 0 }), frame('opened', 9, 30), frame('opened', 9, 40), frame('opened', 9, 50)];
    const j = overStood({ frames, on: 'opened', before: 4, seen: 3 });
    expect(j.faults).toEqual([]);
    expect(j).toMatchObject({ frames: 3, full: 9, short: 0, shortMs: 0, fewest: 9, waited: 2, waitedMs: 10, waitedWithControl: 0, inHand: 3 });
  }, OWN_MS);

  it('THE RED CONTROL: a frame laid as the screen that holds fewer than the screen holds when it stands is a stand-in, told with its length and its fewest', () => {
    const frames = [frame('before', 4, 10), frame('opened', 4, 30), frame('opened', 6, 80), frame('opened', 9, 90), frame('opened', 9, 95)];
    const j = overStood({ frames, on: 'opened', before: 4, seen: 3 });
    expect(j.short).toBe(2);
    expect(j.shortMs).toBe(50);
    expect(j.fewest).toBe(4);
    expect(j.faults).toHaveLength(1);
    expect(j.faults[0]).toMatch(/2 of 4 frames laid as opened hold fewer than its 9 textures/);
  }, OWN_MS);

  it('a screen that holds no more of them than was held before it is a fault by name: the count tells nothing of it, and a check that proves nothing never passes', () => {
    const same = overStood({ frames: [frame('opened', 4), frame('opened', 4), frame('opened', 4)], on: 'opened', before: 4, seen: 3 });
    expect(same.faults).toHaveLength(1);
    expect(same.faults[0]).toMatch(/no more .* than the 4 held before it/);
    const none = overStood({ frames: [frame('opened', 0), frame('opened', 0), frame('opened', 0)], on: 'opened', before: 0, seen: 3 });
    expect(none.faults).toHaveLength(1);
  }, OWN_MS);

  it('a screen that was never laid, or was looked at for fewer frames than asked, is a fault', () => {
    expect(overStood({ frames: [frame('before', 4)], on: 'opened', before: 4, seen: 3 }).faults[0]).toMatch(/opened was never laid/);
    const few = overStood({ frames: [frame('opened', 9), frame('opened', 9)], on: 'opened', before: 4, seen: 3 });
    expect(few.faults).toHaveLength(1);
    expect(few.faults[0]).toMatch(/2 frames .* 3 asked/);
  }, OWN_MS);

  it('the frames after the screen was left are not its own: only its frames up to the last laid as it are read, and the wait before its first frame is told, with the controls that stood in it', () => {
    const frames = [frame('before', 4, 0, { controls: 3 }), frame('before', 4, 5, { controls: 0 }), frame('opened', 9, 9), frame('opened', 9, 12), frame('before', 9, 20), frame('before', 9, 30)];
    const j = overStood({ frames, on: 'opened', before: 4, seen: 2 });
    expect(j.faults).toEqual([]);
    expect(j).toMatchObject({ frames: 2, waited: 2, waitedMs: 5, waitedWithControl: 1 });
  }, OWN_MS);

  it('a frame that was not counted is refused aloud, not passed as holding none', () => {
    expect(() => overStood({ frames: [{ t: 0, laid: 'opened/x', controls: 1, ride: true } as never], on: 'opened', before: 0, seen: 1 })).toThrow('over');
    expect(() => overStood({ frames: [frame('opened', Number.NaN)], on: 'opened', before: 0, seen: 1 })).toThrow('over');
  }, OWN_MS);

  it('the stand-in check takes this judging and types none of its own', () => {
    const text = readFileSync(resolve(__dirname, 'stand-in-check.mjs'), 'utf8');
    expect(text).toMatch(/import \{[^}]*\boverStood\b[^}]*\} from '\.\/over-stood\.mjs'/);
    expect(text, 'the frames of each window keep the count of the pictures marked over').toMatch(/\bover: /);
  }, OWN_MS);
});
