// THE SAINT'S RAY'S BEAM (game-plan/BALANCE-weapons.md l.843 to l.886, Weapon 16: "A beam that starts on the
// facing and sweeps a full circle clockwise round the rider, then rests. Eye of Dawn has two beams opposite
// each other, each turning a full circle."; l.139, its timing; game-plan/GAME-PLAN-catalogue.md l.27: "A thin
// gold-white beam that sweeps outward.", picture WE5-2; l.193, the Eye of Dawn; game-plan/SOUND.md l.324 to
// l.327, W050 to W053: "A narrow beam of light kindling", "the beam goes out").
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing
// test first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (held
// down inside a danger mark and near a drawn missile; l.1208 names "Saint's Ray" whole), l.1212 (never the
// danger colour); "Each new look goes on the list of looks that wait on my look and rides in no round before it".
// What the painter lays for the rules' boxes of the look `saints_ray` (src/sim/weapons/saints_ray.ts):
// `beam<b>@<from>` (a box from the knight along the beam, relaid every tick where the beam stands at the end
// of that tick's turn) and `tell<b>@<from>` (the beam where it will appear, in the phase `tell`: not drawn).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import measured from '../../../assets-src/fx-ray/colours.json';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { firstHit, solidCircle, solidsOf } from '../../../src/sim/contract/index';
import { checkRows, ridden, run, still, weaponFixture } from '../../sim/weapons/helper';
import { WAITS_ON_A_LOOK, installEffects, weaponLines } from '../../../src/world/effects/index';
import { RAY, RAY_COLOURS, RAY_LOOK } from '../../../src/world/effects/ray';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';
import { dangerPalette } from '../../../src/world/marks/numbers';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined; p1: number | undefined };
type Laid = { parts: Part[]; pics: string[] };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { parts: [], pics: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
      picture: (frame) => { laid.pics.push(frame); },
      ...over,
    } as WorldSink,
  };
}
const none: FrameBook = () => null;
const TURN = Math.PI * 2;
const HZ = settingNumber('sim_step_hz');
const HALF = settingNumber('w_ray_width_L') / 2;
const LENGTH = settingNumbers('w_ray_length_L')[0]!;
const LENGTH_EVOLVED = settingNumber('w_ray_length_L_evolved');
/** The ticks of the full circle, at the first rank and evolved. */
const LIFE = Math.round(settingNumbers('w_ray_sweep_s')[0]! * HZ);
const LIFE_EVOLVED = Math.round(settingNumber('w_ray_sweep_s_evolved') * HZ);
const FROM = 600;
const KNIGHT = { x: 5, y: 6 };
/**
 * The beam's box as the scene hands it (src/scenes/level/model.ts, shapeInto, `box`): x, y its middle; x2, y2
 * the middle of its far short side; size its HALF width; angle its long way; stateSince, until the rules' ticks.
 * `turned`: the ticks of its turn that are done (1 on the tick it appears: the rules list it where it stands at
 * the end of the tick's turn), from the facing `start`.
 */
