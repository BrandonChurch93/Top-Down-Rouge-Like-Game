// THE REST OF THE SITE OF THE HEX-CROSS ROOT GLYPH, AS THE LAND'S RULE READS IT (the keeper's row O2392; D6 of
// the team of Land 2, work/reports/land-2.md).
//
// game-plan/ENEMIES-elites.md l.143: the Elder Briar Witch's glyph is laid "obeying `LandRule.SiteRest` 1.50 s".
// game-plan/ENEMIES-behaviours.md l.523: "use `LandRule.SiteRest` 1.50 s from the end of the live phase before
// the same footprint may host another instance (any intersection of shapes counts as the same site)".
//
// WHAT WAS FOUND (MEASURED on the kiter's ride of LA2.6, Dec 9, 2026): Briar Snags of a Thorn Archer were laid
// on the site of a glyph sooner than the site's rest after the glyph's end. The glyph's site rested in the bag
// of the Witch alone (src/sim/enemies/elites/play.ts `seedPatch`), where only her own next glyph reads it; the
// land's rule asks its site of the module's reader (src/sim/enemies/landrule.ts `siteFree`), which reads the
// module's mark of a site at rest (`restSite`). The enemies' builder's word (Dec 9, 2026, 4:14 PM MT): "The rest
// of a site is laid by the one who lays the effect: one call of restSite ... where the glyph is laid".
//
// WHAT THIS FILE HOLDS, on a bed of the hand (the ride no longer shows it once a slowing patch that stands bars
// a snag, the enemies' builder's cure of D3): from the tick the glyph's life ends and for the rest's whole
// length, the reader the land's rule asks says NO to a snag's footprint on the glyph's middle and to one that
// only meets the glyph's disc, and YES to one clear of it; on the tick the rest is over it says YES on the
// middle. The rest shows nothing, slows nothing, hurts nothing and takes no slot of the snags' count.
// What it does NOT hold: the ticks of the glyph's tell and life (D3, the enemies' builder's), and a ride of
// the real loop.
//
// No number of the game is typed: each is read by its name.
import { describe, expect, it } from 'vitest';
import type { AnyShape, Hazard, Vec } from '../../../../src/sim/contract/index';
import { ruleInPlay, siteFree, snagRadius, SNAG_RULE } from '../../../../src/sim/enemies/landrule';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, loopBound, makeEliteBed, NEVER, runOut, start } from './bed';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026: none stands on vitest's own). PICK (no line of the plan;
 * the bed is no real loop and reads no pack): the least the rule names for a reader.
 */
const LIMIT_MS = 60_000;

const WITCH = 'Elder Briar Witch';
const CARD = 'Crossed Hex-Wands, Elder Briar Witch';
/** The hand's form of a thing that lingers and slows (src/sim/enemies/elites/play.ts `seedPatch`, own.form). */
const FORM = 'patch';

/** What the module's reader said of three snag footprints on one tick. */
interface Asked { tick: number; on: boolean; beside: boolean; clear: boolean; snags: number; others: Hazard[] }

/**
 * One cast of the card on an open floor, then on until the rest of the glyph's site is over and a tick more.
 * On every tick from the glyph's end: what `siteFree` says of a snag's disc on the glyph's middle, of one
 * beside it that meets it, and of one clear of it.
 */
