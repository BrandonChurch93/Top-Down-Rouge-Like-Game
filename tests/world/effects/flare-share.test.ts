// THE ADDED LIGHT OF A KNIGHT'S BLOW WITH FLASHING ON: AT A SHARE OF ITSELF, THE PAINT UNDER IT RAISED (the cure of
// the flashes of level 5 of Land 1 on the computer; the lead's fx115 of Dec 11, 2026, 7:27 AM MT: "The cure may lie
// in how often, how large or how steep a light is, not only in how bright; a weapon must still read as the players
// own and as strong as now"; his ruling of 1:12 PM MT on the sheet assets-src/fx-flare/proof/, the offer beside the
// build: "BUILD THE OFFER (the weapons added light at 0.33 of itself, the paint raised) as a working look: a failing
// test first, then ONE head of its own.").
//
// A weapon's piece is laid twice, as paint and then as light added to it (src/world/effects/flare.ts). With Flashing
// on the light is laid at FLARE.share of what it was, and the paint under it is raised by FLARE.raise of what the
// light gave up, held at 1: the piece keeps its weight and gives up its jump to white. Under `reduced` and under
// `off` nothing moves: the light is not laid and the paint stays at its strength (tests/world/effects/
// flare-flashing.test.ts; game-plan/GAME-PLAN-settings.md l.36).
//
// This file knows no painter's own strengths. It reads what every line of the weapons and of the mutations lays
// under `reduced` (the paint alone, at its strength) and with `on` (the paint raised and the light), and holds the
// three to each other: paint(on) = min(1, paint(reduced) + raise x (1 - share) / share x light(on)).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { mutationLines, weaponLines } from '../../../src/world/effects/index';
import { SPARKS } from '../../../src/world/effects/mutations';
import type { FrameBook } from '../../../src/world/effects/steel';
import { FLARE, flareShare, paintUnder } from '../../../src/world/effects/flare';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { BELL_PART, bellStands } from '../../../src/world/effects/open';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** A frame's numbers: this file's, a frame's of no pack. */
const FRAME = { wL: 2, hL: 1, ax: 0.5, ay: 0.5 };
const whole: FrameBook = () => FRAME;
type Call = { frame: string; rest: unknown[]; add: boolean };
/** Where a call's place and strength stand among what `picture` is given after the frame's name (x, y, sx, sy, rot, tint, alpha, ax, ay, add). */
const X_AT = 0, Y_AT = 1, ALPHA_AT = 6, ADD_AT = 9;
/** What a painter lays for an item under a word of `flashing`, in the order laid. */
function run(painter: WorldPainter, it0: WorldItem, now: number, flashing: string | undefined): Call[] {
  const laid: Call[] = [];
  const sink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => undefined,
    picture: (frame: string, ...rest: unknown[]) => { laid.push({ frame, rest, add: rest[ADD_AT] === true }); },
  } as unknown as WorldSink;
  painter(it0, sink);
  return laid;
}

// The items a line is asked for, as tests/world/effects/flare-flashing.test.ts asks them: every shape of the rules,
// at several ticks of a show of LIFE ticks, in both forms, with and without the scene's word of a way. The numbers
// are this file's, not the game's: a painter is asked the same items under every word.
const LIFE = 9;
const SHAPES = ['sector', 'capsule', 'circle', 'ring', 'box'] as const;
const FORMS = ['base', 'evolved'] as const;
const TICKS = [0, 1, 2, 4, 6, 8, 9, 14] as const;
function items(look: string): { item: WorldItem; now: number }[] {
  const out: { item: WorldItem; now: number }[] = [];
  let id = 1;
  for (const shape of SHAPES) for (const form of FORMS) for (const way of [0, 0.2]) for (const now of TICKS) {
    const t = now >= LIFE ? 1 : now / LIFE;
    out.push({ now, item: { kind: 'shape', id: id++, look, form, shape, x: 1, y: 2, x2: 4, y2: 3, size: 1.2, size2: way, angle: 0.3, arc: 0.9, facing: 1, t, value: 0, flags: 0, state: 'live', stateSince: 0, until: LIFE } as WorldItem });
  }
  return out;
}
const lines = (): { look: string; painter: WorldPainter }[] => [...weaponLines(whole), ...mutationLines(whole)];
/** The lines that lay a light with Flashing on, by the weapon's id of the data and the mutation's look: the clauses would hold of an empty painter too. */
const LAYS_LIGHT = [
  'greatsword', 'knight_lance', 'fireball', 'frost_horn', 'iron_bulwark', 'thunder_bell', 'blight_curse', 'pyre_nova', 'rune_stones', 'cinder_hatchets',
  'storm_falcons', 'unbroken_charge', 'the_wild_hunt', 'mutation_fire', 'mutation_storm', 'mutation_holy',
] as const;
/** The line whose paint is laid stronger where it stands alone, by the share of its two named strengths (flare-flashing.test.ts, PAINT_STRONGER_ALONE). */
const aloneOver = (look: string): number => (look === 'mutation_storm' ? SPARKS.bodyAlone / SPARKS.body : 1);
/**
 * How much of a piece that LEAVES by a count of its own still stands (open.ts, `twice`, the word `stands`): the Thunder
 * Bell's bolt alone (bellStands; tests/world/effects/bell-reads.test.ts holds its even steps), 1 for every other picture.
 * Such a piece is weighed AFTER its paint was raised and held at 1: the clause below holds of what it lays whole, and the
 * picture is that, weighed. Where nothing is held at 1 the two are one number.
 */
