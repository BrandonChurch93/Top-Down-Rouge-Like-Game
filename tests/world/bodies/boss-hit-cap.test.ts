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
//
// A GIANT TAKES THE SAME CAP AS A BOSS (the lead's ruling of Dec 6, 2026, 9:13 PM MT, "as a working value of mine that
// Brandon may change: A GIANT TAKES THE SAME CAP AS A BOSS (the capped forms: boss and giant); a regular, an elite and
// a captain keep the whole white of the plan (HitFlash 0.05 s, GAME-PLAN-settings.md l.97)". WHY, his words: "the
// giant of minute 5 is the first big fight a player meets, and the reason of 3:36 PM (his drawing gone in each white
// frame under many hits) holds for him as for a boss").
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import type { BodyLine } from '../../../src/world/bodies/index';
import { BATTLEMENT } from '../../../src/world/bodies/battlement';
import { BODIES as GREAT } from '../../../src/world/bodies/big/index';
import { LORDS, LORD_FORM } from '../../../src/world/bodies/lord';
import { FLASHING_OFF, FLASHING_REDUCED, HIT_CAPPED_FORM, HIT_CAPPED_FORMS, HIT_LOOK, hitCapped, hitLookOf, paintedAs, reducedHitTint } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { withWord } from './made';

/** The colour of a hit's pulse: the setting HitFlash_rgb of the data as 0xRRGGBB (kit/addenda/047-a-hits-pulse-is-warm-white.md), read by its name here and not from the painter. */
const PULSE = parseInt(settingWord('HitFlash_rgb').slice(1), 16);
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
function hitOf(paint: WorldPainter, look: string, form: string, flashing: string | undefined, flags: number = FLAG.flash): Laid[] {
  const laid: Laid[] = [];
  // the sink has the word `shapeOf`: a made flash is written down under its flash frame's name (./made.ts)
  const sink = withWord({
    now: 0, add: () => { /* no shape is asked of here */ },
    picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, tint: number, alpha: number) => { laid.push({ frame, tint, alpha }); },
    ...(flashing === undefined ? {} : { flashing }),
  } as unknown as WorldSink);
  paint({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags } as WorldItem, sink);
  return laid.filter((l) => l.frame.includes('/flash-'));
}
const of = (line: BodyLine, flashing: string | undefined): Laid[] => hitOf(line.painter(every), line.look, line.form, flashing);
/**
 * The flash pictures the same line lays of the same body NOT hit (no flash flag): an elite's lines round it, and whatever else a painter lays of
 * a shape. The hit may add to them pictures of the pulse's colour alone, and under off none: `ofHit` sees that colour alone, so a flash picture
 * of another colour laid by a hit would pass it unseen (the elites builder's find of Dec 13, 2026, as the O1914 case of frozen.test.ts, O3687).
 */
const unhit = (line: BodyLine): Laid[] => hitOf(line.painter(every), line.look, line.form, undefined, 0);
/** The layers that are not of the pulse's colour: under any word of Flashing they are the body's own, those it lays when it is not hit. */
const notOfHit = (laid: Laid[]): Laid[] => laid.filter((l) => l.tint !== PULSE);
/** The layers that are the hit's: the shape in the pulse's colour (whole under on, capped under reduced). A line round an elite is in a colour of its own. */
const ofHit = (laid: Laid[]): Laid[] => laid.filter((l) => l.tint === PULSE);
const name = (line: BodyLine): string => `${line.look} as ${line.form}`;

/** The scene's form of a giant (src/contracts/world.ts, WorldItem.form): a word of the contract's forms, not a number of the game. */
const GIANT_FORM = 'giant';