function cast(): { glyph: Hazard; r: number; rest: number; asked: Asked[] } {
  const n = (key: string): number => eliteNumber(CARD, key);
  const bed = makeEliteBed(WITCH, false, false);
  const rider: Vec = { x: half(n('rangeFrom_L') + n('range_L')), y: 0 };
  bed.rider(rider.x, rider.y);
  const at = start(bed, CARD);
  const patch = bed.cards[at]!.patch!;
  const snag = snagRadius();
  const disk = (c: Vec): AnyShape => ({ kind: 'circle', x: c.x, y: c.y, r: snag });
  let glyph: Hazard | undefined;
  const asked: Asked[] = [];
  const note = (): void => {
    glyph ??= bed.hazards().find((h) => h.own['form'] === FORM);
    if (glyph === undefined || glyph.shape.kind !== 'circle') return;
    const tick = bed.state.clock.tick;
    if (tick < glyph.endAt) return;
    const mid: Vec = { x: glyph.shape.x, y: glyph.shape.y };
    asked.push({
      tick,
      on: siteFree(bed.state, disk(mid)),
      // Beside: its middle lies outside the glyph and the two discs meet. Clear: they do not meet.
      beside: siteFree(bed.state, disk({ x: mid.x + patch.r + half(snag), y: mid.y })),
      clear: siteFree(bed.state, disk({ x: mid.x + patch.r + snag + snag, y: mid.y })),
      snags: ruleInPlay(bed.state, SNAG_RULE),
      // What else lies on the field once the glyph is over: every hazard not spent on this tick.
      others: bed.state.hazards.filter((h) => h.phase !== 'spent').map((h) => ({ ...h })),
    });
  };
  runOut(bed, at, note);
  expect(glyph, 'the cast laid its glyph').toBeDefined();
  // She casts nothing more: the rest is asked of one glyph.
  const bag = bed.bag();
  bag.cds = bag.cds.map(() => NEVER);
  const over = glyph!.endAt + patch.rest;
  const turn = loopBound(bed, 'the end of the rest of the glyph\'s site');
  while (bed.state.clock.tick <= over) {
    turn();
    bed.step(1, () => { if (asked[asked.length - 1]?.tick !== bed.state.clock.tick) note(); });
  }
  return { glyph: glyph!, r: patch.r, rest: patch.rest, asked };
}

describe('the rest of the site of the Hex-Cross Root Glyph, as the land\'s rule reads it (ENEMIES-elites.md l.143; ENEMIES-behaviours.md l.523)', () => {
  // An expected fail until the cure (the lead's R47): the cure's sha takes the mark and its row of
  // tests/tools/skips.list.ts out. MEASURED Dec 9, 2026, between 5:31 and 5:45 PM MT (no clock read at the run): it fails for its own reason, "a snag on the
  // glyph's middle, 0 ticks after the glyph's end (the rest is 90): expected true to be false".
  it.fails('EXPECTED FAIL D6 (game-plan/ENEMIES-behaviours.md l.523, ENEMIES-elites.md l.143; the cure is the elites builder, in src/sim/enemies/elites/play.ts, after the enemies builder has named his one sha of D1, D3 and D4): from the end of the glyph and for the whole length of the rest a footprint of a snag is refused on the middle of the glyph and where the two discs meet, taken clear of it, and taken on the middle once the rest is over', { timeout: LIMIT_MS }, () => {
    const { glyph, rest, asked } = cast();
    expect(rest, 'the card names a rest of its site').toBe(makeEliteBed(WITCH).ctx.ticks(eliteNumber(CARD, 'glyphSiteRest_s')));
    expect(rest).toBeGreaterThan(0);
    const during = asked.filter((a) => a.tick >= glyph.endAt && a.tick < glyph.endAt + rest);
    expect(during.map((a) => a.tick), 'every tick of the rest was asked').toEqual(Array.from({ length: rest }, (_, i) => glyph.endAt + i));
    for (const a of during) {
      const after = a.tick - glyph.endAt;
      expect(a.on, `a snag on the glyph's middle, ${after} ticks after the glyph's end (the rest is ${rest})`).toBe(false);
      expect(a.beside, `a snag that meets the glyph's disc beside it, ${after} ticks after the glyph's end (the rest is ${rest})`).toBe(false);
      expect(a.clear, `a snag clear of the glyph's disc, ${after} ticks after the glyph's end`).toBe(true);
    }
    const once = asked.find((a) => a.tick === glyph.endAt + rest);
    expect(once, 'the tick the rest is over was asked').toBeDefined();
    expect(once!.on, 'the same place once the rest is over').toBe(true);
    expect(once!.beside).toBe(true);
  });

  it('the rest shows nothing, slows nothing, hurts nothing and takes no slot of the snags\' count', { timeout: LIMIT_MS }, () => {
    const { glyph, rest, asked } = cast();
    const during = asked.filter((a) => a.tick >= glyph.endAt && a.tick < glyph.endAt + rest);
    expect(during.length).toBe(rest);
    for (const a of during) {
      expect(a.snags, `no snag is in play (tick ${a.tick})`).toBe(0);
      for (const h of a.others) {
        expect(h.mark, `nothing is shown of hazard ${h.id} (tick ${a.tick})`).toBeUndefined();
        expect(h.effect, `hazard ${h.id} slows nothing and hurts nothing (tick ${a.tick})`).toBe('none');
        expect(h.raw).toBe(0);
      }
    }
  });
});