const standsOf = (look: string, frame: string, item: WorldItem): number => (look === 'thunder_bell' && frame === `${BELL_PART}/bolt` ? bellStands(item.t, ticksOf(settingNumber('w_bell_hit_s'))) : 1);
/**
 * The lines whose every paint under a light is HELD AT 1 for the items of this file, so that no free raise shows in it: the Rune Stones' trace
 * (its nearest length is whole paint already, tests/world/effects/stone-reads.test.ts, O2742) and the Storm Falcons' strike and crackle (their
 * paint and what their light gives up come to more than 1 while they stand whole; where they go out the raise is read in
 * tests/world/effects/falcons.test.ts). The clause of the pair holds of them; the one of a raise that shows does not ask them.
 */
const HELD_AT_ONE: readonly string[] = ['rune_stones', 'storm_falcons'];
const CLOSE = 9;

describe('the added light of a knight\'s blow with Flashing on: at a share of itself, the paint under it raised', () => {
  it('flare.ts names the share of the light, more than none and less than all, and the raise of the paint, 0 to 1; `flareShare` answers the sink\'s word: the share with none, with `on` and with a word it does not know, nothing under `reduced` and under `off`', () => {
    expect(FLARE.share).toBeGreaterThan(0);
    expect(FLARE.share).toBeLessThan(1);
    expect(FLARE.raise).toBeGreaterThanOrEqual(0);
    expect(FLARE.raise).toBeLessThanOrEqual(1);
    expect(flareShare({})).toBe(FLARE.share);
    expect(flareShare({ flashing: 'on' })).toBe(FLARE.share);
    expect(flareShare({ flashing: 'steady' })).toBe(FLARE.share);
    expect(flareShare({ flashing: 'reduced' })).toBe(0);
    expect(flareShare({ flashing: 'off' })).toBe(0);
  });
  it('`paintUnder`: the paint as it is where the light is not laid; raised by the raise of what the light gave up at its share; never over 1', () => {
    const paint = 0.5, light = 0.25;   // this file's, a piece of no painter
    expect(paintUnder(paint, light, 0)).toBe(paint);
    expect(paintUnder(paint, light, FLARE.share)).toBeCloseTo(paint + FLARE.raise * (1 - FLARE.share) * light, CLOSE);
    expect(paintUnder(1, 1, FLARE.share)).toBe(1);
    // what the two lay together at the share is no less than the paint alone and no more than the two laid whole
    expect(paintUnder(paint, light, FLARE.share) + light * FLARE.share).toBeGreaterThanOrEqual(paint);
    expect(paintUnder(paint, light, FLARE.share) + light * FLARE.share).toBeLessThanOrEqual(paint + light + 10 ** -CLOSE);
  });
  it('with `on` every line lays its pictures over as under `reduced`, call for call, in everything but their strength; with no word as with `on`', () => {
    for (const l of lines()) for (const { item, now } of items(l.look)) {
      const on = run(l.painter, item, now, 'on');
      expect(run(l.painter, item, now, undefined), l.look).toEqual(on);
      const paint = on.filter((c) => !c.add), alone = run(l.painter, item, now, 'reduced');
      expect(alone.length, `${l.look}, item ${item.id}`).toBe(paint.length);
      paint.forEach((c, i) => {
        expect(c.frame, `${l.look}, item ${item.id}, call ${i}`).toBe(alone[i]!.frame);
        expect(c.rest.filter((_, at) => at !== ALPHA_AT), `${l.look}, item ${item.id}, call ${i}`).toEqual(alone[i]!.rest.filter((_, at) => at !== ALPHA_AT));
      });
    }
  });
  it('with `on` every picture laid added follows its own paint (the same frame at the same place); the paint is its strength under `reduced` and the raise of what the light gave up, held at 1; and of every line named some paint is truly raised and not held (but where every one asked here is held at 1)', () => {
    const { share, raise } = FLARE;
    const seen = new Map<string, { pairs: number; free: number }>();
    for (const l of lines()) for (const { item, now } of items(l.look)) {
      const on = run(l.painter, item, now, 'on'), alone = run(l.painter, item, now, 'reduced');
      let nth = -1;
      on.forEach((c, i) => {
        if (!c.add) { nth++; return; }
        const where = `${l.look}, item ${item.id}, call ${i}`;
        const p = on[i - 1];
        expect(p !== undefined && !p.add && p.frame === c.frame && p.rest[X_AT] === c.rest[X_AT] && p.rest[Y_AT] === c.rest[Y_AT], `${where}: a light follows its own paint`).toBe(true);
        const light = c.rest[ALPHA_AT] as number, was = (alone[nth]!.rest[ALPHA_AT] as number) / aloneOver(l.look);
        const want = was + (raise * (1 - share) * light) / share;
        expect(light, where).toBeGreaterThan(0);
        const left = standsOf(l.look, c.frame, item);
        expect(left, `${where}: a light is laid of a piece that stands`).toBeGreaterThan(0);
        expect(p!.rest[ALPHA_AT] as number, `${where}: the paint under a light`).toBeCloseTo(left * Math.min(1, want / left), CLOSE);
        const s = seen.get(l.look) ?? { pairs: 0, free: 0 };
        s.pairs++;
        if (want / left < 1) s.free++;
        seen.set(l.look, s);
      });
    }
    for (const look of LAYS_LIGHT) {
      expect(seen.get(look)?.pairs ?? 0, `${look} lays a light`).toBeGreaterThan(0);
      if (raise > 0 && !HELD_AT_ONE.includes(look)) expect(seen.get(look)?.free ?? 0, `${look}: a paint raised and not held at 1`).toBeGreaterThan(0);
    }
  });
});
