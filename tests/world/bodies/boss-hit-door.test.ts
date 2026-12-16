// THE HIT ON A BOSS, BY THE GAME'S OWN DOOR (src/world/index.ts, install: `installBodies()` and then
// `installBig()`, which names the great bodies' lines a second time, over the bodies' own).
//
// tests/world/bodies/boss-hit-cap.test.ts holds the capped pulse for every line of `bodyLines()`. The real level
// showed that this is not yet the game (the proof of Dec 6, 2026, 4:02 PM MT, assets-src/body-common/
// boss-flash-proof.py: "as built the boss still stands white"): the line of a boss of the great bodies is named
// last by `installBig()`, with its painter as its file makes it. This test reads what the register holds after
// both calls in the game's order, so a line named by any door is held.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import type { FrameBook } from '../../../src/world/bodies/regular';

/** A book that knows every frame, for the great bodies' door as for the bodies' (the register's own, with no pack entered, knows none). */
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 1 });

import * as world from '../../../src/world/index';
import { FLAG } from '../../../src/world/index';
import { installBodies, plainLines } from '../../../src/world/bodies/index';
import { BODIES, installBig } from '../../../src/world/bodies/big/index';
import { FLASHING_OFF, FLASHING_REDUCED, HIT_CAPPED_FORM, HIT_CAPPED_FORMS, HIT_LOOK, hitCapped, reducedHitTint } from '../../../src/world/bodies/plan';
import { withWord } from './made';

/** The colour of a hit's pulse: the setting HitFlash_rgb of the data as 0xRRGGBB (kit/addenda/047-a-hits-pulse-is-warm-white.md), read by its name here and not from the painter. */
const PULSE = parseInt(settingWord('HitFlash_rgb').slice(1), 16);
const ON = settingWord('flashing');
type Laid = { frame: string; tint: number; alpha: number };
/**
 * Every flash picture a painter lays of a body under a word of `flashing`, of whatever colour: hit (the flash flag, as the scene hands a hit body)
 * or, with no flag, not hit. `hitOf` below keeps the pulse's colour alone, so a flash picture of another colour laid by a hit would pass it unseen
 * (the elites builder's find of Dec 13, 2026, as the O1914 case of frozen.test.ts, O3687): the cases below ask it of these.
 */
function flashOf(painter: WorldPainter, look: string, form: string, flashing: string | undefined, flags: number = FLAG.flash): Laid[] {
  const laid: Laid[] = [];
  const sink = withWord({
    now: 0, add: () => { /* no shape is asked of here */ },
    picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, tint: number, alpha: number) => { laid.push({ frame, tint, alpha }); },
    ...(flashing === undefined ? {} : { flashing }),
  } as unknown as WorldSink);
  painter({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags } as WorldItem, sink);
  return laid.filter((l) => l.frame.includes('/flash-'));
}
/** The white layers a painter lays of a hit body's shape under a word of `flashing` (./boss-hit-cap.test.ts, hitOf). */
function hitOf(painter: WorldPainter, look: string, form: string, flashing: string | undefined): Laid[] {
  return flashOf(painter, look, form, flashing).filter((l) => l.tint === PULSE);
}
/** What a hit adds that is not of the pulse's colour, word by word of Flashing: the flash pictures of another colour, less those the body lays not hit. Nothing, for every painter. */
function strange(painter: WorldPainter, look: string, form: string, words: readonly (string | undefined)[]): string[] {
  const own = JSON.stringify(flashOf(painter, look, form, undefined, 0));
  return words.filter((word) => JSON.stringify(flashOf(painter, look, form, word).filter((l) => l.tint !== PULSE)) !== own).map((word) => `${look} (Flashing ${word ?? 'not handed'})`);
}

/** The lines of the register as the two doors leave them: kind, look and form, the last naming standing. */
const named = new Map<string, WorldPainter>();