const beam = (turned: number, over: Partial<WorldItem> = {}, start = 0.4, length = LENGTH, life = LIFE): WorldItem => {
  const angle = start + (TURN * turned) / life;
  const hx = (Math.cos(angle) * length) / 2, hy = (Math.sin(angle) * length) / 2;
  return {
    kind: 'shape', id: 9, x: KNIGHT.x + hx, y: KNIGHT.y + hy, x2: KNIGHT.x + 2 * hx, y2: KNIGHT.y + 2 * hy, size: HALF, size2: 0, angle: Math.atan2(hy, hx), arc: 0, facing: 1,
    look: RAY_LOOK, form: 'base', t: turned / life, value: 0, shape: 'box', stateSince: FROM, until: FROM + life - 1, state: 'live', ...over,
  } as WorldItem;
};
const line = () => {
  const l = weaponLines(none).find((x) => x.look === RAY_LOOK);
  if (!l) throw new Error('no line for the Saint\'s Ray');
  return l;
};
const lay = (it: WorldItem, now: number, over: Partial<WorldSink> = {}): Laid => { const s = sink(now, over); line().painter(it, s.sink); return s.laid; };
/** The beam `turned` ticks into its turn, drawn on that tick. */
const at = (turned: number, over: Partial<WorldItem> = {}, s: Partial<WorldSink> = {}, start = 0.4, length = LENGTH, life = LIFE): Laid => lay(beam(turned, over, start, length, life), FROM + turned - 1, s);
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const turnOf = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** The parts of the beam itself, and of the light it leaves behind it. */
// The core layers share the final axis. The separate opening strip is checked against the sweep below.
const strips = (l: Laid): Part[] => l.parts.filter(p => (p.shape === 'box' || p.shape === 'fade') && p.rot === l.parts.at(-1)?.rot);
const glows = (l: Laid): Part[] => l.parts.filter((p) => p.shape === 'sector');
/** A strip on the beam's own axis: how far from the root its two ends lie, and how far off the axis its middle. */
const along = (p: Part, it: WorldItem): { from: number; to: number; off: number } => {
  const rx = 2 * it.x - it.x2!, ry = 2 * it.y - it.y2!;
  const c = Math.cos(it.angle!), s = Math.sin(it.angle!);
  const mid = (p.x - rx) * c + (p.y - ry) * s;
  return { from: mid - Math.abs(p.sx) / 2, to: mid + Math.abs(p.sx) / 2, off: (p.y - ry) * c - (p.x - rx) * s };
};
/** Ticks into the turn after which the beam is whole (it has kindled). */
const WHOLE = Math.ceil(LIFE * RAY.kindle.ofTurn) + 1;
const KEPT = 12;
const PALETTES = ['default', 'red_green', 'blue_yellow'];

