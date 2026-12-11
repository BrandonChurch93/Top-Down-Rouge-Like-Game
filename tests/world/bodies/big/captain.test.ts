// The Ironclad Captain (src/world/bodies/big/captain.ts, elite.ts): his clips are the plan's and his cards', the
// pose is arithmetic on the tick, and the painter lays what an elite wears.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data/index';
import { planTable } from '../../../../src/data/plan-tables';
import { buildData } from '../../../../src/sim/contract/data';
import { stepHz as rulesHz, ticksOf } from '../../../../src/sim/contract/ticks';
import { bodyDef } from '../../../../src/sim/enemies/bodies';
import { cardsOfElite } from '../../../../src/sim/enemies/elites/index';
import { FLAG } from '../../../../src/world/index';
import { ICE, frozenMark } from '../../../../src/world/bodies/ice';
import * as iceModule from '../../../../src/world/bodies/ice';
import { bodyOfPlan, codeMotionOfRegular, drawnLengthL, edgeAndShadow, eliteRim, reducedHitTint, stepHz, veteranRing } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME, veteranBit } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { CAPTAIN_PART, captainBody, elitePainter, elitePoseAt, eliteRingSteps } from '../../../../src/world/bodies/big/index';
import { bigLineColour, bigLineNumber, eliteClipTable, eliteShadowShare, hitPulseRgb } from '../../../../src/world/bodies/big/plan';

/**
 * The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT: such a test names
 * a time of its own, at least a minute, and none stands on the runner's own). A time of the test runner, no number of
 * the game.
 */
const FILE_MS = 60_000;
const body = captainBody();
const P = CAPTAIN_PART;
const C = body.clips;
const def = bodyDef(buildData(), body.id, 'namedElite');
/** His cards as the rules play them (src/sim/enemies/elites/cards.ts), by the name the plan's card gives him. */
const cards = cardsOfElite(ticksOf, rulesHz(), 'Ironclad Captain');
const m = codeMotionOfRegular();

/** The cell of the column Elite of the plan's clip table, by the row's first word. */
function cell(row: string): string {
  const t = planTable('ENEMIES-behaviours').tables.find((x) => x.header.includes('Clip') && x.header.includes('Elite'))!;
  return t.rows.find((r) => r[0]!.startsWith(row))![t.header.indexOf('Elite')]!;
}
const numbers = (text: string): number[] => (text.match(/\d+(\.\d+)?/g) ?? []).map(Number);

describe('the Captain\'s clips', () => {
  it('counts the keys the plan\'s clip table gives an elite, and the part holds as many', () => {
    const t = eliteClipTable();
    expect(numbers(cell('Move'))[0]).toBe(t.moveKeys);
    expect(numbers(cell('Idle')).slice(0, 2)).toEqual([t.idleKeys, t.idlePoseRate]);
    expect(numbers(cell('Arrival'))[0]).toBe(t.arrivalKeys);
    expect(numbers(cell('Wind-up')).slice(0, 3)).toEqual([t.tellKeys, t.strikeKeys, t.recoveryKeys]);
    expect(numbers(cell('Hit')).slice(0, 2)).toEqual([t.hitKeys, t.hitS]);
    expect(numbers(cell('Death')).slice(0, 2)).toEqual([t.deathKeys, t.deathS]);
    expect(C.move.starts).toHaveLength(t.moveKeys);
    expect(C.idle.starts).toHaveLength(t.idleKeys);
    expect(C.arrival.starts).toHaveLength(t.arrivalKeys);
    expect(C.hit.starts).toHaveLength(t.hitKeys);
    expect(C.death.starts).toHaveLength(t.deathKeys);
    for (const a of C.attacks) {
      expect(a.tell.starts, a.prefix).toHaveLength(t.tellKeys);
      expect(a.strike.starts, a.prefix).toHaveLength(t.strikeKeys);
      expect(a.recovery.starts, a.prefix).toHaveLength(t.recoveryKeys);
    }
  });

  it('times them by the plan: the walk by his gait, the arrival by the grace, the hit and the death by the table', () => {
    const t = eliteClipTable(), hz = stepHz();
    expect(C.move.ticks).toBeCloseTo((t.moveKeys * hz) / t.movePoseRate[bodyOfPlan(body.id).gait], 9);
    expect(C.idle.ticks).toBeCloseTo((t.idleKeys * hz) / t.idlePoseRate, 9);
    expect(C.arrival.ticks).toBe(ticksOf(settingNumber('arrival_grace_s')));
    expect(C.hit.ticks).toBe(ticksOf(t.hitS));
    expect(C.death.ticks).toBe(ticksOf(t.deathS));
  });

  it('holds one attack for each card of the rules, in the rules\' order, on the card\'s own times', () => {
    expect(cards.length).toBeGreaterThan(0);
    expect(C.attacks).toHaveLength(cards.length);
    cards.forEach((card, k) => {
      const a = C.attacks[k]!;
      expect(a.names).toEqual([card.name, card.heading]);
      expect(card.acts).toHaveLength(1);
      expect(a.tell.ticks).toBe(card.acts[0]!.tell);
      expect(a.strike.ticks).toBe(card.acts[0]!.strike);
      expect(a.recovery.ticks).toBe(card.recovery);
      expect(a.prefix).toBe(card.rally !== null ? 'rally' : 'cleave');
      // the last key of a tell shows from the plan's share of it (ENEMIES-animation.md l.52)
      expect(a.tell.starts[a.tell.starts.length - 1]).toBeLessThan(a.tell.ticks);
    });
    expect(C.attacks.map((a) => a.prefix).sort()).toEqual(['cleave', 'rally']);
  });

  it('is sized and shadowed by the plan and the data', () => {
    expect(body.radiusL).toBe(def.radius);
    expect(body.shadowShare).toBe(eliteShadowShare());
    expect(body.shadowShare).toBeCloseTo(Math.max(1, drawnLengthL('Elite') / edgeAndShadow().shadowWL), 12);
    expect(body.rimDarkRgb).toBe(bigLineColour('elite_rim_dark_rgb'));
  });
});

