// THE PAGE'S RIDER NOT DRAWN (my own order under rule 24, Dec 10, 2026, 6:55 PM MT). On the sheets of Castellan
// Vane's every key (assets-src/body-la1-castellan-vane, every-key-sheet.py) the page's plain rider stands over him in
// eleven cells of the upright phone's, and those sheets go first to Brandon with the look sample (the lead, 6:35 PM
// MT). src/world/rider/dev/unseen.ts names, for the knight's own line of the register and no other, a painter that
// lays nothing, so that a still of a fight shows the body the rider would hide. What is drawn reads the state and
// changes nothing in it: the rules ride as before. One clause, one test; no number of the game is typed.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { RIDER_FORM } from '../../../src/scenes/level/kinds';
import { MOUNT_BAR_LOOK } from '../../../src/scenes/level/mount-bar';
import { MountLook } from '../../../src/scenes/level/mount-look';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { KNIGHT, MOUNT_BAR, hide, show } from '../../../src/world/rider/dev/unseen';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. No loop of the game is ridden here.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** A sink that says so when anything at all is read of it: a painter that lays nothing reads nothing. */
const touched: string[] = [];
const sink = new Proxy({}, { get: (_t, name) => { touched.push(String(name)); return () => {}; } }) as WorldSink;
const item = {} as WorldItem;
/** The looks the scene asks for the knight by: none, and the words of a mount's mutation (src/scenes/level/mount-look.ts), made by the scene's own maker of a build with one line shown. */
const PLAIN = new MountLook().of({});
const MUTATED = new MountLook().of({ Fire: 1 });
/** The game's own painter stands in for itself here: a painter of every look and form of the kind, as installRider names it. */
const games: WorldPainter = (_item, to) => { to.picture('a', 0, 0, 1, 1, 0, 0, 1); };

afterEach(() => {
  show();
  unregister(KNIGHT.kind, ANY, ANY);
  unregister(MOUNT_BAR.kind, ANY, ANY);
  touched.length = 0;
});

describe('the page\'s rider not drawn, for a still of the body he hides', () => {
  it('the line named is the knight\'s own as the scene asks for him, and not the ring of his safety', () => {
    expect(KNIGHT).toEqual({ kind: 'rider', look: ANY, form: RIDER_FORM.own });
    expect(KNIGHT.form).not.toBe(RIDER_FORM.safetyRing);
  });

  it('hidden, the register answers for the knight a painter that lays nothing and reads nothing of its sink', () => {
    expect(lookFor(KNIGHT.kind, PLAIN, KNIGHT.form)).toBeNull();
    hide();
    const painter = lookFor(KNIGHT.kind, PLAIN, KNIGHT.form);
    expect(painter).not.toBeNull();
    painter!(item, sink);
    expect(touched).toEqual([]);
  });

  // SEEN RED Dec 10, 2026, 7:05 PM MT, in the game's own stills: the first line named was of the look with no word,
  // and a ride whose mount had taken a mutation showed the plain rider over the lord all the same.
  it('hidden, he is not drawn whatever his mount\'s mutation says in his look', () => {
    expect(PLAIN).toBe('');
    expect(MUTATED).not.toBe('');
    hide();
    for (const look of [PLAIN, MUTATED]) {
      const painter = lookFor(KNIGHT.kind, look, KNIGHT.form);
      expect(painter, look).not.toBeNull();
      painter!(item, sink);
    }
    expect(touched).toEqual([]);
  });

  // SEEN IN THE STILLS Dec 10, 2026, 7:50 PM MT: with the knight alone hidden, the bar of health the scene lays under
  // his mount stood on the lord's chest in eight cells and read as a plate of his belt (one thing reads as another).
  it('hidden, the bar of health under his mount is not drawn either, and the bar of every other body is the game\'s as before', () => {
    expect(MOUNT_BAR).toEqual({ kind: 'health', look: MOUNT_BAR_LOOK, form: ANY });
    register(MOUNT_BAR.kind, ANY, ANY, games);
    hide();
    for (const form of ['', 'any form at all']) lookFor(MOUNT_BAR.kind, MOUNT_BAR_LOOK, form)!(item, sink);
    expect(touched).toEqual([]);
    expect(lookFor(MOUNT_BAR.kind, '', '')).toBe(games);
    show();
    expect(lookFor(MOUNT_BAR.kind, MOUNT_BAR_LOOK, '')).toBe(games);
  });

  it('hidden, the ring of his safety has no line of this file: the scene lays it as before', () => {
    hide();
    expect(lookFor(KNIGHT.kind, PLAIN, RIDER_FORM.safetyRing)).toBeNull();
  });

  it('hidden over the game\'s own painter, the knight is not drawn and the ring is still the game\'s', () => {
    register(KNIGHT.kind, ANY, ANY, games);
    hide();
    lookFor(KNIGHT.kind, PLAIN, KNIGHT.form)!(item, sink);
    expect(touched).toEqual([]);
    expect(lookFor(KNIGHT.kind, PLAIN, RIDER_FORM.safetyRing)).toBe(games);
  });

  it('shown again, the line is taken back and the game\'s own painter answers as before', () => {
    register(KNIGHT.kind, ANY, ANY, games);
    hide();
    show();
    expect(lookFor(KNIGHT.kind, PLAIN, KNIGHT.form)).toBe(games);
    unregister(KNIGHT.kind, ANY, ANY);
    expect(lookFor(KNIGHT.kind, PLAIN, KNIGHT.form)).toBeNull();
  });

  it('hide and show say whether the knight is hidden, and a second hide or show changes nothing', () => {
    expect(hide()).toBe(true);
    expect(hide()).toBe(true);
    expect(show()).toBe(false);
    expect(show()).toBe(false);
    expect(lookFor(KNIGHT.kind, PLAIN, KNIGHT.form)).toBeNull();
  });
});
