// A HIT'S PULSE IS WARM WHITE, AND NO PAINTER TYPES ITS COLOUR (kit/addenda/047-a-hits-pulse-is-warm-white.md, rules 1
// and 2: "The pulse a foe's body shows at a hit is drawn in `HitFlash_rgb`: the whole shape of a regular and of an elite,
// the softer pulse of a boss, a lord and a giant, and the tint under Flashing reduced. Each keeps the strength and the
// length it has." and "Every painter that lays the pulse reads the colour from the data, and none types it ... A test
// holds it, red first."; the lead's mail of Dec 6, 2026, 10:50 PM MT: "a test that no painter of yours types a colour
// for the pulse, and that the pulse laid is the settings colour").
// OF THE BODIES BUILDER'S PAINTERS ALONE: the plan of the pulse (src/world/bodies/plan.ts), the regulars' and the elites'
// painter (regular.ts), the Battlement Gargoyle's (battlement.ts) and the lords' (lord.ts, the bodies builder's by the
// lead's ruling of Dec 8, 2026, 5:22 PM MT). The giants painter's files are his, by the lead's
// mail to him; what of his reads plan.ts's reducedHitTint follows the plan of the pulse and is held here as far as that.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import type { BodyLine } from '../../../src/world/bodies/index';
import { BODIES as GREAT } from '../../../src/world/bodies/big/index';
import { LORDS, lordBody, lordPainter } from '../../../src/world/bodies/lord';
import { FLASHING_REDUCED, HIT_LOOK, eliteRim, hitCapped, reducedHitTint, veteranRing } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { withWord } from './made';

/** The setting of addendum 047, as 0xRRGGBB: a colour as the plan writes one, read by its name. */
const said = settingWord('HitFlash_rgb');
const PULSE = parseInt(said.slice(1), 16);
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 1 });
const ON = settingWord('flashing');
type Laid = { frame: string; tint: number; alpha: number };
function shapesOf(paint: WorldPainter, look: string, form: string, flashing: string): Laid[] {
  const laid: Laid[] = [];
  const sink = withWord({
    now: 0, add: () => { /* no shape is asked of here */ },
    picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, tint: number, alpha: number) => { laid.push({ frame, tint, alpha }); },
    flashing,
  } as unknown as WorldSink);
  paint({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: FLAG.flash } as WorldItem, sink);
  return laid.filter((l) => l.frame.includes('/flash-'));
}
/** The lines an elite wears round its body are laid of the same shape in their own colours (regular.ts, eliteLines): not the hit's. */
const lineColours = (): number[] => [eliteRim().goldRgb, eliteRim().darkRgb, veteranRing().lightRgb, veteranRing().darkRgb];
const hitOf = (line: BodyLine, flashing: string): Laid[] => shapesOf(line.painter(every), line.look, line.form, flashing).filter((l) => !lineColours().includes(l.tint));
/** The bodies builder's lines of the register but the lords': every line but the great bodies' (the giants painter's) and the lords' (held in a test of their own below). */
const mine = (): BodyLine[] => bodyLines().filter((l) => !GREAT.some((g) => g.look === l.look && g.form === l.form) && !LORDS.some((lord) => lord.id === l.look));
const name = (line: BodyLine): string => `${line.look} as ${line.form}`;
const source = (file: string): string[] => readFileSync(resolve('src/world/bodies', file), 'utf8').split('\n');