describe('the Captain\'s pose', () => {
  const at = (over: Record<string, unknown> = {}) => ({ id: 0, ...over });

  it('walks his six keys in order, loops, and stands two bodies apart in the loop', () => {
    const seen: string[] = [];
    for (let now = 0; now < Math.ceil(C.move.ticks); now++) { const f = elitePoseAt(C, at(), now).frame; if (seen[seen.length - 1] !== f) seen.push(f); }
    expect(seen).toEqual(C.move.starts.map((_, k) => `move-${k + 1}`));
    expect(elitePoseAt(C, at(), C.move.ticks * 3 + 1).frame).toBe(elitePoseAt(C, at(), 1).frame);
    expect(elitePoseAt(C, at({ id: 1 }), 0).t).not.toBe(elitePoseAt(C, at({ id: 0 }), 0).t);
    expect(elitePoseAt(C, at({ speed: 0 }), 0).clip).toBe('idle');
  });

  it('plays each card by the state, the tick it ends and the card\'s place or name', () => {
    cards.forEach((card, k) => {
      const a = C.attacks[k]!;
      for (const by of [k, card.name, card.heading]) {
        const frames = (state: string, ticks: number): string[] => {
          const out: string[] = [];
          for (let now = 0; now < ticks; now++) { const f = elitePoseAt(C, at({ state, until: ticks, card: by }), now).frame; if (out[out.length - 1] !== f) out.push(f); }
          return out;
        };
        expect(frames('tell', a.tell.ticks)).toEqual(a.tell.starts.map((_, n) => `${a.prefix}-tell-${n + 1}`));
        expect(frames('strike', a.strike.ticks)).toEqual(a.strike.starts.map((_, n) => `${a.prefix}-strike-${n + 1}`).slice(0, a.strike.ticks));
        expect(frames('recover', a.recovery.ticks)).toEqual(a.recovery.starts.map((_, n) => `${a.prefix}-recovery-${n + 1}`));
      }
      // the snap: full back on the tell's last tick, full forward on the strike's first
      expect(elitePoseAt(C, at({ state: 'tell', until: 100, card: k }), 100).tilt).toBeCloseTo(-m.tiltRad, 9);
      expect(elitePoseAt(C, at({ state: 'strike', until: 100 + a.strike.ticks, card: k }), 100).tilt).toBeCloseTo(m.tiltRad, 9);
      // the recovery never goes back past upright
      for (let now = 0; now <= a.recovery.ticks; now++) expect(elitePoseAt(C, at({ state: 'recover', until: a.recovery.ticks, card: k }), now).tilt).toBeGreaterThanOrEqual(0);
    });
  });

  it('keeps the card\'s key through a hit and shows the hit keys where he walks', () => {
    const a = C.attacks[0]!;
    const plain = elitePoseAt(C, at({ state: 'tell', until: a.tell.ticks, card: 0 }), 5);
    const struck = elitePoseAt(C, at({ state: 'tell', until: a.tell.ticks, card: 0, hitAt: 4 }), 5);
    expect(struck.frame).toBe(plain.frame);
    expect(struck.tilt).toBeLessThan(plain.tilt);
    expect(elitePoseAt(C, at({ hitAt: 4 }), 4).frame).toBe('hit-1');
    expect(elitePoseAt(C, at({ hitAt: 4 }), 4 + C.hit.ticks - 1).frame).toBe(`hit-${C.hit.starts.length}`);
    expect(elitePoseAt(C, at({ hitAt: 4 }), 4 + C.hit.ticks).clip).toBe('move');
  });

  it('arrives over the grace with the rim coming in through the third key', () => {
    const c = C.arrival, n = c.starts.length;
    expect(elitePoseAt(C, at({ since: 10 }), 10)).toMatchObject({ frame: 'arrival-1', rim: 0 });
    expect(elitePoseAt(C, at({ since: 10 }), 10 + c.starts[n - 2]!).rim).toBe(0);
    const mid = elitePoseAt(C, at({ since: 10 }), 10 + (c.starts[n - 2]! + c.starts[n - 1]!) / 2);
    expect(mid.frame).toBe(`arrival-${n - 1}`);
    expect(mid.rim).toBeGreaterThan(0);
    expect(mid.rim).toBeLessThan(1);
    expect(elitePoseAt(C, at({ since: 10 }), 10 + c.starts[n - 1]!)).toMatchObject({ frame: `arrival-${n}`, rim: 1 });
    expect(elitePoseAt(C, at({ since: 10 }), 10 + c.ticks)).toMatchObject({ clip: 'move', rim: 1 });
  });

  it('dies over the table\'s time: four keys, the rim dark and the body gone at the end', () => {
    const c = C.death, seen: string[] = [];
    for (let now = 0; now < c.ticks; now++) { const p = elitePoseAt(C, at({ deadAt: 0, state: 'tell', until: 99 }), now); if (seen[seen.length - 1] !== p.frame) seen.push(p.frame); expect(p.alpha).toBeGreaterThan(0); }
    expect(seen).toEqual(c.starts.map((_, k) => `death-${k + 1}`));
    expect(elitePoseAt(C, at({ deadAt: 0 }), c.starts[c.starts.length - 1]!)).toMatchObject({ rimDark: 0, alpha: 1 });
    expect(elitePoseAt(C, at({ deadAt: 0 }), c.ticks - 1).rimDark).toBeGreaterThan(0.5);
    expect(elitePoseAt(C, at({ deadAt: 0 }), c.ticks).alpha).toBe(0);
  });

  it('stays within the plan\'s two limits at every tick of every state, and is the same asked twice', () => {
    const states: Record<string, unknown>[] = [{}, { speed: 0 }, { since: 0 }, { hitAt: 3 }, { deadAt: 2 }];
    C.attacks.forEach((_, k) => { for (const state of ['tell', 'strike', 'recover']) { states.push({ state, until: 120, card: k }); states.push({ state, until: 120, card: k, hitAt: 100 }); } });
    for (const s of states) for (let now = 0; now < 130; now += 0.5) {
      const p = elitePoseAt(C, at(s), now);
      expect(Math.abs(p.squash), JSON.stringify(s)).toBeLessThanOrEqual(m.squashShare + 1e-12);
      expect(Math.abs(p.tilt), JSON.stringify(s)).toBeLessThanOrEqual(m.tiltRad + 1e-12);
      expect(elitePoseAt(C, at(s), now)).toEqual(p);
    }
  });
});

