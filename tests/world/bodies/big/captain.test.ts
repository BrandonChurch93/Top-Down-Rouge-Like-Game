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
import { bodyOfPlan, codeMotionOfRegular, drawnLengthL, edgeAndShadow, reducedHitTint, stepHz } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { CAPTAIN_PART, captainBody, elitePainter, elitePoseAt } from '../../../../src/world/bodies/big/index';
import { bigLineColour, eliteClipTable, eliteShadowShare } from '../../../../src/world/bodies/big/plan';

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
    expect(hitOf(undefined, FLAG.flash)).toMatchObject({ tint: 0xffffff, alpha: 1 });
    expect(hitOf('on', FLAG.flash)).toMatchObject({ tint: 0xffffff, alpha: 1 });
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
    expect(hitAt('on', T + tint.ticks + 1)).toMatchObject({ tint: 0xffffff });
    expect(hitAt(undefined, T + tint.ticks + 1)).toMatchObject({ tint: 0xffffff });
  });

  it('lays no ice itself and tells a stunned body\'s box, so that the scene\'s frozen item lays the block round the body as drawn', () => {
    type Shape = { shape: string; x: number; y: number; sx: number; sy: number };
    const frozen = (flags: number, id: number) => {
      const s = sink(9), shapes: Shape[] = [];
      const it9 = item({ id, size: body.radiusL, flags });
      // the painter's own sink throws at any shape: a painted body lays none, stunned or not
      elitePainter(body, every)(it9, s.sink);
      frozenMark({ ...it9, kind: 'status', look: 'frozen', form: '' } as unknown as WorldItem, { ...s.sink, add: (shape: string, x: number, y: number, sx: number, sy: number) => { shapes.push({ shape, x, y, sx, sy }); } } as WorldSink);
      return { block: shapes[0]!, key: s.laid[1]! };
    };
    const grow = 1 + 2 * ICE.pad;
    // stunned: the block's middle is the middle of the key (wL 1, hL 2, feet at 0.9 of its height) and it is the key's width with the ice's margin
    const told = frozen(FLAG.stunned, 41);
    expect(told.block.shape).toBe('box');
    expect(told.block.x).toBeCloseTo(3, 12);
    expect(told.block.y).toBeCloseTo(4 + (0.5 - 0.9) * Math.abs(told.key.sy), 12);
    expect(told.block.sx).toBeCloseTo(Math.abs(told.key.sx) * grow, 12);
    // mirrored, a key whose feet are not under its middle: the box's middle goes to the other side
    const off: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.25, ay: 0.9 });
    const side = (facing: 1 | -1) => {
      const s = sink(9), shapes: Shape[] = [];
      const it9 = item({ id: 43, size: body.radiusL, flags: FLAG.stunned, facing });
      elitePainter(body, off)(it9, s.sink);
      frozenMark({ ...it9, kind: 'status', look: 'frozen', form: '' } as unknown as WorldItem, { ...s.sink, add: (shape: string, x: number, y: number, sx: number, sy: number) => { shapes.push({ shape, x, y, sx, sy }); } } as WorldSink);
      return shapes[0]!.x;
    };
    expect(side(1)).toBeCloseTo(3 + 0.25, 12);
    expect(side(-1)).toBeCloseTo(3 - 0.25, 12);
    // not stunned: the painter tells nothing and the scene's item falls back on the disc of the rules
    const untold = frozen(0, 42);
    expect(untold.block.x).toBeCloseTo(3, 12);
    expect(untold.block.y).toBeCloseTo(4, 12);
    expect(untold.block.sx).toBeCloseTo(2 * body.radiusL * grow, 12);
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
    const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { frames: { name: string }[] };
    const held = new Set(part.frames.map((f) => `${P}/${f.name}`));
    held.add(SHADOW_FRAME);
    const asked = new Set<string>();
    const book: FrameBook = (name) => { asked.add(name); return held.has(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9 } : null; };
    const paint = elitePainter(body, book);
    const moments: Record<string, unknown>[] = [{}, { speed: 0 }, { since: 0 }, { hitAt: 0 }, { deadAt: 0 }];
    C.attacks.forEach((_, k) => { for (const state of ['tell', 'strike', 'recover']) moments.push({ state, until: 130, card: k }); });
    for (const mo of moments) for (let now = 0; now < 130; now++) paint(item({ ...mo, flags: FLAG.flash }), sink(now).sink);
    for (const name of asked) expect(held.has(name), name).toBe(true);
    // every frame but the rim of the arrival's keys that show before the rim comes in
    const n = C.arrival.starts.length;
    const never = new Set(C.arrival.starts.slice(0, n - 2).map((_, k) => `rim-arrival-${k + 1}`));
    for (const f of part.frames) expect(asked.has(`${P}/${f.name}`), f.name).toBe(!never.has(f.name));
  }, FILE_MS);
});
