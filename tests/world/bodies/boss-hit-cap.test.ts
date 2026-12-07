// THE HIT ON A BOSS IS A CAPPED PULSE WITH FLASHING ON (the lead's ruling of Dec 6, 2026, 3:36 PM MT, on the sheet
// assets-src/body-common/proof/"Dusk Knight - A boss when hit ...": "OFFER A YES, as a working value of mine that
// Brandon may change: on a body of the form boss alone, with Flashing on, the capped pulse that Flashing reduced has
// today, his picture read in every frame; a regular and an elite keep the whole white of the plan (HitFlash 0.05 s,
// GAME-PLAN-settings.md l.97)"; and "A LORD TAKES THE SAME CAP: YES").
// WHY: measured in the real level, a boss in a thick fight stood a whole white shape in up to 9 of 60 frames a
// second, his drawing gone in each (assets-src/body-common/proof/boss-flash.json).
// WHERE: one place for every painted body, src/world/bodies/plan.ts (hitLookOf, HIT_CAPPED_FORM, paintedAs): the
// lines the register is handed (index.ts, bodyLines) carry their form to the hit's look, so no painter of a boss,
// of a lord or of a great body is edited, and a painter asked by itself (not as a line of a form) lays as before.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import type { BodyLine } from '../../../src/world/bodies/index';
import { BATTLEMENT } from '../../../src/world/bodies/battlement';
import { LORDS, LORD_FORM } from '../../../src/world/bodies/lord';
import { FLASHING_OFF, FLASHING_REDUCED, HIT_CAPPED_FORM, hitLookOf, paintedAs, reducedHitTint } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { withWord } from './made';

const WHITE = 0xffffff;
/** Every frame a painter asks for is there: the test reads what is laid, not where. */
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 1 });
/** The player's word of Flashing as the game starts with it (on), read by name. */
const ON = settingWord('flashing');

type Laid = { frame: string; tint: number; alpha: number };
/**
 * What a painter lays of a body's white shape under a word of `flashing`, each layer of it: colour and opacity. The
 * hit's shape, and with it the lines an elite wears round its body, which are laid of the same shape in their own
 * colours (regular.ts, eliteLines): told from the hit by `ofHit`.
 */
function hitOf(paint: WorldPainter, look: string, form: string, flashing: string | undefined): Laid[] {
  const laid: Laid[] = [];
  // the sink has the word `shapeOf`: a made flash is written down under its flash frame's name (./made.ts)
  const sink = withWord({
    now: 0, add: () => { /* no shape is asked of here */ },
    picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, tint: number, alpha: number) => { laid.push({ frame, tint, alpha }); },
    ...(flashing === undefined ? {} : { flashing }),
  } as unknown as WorldSink);
  paint({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: FLAG.flash } as WorldItem, sink);
  return laid.filter((l) => l.frame.includes('/flash-'));
}
const of = (line: BodyLine, flashing: string | undefined): Laid[] => hitOf(line.painter(every), line.look, line.form, flashing);
/** The layers that are the hit's: the shape in white (whole under on, capped under reduced). A line round an elite is in a colour of its own. */
const ofHit = (laid: Laid[]): Laid[] => laid.filter((l) => l.tint === WHITE);
const name = (line: BodyLine): string => `${line.look} as ${line.form}`;

