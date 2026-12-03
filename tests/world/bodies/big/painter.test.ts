// The painter of a big painted body: what it lays, in which order, by the item's own words; and its two doors.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { edgeAndShadow } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BODIES, GIANT_BOAR_PART, bigPainter, giantBody, installBig } from '../../../../src/world/bodies/big/index';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import { codeMotionOfBig } from '../../../../src/world/bodies/big/plan';

const body = giantBody();
const P = GIANT_BOAR_PART;
const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'giant', t: 0, value: 1, flags: 0, ...over } as WorldItem);
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
function sink(now: number): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return { laid, sink: { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as WorldSink };
}
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });

describe('the painter of a big painted body', () => {
  it('lays the shadow, the key and the outline pair in that order, on the body\'s place', () => {
    const s = sink(0);
    bigPainter(body, every)(item(), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/move-1`, `${P}/edge-move-1`]);
    for (const l of s.laid) expect([l.x, l.y]).toEqual([3, 4]);
    const look = edgeAndShadow();
    expect(s.laid[0]).toMatchObject({ tint: look.shadowRgb, alpha: look.shadowAlpha, rot: 0 });
  });

  it('shows the attack the item says, by state, until and card, and the first loop\'s longer tell', () => {
    const hook = body.clips.attacks[0]!;
    const s = sink(100);
    bigPainter(body, every)(item({ state: 'strike', until: 100 + hook.strike.ticks, card: 'hook' }), s.sink);
    expect(s.laid[1]!.frame).toBe(`${P}/hook-strike-1`);
    const t = sink(100);
    bigPainter(body, every)(item({ state: 'tell', until: 100 + body.clips.times.extraTell, card: 'hook', first: true }), t.sink);
    expect(t.laid[1]!.frame).toBe(`${P}/hook-tell-${hook.tell.starts.length}`);
    expect(t.laid[2]!.frame).toBe(`${P}/edge-hook-tell-${hook.tell.starts.length}`);
    // the scene's item says no `first`: its `stateSince` and `until` say the longer tell, and the keys run from its first tick
    const whole = hook.tell.ticks + body.clips.times.extraTell;
    const u = sink(100 + Math.ceil(hook.tell.starts[1]!));
    bigPainter(body, every)(item({ state: 'tell', stateSince: 100, until: 100 + whole, card: 'hook' }), u.sink);
    expect(u.laid[1]!.frame).toBe(`${P}/hook-tell-2`);
  });

  it('shows the opening by the scene\'s flag and the death by the tick it died', () => {
    const s = sink(9);
    bigPainter(body, every)(item({ flags: FLAG.open }), s.sink);
    expect(s.laid[1]!.frame).toBe(`${P}/open-1`);
    const d = sink(200 + body.clips.times.deathHitstop);
    bigPainter(body, every)(item({ deadAt: 200 }), d.sink);
    expect(d.laid[1]!.frame).toBe(`${P}/death-1`);
    const gone = sink(200 + body.clips.times.deathHitstop + body.clips.times.deathFall);
    bigPainter(body, every)(item({ deadAt: 200 }), gone.sink);
    expect(gone.laid).toEqual([]);
  });

  it('mirrors by the facing and leans the other way with it; the height alone takes the squash, within the plan\'s limit', () => {
    const m = codeMotionOfBig();
    for (let now = 0; now < 120; now++) {
      const right = sink(now), left = sink(now);
      bigPainter(body, every)(item(), right.sink);
      bigPainter(body, every)(item({ facing: -1 }), left.sink);
      expect(left.laid[1]!.sx).toBe(-right.laid[1]!.sx);
      expect(left.laid[1]!.rot).toBe(-right.laid[1]!.rot);
      expect(left.laid[1]!.sy).toBe(right.laid[1]!.sy);
      expect(Math.abs(right.laid[1]!.sx)).toBe(1);
      expect(Math.abs(right.laid[1]!.sy / 2 - 1)).toBeLessThanOrEqual(m.squashShare + 1e-12);
      expect(Math.abs(right.laid[1]!.rot)).toBeLessThanOrEqual(m.tiltRad + 1e-12);
    }
  });

  it('draws a body the rules made larger by the same share, shadow and all', () => {
    const a = sink(0), b = sink(0);
    bigPainter(body, every)(item({ size: body.radiusL }), a.sink);
    bigPainter(body, every)(item({ size: body.radiusL * 2 }), b.sink);
    for (let k = 0; k < a.laid.length; k++) {
      expect(b.laid[k]!.sx).toBeCloseTo(a.laid[k]!.sx * 2, 12);
      expect(b.laid[k]!.sy).toBeCloseTo(a.laid[k]!.sy * 2, 12);
    }
  });

  it('lays the flash over the body while the item flashes, and fades a body that cannot be aimed at', () => {
    const s = sink(0);
    bigPainter(body, every)(item({ flags: FLAG.flash | FLAG.untargetable }), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/move-1`, `${P}/edge-move-1`, `${P}/flash-move-1`]);
    expect(s.laid[1]!.alpha).toBe(edgeAndShadow().contourAlpha);
  });

  it('shows a hit by the word of `flashing`: white with none or on, the dark tint at the shadow\'s opacity under reduced, nothing under off', () => {
    const look = edgeAndShadow();
    const hitOf = (flashing: string | undefined, flags: number) => {
      const s = sink(0);
      bigPainter(body, every)(item({ flags }), { ...s.sink, flashing } as WorldSink);
      return s.laid.find((l) => l.frame === `${P}/flash-move-1`);
    };
    expect(hitOf(undefined, FLAG.flash)).toMatchObject({ tint: 0xffffff, alpha: 1 });
    expect(hitOf('on', FLAG.flash)).toMatchObject({ tint: 0xffffff, alpha: 1 });
    expect(hitOf('reduced', FLAG.flash)).toMatchObject({ tint: look.darkRgb, alpha: look.shadowAlpha });
    expect(look.darkRgb).not.toBe(0xffffff);
    expect(look.shadowAlpha).toBeGreaterThan(0);
    expect(look.shadowAlpha).toBeLessThan(1);
    // a body that cannot be aimed at: the tint takes the body's own opacity with it
    expect(hitOf('reduced', FLAG.flash | FLAG.untargetable)!.alpha).toBeCloseTo(look.shadowAlpha * look.contourAlpha, 12);
    expect(hitOf('off', FLAG.flash)).toBeUndefined();
    for (const word of [undefined, 'on', 'reduced', 'off']) expect(hitOf(word, 0)).toBeUndefined();
  });

  it('lays nothing where the sheets hold no frame of the key', () => {
    const s = sink(0);
    bigPainter(body, () => null)(item(), s.sink);
    expect(s.laid).toEqual([]);
  });

  it('is the same picture at the same tick: asked twice, and after other ticks', () => {
    const paint = bigPainter(body, every);
    const a = sink(77), b = sink(77);
    paint(item({ state: 'tell', until: 90, card: 'warcry', hitAt: 70 }), a.sink);
    for (let now = 0; now < 60; now++) paint(item(), sink(now).sink);
    paint(item({ state: 'tell', until: 90, card: 'warcry', hitAt: 70 }), b.sink);
    expect(b.laid).toEqual(a.laid);
  });

  it('asks only for frames the part holds, through every state of a fight and the death', () => {
    const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { frames: { name: string }[] };
    const held = new Set(part.frames.map((f) => `${P}/${f.name}`));
    held.add(SHADOW_FRAME);
    const asked = new Set<string>();
    const book: FrameBook = (name) => { asked.add(name); return held.has(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9 } : null; };
    const paint = bigPainter(body, book);
    const states: [string, string | undefined][] = [['entry', undefined], ['approach', undefined], ['rest', undefined], ['opening', undefined], ['wallStun', undefined], ['wrongFoot', undefined]];
    for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) states.push([state, a.names[0]]);
    for (const [state, card] of states) for (let now = 0; now < 130; now++) {
      const s = sink(now);
      paint(item({ state, until: 130, card, flags: FLAG.flash, hitAt: now % 2 ? 0 : undefined }), s.sink);
      expect(s.laid.length, `${state} at ${now}`).toBe(4);
    }
    for (let now = 0; now < 60; now++) { const s = sink(now); paint(item({ deadAt: 0, flags: FLAG.flash }), s.sink); expect(s.laid.length).toBe(4); }
    for (const name of asked) expect(held.has(name), name).toBe(true);
    // and every painted key is one a state shows
    const keys = part.frames.map((f) => f.name).filter((n) => !n.startsWith('edge-') && !n.startsWith('flash-'));
    for (const k of keys) expect(asked.has(`${P}/${k}`), k).toBe(true);
    expect(bigPoseAt(body.clips, { id: 0, open: false }, 0).frame).toBe('move-1');
  });
});

describe('the two doors of the big bodies', () => {
  it('hangs each line on its pack, look and form', () => {
    expect(BODIES.map((l) => [l.pack, l.look, l.form])).toEqual([['la1', 'enemy_la1_giant_boar_raider', 'giant'], ['la1', 'enemy_la1_siege_breaker_ogre', 'boss'], ['la1', 'enemy_la1_ironclad_captain', 'namedElite']]);
    for (const line of BODIES) expect(typeof line.painter(every)).toBe('function');
  });
  it('installBig names its lines and is safe to call twice', () => {
    expect(installBig()).toBe(BODIES.length);
    expect(installBig()).toBe(BODIES.length);
  });
});