describe('THE HIT ON A BOSS BY THE GAME\'S OWN DOOR (src/world/index.ts, install: installBodies, then installBig)', () => {
  it('every line of the form boss and of the form giant (the ruling of Dec 6, 2026, 9:13 PM MT), as the register holds it after both doors in the game\'s order, lays the capped pulse with Flashing on', () => {
    // the register's two words, which both doors use: a line is written down as it is named, the last naming stands
    const paint = vi.spyOn(world, 'paint').mockImplementation((_pack, kind, look, form, painter) => { named.set(`${kind} ${look} ${form}`, painter); });
    // the painters read a frame's size and anchor alone (regular.ts, FrameBook), which this book says of every frame
    vi.spyOn(world, 'frameInfo').mockImplementation(every as unknown as typeof world.frameInfo);
    installBodies();
    const first = paint.mock.calls.length;
    expect(first).toBeGreaterThan(0);
    // the second door does name its lines here, over the first's
    expect(installBig()).toBe(BODIES.length);
    expect(paint.mock.calls.length - first).toBe(BODIES.length);
    const tint = reducedHitTint();
    const bosses = plainLines().filter((l) => hitCapped(l.form));
    // the bodies' own (the lords, the boss that flies) and the great bodies' (the Powder-Badger of land 1 among them)
    expect(bosses.length).toBeGreaterThan(1);
    // each capped form has lines here: the bosses, and the giants of the great bodies' door
    expect(HIT_CAPPED_FORMS).toContain(HIT_CAPPED_FORM);
    for (const form of HIT_CAPPED_FORMS) expect(bosses.filter((l) => l.form === form).length, form).toBeGreaterThan(0);
    const whole: string[] = [];
    for (const line of bosses) {
      const painter = named.get(`enemy ${line.look} ${line.form}`);
      expect(painter, line.look).toBeDefined();
      const reduced = hitOf(painter!, line.look, line.form, FLASHING_REDUCED);
      expect(reduced.length, line.look).toBeGreaterThan(0);
      for (const on of [undefined, ON]) {
        const laid = hitOf(painter!, line.look, line.form, on);
        if (laid.some((l, n) => l.alpha > (reduced[n]?.alpha ?? 0)) || laid.some((l) => l.alpha > tint.alpha)) whole.push(`${line.look} (Flashing ${on ?? 'not handed'})`);
        else expect(laid, line.look).toEqual(reduced);
      }
      // the hit lays its pulse and nothing else: no flash picture of another colour than those the body lays not hit
      expect(strange(painter!, line.look, line.form, [undefined, ON, FLASHING_REDUCED]), line.look).toEqual([]);
      // and under off nothing at all: the body as it stands not hit
      expect(flashOf(painter!, line.look, line.form, FLASHING_OFF), line.look).toEqual(flashOf(painter!, line.look, line.form, undefined, 0));
    }
    expect(whole, 'bosses and giants whose line in the register lays the whole white with Flashing on').toEqual([]);
  });

  it('a line of another form is the same painter by both doors: whole white with Flashing on', () => {
    const tint = reducedHitTint();
    for (const line of plainLines().filter((l) => !hitCapped(l.form))) {
      const painter = named.get(`enemy ${line.look} ${line.form}`)!;
      const on = hitOf(painter, line.look, line.form, ON), reduced = hitOf(painter, line.look, line.form, FLASHING_REDUCED);
      expect(on.length, line.look).toBeGreaterThan(0);
      // on's strength is HIT_LOOK.onAlpha of the whole form (the lead's fx192 of Dec 13, 2026). The bodies laid under big/ are left out of this one clause (the lead's
      // bod276b (2)(A): theirs is the giants painter's head (B)); hit-white.test.ts names them.
      if (!BODIES.some((g) => g.look === line.look && g.form === line.form)) on.forEach((l, n) => { expect(reduced[n]!.alpha * HIT_LOOK.onAlpha, line.look).toBeCloseTo(l.alpha * tint.alpha); });
      expect(strange(painter, line.look, line.form, [undefined, ON, FLASHING_REDUCED]), line.look).toEqual([]);
      expect(flashOf(painter, line.look, line.form, FLASHING_OFF), line.look).toEqual(flashOf(painter, line.look, line.form, undefined, 0));
    }
  });
});
