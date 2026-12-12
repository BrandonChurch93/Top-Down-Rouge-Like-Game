// THE ADDED LIGHT OF A KNIGHT'S BLOW UNDER THE PLAYER'S `flashing` (the lead's rulings of Dec 6, 2026, 6:44 PM
// and 7:09 PM MT, the plan read first: game-plan/GAME-PLAN-settings.md l.36, "`reduced` caps luminance pulses
// and drops bright strike flares; `off` removes all flashes and uses steady outlines"; l.96, Reduce Motion
// "Removes bright rim flares"): "The added light of a blow of a knight weapon IS a bright strike flare by the
// plan: under REDUCED it is NOT LAID (the plan says drops, not halves); under OFF it is not laid; the paint
// stays in both, since the blow must be seen." And at 7:09 PM: "the plan way as ruled under reduced AND under
// off, half withdrawn, under off the paint stays at its strength. ... The rule covers every knight weapon that
// lays an added light ..., not the Greatsword alone".
// So, of every line of the register that paints a shape of the knight's weapons and of their mutations, as the
// game names them (weaponLines, mutationLines): with no word or with `on` the paint and the light as before;
// with `reduced` and with `off` no picture is laid ADDED, and the paint is laid call for call as with `on`.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { mutationLines, weaponLines } from '../../../src/world/effects/index';
import { PULSE_PART, SPARKS } from '../../../src/world/effects/mutations';
import type { FrameBook } from '../../../src/world/effects/steel';
import { FLARE, flareLaid, paintUnder } from '../../../src/world/effects/flare';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** A frame's numbers: this file's, a frame's of no pack. */
const FRAME = { wL: 2, hL: 1, ax: 0.5, ay: 0.5 };
/** A book that holds every frame asked of it. */
const whole: FrameBook = () => FRAME;
/** A book that holds every frame but those of one part (the name before the stroke): a painter then lays what it lays where a pack lacks its pictures. */
const without = (part: string): FrameBook => (name) => (name.startsWith(`${part}/`) ? null : FRAME);
type Call = { frame: string; rest: unknown[] };
type Laid = { paint: Call[]; light: Call[] };
/** What a painter lays for an item under a word of `flashing`: its pictures laid over (paint) and its pictures laid added (light), each in the order laid. */
function run(painter: WorldPainter, it0: WorldItem, now: number, flashing: string | undefined): Laid {
  const laid: Laid = { paint: [], light: [] };
  const sink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => undefined,
    picture: (frame: string, ...rest: unknown[]) => { (rest[9] === true ? laid.light : laid.paint).push({ frame, rest }); },
  } as unknown as WorldSink;
  painter(it0, sink);
  return laid;
}

// The items a line is asked for: every shape of the rules, at several ticks of a show of LIFE ticks, in both
// forms, with and without the scene's word of a way (`size2`). The numbers are this file's, not the game's:
// a painter is asked the same items under every word, and only what it lays is compared.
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
type Line = { look: string; painter: WorldPainter };
const linesOf = (book: FrameBook): Line[] => [...weaponLines(book), ...mutationLines(book)];
function all(painter: WorldPainter, look: string, flashing: string | undefined): Laid {
  const laid: Laid = { paint: [], light: [] };
  for (const { item, now } of items(look)) {
    const one = run(painter, item, now, flashing);
    laid.paint.push(...one.paint);
    laid.light.push(...one.light);
  }
  return laid;
}
/**
 * Every line as the game names it, once over a book that holds every frame and once more for each part whose
 * frames the line lays, over a book that lacks that part: where a painter falls back on another's picture
 * (the steel line's pulse on the Bulwark's wave) the rule holds too.
 */
function cases(): { name: string; look: string; painter: WorldPainter }[] {
  const out: { name: string; look: string; painter: WorldPainter }[] = [];
  for (const l of linesOf(whole)) {
    out.push({ name: l.look, look: l.look, painter: l.painter });
    const on = all(l.painter, l.look, 'on');
    const parts = new Set([...on.paint, ...on.light].map((c) => c.frame.split('/')[0]!));
    for (const part of parts) {
      const lacking = linesOf(without(part)).find((x) => x.look === l.look);
      if (lacking) out.push({ name: `${l.look} with no picture of ${part}`, look: l.look, painter: lacking.painter });
    }
  }
  return out;
}

/**
 * The lines that lay a light added to what lies under them with Flashing on, over a book that holds every
 * frame, by the weapon's id of the data and the mutation's look: the rule would hold of an empty painter too,
 * so the list is held here by name. A line that is not named may lay a light as well (the Rune Stones' trace
 * is on no main yet); the rule holds of it too.
 */
const LAYS_LIGHT = [
  'greatsword', 'knight_lance', 'fireball', 'frost_horn', 'iron_bulwark', 'thunder_bell', 'blight_curse', 'pyre_nova', 'unbroken_charge',
  'mutation_fire', 'mutation_storm', 'mutation_holy',
] as const;
/** The lines that lay a light where a pack lacks their own pictures: the look, the part that is lacking. */
// (Until Dec 10, 2026 the frost line was named here too: without its keys it laid the Frost Horn's gust. That
// fall-back is gone, O2533: without its keys the breath lays nothing, tests/world/effects/keys.test.ts.)
const LAYS_LIGHT_LACKING = [['mutation_steel', PULSE_PART]] as const;

