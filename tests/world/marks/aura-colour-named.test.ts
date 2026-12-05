// THE AURA'S OWN COLOUR IN THE PAINTER, on picks that hold the name (aura-colour.test.ts says what is
// asked and by whom). The data of this file alone is the game's with one word more, a colour nobody has, so
// that the test sees which parts of which family wear it: the aura's pale inside and nothing else.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The test's own word for the aura: no colour of the game (hoisted: the stand-in of the data below reads it).
const OWN = vi.hoisted(() => ({ name: 'neutral_aura_inner_rgb', word: '#0123AB', colour: 0x0123ab }));

vi.mock('../../../src/data/index', async (original) => {
  const data = await original<typeof import('../../../src/data/index')>();
  const picks = { order: [...data.views.picks.order.filter((n) => n !== OWN.name), OWN.name], values: { ...data.views.picks.values, [OWN.name]: { value: OWN.word, source: 'the test\'s own' } } };
  return { ...data, views: { ...data.views, picks } };
});

const { AURA_INNER_NAME, NEUTRAL } = await import('../../../src/world/marks/numbers');
const { NEUTRAL_LOOK, SOLID_LOOK, warning } = await import('../../../src/world/marks/paint');

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own circle; it reaches no picture of the game.
const AT = { shape: 'circle', x: 1, y: -1, size: 3 } as const;
const of = (word: string | undefined, over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, ...AT, ...(word === undefined ? {} : { mark: word }), ...over });
const paint = (it0: WorldItem): Part[] => {
  const rec = recorder(1 / 32, 0);
  warning(it0, rec.sink);
  return rec.parts;
};
// A lane of the test's own (the scene's shape word `capsule`): a shape the aura has no form for.
const LANE = { shape: 'capsule', x2: 4, y2: 1, size: 0.4 } as const;
const MOMENTS: readonly Partial<WorldItem>[] = [{ t: 0 }, { t: 0.2 }, { t: 0.6 }, { t: 1 }, { form: 'live', t: 1, liveAt: 3 }];

describe('the aura wears its own word of the data; no other neutral cue does', () => {
  it('the name the painter reads is the one this test put into the data', () => {
    expect(AURA_INNER_NAME).toBe(OWN.name);
    expect(NEUTRAL.aura).toBe(OWN.colour);
    expect(NEUTRAL.inner).not.toBe(OWN.colour);
  });

  it('aura: its pale inside is the word of its own at full strength at every moment, on the cue\'s own graphite; the cue\'s off-white is nowhere in it', () => {
    for (const m of MOMENTS) {
      const parts = paint(of('aura', m));
      expect(parts.length, JSON.stringify(m)).toBeGreaterThan(0);
      expect(parts.some((p) => p.colour === OWN.colour), JSON.stringify(m)).toBe(true);
      expect(parts.some((p) => p.colour === NEUTRAL.outer), JSON.stringify(m)).toBe(true);
      for (const p of parts) {
        expect([NEUTRAL.outer, OWN.colour], JSON.stringify(m)).toContain(p.colour);
        // "no strength under 1" (the lead, 10:32 PM MT)
        expect(p.alpha).toBe(1);
      }
    }
  });

  it('spark, spot, bracket, the plain neutral cue and the solid mark: none wears the aura\'s word', () => {
    const others: WorldItem[] = [of('spark'), of('spot'), of('bracket'), of(undefined), of(undefined, { look: SOLID_LOOK }), of('bracket', LANE)];
    for (const it0 of others) {
      for (const m of MOMENTS) {
        const parts = paint({ ...it0, ...m });
        expect(parts.length, `${it0.mark ?? it0.look} at ${JSON.stringify(m)}`).toBeGreaterThan(0);
        expect(parts.filter((p) => p.colour === OWN.colour), `${it0.mark ?? it0.look} at ${JSON.stringify(m)}`).toEqual([]);
      }
    }
    // the families that are not the solid mark keep the plan's off-white
    for (const word of ['spark', 'spot', 'bracket', undefined]) expect(paint(of(word)).some((p) => p.colour === NEUTRAL.inner), String(word)).toBe(true);
  });

  it('an aura on a shape it has no form for (a lane) is the look\'s own broken rim, in the cue\'s off-white: the word is the aura form\'s alone', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const parts = paint(of('aura', LANE));
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.filter((p) => p.colour === OWN.colour)).toEqual([]);
    expect(parts.some((p) => p.colour === NEUTRAL.inner)).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
