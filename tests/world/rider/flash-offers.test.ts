// TWO OFFERS OF THE FLASH AT A HIT, A PROOF PAGE'S ALONE (the lead's order of Dec 10, 2026, 11:56 PM MT: `two offers
// on a sheet, nothing cut in, that cure your own four faults of the flash at a hit (the flat form, the pop back, the
// cool outline round the warm form, reduced reading as a mist), inside the steps of the plan and the colour of the
// data, beside today`). The offers are picks of assets-src/rider/flash-offers.json, handed to the painter by a proof
// page as `Proof.flash`; THE GAME GIVES NONE, and what the painter lays without one is what it laid before.
// Each clause of the order and of what it leaves as it was is one test here. No ride, no picture.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { lineColour } from '../../../src/world/bodies/plan';
import { CAPE, FLASH_LINE, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FlashOffer, FrameBook, Proof } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

// THE TEST'S OWN TICK OF THE HIT, no number of the game.
const HIT = 300;
const PICKS = JSON.parse(readFileSync('assets-src/rider/flash-offers.json', 'utf8')) as { offers: Record<string, FlashOffer & { name: string; cures: Record<string, string> }> };
const FAULTS = ['flat', 'pop', 'coolLine', 'mist'];

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; by: string };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
/** What the painter lays on the step `step` of a hit: `flags` is the scene's bit (`flash` under on, `hitTint` under reduced, none under off). */
const paint = (step: number, flags: number, proof: Proof = {}): Laid[] => {
  const laid: Laid[] = [];
  const plan = riderPlan();
  const sink: WorldSink = {
    now: HIT + step,
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, by: 'picture' }); },
    shapeOf: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, by: 'shapeOf' }); },
  } as WorldSink;
  riderPainter(every, CAPE, true, FLASH_LINE, proof)(item({ hitAt: HIT, angle: 2, endAt: HIT + plan.hurt.safetyTicks, flags }), sink);
  return laid;
};