/**
 * The lines whose paint is laid STRONGER under `reduced` and `off` than with `on`, by name (the lead's ruling of
 * Dec 6, 2026, 9:28 PM MT, on the sheet of the Static Charge's sparks under the two words: with the light not
 * laid the crackles' paint at its strength with `on` is lost on the floor; "sparks 0.7 under Reduced/Off YES").
 * The paint is still paint, laid over and never added: the plan's words hold (game-plan/GAME-PLAN-settings.md
 * l.36, "drops bright strike flares").
 */
const PAINT_STRONGER_ALONE: readonly string[] = ['mutation_storm'];
/** Where a call's strength stands among what `picture` is given after the frame's name (x, y, sx, sy, rot, tint, alpha, ...). */
const ALPHA_AT = 6;

describe('the added light of a knight\'s blow under the player\'s Flashing', () => {
  it('with no word and with `on` the named weapons lay their paint and their light, the two words alike', () => {
    const named = new Map(cases().map((c) => [c.name, c]));
    for (const name of [...LAYS_LIGHT, ...LAYS_LIGHT_LACKING.map(([look, part]) => `${look} with no picture of ${part}`)]) {
      const c = named.get(name);
      expect(c, name).toBeDefined();
      const none = all(c!.painter, c!.look, undefined);
      expect(none.light.length, name).toBeGreaterThan(0);
      expect(none.paint.length, name).toBeGreaterThan(0);
      expect(all(c!.painter, c!.look, 'on'), name).toEqual(none);
    }
  });
  it('under `reduced` no line of a weapon or of a mutation lays a picture added: the light is not laid, not halved', () => {
    expect(cases().filter((c) => all(c.painter, c.look, 'reduced').light.length > 0).map((c) => c.name)).toEqual([]);
  });
  it('under `off` no line of a weapon or of a mutation lays a picture added', () => {
    expect(cases().filter((c) => all(c.painter, c.look, 'off').light.length > 0).map((c) => c.name)).toEqual([]);
  });
  it('under `reduced` and under `off` the paint stays whole: every picture laid over is laid as with `on`, call for call, in everything but its strength; its strength is the same under the two words and never more than with `on`, where the paint under a light is raised (but for the lines named whose paint is laid at another strength of its own when it stands alone)', () => {
    for (const c of cases()) {
      if (PAINT_STRONGER_ALONE.includes(c.look)) continue;
      const on = all(c.painter, c.look, 'on').paint, alone = all(c.painter, c.look, 'reduced').paint;
      expect(all(c.painter, c.look, 'off').paint, `${c.name} under off`).toEqual(alone);
      // with `on` the paint under a light is raised by what the light gave up (flare.ts, FLARE; by how much, tests/world/effects/flare-share.test.ts):
      // the paint alone is the same call in everything but its strength, and never stronger than with `on`
      expect(alone.length, c.name).toBe(on.length);
      alone.forEach((call, i) => {
        const was = on[i]!;
        expect(call.frame, `${c.name}, call ${i}`).toBe(was.frame);
        expect(call.rest.filter((_, at) => at !== ALPHA_AT), `${c.name}, call ${i}`).toEqual(was.rest.filter((_, at) => at !== ALPHA_AT));
        expect(call.rest[ALPHA_AT] as number, `${c.name}, call ${i}`).toBeLessThanOrEqual((was.rest[ALPHA_AT] as number) + 1e-12);
      });
    }
  });
  it('the storm line\'s sparks under `reduced` and under `off`: every crackle is laid as with `on`, call for call, in its place, its size and its turn; its paint alone stands at SPARKS.bodyAlone of the crackle\'s strength, more than SPARKS.body of it and no stronger than whole, and with `on` at SPARKS.body of it raised by what its light gave up', () => {
    const alone = (SPARKS as Record<string, number>)['bodyAlone'] ?? Number.NaN;
    expect(alone).toBeGreaterThan(SPARKS.body);
    expect(alone).toBeLessThanOrEqual(1);
    const mine = cases().filter((c) => PAINT_STRONGER_ALONE.includes(c.look));
    expect(mine.map((c) => c.look)).toContain('mutation_storm');
    let seen = 0;
    for (const c of mine) {
      const on = all(c.painter, c.look, 'on').paint;
      for (const word of ['reduced', 'off']) {
        const got = all(c.painter, c.look, word).paint;
        expect(got.length, `${c.name} under ${word}`).toBe(on.length);
        got.forEach((call, i) => {
          const was = on[i]!;
          expect(call.frame, `${c.name} under ${word}, call ${i}`).toBe(was.frame);
          expect(call.rest.filter((_, at) => at !== ALPHA_AT), `${c.name} under ${word}, call ${i}`).toEqual(was.rest.filter((_, at) => at !== ALPHA_AT));
          // the crackle's own strength is its paint alone over `bodyAlone`; with `on` its paint stands at `body` of it, raised by what its light gave up (flare.ts, FLARE)
          const own = (call.rest[ALPHA_AT] as number) / alone;
          expect(was.rest[ALPHA_AT] as number, `${c.name} under ${word}, call ${i}`).toBeCloseTo(paintUnder(own * SPARKS.body, own * SPARKS.glow, FLARE.share), 9);
          seen++;
        });
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('`flareLaid` answers the sink\'s word: laid with none and with `on`, not laid with `reduced` and with `off`; a word it does not know lays it', () => {
    expect(flareLaid({})).toBe(true);
    expect(flareLaid({ flashing: 'on' })).toBe(true);
    expect(flareLaid({ flashing: 'reduced' })).toBe(false);
    expect(flareLaid({ flashing: 'off' })).toBe(false);
    expect(flareLaid({ flashing: 'steady' })).toBe(true);
  });
});