describe('A HIT\'S PULSE IS THE SETTING HitFlash_rgb (addendum 047), AND NO PAINTER OF THE BODIES BUILDER\'S TYPES IT', () => {
  it('the setting is a colour as the plan writes one, and no line an elite wears is of that colour (so the hit is told from a line)', () => {
    expect(said).toMatch(/^#[0-9a-f]{6}$/i);
    expect(lineColours()).not.toContain(PULSE);
  });

  it('the plan of the pulse hands the setting\'s colour: the softer pulse and the tint under Flashing reduced, at the strength they had', () => {
    expect(reducedHitTint().rgb).toBe(PULSE);
    expect(reducedHitTint().alpha).toBe(HIT_LOOK.reducedAlpha);
  });

  it('with Flashing on every body of the bodies builder\'s lays its hit in the setting\'s colour: the whole shape of a regular and an elite, the softer pulse of a capped form', () => {
    const lines = mine();
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.some((l) => hitCapped(l.form))).toBe(true);
    expect(lines.some((l) => !hitCapped(l.form))).toBe(true);
    for (const line of lines) {
      const hit = hitOf(line, ON);
      expect(hit.length, name(line)).toBeGreaterThan(0);
      for (const l of hit) {
        expect(l.tint, `${name(line)}, ${l.frame}`).toBe(PULSE);
        expect(l.alpha, `${name(line)}, ${l.frame}`).toBe(hitCapped(line.form) ? HIT_LOOK.reducedAlpha : HIT_LOOK.onAlpha);
      }
    }
  });

  it('under Flashing reduced every one of them lays the tint in the setting\'s colour at the reduced strength', () => {
    for (const line of mine()) {
      const hit = hitOf(line, FLASHING_REDUCED);
      expect(hit.length, name(line)).toBeGreaterThan(0);
      for (const l of hit) { expect(l.tint, `${name(line)}, ${l.frame}`).toBe(PULSE); expect(l.alpha, `${name(line)}, ${l.frame}`).toBe(HIT_LOOK.reducedAlpha); }
    }
  });

  it('the giants painter\'s capped bodies and the lords follow the plan of the pulse: their softer pulse is the setting\'s colour with Flashing on', () => {
    const own = mine();
    const capped = bodyLines().filter((l) => hitCapped(l.form) && !own.some((m) => m.look === l.look && m.form === l.form));
    expect(capped.length).toBeGreaterThan(0);
    for (const line of capped) for (const l of hitOf(line, ON)) expect(l.tint, `${name(line)}, ${l.frame}`).toBe(PULSE);
  });

  it('each lord lays his hit in the setting\'s colour: as a line of the register the softer pulse, asked by himself with Flashing on the whole shape, and the tint under Flashing reduced (the lead\'s ruling of Dec 8, 2026, 5:22 PM MT: lord.ts is the bodies builder\'s, and its typed white goes to hitPulseRgb)', () => {
    const lords = bodyLines().filter((l) => LORDS.some((lord) => lord.id === l.look));
    expect(lords.length).toBe(LORDS.length);
    for (const line of lords) {
      // "Each keeps the strength and the length it has" (addendum 047, rule 1): a lord of a capped form is laid the softer pulse
      const on = hitOf(line, ON);
      expect(on.length, name(line)).toBeGreaterThan(0);
      for (const l of on) { expect(l.tint, `${name(line)}, ${l.frame}`).toBe(PULSE); expect(l.alpha, `${name(line)}, ${l.frame}`).toBe(hitCapped(line.form) ? HIT_LOOK.reducedAlpha : 1); }
      const reduced = hitOf(line, FLASHING_REDUCED);
      expect(reduced.length, name(line)).toBeGreaterThan(0);
      for (const l of reduced) { expect(l.tint, `${name(line)}, ${l.frame}`).toBe(PULSE); expect(l.alpha, `${name(line)}, ${l.frame}`).toBe(HIT_LOOK.reducedAlpha); }
    }
    for (const lord of LORDS) {
      // his painter asked by itself, under no form of the register: the whole shape, and that too in the setting's colour
      const alone = shapesOf(lordPainter(lordBody(lord.id, lord.part, lord.land), every), lord.id, 'no form of the register', ON);
      expect(alone.length, lord.id).toBeGreaterThan(0);
      for (const l of alone) { expect(l.tint, `${lord.id} alone, ${l.frame}`).toBe(PULSE); expect(l.alpha, `${lord.id} alone, ${l.frame}`).toBe(1); }
    }
  });

  it('no file of the four types a colour for the pulse: the plan reads the setting by its name, and no line that lays the hit\'s shape names a white of its own', () => {
    const plan = source('plan.ts');
    // the plan of the pulse: the setting's name is read, and no name of the hit's colour is given a typed value
    expect(plan.some((l) => l.includes('\'HitFlash_rgb\''))).toBe(true);
    expect(plan.filter((l) => /HIT_SHAPE_RGB\s*=\s*0x/i.test(l))).toEqual([]);
    // the regulars' painter: the line that lays the whole shape of a hit
    const whole = source('regular.ts').filter((l) => l.includes('hit === \'white\'') && l.includes('flash-'));
    expect(whole.length).toBeGreaterThan(0);
    for (const l of whole) expect(l, l.trim()).not.toMatch(/\bWHITE\b|0x[0-9a-fA-F]{6}/);
    // the Battlement Gargoyle's painter: the line that lays its hit's shape
    const boss = source('battlement.ts').filter((l) => l.includes('hitLook') && l.includes('layShape'));
    expect(boss.length).toBeGreaterThan(0);
    for (const l of boss) expect(l, l.trim()).not.toMatch(/\bWHITE\b|0x[0-9a-fA-F]{6}/);
    // the lords' painter: the line that lays the whole shape of his hit
    const lord = source('lord.ts').filter((l) => l.includes('hit === \'white\'') && l.includes('shapeOf'));
    expect(lord.length).toBeGreaterThan(0);
    for (const l of lord) expect(l, l.trim()).not.toMatch(/\bWHITE\b|0x[0-9a-fA-F]{6}/);
  });
});