describe('two offers of the flash at a hit, a proof page\'s alone', () => {
  const plan = riderPlan();
  const flash = plan.flashTicks;
  const cap = rig.look.flashCap;
  const dark = lineColour('edge_dark_rgb'), pale = lineColour('edge_ivory_rgb');
  const steps = Array.from({ length: flash }, (_, i) => i);
  const offers = Object.entries(PICKS.offers);
  const outline = (laid: Laid[]): Laid[] => laid.filter((l) => l.by === 'shapeOf' && l.tint === dark);
  /** His layers and what is laid over them: all from his first layer's picture, which follows the last lay of the outline's dark line. */
  const rigOf = (laid: Laid[]): Laid[] => {
    const last = laid.map((l) => l.by === 'shapeOf' && l.tint === dark).lastIndexOf(true);
    return laid.slice(laid.findIndex((l, i) => i > last && l.by === 'picture'));
  };
  const shapes = (laid: Laid[]): Laid[] => rigOf(laid).filter((l) => l.by === 'shapeOf' && l.tint === plan.flashRgb);
  const lights = (laid: Laid[]): Laid[] => rigOf(laid).filter((l) => l.by === 'picture' && l.frame.includes('/rim-') && l.tint === plan.flashRgb);
  const edges = (laid: Laid[]): Laid[] => rigOf(laid).filter((l) => l.by === 'picture' && l.frame.includes('/edge-'));
  /** A layer's own picture: no edge, no lit side. */
  const plain = (l: Laid): boolean => l.by === 'picture' && !l.frame.includes('/edge-') && !l.frame.includes('/rim-');
  /** The pale line of the hurt's outline: the lays that follow the dark line's and go before his first layer. */
  const paleLine = (laid: Laid[]): Laid[] => {
    const last = laid.map((l) => l.by === 'shapeOf' && l.tint === dark).lastIndexOf(true);
    const first = laid.findIndex((l, i) => i > last && l.by === 'picture');
    return laid.slice(last + 1, first);
  };
  /** Today's, said in the offer's own words: the shape whole on every step, no light, no edge, the plan's pale line. */
  const today: FlashOffer = { body: steps.map(() => 1), light: steps.map(() => 0), edge: false, own: false, pale: 'plan', reduced: { body: steps.map(() => 1), light: steps.map(() => 0) } };

  it('holds two offers in the picks, each with a name and a word on every one of the four faults', () => {
    expect(offers.length).toBe(2);
    for (const [key, o] of offers) {
      expect(o.name.length, key).toBeGreaterThan(0);
      expect(Object.keys(o.cures).sort(), key).toEqual([...FAULTS].sort());
      for (const f of FAULTS) expect(o.cures[f]!.length, `${key} ${f}`).toBeGreaterThan(0);
    }
  });

  it('keeps every offer inside the steps of the plan: each list names a share for each step of the data\'s flash and for no other', () => {
    expect(flash).toBeGreaterThan(0);
    for (const [key, o] of offers) for (const list of [o.body, o.light, o.reduced.body, o.reduced.light]) {
      expect(list.length, key).toBe(flash);
      for (const share of list) { expect(share, key).toBeGreaterThanOrEqual(0); expect(share, key).toBeLessThanOrEqual(1); }
    }
  });

  it('tells the hit on its own step in every offer, under on and under reduced', () => {
    for (const [key, o] of offers) {
      expect(o.body[0]! + o.light[0]!, key).toBeGreaterThan(0);
      expect(o.reduced.body[0]! + o.reduced.light[0]!, key).toBeGreaterThan(0);
    }
  });

  it('lets no offer end at the strength it began with: the last step of the flash is laid thinner than the first (the pop back)', () => {
    for (const [key, o] of offers) for (const [body, light] of [[o.body, o.light], [o.reduced.body, o.reduced.light]] as const) {
      expect(body[flash - 1]! + light[flash - 1]!, key).toBeLessThan(body[0]! + light[0]!);
      for (const k of steps.slice(1)) { expect(body[k]!, key).toBeLessThanOrEqual(body[k - 1]!); expect(light[k]!, key).toBeLessThanOrEqual(light[k - 1]!); }
    }
  });

  it('retains the original pulse timing, reduced and off, but lets paint through the full hit', () => {
    for (const flags of [FLAG.flash, FLAG.hitTint, 0]) for (const k of [...steps, flash]) {
      const old = paint(k, k < flash ? flags : 0, { flash: today });
      const live = paint(k, k < flash ? flags : 0);
      if (flags === FLAG.flash && k < flash) {
        expect(shapes(live)).toEqual(shapes(old).map(l => ({ ...l, alpha: .62 })));
        expect(edges(live)).toEqual(edges(old));
      } else expect(live).toEqual(old);
    }
    expect(shapes(paint(0, FLAG.flash)).length).toBeGreaterThan(0);
    expect(shapes(paint(0, FLAG.hitTint)).every((l) => l.alpha === cap)).toBe(true);
  });

  it('lays the shape of an offer in the plan\'s colour and no other, at the share the offer names for that step', () => {
    for (const [key, o] of offers) for (const k of steps) {
      const got = shapes(paint(k, FLAG.flash, { flash: o }));
      expect(got.length, `${key} ${k}`).toBe(o.body[k]! > 0 ? shapes(paint(k, FLAG.flash)).length : 0);
      for (const l of got) { expect(l.alpha, `${key} ${k}`).toBe(o.body[k]); expect(l.add, key).toBe(false); }
    }
  });

  it('adds the light of an offer by each layer\'s own lit side (its `rim-` frame) in the plan\'s colour, at the share of that step', () => {
    for (const [key, o] of offers) for (const k of steps) {
      const got = lights(paint(k, FLAG.flash, { flash: o }));
      expect(got.length > 0, `${key} ${k}`).toBe(o.light[k]! > 0);
      for (const l of got) { expect(l.alpha, `${key} ${k}`).toBe(o.light[k]); expect(l.add, key).toBe(true); }
    }
    expect(lights(paint(0, FLAG.flash)).length).toBe(0);
  });

  it('lays each layer\'s own dark edge over its shape where the offer says `edge`, and none where it does not', () => {
    for (const [key, o] of offers) for (const k of steps) {
      const worn = edges(paint(k, FLAG.flash)).length;
      expect(worn, key).toBeGreaterThan(0);
      expect(edges(paint(k, FLAG.flash, { flash: o })).length, `${key} ${k}`).toBe(o.edge && o.body[k]! > 0 ? worn + worn : worn);
    }
  });

  it('lays each layer\'s shape straight over that layer and under the next where the offer says `own`, and all the shapes after all the layers where it does not', () => {
    const after = (laid: Laid[]): number => { const rig = rigOf(laid); return rig.slice(rig.findIndex((l) => l.by === 'shapeOf' && l.tint === plan.flashRgb)).filter(plain).length; };
    expect(after(paint(0, FLAG.flash))).toBe(0);
    for (const [key, o] of offers) {
      const k = steps.find((s) => o.body[s]! > 0);
      if (k === undefined) throw new Error(`${key}: no step with a shape`);
      const layers = rigOf(paint(k, FLAG.flash)).filter(plain).length;
      expect(after(paint(k, FLAG.flash, { flash: o })), key).toBe(o.own ? layers - 1 : 0);
    }
  });

  it('lays the pale line of the hurt\'s outline in the plan\'s flash colour while an offer that says `flash` flashes, and in the plan\'s own on the step after', () => {
    for (const [key, o] of offers) {
      const want = o.pale === 'flash' ? plan.flashRgb : pale;
      for (const k of steps) {
        const line = paleLine(paint(k, FLAG.flash, { flash: o }));
        expect(line.length, `${key} ${k}`).toBe(paleLine(paint(k, FLAG.flash)).length);
        expect(line.length, key).toBeGreaterThan(0);
        for (const l of line) expect(l.tint, `${key} ${k}`).toBe(want);
      }
      const after = paint(flash, 0, { flash: o });
      for (const l of paleLine(after)) expect(l.tint, key).toBe(pale);
      expect(after, key).toEqual(paint(flash, 0));
      expect(outline(paint(0, FLAG.flash, { flash: o })), key).toEqual(outline(paint(0, FLAG.flash)));
    }
    expect(offers.some(([, o]) => o.pale === 'flash')).toBe(true);
    expect(plan.flashRgb).not.toBe(pale);
  });

  it('caps every offer under reduced by the look\'s one cap: each share of the reduced lists is a share of `look.flashCap`', () => {
    for (const [key, o] of offers) for (const k of steps) {
      for (const proof of [{ flash: o }, { flash: o, flashing: 'reduced' as const }]) {
        const laid = paint(k, proof.flashing ? FLAG.flash : FLAG.hitTint, proof);
        for (const l of shapes(laid)) { expect(l.alpha, `${key} ${k}`).toBe(cap * o.reduced.body[k]!); expect(l.alpha).toBeLessThanOrEqual(cap); }
        for (const l of lights(laid)) { expect(l.alpha, `${key} ${k}`).toBe(cap * o.reduced.light[k]!); expect(l.alpha).toBeLessThanOrEqual(cap); }
        expect(shapes(laid).length > 0, `${key} ${k}`).toBe(o.reduced.body[k]! > 0);
        expect(lights(laid).length > 0, `${key} ${k}`).toBe(o.reduced.light[k]! > 0);
      }
    }
  });

  it('lays nothing of an offer under off: the outline alone tells the hit, as today', () => {
    for (const [key, o] of offers) for (const k of steps) {
      expect(paint(k, 0, { flash: o }), `${key} ${k}`).toEqual(paint(k, 0));
      expect(paint(k, FLAG.flash, { flash: o, flashing: 'off' }), `${key} ${k}`).toEqual(paint(k, FLAG.flash, { flashing: 'off' }));
    }
  });

  it('lays nothing of an offer past the plan\'s steps, though the scene\'s bit stood on', () => {
    for (const [key, o] of offers) {
      const late = paint(flash, FLAG.flash, { flash: o });
      expect(shapes(late).length + lights(late).length, key).toBe(0);
      expect(edges(late).length, key).toBe(edges(paint(flash, 0)).length);
    }
  });

  it('holds two offers that lay another thing than today and than each other on every step of the flash, under on and under reduced', () => {
    const [a, b] = offers.map(([, o]) => o);
    for (const flags of [FLAG.flash, FLAG.hitTint]) for (const k of steps) {
      const now = paint(k, flags), first = paint(k, flags, { flash: a! }), second = paint(k, flags, { flash: b! });
      expect(first, `${flags} ${k}`).not.toEqual(now);
      expect(second, `${flags} ${k}`).not.toEqual(now);
      expect(first, `${flags} ${k}`).not.toEqual(second);
    }
  });
});