describe('THE HIT ON A BOSS AND ON A GIANT, A CAPPED PULSE WITH FLASHING ON (plan.ts, hitLookOf; the rulings of Dec 6, 2026, 3:36 PM and 9:13 PM MT)', () => {
  const lines = bodyLines();
  const capped = lines.filter((l) => hitCapped(l.form)), others = lines.filter((l) => !hitCapped(l.form));
  const bosses = capped.filter((l) => l.form === HIT_CAPPED_FORM), giants = capped.filter((l) => l.form === GIANT_FORM);

  it('the look by the word of Flashing and the form: a boss and a giant are capped under on, every other form whole white; reduced and off as before for all', () => {
    expect(HIT_CAPPED_FORM).toBe('boss');
    expect([...HIT_CAPPED_FORMS]).toEqual([HIT_CAPPED_FORM, GIANT_FORM]);
    for (const on of [undefined, ON]) {
      for (const form of HIT_CAPPED_FORMS) { expect(hitCapped(form), form).toBe(true); expect(hitLookOf(on, form), form).toBe('tint'); }
      for (const form of ['regular', 'elite', 'namedElite', 'event', 'helper', '']) { expect(hitCapped(form), form).toBe(false); expect(hitLookOf(on, form), form).toBe('white'); }
      expect(hitCapped(undefined)).toBe(false);
      // asked with no form, outside a line of the register: as before
      expect(hitLookOf(on)).toBe('white');
    }
    for (const form of [...HIT_CAPPED_FORMS, 'regular', 'elite', 'namedElite', undefined]) {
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

  it('the lines of the form giant are there, every one of the great bodies\' among the capped, and no line of another form is', () => {
    const great = GREAT.filter((l) => l.form === GIANT_FORM);
    expect(great.length).toBeGreaterThan(0);
    for (const line of great) expect(giants.map((l) => l.look), line.look).toContain(line.look);
    expect(capped.length).toBe(bosses.length + giants.length);
    // the three that keep the whole white of the plan are all there: a regular, an elite, a captain (an elite by name)
    const kept = new Set(others.map((l) => l.form));
    for (const form of ['regular', 'elite', 'namedElite']) expect([...kept], form).toContain(form);
    for (const form of HIT_CAPPED_FORMS) expect([...kept], form).not.toContain(form);
  });

  it('EVERY LINE OF THE FORM BOSS AND OF THE FORM GIANT lays, with Flashing on, what it lays under reduced: the capped shape, never the whole white', () => {
    const tint = reducedHitTint();
    for (const line of capped) {
      const reduced = of(line, FLASHING_REDUCED);
      // the test says something of this line: its painter lays a hit's shape for this item
      expect(ofHit(reduced).length, name(line)).toBeGreaterThan(0);
      expect(notOfHit(reduced), name(line)).toEqual(unhit(line));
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
      expect(of(line, FLASHING_OFF), name(line)).toEqual(unhit(line));
    }
  });

  it('EVERY OTHER LINE (a regular, an elite, a captain) keeps the whole white of the plan with Flashing on, and its capped shape under reduced', () => {
    const tint = reducedHitTint();
    for (const line of others) {
      const reduced = of(line, FLASHING_REDUCED);
      expect(ofHit(reduced).length, name(line)).toBeGreaterThan(0);
      expect(notOfHit(reduced), name(line)).toEqual(unhit(line));
      for (const on of [undefined, ON]) {
        const laid = of(line, on);
        // the same layers in the same order, an elite's lines among them unchanged
        expect(laid.map((l) => `${l.frame} ${l.tint}`), name(line)).toEqual(reduced.map((l) => `${l.frame} ${l.tint}`));
        laid.forEach((l, n) => {
          if (l.tint !== PULSE) { expect(l, name(line)).toEqual(reduced[n]); return; }
          // on lays the shape at HIT_LOOK.onAlpha of the whole form (the lead's fx192 of Dec 13, 2026), reduced the same shape at the capped share of the whole form. The bodies laid
          // under big/ are left out of this one clause (the lead's bod276b (2)(A): theirs is the giants painter's head (B)); hit-white.test.ts names them.
          if (!GREAT.some((g) => g.look === line.look && g.form === line.form)) expect(reduced[n]!.alpha * HIT_LOOK.onAlpha, name(line)).toBeCloseTo(l.alpha * tint.alpha);
          expect(l.alpha, name(line)).toBeGreaterThan(reduced[n]!.alpha);
        });
      }
      // under off no hit at all on these lines either: the body lays what it lays when it is not hit
      expect(of(line, FLASHING_OFF), name(line)).toEqual(unhit(line));
    }
  });

  it('the form does not stay behind: a regular drawn right after a boss or a giant is whole white, also after a boss\'s painter that threw', () => {
    const boss = bosses[0]!, giant = giants[0]!, regular = others.find((l) => l.form === 'regular')!;
    const white = of(regular, ON);
    of(boss, ON);
    expect(of(regular, ON)).toEqual(white);
    of(giant, ON);
    expect(of(regular, ON)).toEqual(white);
    expect(hitLookOf(ON)).toBe('white');
    const thrower = paintedAs(HIT_CAPPED_FORM, ((): void => { expect(hitLookOf(ON)).toBe('tint'); throw new Error('a painter that throws'); }) as WorldPainter);
    expect(() => thrower({} as WorldItem, {} as WorldSink)).toThrow('a painter that throws');
    expect(hitLookOf(ON)).toBe('white');
    expect(of(regular, ON)).toEqual(white);
  });

  it('a line that is not of a capped form is handed on untouched, and a capped line\'s painter keeps the words it carries for the scene', () => {
    const plain: WorldPainter = () => { /* lays nothing */ };
    expect(paintedAs('regular', plain)).toBe(plain);
    const worded = Object.assign((() => { /* lays nothing */ }) as WorldPainter, { wholeOverFoes: true as const });
    for (const form of HIT_CAPPED_FORMS) {
      const as = paintedAs(form, worded);
      expect(as, form).not.toBe(worded);
      expect(as.wholeOverFoes, form).toBe(true);
    }
    for (const form of ['elite', 'namedElite']) expect(paintedAs(form, plain), form).toBe(plain);
  });
});