describe('the Saint\'s Ray in the weapons\' register', () => {
  it('has one line, named by the weapon\'s id of the data, for every form; the plan holds "Saint\'s Ray" down inside a danger mark and near a drawn missile (BALANCE-weapons.md l.1208, l.1210), whole: its painter says the word', () => {
    expect(weaponLines(none).filter((l) => l.look === RAY_LOOK).length).toBe(1);
    expect(RAY_LOOK).toBe('saints_ray');
    expect(DIM_IN_MARK).toContain(RAY_LOOK);
    expect(line().painter.dimInMark).toBe(true);
    expect(line().forms).toBeUndefined();
  });
  // THE LEAD'S RULE 24 of Dec 9, 2026, 1:08 PM MT: "(1) YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan:
  // looks inside your files ... do not wait for my word and do not mail me a step or a look." "(4) ... A question
  // of yours still open with me that lies inside your piece: your own pick stands, build on it." MY PICK (the
  // report's entry of Dec 9, 2026, 1:41 PM MT, (3)): the Saint's Ray leaves the list, base and evolved together,
  // with the two cures below. This test measures the beam without its packed glint (see ray-cast).
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together (one painter for every form): the game\'s register is handed the look\'s painter, and it lays what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(RAY_LOOK);
    const got = new Map<string, WorldPainter>();
    installEffects({ paint: (_pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, painter); }, frameInfo: none, ANY: '*' });
    const every = got.get(`shape|${RAY_LOOK}|*`);
    expect(every).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${RAY_LOOK}|`))).toEqual([`shape|${RAY_LOOK}|*`]);
    expect(every!.dimInMark).toBe(true);
    for (const [it, now] of [[beam(1), FROM], [beam(WHOLE), FROM + WHOLE - 1], [beam(Math.round(LIFE / 2)), FROM + Math.round(LIFE / 2) - 1], [beam(Math.round(LIFE_EVOLVED / 2), { form: 'evolved' }, 0.4, LENGTH_EVOLVED, LIFE_EVOLVED), FROM + Math.round(LIFE_EVOLVED / 2) - 1]] as [WorldItem, number][]) {
      const a = sink(now); every!(it, a.sink);
      expect(a.laid, `${it.form} ${now}`).toEqual(lay(it, now));
      expect(strips(a.laid).length, `${it.form} ${now}`).toBeGreaterThan(0);
    }
  });
  it('NO TAKE AND NO PICTURE: the beam is laid by code alone, in two colours MEASURED on the weapon\'s own icon (assets-src/fx-ray/measure.py: the box and the bytes of the item icon `saints_ray` of the items\' recipe)', () => {
    const recipe = JSON.parse(readFileSync(join(__dirname, '../../../assets-src/items/recipe.json'), 'utf8')) as { items?: { id: string; box: number[]; sha256: string; original: string }[] } | { id: string; box: number[]; sha256: string; original: string }[];
    const item = (Array.isArray(recipe) ? recipe : recipe.items!).find((i) => i.id === RAY_LOOK)!;
    expect(measured.item).toBe(RAY_LOOK);
    expect(measured.sha256).toBe(item.sha256);
    expect(measured.box).toEqual(item.box);
    expect(measured.original).toBe(`assets-src/items/${item.original}`);
    expect(RAY_COLOURS.gold).toBe(Number(measured.gold));
    expect(RAY_COLOURS.pale).toBe(Number(measured.pale));
    for (const l of [at(WHOLE), at(1), at(LIFE, { endAt: FROM + LIFE - 1, keptUntil: FROM + LIFE - 1 + KEPT })]) expect(l.pics).toEqual([]);
  });
  it('A TELL LAYS NOTHING: the beam where it will appear is not a shape on the floor before the blow (weapons.ts, notTell; LEAD-RULINGS l.377: a shape on the floor before a blow is danger\'s language)', () => {
    expect(at(1, { state: 'tell', stateSince: FROM - 9, until: FROM - 1 }).parts).toEqual([]);
  });
  it('a shape the rules do not lay for a beam lays nothing, nor a beam with no length, nor one with no width', () => {
    expect(at(WHOLE, { shape: 'circle' }).parts).toEqual([]);
    expect(at(WHOLE, { x2: KNIGHT.x, y2: KNIGHT.y, x: KNIGHT.x, y: KNIGHT.y }).parts).toEqual([]);
    expect(at(WHOLE, { size: 0 }).parts).toEqual([]);
  });
});

describe('the beam', () => {
  it('lies INSIDE THE RULES\' BOX and nowhere else: every strip on the beam\'s own axis, turned as the box, from the knight to the far end and not past either, never wider than the box that hits; the widest is as wide as it', () => {
    for (const start of [0, 0.4, 1.9, Math.PI, -2.4, -0.7]) {
      const it = beam(WHOLE, {}, start);
      const s = strips(lay(it, FROM + WHOLE - 1));
      expect(s.length, `${start}`).toBeGreaterThan(0);
      for (const p of s) {
        const a = along(p, it);
        expect(near(turnOf(p.rot - it.angle!), 0, 1e-9), `${start}`).toBe(true);
        expect(near(a.off, 0, 1e-9), `${start}`).toBe(true);
        expect(a.from, `${start}`).toBeGreaterThanOrEqual(-1e-9);
        expect(a.to, `${start}`).toBeLessThanOrEqual(LENGTH + 1e-9);
        expect(p.sy, `${start}`).toBeGreaterThan(0);
        expect(p.sy, `${start}`).toBeLessThanOrEqual(2 * HALF + 1e-9);
      }
      expect(near(Math.max(...s.map((p) => p.sy)), 2 * HALF, 1e-9), `${start}`).toBe(true);
      expect(near(Math.min(...s.map((p) => along(p, it).from)), 0, 1e-9), `${start}`).toBe(true);
      expect(near(Math.max(...s.map((p) => along(p, it).to)), LENGTH, 1e-9), `${start}`).toBe(true);
    }
  });
  it('is a gold glow as wide as the box that hits under a thin pale core ("A thin gold-white beam", catalogue l.27): every layer of one width runs unbroken from the knight to the tip, rising out of nothing at the knight (he is not painted over) and falling to nothing at the tip; the core is laid last and is the thinnest and the strongest', () => {
    const it = beam(WHOLE);
    const s = strips(lay(it, FROM + WHOLE - 1));
    const widths = [...new Set(s.map((p) => p.sy))].sort((a, b) => b - a);
    expect(widths.length).toBe(RAY.glow.length + 1);
    widths.forEach((w, i) => {
      const layer = s.filter((p) => p.sy === w).sort((a, b) => along(a, it).from - along(b, it).from);
      const pick = i < RAY.glow.length ? RAY.glow[i]! : RAY.core;
      expect(near(w, 2 * HALF * pick.wide), `layer ${i}`).toBe(true);
      expect(layer.map((p) => p.shape), `layer ${i}`).toEqual(['fade', 'box', 'fade']);
      // rising from the knight: the fall turned about; the body whole; falling to the tip
      expect(layer[0]!.sx, `layer ${i}`).toBeLessThan(0);
      expect(layer[2]!.sx, `layer ${i}`).toBeGreaterThan(0);
      const ends = layer.map((p) => along(p, it));
      expect(near(ends[0]!.from, 0), `layer ${i}`).toBe(true);
      expect(near(ends[0]!.to, LENGTH * RAY.root), `layer ${i}`).toBe(true);
      expect(near(ends[1]!.from, ends[0]!.to), `layer ${i}`).toBe(true);
      expect(near(ends[2]!.from, ends[1]!.to), `layer ${i}`).toBe(true);
      expect(near(ends[2]!.from, LENGTH * (1 - RAY.tip)), `layer ${i}`).toBe(true);
      expect(near(ends[2]!.to, LENGTH), `layer ${i}`).toBe(true);
      for (const p of layer) {
        expect(p.colour, `layer ${i}`).toBe(i < RAY.glow.length ? RAY_COLOURS.gold : RAY_COLOURS.pale);
        expect(near(p.alpha, pick.alpha), `layer ${i}`).toBe(true);
      }
    });
    const last = s.slice(-3);
    for (const p of last) expect(p.colour).toBe(RAY_COLOURS.pale);
    expect(RAY.core.wide).toBeLessThan(Math.min(...RAY.glow.map((g) => g.wide)));
    expect(RAY.core.alpha).toBeGreaterThan(Math.max(...RAY.glow.map((g) => g.alpha)));
    expect(Math.max(...RAY.glow.map((g) => g.wide))).toBe(1);
  });
  // MY FAULT 5 OF REV 1 (the report, Dec 9, 2026, 7:03 AM MT; seen on the stills of the game): "the outer gold
  // band is faint: the eye reads the beam about half as wide as the box that hits, so a foe can be hit beside the
  // beam it sees."
  it('WHAT IS SEEN IS WHAT HITS: out at the box\'s own edge, where the widest layer lies alone, the beam is laid no fainter than the plan\'s most of a ground look (weapon_ground_alpha_max, BALANCE-weapons.md l.1211: the strongest a smoke, a pool or a ring may ever be), so its whole width stands out of whatever lies on the ground under it; and from there every layer inward is stronger', () => {
    const most = settingNumber('weapon_ground_alpha_max');
    const it = beam(WHOLE);
    const s = strips(lay(it, FROM + WHOLE - 1));
    const widest = Math.max(...s.map((p) => p.sy));
    expect(near(widest, 2 * HALF)).toBe(true);
    const edge = s.filter((p) => p.sy === widest && p.shape === 'box');
    expect(edge.length).toBe(1);
    expect(edge[0]!.alpha).toBeGreaterThanOrEqual(most);
    const bodies = s.filter((p) => p.shape === 'box').sort((a, b) => b.sy - a.sy);
    for (let i = 1; i < bodies.length; i++) expect(bodies[i]!.alpha, `layer ${i}`).toBeGreaterThan(bodies[i - 1]!.alpha);
  });
  it('grows with Area as its box does (BALANCE-weapons.md l.859: "Area scales it and the length"): a wider, longer box, a wider, longer beam, by the same shares', () => {
    const it = beam(WHOLE, { size: HALF * 1.5 }, 0.4, LENGTH * 1.3);
    const s = strips(lay(it, FROM + WHOLE - 1));
    expect(near(Math.max(...s.map((p) => p.sy)), 2 * HALF * 1.5)).toBe(true);
    expect(near(Math.max(...s.map((p) => along(p, it).to)), LENGTH * 1.3)).toBe(true);
    expect(near(Math.min(...s.map((p) => p.sy)), 2 * HALF * 1.5 * RAY.core.wide)).toBe(true);
  });
  it('kindles the core without hiding hits on the outer edge of the first tick', () => {
    let wide = 0, strong = 0;
    for (let t = 1; t <= WHOLE + 4; t++) {
      const s = strips(at(t));
      const w = Math.max(...s.map((p) => p.sy)), a = Math.max(...s.map((p) => p.alpha));
      expect(w, `tick ${t}`).toBeGreaterThanOrEqual(wide - 1e-9);
      expect(a, `tick ${t}`).toBeGreaterThanOrEqual(strong - 1e-9);
      wide = w; strong = a;
    }
    const first = strips(at(1));
    expect(Math.max(...first.map((p) => p.sy))).toBeCloseTo(2 * HALF);
    expect(Math.max(...first.map((p) => p.alpha))).toBeLessThan(RAY.core.alpha);
    expect(near(wide, 2 * HALF)).toBe(true);
    expect(near(strong, RAY.core.alpha)).toBe(true);
    // and whole for the rest of its circle
    for (const t of [WHOLE, Math.round(LIFE / 2), LIFE]) expect(near(Math.max(...strips(at(t)).map((p) => p.sy)), 2 * HALF), `tick ${t}`).toBe(true);
  });
  it('includes the last contact tick, but not the retained box after a sweep or early cancellation', () => {
    const endAt = FROM + LIFE - 1;
    expect(lay(beam(LIFE), endAt + .9).parts.length).toBeGreaterThan(0);
    expect(lay(beam(LIFE), endAt + 1).parts).toEqual([]);
    expect(lay(beam(WHOLE, { endAt: FROM + WHOLE, keptUntil: endAt }), FROM + WHOLE + 1).parts).toEqual([]);
  });
});

describe('one live sweep through a wall on LA6.3', () => {
  const rows = checkRows(RAY_LOOK);
  for (const row of [rows[0]!, rows.find(r => r.form === 'evolved')!]) it(row.form, () => {
    const fx = weaponFixture(RAY_LOOK, row.rank, row.form, { start: { level: 'LA6.3' } });
    const { state } = fx;
    const live = () => state.shapes.filter(sh => sh.weapon === RAY_LOOK && sh.phase === 'live');
    ridden(fx, 1, 0);
    for (let i = 0; i < HZ && !live().length; i++) run(fx, 1);
    expect(live()).toHaveLength(row.form === 'evolved' ? 2 : 1);
    const root = state.rider.pos;
    root.x += .35;
    root.y -= .25;
    ridden(fx, 0, -1);
    const reach = row.form === 'evolved' ? LENGTH_EVOLVED : LENGTH;
    const life = row.form === 'evolved' ? LIFE_EVOLVED : LIFE;
    const step = TURN / life;
    const targets = live().map((_, i) => {
      const aim = step + i*Math.PI;
      const c = Math.cos(aim), s = Math.sin(aim);
      fx.modules.field.raise!(state, fx.ctx, { shape: solidCircle(root.x + 2*c, root.y + 2*s, .4),
        until: state.clock.tick + 10, owner: 'enemies', stopsShots: true });
      // Along the outside edge of the opening strip, not the final box.
      const target = still(fx, (reach - .1)*c + .9*HALF*s, (reach - .1)*s - .9*HALF*c);
      target.hurtRadius = .01;
      const beyond = still(fx, (reach + .2)*c, (reach + .2)*s);
      beyond.hurtRadius = .01;
      return { target, beyond };
    });
    run(fx, 1);
    expect(live()).toHaveLength(targets.length);
    live().forEach((sh, i) => {
      const { target, beyond } = targets[i]!;
      expect(firstHit(solidsOf(state), root.x, root.y, target.pos.x, target.pos.y)).not.toBeNull();
      expect(fx.hits.some(h => h.enemyId === target.id)).toBe(true);
      expect(fx.hits.some(h => h.enemyId === beyond.id)).toBe(false);
      const box = sh.shape;
      if (box.kind !== 'box') throw new Error('missing live beam');
      const it = beam(2, { form: row.form, x: box.x, y: box.y, x2: box.x + box.hx, y2: box.y + box.hy,
        angle: Math.atan2(box.hy, box.hx), size: box.w, stateSince: sh.from, until: sh.until });
      const laid = lay(it, state.clock.tick - 1);
      const [arc] = glows(laid);
      expect(glows(laid)).toHaveLength(1);
      expect(arc!.x).toBeCloseTo(root.x);
      expect(arc!.y).toBeCloseTo(root.y);
      expect(arc!.sx).toBeCloseTo(reach);
      expect(2*arc!.p0!).toBeCloseTo(step);
      const start = step + i*Math.PI;
      expect(turnOf(arc!.rot - arc!.p0! - start)).toBeCloseTo(0);
      expect(turnOf(arc!.rot + arc!.p0! - it.angle)).toBeCloseTo(0);
      const back = laid.parts.find(p => p.shape === 'box' && p.rot !== it.angle)!;
      expect(turnOf(back.rot - start)).toBeCloseTo(0);
      expect(back.sy).toBeCloseTo(2*HALF);
      expect(back.sx).toBeCloseTo(reach);
      expect(back.x - Math.cos(start)*reach/2).toBeCloseTo(root.x);
      expect(back.y - Math.sin(start)*reach/2).toBeCloseTo(root.y);
    });
  });
});

describe('the Eye of Dawn (BALANCE-weapons.md l.847, l.869: "two beams opposite each other, each turning a full circle")', () => {
  it('each of the rules\' two boxes is laid as a beam of its own, the same beam turned half a circle about the knight: part for part the same widths, lengths and strengths', () => {
    const a = beam(WHOLE + 3, { form: 'evolved' }, 0.4, LENGTH_EVOLVED, LIFE_EVOLVED);
    const b = beam(WHOLE + 3, { form: 'evolved', id: 10 }, 0.4 + Math.PI, LENGTH_EVOLVED, LIFE_EVOLVED);
    const la = lay(a, FROM + WHOLE + 2), lb = lay(b, FROM + WHOLE + 2);
    expect(la.parts.length).toBeGreaterThan(0);
    expect(lb.parts.length).toBe(la.parts.length);
    la.parts.forEach((p, i) => {
      const q = lb.parts[i]!;
      expect([q.shape, q.colour], `${i}`).toEqual([p.shape, p.colour]);
      expect(near(q.sx, p.sx) && near(q.sy, p.sy) && near(q.alpha, p.alpha), `${i}`).toBe(true);
      expect(near(Math.abs(turnOf(q.rot - p.rot)), Math.PI, 1e-9), `${i}`).toBe(true);
      // mirrored through the knight
      expect(near(q.x - KNIGHT.x, -(p.x - KNIGHT.x), 1e-9) && near(q.y - KNIGHT.y, -(p.y - KNIGHT.y), 1e-9), `${i}`).toBe(true);
    });
    expect(near(Math.max(...strips(la).map((p) => along(p, a).to)), LENGTH_EVOLVED)).toBe(true);
  });
});

describe('the rules every look of a weapon holds', () => {
  const every: [string, WorldItem, number][] = [
    ['the first tick', beam(1), FROM],
    ['whole', beam(WHOLE, {}, 1.9), FROM + WHOLE - 1],
    ['half round', beam(Math.round(LIFE / 2), {}, -2.4), FROM + Math.round(LIFE / 2) - 1],
    ['evolved', beam(WHOLE + 5, { form: 'evolved' }, Math.PI, LENGTH_EVOLVED, LIFE_EVOLVED), FROM + WHOLE + 4],
    ['last contact', beam(LIFE), FROM + LIFE - 1],
  ];
  it('NEVER THE DANGER COLOUR (BALANCE-weapons.md l.1212): every part is laid in the icon\'s gold or its pale, neither a colour of any of the three danger palettes; the gold is a yellow and no red (its green over half its red, where no red of a palette holds four tenths)', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      expect(l.parts.length, what).toBeGreaterThan(0);
      for (const p of l.parts) {
        expect(danger, what).not.toContain(p.colour);
        expect([RAY_COLOURS.gold, RAY_COLOURS.pale], what).toContain(p.colour);
      }
    }
    const share = (c: number): number => ((c >> 8) & 255) / ((c >> 16) & 255);
    expect(share(RAY_COLOURS.gold)).toBeGreaterThan(0.5);
    for (const name of PALETTES) { const p = dangerPalette(name); for (const c of [p.core, p.fill]) if (((c >> 16) & 255) > (c & 255)) expect(share(c), name).toBeLessThan(0.4); }
    // the pale is all but white: every channel high
    for (const sh of [16, 8, 0]) expect((RAY_COLOURS.pale >> sh) & 255).toBeGreaterThan(200);
  });
  it('answers to the player\'s Effect brightness (l.1209): the beam is light and nothing else, every part of it at the setting\'s share', () => {
    for (const [what, it, now] of every) {
      const whole = lay(it, now, { brightnessPct: 100 }), half = lay(it, now, { brightnessPct: 50 });
      expect(whole.parts.length, what).toBeGreaterThan(0);
      expect(half.parts.length, what).toBe(whole.parts.length);
      half.parts.forEach((p, i) => {
        const w = whole.parts[i]!;
        expect(near(p.alpha, w.alpha / 2, 1e-9), `${what} ${i}`).toBe(true);
        expect([p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour], `${what} ${i}`).toEqual([w.shape, w.x, w.y, w.sx, w.sy, w.rot, w.colour]);
      });
    }
  });
  it('lays NO ADDED LIGHT and nothing that flashes: under the player\'s Flashing reduced and off it lays what it lays under on (GAME-PLAN-settings.md l.36; the lead, Dec 6, 2026: the light is not laid, the paint stays; this is all paint)', () => {
    for (const [what, it, now] of every) {
      const on = lay(it, now, { flashing: 'on' } as Partial<WorldSink>);
      for (const word of ['reduced', 'off']) expect(lay(it, now, { flashing: word } as Partial<WorldSink>), `${what} ${word}`).toEqual(on);
      expect(on.pics, what).toEqual([]);
    }
  });
  it('reads the item and the sink and nothing else: the same item into the same picture lays the same, twice over; and no part is laid at a strength over the whole or under nothing', () => {
    for (const [what, it, now] of every) {
      const a = lay(it, now), b = lay(it, now);
      expect(a.parts.length, what).toBeGreaterThan(0);
      expect(a, what).toEqual(b);
      for (const p of a.parts) {
        expect(p.alpha, what).toBeGreaterThan(0);
        expect(p.alpha, what).toBeLessThanOrEqual(1);
      }
    }
  });
});