describe('the Captain\'s painter', () => {
  const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'namedElite', t: 0, value: 1, flags: 0, ...over } as WorldItem);
  type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
  function sink(now: number): { laid: Laid[]; sink: WorldSink } {
    const laid: Laid[] = [];
    return { laid, sink: { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as WorldSink };
  }
  const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });

  it('lays the shadow, the key, the outline pair and the rim outside it, in that order, on his place', () => {
    const s = sink(0);
    elitePainter(body, every)(item(), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/move-1`, `${P}/edge-move-1`, `${P}/rim-move-1`]);
    for (const l of s.laid) expect([l.x, l.y]).toEqual([3, 4]);
    expect(s.laid[3]).toMatchObject({ tint: 0xffffff, alpha: 1 });
    const look = edgeAndShadow();
    expect(s.laid[0]).toMatchObject({ tint: look.shadowRgb, alpha: look.shadowAlpha, rot: 0 });
  });

  it('lays no rim on the first key of his arrival, the flash over all, and the rim dark at his death\'s end', () => {
    const a = sink(50);
    elitePainter(body, every)(item({ since: 50, flags: FLAG.flash }), a.sink);
    expect(a.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/arrival-1`, `${P}/edge-arrival-1`, `${P}/flash-arrival-1`]);
    const d = sink(C.death.ticks - 0.01);
    elitePainter(body, every)(item({ deadAt: 0 }), d.sink);
    const rim = d.laid.find((l) => l.frame.startsWith(`${P}/rim-`))!;
    expect(Math.abs(rim.tint - body.rimDarkRgb)).toBeLessThanOrEqual(0x010101);
    const gone = sink(C.death.ticks);
    elitePainter(body, every)(item({ deadAt: 0 }), gone.sink);
    expect(gone.laid).toEqual([]);
  });

  it('shows a hit by the word of `flashing`: white with none or on, the bodies\' tint under reduced, nothing under off', () => {
    const look = edgeAndShadow(), tint = reducedHitTint();
    const hitOf = (flashing: string | undefined, flags: number, more: Record<string, unknown> = {}, now = 0) => {
      const s = sink(now);
      elitePainter(body, every)(item({ flags, ...more }), { ...s.sink, flashing } as WorldSink);
      return s.laid.find((l) => l.frame.startsWith(`${P}/flash-`));
    };
    // the pulse's colour is the data's (addendum 047, `HitFlash_rgb`), read by the big bodies' one reader
    expect(hitOf(undefined, FLAG.flash)).toMatchObject({ tint: hitPulseRgb(), alpha: 1 });
    expect(hitOf('on', FLAG.flash)).toMatchObject({ tint: hitPulseRgb(), alpha: 1 });
    // the tint is the bodies' own (src/world/bodies/plan.ts, reducedHitTint): its colour and its strength are held
    // there and by the bodies' own tests, and this painter lays whatever it gives (the lead's ruling of Dec 4, 2026,
    // 6:12 AM MT changes them; the bodies' painter's mail of 6:22 AM MT)
    expect(hitOf('reduced', FLAG.flash)).toMatchObject({ tint: tint.rgb, alpha: tint.alpha });
    expect(tint.alpha).toBeGreaterThan(0);
    expect(tint.alpha).toBeLessThan(1);
    // a body that cannot be aimed at: the tint takes the body's own opacity with it
    expect(hitOf('reduced', FLAG.flash | FLAG.untargetable)!.alpha).toBeCloseTo(tint.alpha * look.contourAlpha, 12);
    expect(hitOf('off', FLAG.flash)).toBeUndefined();
    for (const word of [undefined, 'on', 'reduced', 'off']) expect(hitOf(word, 0)).toBeUndefined();
  });

  it('holds the tint of reduced for its own time from the hit where the item gives the hit\'s tick, and the white for the flag\'s length', () => {
    const tint = reducedHitTint(), T = 500;
    expect(tint.ticks).toBeGreaterThan(0);
    const hitAt = (flashing: string | undefined, now: number) => {
      const s = sink(now);
      elitePainter(body, every)(item({ flags: FLAG.flash, hitAt: T }), { ...s.sink, flashing } as WorldSink);
      return s.laid.find((l) => l.frame.startsWith(`${P}/flash-`));
    };
    for (let k = 0; k < tint.ticks; k++) expect(hitAt('reduced', T + k), `tick ${k}`).toMatchObject({ tint: tint.rgb });
    expect(hitAt('reduced', T + tint.ticks)).toBeUndefined();
    expect(hitAt('reduced', T + tint.ticks + 1)).toBeUndefined();
    // the white shape stands as long as the scene's flag does
    expect(hitAt('on', T + tint.ticks + 1)).toMatchObject({ tint: hitPulseRgb() });
    expect(hitAt(undefined, T + tint.ticks + 1)).toMatchObject({ tint: hitPulseRgb() });
  });

  it('lays no ice itself and tells a stunned body\'s box, so that the scene\'s frozen item lays the ice round the body as drawn', () => {
    type Shape = { shape: string; x: number; y: number; sx: number; sy: number };
    type Laid = { cx: number; cy: number; w: number };
    // Where the ice lies, not the shapes of its look: the bodies' own word of the box the ice was laid round
    // (`icedBox()`, the told key's box with no margin; the disc of a body that told nothing), where the ice's module
    // says it. On a tree whose ice is the one block and says no box, the block itself: its middle, its width
    // without the ice's margin.
    const icedBox = (iceModule as unknown as { icedBox?: () => Laid | null }).icedBox;
    const grow = 1 + 2 * ICE.pad;
    const laidOf = (shapes: Shape[]): Laid => {
      if (icedBox) { const b = icedBox(); expect(b).not.toBeNull(); return b!; }
      expect(shapes[0]!.shape).toBe('box');
      return { cx: shapes[0]!.x, cy: shapes[0]!.y, w: shapes[0]!.sx / grow };
    };
    const frozen = (flags: number, id: number) => {
      const s = sink(9), shapes: Shape[] = [];
      const it9 = item({ id, size: body.radiusL, flags });
      // the painter's own sink throws at any shape: a painted body lays none, stunned or not
      elitePainter(body, every)(it9, s.sink);
      frozenMark({ ...it9, kind: 'status', look: 'frozen', form: '' } as unknown as WorldItem, { ...s.sink, add: (shape: string, x: number, y: number, sx: number, sy: number) => { shapes.push({ shape, x, y, sx, sy }); } } as WorldSink);
      expect(shapes.length).toBeGreaterThan(0);
      return { ice: laidOf(shapes), key: s.laid[1]! };
    };
    // stunned: the ice's middle is the middle of the key (wL 1, hL 2, feet at 0.9 of its height) and it lies round the key's width
    const told = frozen(FLAG.stunned, 41);
    expect(told.ice.cx).toBeCloseTo(3, 12);
    expect(told.ice.cy).toBeCloseTo(4 + (0.5 - 0.9) * Math.abs(told.key.sy), 12);
    expect(told.ice.w).toBeCloseTo(Math.abs(told.key.sx), 12);
    // mirrored, a key whose feet are not under its middle: the ice's middle goes to the other side
    const off: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.25, ay: 0.9 });
    const side = (facing: 1 | -1) => {
      const s = sink(9), shapes: Shape[] = [];
      const it9 = item({ id: 43, size: body.radiusL, flags: FLAG.stunned, facing });
      elitePainter(body, off)(it9, s.sink);
      frozenMark({ ...it9, kind: 'status', look: 'frozen', form: '' } as unknown as WorldItem, { ...s.sink, add: (shape: string, x: number, y: number, sx: number, sy: number) => { shapes.push({ shape, x, y, sx, sy }); } } as WorldSink);
      return laidOf(shapes).cx;
    };
    expect(side(1)).toBeCloseTo(3 + 0.25, 12);
    expect(side(-1)).toBeCloseTo(3 - 0.25, 12);
    // not stunned: the painter tells nothing and the scene's item falls back on the disc of the rules
    const untold = frozen(0, 42);
    expect(untold.ice.cx).toBeCloseTo(3, 12);
    expect(untold.ice.cy).toBeCloseTo(4, 12);
    expect(untold.ice.w).toBeCloseTo(2 * body.radiusL, 12);
  });

  it('mirrors by the facing, scales with a body the rules made larger, and lays nothing without the key\'s frame', () => {
    const r = sink(7), l = sink(7), big = sink(7), none = sink(7);
    elitePainter(body, every)(item({ size: body.radiusL }), r.sink);
    elitePainter(body, every)(item({ size: body.radiusL, facing: -1 }), l.sink);
    elitePainter(body, every)(item({ size: body.radiusL * 2 }), big.sink);
    elitePainter(body, () => null)(item(), none.sink);
    for (let k = 1; k < r.laid.length; k++) {
      expect(l.laid[k]!.sx).toBe(-r.laid[k]!.sx);
      expect(l.laid[k]!.rot).toBe(-r.laid[k]!.rot);
      expect(big.laid[k]!.sx).toBeCloseTo(r.laid[k]!.sx * 2, 12);
      expect(big.laid[k]!.sy).toBeCloseTo(r.laid[k]!.sy * 2, 12);
    }
    expect(none.laid).toEqual([]);
  });

  it('asks only for frames the part holds, and shows every painted key in some state', () => {
    const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { edge?: string; frames: { name: string }[] };
    const held = new Set(part.frames.map((f) => `${P}/${f.name}`));
    held.add(SHADOW_FRAME);
    const asked = new Set<string>();
    // the book answers as the sheets do (src/world/sheets/pack.ts): a frame of a part that says `"edge": "baked"` says `baked`
    const baked = part.edge === 'baked';
    const book: FrameBook = (name) => { asked.add(name); return held.has(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9, ...(baked && name.startsWith(`${P}/`) ? { baked: true } : {}) } : null; };
    const paint = elitePainter(body, book);
    const moments: Record<string, unknown>[] = [{}, { speed: 0 }, { since: 0 }, { hitAt: 0 }, { deadAt: 0 }];
    C.attacks.forEach((_, k) => { for (const state of ['tell', 'strike', 'recover']) moments.push({ state, until: 130, card: k }); });
    // the sink has the word, as the scene's has: his shapes are made of the key's own frame (shape.ts) and no stored
    // shape is asked of the book, which holds none since the part's flash frames left it (flash.test.ts)
    for (const mo of moments) for (let now = 0; now < 130; now++) paint(item({ ...mo, flags: FLAG.flash }), { ...sink(now).sink, shapeOf: () => undefined } as WorldSink);
    for (const name of asked) expect(held.has(name), name).toBe(true);
    // every frame but the rim of the arrival's keys that show before the rim comes in
    const n = C.arrival.starts.length;
    const never = new Set(C.arrival.starts.slice(0, n - 2).map((_, k) => `rim-arrival-${k + 1}`));
    for (const f of part.frames) expect(asked.has(`${P}/${f.name}`), f.name).toBe(!never.has(f.name));
  }, FILE_MS);
});