describe('THE HIT ON A BOSS, A CAPPED PULSE WITH FLASHING ON (plan.ts, hitLookOf; the ruling of Dec 6, 2026, 3:36 PM MT)', () => {
  const lines = bodyLines();
  const bosses = lines.filter((l) => l.form === HIT_CAPPED_FORM), others = lines.filter((l) => l.form !== HIT_CAPPED_FORM);

  it('the look by the word of Flashing and the form: a boss is capped under on, every other form whole white; reduced and off as before for all', () => {
    expect(HIT_CAPPED_FORM).toBe('boss');
    for (const on of [undefined, ON]) {
      expect(hitLookOf(on, HIT_CAPPED_FORM)).toBe('tint');
      for (const form of ['regular', 'elite', 'event', 'helper', 'giant', '']) expect(hitLookOf(on, form), form).toBe('white');
      // asked with no form, outside a line of the register: as before
      expect(hitLookOf(on)).toBe('white');
    }
    for (const form of [HIT_CAPPED_FORM, 'regular', 'elite', undefined]) {
      expect(hitLookOf(FLASHING_REDUCED, form)).toBe('tint');
      expect(hitLookOf(FLASHING_OFF, form)).toBe('none');
    }
  });

  it('the lines of the form boss are there: every lord, the boss that flies, and the great bodies\' bosses', () => {
    expect(LORD_FORM).toBe(HIT_CAPPED_FORM);
    expect(BATTLEMENT.form).toBe(HIT_CAPPED_FORM);
    for (const lord of LORDS) expect(bosses.map((l) => l.look)).toContain(lord.id);
    expect(bosses.map((l) => l.look)).toContain(BATTLEMENT.id);
    // more than the two files of this folder name: the great bodies' painter's bosses (./big/)
    expect(bosses.length).toBeGreaterThan(LORDS.length + 1);
    expect(others.length).toBeGreaterThan(0);
  });

  it('EVERY LINE OF THE FORM BOSS lays, with Flashing on, what it lays under reduced: the capped shape, never the whole white', () => {
    const tint = reducedHitTint();
    for (const line of bosses) {
      const reduced = of(line, FLASHING_REDUCED);
      // the test says something of this line: its painter lays a hit's shape for this item
      expect(ofHit(reduced).length, name(line)).toBeGreaterThan(0);
      for (const on of [undefined, ON]) {
        const laid = of(line, on);
        expect(laid, name(line)).toEqual(reduced);
        for (const l of ofHit(laid)) {
          expect(l.tint, name(line)).toBe(tint.rgb);
          expect(l.alpha, name(line)).toBeLessThanOrEqual(tint.alpha);
          expect(l.alpha, name(line)).toBeGreaterThan(0);
        }
      }
      expect(ofHit(of(line, FLASHING_OFF)), name(line)).toEqual([]);
    }
  });

  it('EVERY OTHER LINE (a regular, an elite, a giant, a captain) keeps the whole white of the plan with Flashing on, and its capped shape under reduced', () => {
    const tint = reducedHitTint();
    for (const line of others) {
      const reduced = of(line, FLASHING_REDUCED);
      expect(ofHit(reduced).length, name(line)).toBeGreaterThan(0);
      for (const on of [undefined, ON]) {
        const laid = of(line, on);
        // the same layers in the same order, an elite's lines among them unchanged
        expect(laid.map((l) => `${l.frame} ${l.tint}`), name(line)).toEqual(reduced.map((l) => `${l.frame} ${l.tint}`));
        laid.forEach((l, n) => {
          if (l.tint !== WHITE) { expect(l, name(line)).toEqual(reduced[n]); return; }
          // on lays the shape whole; reduced the same shape at the capped share of it
          expect(reduced[n]!.alpha, name(line)).toBeCloseTo(l.alpha * tint.alpha);
          expect(l.alpha, name(line)).toBeGreaterThan(reduced[n]!.alpha);
        });
      }
    }
  });

  it('the form does not stay behind: a regular drawn right after a boss is whole white, also after a boss\'s painter that threw', () => {
    const boss = bosses[0]!, regular = others.find((l) => l.form === 'regular')!;
    const white = of(regular, ON);
    of(boss, ON);
    expect(of(regular, ON)).toEqual(white);
    expect(hitLookOf(ON)).toBe('white');
    const thrower = paintedAs(HIT_CAPPED_FORM, ((): void => { expect(hitLookOf(ON)).toBe('tint'); throw new Error('a painter that throws'); }) as WorldPainter);
    expect(() => thrower({} as WorldItem, {} as WorldSink)).toThrow('a painter that throws');
    expect(hitLookOf(ON)).toBe('white');
    expect(of(regular, ON)).toEqual(white);
  });

  it('a line that is not of the form boss is handed on untouched, and a boss\'s painter keeps the words it carries for the scene', () => {
    const plain: WorldPainter = () => { /* lays nothing */ };
    expect(paintedAs('regular', plain)).toBe(plain);
    const worded = Object.assign((() => { /* lays nothing */ }) as WorldPainter, { wholeOverFoes: true as const });
    const as = paintedAs(HIT_CAPPED_FORM, worded);
    expect(as).not.toBe(worded);
    expect(as.wholeOverFoes).toBe(true);
  });
});
