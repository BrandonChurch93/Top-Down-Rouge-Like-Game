// The kit's words against the kit's faces (pipeline/art/ui_kit.contrast.mjs): every word the kit's screens lay
// on a picture of the kit stands at the rule's floor or more. The rule and what is read: the script's head
// (game-plan/LEAD-RULINGS.md l.394, LR307; src/data/ui/rules.json `contrast`). Why it is here: the lead's mail
// of 8:09 AM MT, Dec 3, 2026: Victory's head plate was a dark word on a dark plate, since the register held
// `section.strip` in state iron alone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, SCREENS, build } from '../../../pipeline/art/ui_kit.mjs';
import { coloursOf, facesOf, kitOff, offOf, offShare, pairsOf, ratio, wordsOf } from '../../../pipeline/art/ui_kit.contrast.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

type Word = { screen: string; file: string; family: string; name: string; style: string; treatment: string; seen: boolean; ink: string | null; ground: string | null; kit: boolean; face: string | null; ratio: number | null; least: number | null; floor: number; rule: string; why: string };

type Made = { register: { parts: Record<string, { file: string; states?: Record<string, string> }>; by_code: Record<string, unknown> }; files: Map<string, Uint8Array> };
/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const built = build(ROOT, { lossless: false });
const made = built as unknown as Made;
const { words, floors } = wordsOf(ROOT, SCREENS, built) as { words: Word[]; floors: Record<string, number> };
const rules = JSON.parse(readFileSync(join(ROOT, 'src/data/ui/rules.json'), 'utf8')) as { contrast: Record<string, number> };
const seen = words.filter((w) => w.seen);
const say = (w: Word) => `${w.screen}/${w.file}: ${w.name}: ${w.treatment} ${w.ink} on ${w.ground} ${w.face}, ${w.ratio?.toFixed(2)} to 1 under ${w.rule} ${w.floor}`;

describe('the kit\'s words against the kit\'s faces', { timeout: READS_MS }, () => {
  it('measures by the mathematics of WCAG and reads the floors by name', () => {
    const [black] = coloursOf('#000000');
    const [white] = coloursOf('#fff');
    // The two ends of the scale: the same colour against itself, and black against white (the scale's own ends, by its formula).
    expect(ratio(black!, black!)).toBe(1);
    expect(ratio(black!, white!)).toBeCloseTo((1 + 0.05) / 0.05, 9);
    expect(ratio(white!, black!)).toBe(ratio(black!, white!));
    // A gradient gives each solid stop in its order; a clear colour is no ink.
    expect(coloursOf('linear-gradient(180deg,#2e1b07 5%,#1a1005 55%,#100a03 95%)').length).toBe(3);
    expect(coloursOf('linear-gradient(#0000,#b58a2e,#0000)').length).toBe(1);
    expect(floors).toEqual(rules.contrast);
    for (const w of seen) expect(w.floor, w.name).toBe(rules.contrast[w.rule]);
  });

  it('every word in sight on a picture of the kit stands at its floor or more', () => {
    const measured = seen.filter((w) => w.ratio !== null);
    expect(measured.length).toBeGreaterThan(0);
    expect(measured.filter((w) => w.ratio! < w.floor).map(say)).toEqual([]);
    // Each screen of the kit has words that were measured.
    for (const screen of SCREENS) expect(measured.some((w) => w.screen === screen), screen).toBe(true);
  });

  it('Victory and Defeat: every word in sight is measured, in every moment, family and Text size', () => {
    for (const screen of ['victory', 'defeat']) {
      const of = seen.filter((w) => w.screen === screen);
      expect(of.length, screen).toBeGreaterThan(0);
      expect(of.filter((w) => w.ratio === null).map((w) => `${w.file}: ${w.name}: ${w.why}`), screen).toEqual([]);
      // Every word there lies on a part the register holds: none on a stand-in of the binder.
      expect(of.filter((w) => !w.kit).map((w) => `${w.file}: ${w.name} on ${w.ground}`), screen).toEqual([]);
    }
  });

  it('the head plate of the gold\'s rows is the gold strip, and its dark word reads on it', () => {
    const strip = made.register.parts['section.strip']!;
    expect(strip.states?.gold).toBe('section.strip.gold');
    expect(made.register.parts['section.strip.gold']?.file).toBe('kit/section.strip.gold.png');
    const heads = seen.filter((w) => w.ground === 'section.strip.gold');
    expect(heads.length).toBeGreaterThan(0);
    for (const screen of ['victory', 'defeat']) expect(heads.some((w) => w.screen === screen), screen).toBe(true);
    for (const w of heads) expect(w.ratio!, say(w)).toBeGreaterThanOrEqual(rules.contrast.normal!);
    // The fault itself: the same ink on the iron strip is under every floor of the rule, so the state must never fall to iron.
    const faces = facesOf(made);
    const [ink] = coloursOf(heads[0]!.ink!);
    const iron = faces.get('section.strip.iron')!.colour!;
    expect(ratio(ink!, iron)).toBeLessThan(Math.min(...Object.values(rules.contrast)));
    // No word of the kit's screens asks a state of `section.strip` that the register does not hold as a picture.
    expect(seen.filter((w) => w.ground?.startsWith('section.strip |')).map(say)).toEqual([]);
  });

  it('lists one row a pair, the least word of each', () => {
    const pairs = pairsOf(seen) as { ratio: number | null; words: number }[];
    expect(pairs.reduce((n, p) => n + p.words, 0)).toBe(seen.length);
    for (const p of pairs) if (p.ratio !== null) expect(p.ratio).toBeGreaterThanOrEqual(1);
  });

  it('reckons a control turned off from the composer\'s own share, and holds the kit\'s own off form to the floor', () => {
    type Off = { screen: string; ground: string; treatment: string; under: string | null; live: number; ratio: number | null; floor: number; words: number };
    const own = seen.filter((w) => (w as Word & { own: boolean }).own && w.ratio !== null);
    expect(own.length).toBeGreaterThan(0);
    // Left its whole alpha, a control stands as it stands live: the reckoning adds nothing of its own.
    const whole = offOf(seen, 1, rules.contrast.disabled) as Off[];
    expect(whole.reduce((n, r) => n + r.words, 0)).toBe(own.length);
    for (const r of whole) if (r.ratio !== null) expect(r.ratio, `${r.screen}: ${r.treatment} on ${r.ground}`).toBeCloseTo(r.live, 1);
    // Left none of it, the word is its ground: no reading at all.
    for (const r of offOf(seen, 0, rules.contrast.disabled) as Off[]) if (r.ratio !== null) expect(r.ratio).toBe(1);
    // The composer's own share, when its line is found, lies between the two and so does each word.
    const share = offShare(ROOT) as number | null;
    if (share !== null) {
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThanOrEqual(1);
      for (const r of offOf(seen, share, rules.contrast.disabled) as Off[]) {
        expect(r.floor).toBe(rules.contrast.disabled);
        if (r.ratio !== null) expect(r.ratio, `${r.screen}: ${r.treatment} on ${r.ground}`).toBeLessThanOrEqual(r.live + 1e-9);
      }
    }
    // The kit's own off form reads: the label the styles give an off state, on the kit's plate of a control that is off.
    const kit = kitOff(ROOT, built) as { part: string; ratio: number | null; floor: number };
    expect(made.register.parts[kit.part]).toBeDefined();
    expect(kit.floor).toBe(rules.contrast.disabled);
    expect(kit.ratio).not.toBeNull();
    expect(kit.ratio!).toBeGreaterThanOrEqual(kit.floor);
  });
});