describe('the Captain\'s veteran ring (LR202), by code outside his painted rim', () => {
  const VET = veteranBit();
  const look = edgeAndShadow(), ring = veteranRing();
  const N = eliteRingSteps;
  const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'namedElite', t: 0, value: 1, flags: VET, ...over } as WorldItem);
  type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
  const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
  /** What the painter lays for an item at a tick, through a sink that carries `more` (a length of a device pixel, a window). */
  function laid(it: WorldItem, now: number, more: Partial<WorldSink> = {}): Laid[] {
    const out: Laid[] = [];
    const sink = { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { out.push({ frame, x, y, sx, sy, rot, tint, alpha }); }, ...more } as WorldSink;
    elitePainter(body, every)(it, sink);
    return out;
  }
  /** The ring's shapes of what was laid: every picture of his white shape laid before the key of the moment. */
  function ringOf(l: Laid[]): Laid[] {
    const key = l.findIndex((p) => !p.frame.startsWith(`${P}/flash-`) && p.frame !== SHADOW_FRAME);
    return l.slice(0, key < 0 ? l.length : key).filter((p) => p.frame.startsWith(`${P}/flash-`));
  }
  const reach = (p: Laid, it: WorldItem): number => Math.hypot(p.x - it.x, p.y - it.y);
  /** The test's own windows, in device px: a narrow one, and one this many times as wide. No number of the game. */
  const NARROW = 1000, WIDER = 3;
  /** How far his painted rim's outer side stands from the body's own shape, in L, at the size the keys were painted for. */
  const rimOuterL = look.darkOutsideL + body.rimL;

  it('is asked by the scene\'s own bit, and his painted rim is the plan\'s two lines at the upright phone\'s px a L', () => {
    expect(VET).toBeGreaterThan(0);
    expect(VET).toBe((FLAG as { veteran?: number }).veteran);
    const rim = eliteRim();
    expect(body.rimL).toBeCloseTo((rim.goldPx + rim.darkPx) / bigLineNumber('phone_px_per_L'), 12);
    expect(body.rimL).toBeGreaterThan(0);
  });

  it('lays nothing more on a Captain who is no veteran', () => {
    expect(laid(item({ flags: 0 }), 0).map((p) => p.frame)).toEqual([SHADOW_FRAME, `${P}/move-1`, `${P}/edge-move-1`, `${P}/rim-move-1`]);
  });

  it('lays the dark line\'s turn, then the light line\'s inside it, under the body: his white shape in the line\'s colour, whole, round his place', () => {
    const it0 = item(), l = laid(it0, 0);
    expect(l.map((p) => p.frame)).toEqual([SHADOW_FRAME, ...Array.from({ length: 2 * N }, () => `${P}/flash-move-1`), `${P}/move-1`, `${P}/edge-move-1`, `${P}/rim-move-1`]);
    const r = ringOf(l), dark = r.slice(0, N), light = r.slice(N);
    for (const p of dark) expect(p).toMatchObject({ tint: ring.darkRgb, alpha: 1 });
    for (const p of light) expect(p).toMatchObject({ tint: ring.lightRgb, alpha: 1 });
    // with no length of a device pixel from the sink, each line's length in L past the rim's outer side
    for (const p of light) expect(reach(p, it0)).toBeCloseTo(rimOuterL + ring.lightL, 9);
    for (const p of dark) expect(reach(p, it0)).toBeCloseTo(rimOuterL + ring.lightL + ring.darkL, 9);
    // the turn is whole and even: the shapes' places sum to his own
    for (const turn of [dark, light]) {
      expect(turn.reduce((s, p) => s + p.x - it0.x, 0)).toBeCloseTo(0, 9);
      expect(turn.reduce((s, p) => s + p.y - it0.y, 0)).toBeCloseTo(0, 9);
      expect(new Set(turn.map((p) => `${p.x.toFixed(6)} ${p.y.toFixed(6)}`)).size).toBe(N);
    }
    // each shape is his body's own, as the key is laid: the same size, lean and foot point
    const key = l.find((p) => p.frame === `${P}/move-1`)!;
    for (const p of r) expect([p.sx, p.sy, p.rot]).toEqual([key.sx, key.sy, key.rot]);
  });

  it('of a key with its dark edge baked in: no `edge-` frame is asked or laid, and the ring stands the edge\'s outer strip nearer, since his shape holds it', () => {
    const asked: string[] = [];
    const bakedBook: FrameBook = (name) => { asked.push(name); return name.startsWith(`${P}/edge-`) ? null : { wL: 1, hL: 2, ax: 0.5, ay: 0.9, baked: true }; };
    const out: Laid[] = [];
    const it0 = item();
    elitePainter(body, bakedBook)(it0, { now: 0, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { out.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as WorldSink);
    expect(out.map((p) => p.frame)).toEqual([SHADOW_FRAME, ...Array.from({ length: 2 * N }, () => `${P}/flash-move-1`), `${P}/move-1`, `${P}/rim-move-1`]);
    expect(asked.filter((n) => n.startsWith(`${P}/edge-`))).toEqual([]);
    const r = ringOf(out), dark = r.slice(0, N), light = r.slice(N);
    expect(look.darkOutsideL).toBeGreaterThan(0);
    for (const p of light) expect(reach(p, it0)).toBeCloseTo(body.rimL + ring.lightL, 9);
    for (const p of dark) expect(reach(p, it0)).toBeCloseTo(body.rimL + ring.lightL + ring.darkL, 9);
    // the plain key's ring stands that strip further out, as before (the test above): the two differ by it and by nothing else
    const plain = ringOf(laid(it0, 0));
    for (let k = 0; k < r.length; k++) expect(reach(plain[k]!, it0) - reach(r[k]!, it0)).toBeCloseTo(look.darkOutsideL, 9);
  });

  it('grows with a Captain the rules made larger: the rim\'s share and the ring\'s lengths by his size', () => {
    const big = item({ size: 2 * body.radiusL }), r = ringOf(laid(big, 0));
    expect(reach(r[N]!, big)).toBeCloseTo(2 * (rimOuterL + ring.lightL), 9);
    expect(reach(r[0]!, big)).toBeCloseTo(2 * (rimOuterL + ring.lightL + ring.darkL), 9);
  });

  it('is the plan\'s own whole device px past the rim where the sink gives a pixel\'s length, the same in every window: a wider one, a phone held sideways (BUILD-46, 12 (b))', () => {
    const pixelL = 1 / bigLineNumber('phone_px_per_L'), it0 = item();
    const at = (more: Partial<WorldSink>) => { const r = ringOf(laid(it0, 0, { pixelL, ...more })); return [reach(r[N]!, it0) - rimOuterL, reach(r[0]!, it0) - rimOuterL].map((v) => v / pixelL); };
    const none = at({});
    expect(none[0]).toBeCloseTo(ring.lightPx, 9);
    expect(none[1]).toBeCloseTo(ring.lightPx + ring.darkPx, 9);
    // no width of the window grows it: a narrow window, one many times as wide, a phone held sideways
    for (const more of [{ widthPx: NARROW }, { widthPx: WIDER * NARROW }, { widthPx: WIDER * NARROW, heightPx: NARROW, capRow: 'phone' }] as Partial<WorldSink>[]) {
      const got = at(more);
      for (const k of [0, 1]) expect(got[k]).toBeCloseTo(none[k]!, 9);
    }
  });

  it('shows all the way round: between two shapes of the turn the light line still stands past the rim, and the dark line past the light', () => {
    const least = Math.cos(Math.PI / N), pixelL = 1 / bigLineNumber('phone_px_per_L'), it0 = item();
    for (const more of [{}, { pixelL, widthPx: NARROW }, { pixelL, widthPx: WIDER * NARROW }] as Partial<WorldSink>[]) {
      const r = ringOf(laid(it0, 0, more)), light = reach(r[N]!, it0), dark = reach(r[0]!, it0);
      // at least half of each line's own width is left at its thinnest
      expect(light * least - rimOuterL).toBeGreaterThan((light - rimOuterL) / 2);
      expect(dark * least - light).toBeGreaterThan((dark - light) / 2);
    }
  });

  it('comes in with the rim as he arrives: none while the rim is not there, then at the rim\'s own share', () => {
    const c = C.arrival;
    let none = 0, rising = 0, whole = 0;
    for (let t = 0; t < c.ticks + 2; t += 0.25) {
      const it0 = item({ since: 50 }), l = laid(it0, 50 + t), r = ringOf(l);
      const rim = elitePoseAt(C, { id: 0, since: 50 } as never, 50 + t).rim;
      if (rim <= 0) { expect(r.length).toBe(0); none += 1; continue; }
      expect(r.length).toBe(2 * N);
      for (const p of r) expect(p.alpha).toBeCloseTo(rim, 12);
      expect(reach(r[0]!, it0)).toBeCloseTo(rimOuterL + ring.lightL + ring.darkL, 9);
      if (rim < 1) rising += 1; else whole += 1;
    }
    expect(none).toBeGreaterThan(0);
    expect(rising).toBeGreaterThan(0);
    expect(whole).toBeGreaterThan(0);
  });

  it('draws in to the rim and goes dark through the key before his death\'s last, and is gone before the body starts to fade', () => {
    const c = C.death, n = c.starts.length, from = c.starts[n - 2]!, to = c.starts[n - 1]!;
    expect(n).toBeGreaterThanOrEqual(3);
    let before = Infinity, drawing = 0;
    for (let t = 0; t <= c.ticks; t += 0.25) {
      const it0 = item({ deadAt: 10 }), l = laid(it0, 10 + t), r = ringOf(l);
      const bodyAlpha = l.find((p) => p.frame.startsWith(`${P}/death-`))?.alpha ?? 0;
      if (bodyAlpha < 1) { expect(r.length, `tick ${t}`).toBe(0); continue; }
      if (t >= to) { expect(r.length, `tick ${t}`).toBe(0); continue; }
      expect(r.length, `tick ${t}`).toBe(2 * N);
      for (const p of r) expect(p.alpha).toBe(1);
      const past = reach(r[0]!, it0) - rimOuterL;
      if (t <= from) {
        expect(past).toBeCloseTo(ring.lightL + ring.darkL, 9);
        expect(r[N]!.tint).toBe(ring.lightRgb);
      } else {
        // it never grows again, it stays outside the rim's outer side, and the light line goes toward the dark
        expect(past).toBeLessThanOrEqual(before + 1e-12);
        expect(past).toBeGreaterThan(0);
        expect(past).toBeLessThan(ring.lightL + ring.darkL);
        expect(r[N]!.tint).not.toBe(ring.lightRgb);
        drawing += 1;
      }
      before = past;
    }
    expect(drawing).toBeGreaterThan(0);
    // the whole of the last key, where the body fades and the painted rim goes dark, wears none
    expect(ringOf(laid(item({ deadAt: 10 }), 10 + to)).length).toBe(0);
    expect(ringOf(laid(item({ deadAt: 10 }), 10 + (to + c.ticks) / 2)).length).toBe(0);
  });

  it('is not worn by a body that is not whole, and a hit\'s flash still lies over all', () => {
    expect(ringOf(laid(item({ flags: VET | FLAG.untargetable }), 0)).length).toBe(0);
    const l = laid(item({ flags: VET | FLAG.flash, hitAt: 0 }), 0, { flashing: 'on' } as Partial<WorldSink>);
    expect(ringOf(l).length).toBe(2 * N);
    expect(l[l.length - 1]!.frame.startsWith(`${P}/flash-`)).toBe(true);
    expect(l[l.length - 1]).toMatchObject({ x: 3, y: 4, tint: hitPulseRgb() });
  });

  it('is the same asked twice', () => {
    for (const now of [0, 3.5, 40]) expect(laid(item({ deadAt: 1 }), now, { pixelL: 0.01, widthPx: 2000 })).toEqual(laid(item({ deadAt: 1 }), now, { pixelL: 0.01, widthPx: 2000 }));
  });
});
