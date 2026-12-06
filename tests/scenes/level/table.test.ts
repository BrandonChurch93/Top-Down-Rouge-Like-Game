import { describe, expect, it } from 'vitest';
import { catalogue, proseNumber } from '../../../src/data/index';
import { PHASE_1_BODIES, demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SHAPE_REACH, CHEST_SOURCES, DAMAGE_CLASSES, ENEMY_FORMS, FLAG, FORMS_WITH_HEALTH, HAZARD_SHAPES, ITEM_KINDS, WARNING_ENTRY, WARNING_NEUTRAL, WARNING_SOLID, MOUNT_HALF_LENGTH_L, PICKUP_LOOKS, PLAIN_FORMS, PROP_LOOKS, RING_LOOKS, RING_REVIVE, STATUS_MARKS, blankItem, bodyLook, gemLook, gemTiers, hazardLook, numberColours } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR, GROUND_TILE_L } from '../../../src/scenes/level/standin-style';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { DRAW_TABLE, DYNAMIC_SHAPES, LOOKS, STATIC_SHAPES, rowOf } from '../../../src/scenes/level/table';
import type { ShapeName } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

const SHAPES = new Set<ShapeName>([...STATIC_SHAPES, ...DYNAMIC_SHAPES]);

function partsOf(it: DrawItem): Part[] {
  const rec = recorder();
  rowOf(it.kind).parts(it, rec.sink);
  return rec.parts;
}

function item(kind: ItemKind, more: Partial<DrawItem>): DrawItem {
  return { ...blankItem(), kind, size: 1, ...more };
}

function sound(parts: Part[], what: string): void {
  expect(parts.length, `${what} draws at least one part`).toBeGreaterThan(0);
  for (const p of parts) {
    expect(SHAPES.has(p.shape), `${what}: the shape "${p.shape}" is one the view can lay`).toBe(true);
    for (const v of [p.x, p.y, p.sx, p.sy, p.rot, p.alpha, p.p0, p.p1]) expect(Number.isFinite(v), `${what}: every number of a part is finite`).toBe(true);
    expect(Number.isInteger(p.colour) && p.colour >= 0 && p.colour <= 0xffffff, `${what}: a colour is 24 bits`).toBe(true);
    expect(p.alpha).toBeGreaterThanOrEqual(0);
    expect(p.alpha).toBeLessThanOrEqual(1);
  }
}

/** A part list with the item's own place taken out, written one way: two lists that differ are two pictures. */
function picture(parts: Part[], it: DrawItem): string {
  return parts.map((p) => [p.shape, (p.x - it.x).toFixed(4), (p.y - it.y).toFixed(4), p.sx.toFixed(4), p.sy.toFixed(4), p.rot.toFixed(4), p.colour, p.alpha.toFixed(3), p.p0.toFixed(4), p.p1.toFixed(4)].join(',')).join(';');
}

/** The farthest any part of a list reaches from a place: a measure of how large the picture is. */
function reach(parts: Part[], x: number, y: number): number {
  let far = 0;
  for (const p of parts) far = Math.max(far, Math.hypot(p.x - x, p.y - y) + Math.max(Math.abs(p.sx), Math.abs(p.sy)));
  return far;
}

/**
 * A long made-up run in one test (measured over 200 ms alone): the machine's time for it, under a loaded whole run
 * too (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own). No number of the game.
 */
const HEAVY_TEST_MS = 60_000;

describe('the draw table of a level\'s scene', () => {
  it('has one row for each kind, and a kind it lacks throws by name', () => {
    expect(Object.keys(DRAW_TABLE).sort()).toEqual([...ITEM_KINDS].sort());
    for (const kind of ITEM_KINDS) expect(typeof rowOf(kind).parts).toBe('function');
    expect(() => rowOf('no_such_kind')).toThrow(/no_such_kind/);
    expect(() => rowOf('')).toThrow(/no row/);
  });

  it('names for each row stand-ins of the list, and every stand-in of the list has a row', () => {
    const ids = new Set(STAND_INS.map((s) => s.id));
    const used = new Set<string>();
    for (const kind of ITEM_KINDS) {
      // The swing has no stand-in (swing.test.ts), nor the ring's wall as a kind of its own (arena-wall.test.ts:
      // the stand-in's wall is the row arena's line): every other row names one.
      expect(rowOf(kind).standIns.length > 0, kind).toBe(kind !== 'swing' && kind !== 'arenaWall');
      for (const id of rowOf(kind).standIns) {
        expect(ids.has(id), `the row ${kind} names the stand-in ${id}`).toBe(true);
        used.add(id);
      }
    }
    expect(used).toEqual(ids);
  });

  it('draws every item of the demo state in each window of Phase 1, with shapes the view has', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      model.tick(dev.state, [...dev.events, ...dev.late]);
      for (const alpha of [0, 0.5, 1]) {
        for (const it of copy(model.list(dev.state, alpha))) {
          // A mark at the very end of its life has faded to nothing; all else draws.
          if (it.t >= 1 && ['trace', 'spark', 'burst', 'ring', 'number'].includes(it.kind)) continue;
          // The swing, the ring's wall as a kind of its own and a revive's item over the knight have no stand-in
          // (swing.test.ts, arena-wall.test.ts, revive-floor.test.ts).
          if (it.kind === 'swing' || it.kind === 'arenaWall' || (it.kind === 'ring' && it.look === RING_REVIVE)) {
            expect(partsOf(it), `${it.kind} ${it.look}`).toEqual([]);
            continue;
          }
          // A weapon's shape listed once more as its reach on the ground has no stand-in (table.ts, weaponShape,
          // its PICK; sword-reach-ground.test.ts holds the listing).
          if (it.kind === 'shape' && it.state === SHAPE_REACH) {
            expect(partsOf(it), `${it.kind} ${it.look} reach`).toEqual([]);
            continue;
          }
          // A mark's second item, its pale line, lays nothing where its maker's box cannot be asked (R123:
          // src/contracts/world.ts, laidBox "Absent") nor where the stand-in has no part for that edge
          // (table.ts, hazardLine, its PICK); mark-line.test.ts holds what it lays and where. Here: what it
          // lays is sound.
          if (it.line === true) {
            const line = partsOf(it);
            if (it.maker !== undefined) expect(line, `${it.kind} ${it.id} line`).toEqual([]);
            else if (line.length > 0) sound(line, `${it.kind} ${it.id} (${it.look}) line in ${name}`);
            continue;
          }
          sound(partsOf(it), `${it.kind} ${it.id} (${it.look}) in ${name}`);
        }
      }
    }
  }, HEAVY_TEST_MS);

  it('has a look for every body of the bestiary in the data, and throws by name on one it has not', () => {
    let bodies = 0;
    for (const [groupName, group] of Object.entries(catalogue)) {
      if (!groupName.startsWith('Bestiary / LA')) continue;
      for (const id of group.order) {
        bodies++;
        const look = bodyLook(id);
        expect(look.id).toBe(id);
        expect(LOOKS.silhouettes).toContain(look.silhouette);
        // The same body by its shown name.
        const shownName = group.items[id]!['Shown name']?.raw;
        if (shownName) expect(bodyLook(shownName).silhouette).toBe(look.silhouette);
        for (const form of ENEMY_FORMS) sound(partsOf(item('enemy', { look: id, form, value: 0.5 })), `${id} as ${form}`);
      }
    }
    expect(bodies).toBeGreaterThan(0);
    expect(() => bodyLook('enemy_la1_no_such_body')).toThrow(/enemy_la1_no_such_body/);
    expect(() => partsOf(item('enemy', { look: 'enemy_la1_no_such_body', form: 'regular' }))).toThrow(/enemy_la1_no_such_body/);
    expect(() => partsOf(item('enemy', { look: PHASE_1_BODIES[0].body, form: 'no_such_form' }))).toThrow(/no_such_form/);
  }, HEAVY_TEST_MS);

  it('draws the seven bodies of Phase 1 as seven different pictures, each form with its own mark', () => {
    const pictures = PHASE_1_BODIES.map((b) => {
      const it = item('enemy', { look: b.body, form: b.form, value: 1 });
      return picture(partsOf(it), it);
    });
    expect(new Set(pictures).size).toBe(PHASE_1_BODIES.length);
    // The four bodies of their own shape differ by more than a mark: as regular bodies they are four pictures.
    const own = [...new Set(PHASE_1_BODIES.map((b) => b.body))];
    const plain = own.map((body) => bodyLook(body).silhouette);
    expect(new Set(plain).size).toBeGreaterThanOrEqual(own.length - 1);
    // Every form is its own picture on one body, and a form with a health mark shows the share left.
    const body = PHASE_1_BODIES[0].body;
    const byForm = ENEMY_FORMS.map((form) => picture(partsOf(item('enemy', { look: body, form, value: 1 })), blankItem()));
    // A child and a boss's part are drawn as the regular body, with no mark of a form (PLAIN_FORMS).
    expect(new Set(byForm).size).toBe(ENEMY_FORMS.length - PLAIN_FORMS.length + 1);
    for (const form of PLAIN_FORMS) expect(byForm[ENEMY_FORMS.indexOf(form)]).toBe(byForm[ENEMY_FORMS.indexOf(PLAIN_FORMS[0]!)]);
    for (const form of FORMS_WITH_HEALTH) {
      // The health mark's own row (R38): the share left changes its picture, and nothing of the body's.
      const full = picture(partsOf(item('health', { look: body, form, value: 1 })), blankItem());
      const half = picture(partsOf(item('health', { look: body, form, value: 0.5 })), blankItem());
      expect(half).not.toBe(full);
      expect(picture(partsOf(item('enemy', { look: body, form, value: 0.5 })), blankItem())).toBe(picture(partsOf(item('enemy', { look: body, form, value: 1 })), blankItem()));
    }
    // The states of a body each change its picture.
    const base = picture(partsOf(item('enemy', { look: body, form: 'regular' })), blankItem());
    for (const flag of [FLAG.flash, FLAG.untargetable]) {
      expect(picture(partsOf(item('enemy', { look: body, form: 'regular', flags: flag })), blankItem())).not.toBe(base);
    }
    // The status marks are no part of the body's row (R62): each is an item of its own, a picture a look.
    const marks = new Set<string>();
    for (const m of STATUS_MARKS) {
      expect(picture(partsOf(item('enemy', { look: body, form: 'regular', flags: m.flag })), blankItem())).toBe(base);
      const parts = partsOf(item('status', { look: m.look, flags: m.flag }));
      expect(parts.length, m.look).toBeGreaterThan(0);
      marks.add(picture(parts, blankItem()));
    }
    expect(marks.size).toBe(STATUS_MARKS.length);
    const boss = PHASE_1_BODIES.find((b) => b.form === 'boss')!;
    expect(picture(partsOf(item('enemy', { look: boss.body, form: 'boss', flags: FLAG.open })), blankItem()))
      .not.toBe(picture(partsOf(item('enemy', { look: boss.body, form: 'boss' })), blankItem()));
  });

  it('sizes every picture by the size the state gives: twice the size is twice the picture', () => {
    const cases: DrawItem[] = [
      ...PHASE_1_BODIES.map((b) => item('enemy', { look: b.body, form: b.form, value: 0.5 })),
      item('rider', { size2: 1 }),
      item('health', { look: PHASE_1_BODIES[0].body, form: FORMS_WITH_HEALTH[0], value: 0.5 }),
      item('hazard', { look: hazardLook('circle', 'Hit'), form: 'live', t: 1 }),
      item('hazard', { look: hazardLook('ring', 'Heavy'), form: 'tell', t: 0.5, size2: 0.5 }),
      item('hazard', { look: hazardLook('sector', 'Graze'), form: 'tell', t: 0.5, size2: 0.25, arc: 0.5, angle: 1 }),
      item('gem', { look: gemLook(0) }),
      item('chest', { form: CHEST_SOURCES[0] }),
      item('prop', { look: PROP_LOOKS[0] }),
      item('burst', { t: 0.5 }),
    ];
    for (const it of cases) {
      const one = reach(partsOf(it), 0, 0);
      const two = reach(partsOf({ ...it, size: it.size * 2, size2: it.size2 * 2 }), 0, 0);
      expect(two, `${it.kind} ${it.look}`).toBeCloseTo(one * 2, 9);
    }
    // A boss's ring: its wall is at the ring's own radius and its band reaches the plan's width outside it,
    // whatever the ring's size (game-plan/BALANCE-feel.md l.132).
    for (const size of [1, 2]) {
      const ring = partsOf(item('arena', { flags: FLAG.set, form: 'fight', t: 1, size }));
      expect(reach(ring, 0, 0)).toBeCloseTo(size + proseNumber('boss_arena_band_L'), 9);
      expect(ring.some((p) => p.shape === 'arena' && p.sx === size)).toBe(true);
    }
    // A circle's strike is a disc of the hazard's own radius, at its own place.
    const strike = partsOf(item('hazard', { look: hazardLook('circle', 'Hit'), form: 'live', t: 1, x: 3, y: -2, size: 1.5 }));
    expect(strike.some((p) => p.shape === 'discBig' && p.x === 3 && p.y === -2 && p.sx === 1.5 && p.sy === 1.5)).toBe(true);
    // A capsule's strike runs from one end to the other at its own width.
    const lane = partsOf(item('hazard', { look: hazardLook('capsule', 'Hit'), form: 'live', t: 1, x: 0, y: 0, x2: 4, y2: 0, size: 0.5 }));
    expect(lane.some((p) => p.shape === 'box' && p.x === 2 && p.sx === 4 && p.sy === 1)).toBe(true);
    expect(lane.filter((p) => p.shape === 'half').map((p) => p.x).sort()).toEqual([0, 4]);
    // A sector keeps its direction and its half angle, in radians, and its inner share.
    const cone = partsOf(item('hazard', { look: hazardLook('sector', 'Hit'), form: 'live', t: 1, size: 2, size2: 0.5, angle: 1.25, arc: 0.75 }));
    expect(cone.some((p) => p.shape === 'sector' && p.rot === 1.25 && p.p0 === 0.75 && p.p1 === 0.25 && p.sx === 2)).toBe(true);
  });

  it('draws each hazard shape in each damage class as a tell and as a strike, the two apart', () => {
    for (const shape of HAZARD_SHAPES) {
      const seen = new Set<string>();
      for (const cls of DAMAGE_CLASSES) {
        const base = { look: hazardLook(shape, cls), x2: 2, y2: 1, size2: 0.4, arc: 0.6 };
        const tell = item('hazard', { ...base, form: 'tell', t: 0.5 });
        const live = item('hazard', { ...base, form: 'live', t: 1 });
        sound(partsOf(tell), `${shape} ${cls} tell`);
        sound(partsOf(live), `${shape} ${cls} strike`);
        const a = picture(partsOf(tell), tell);
        const b = picture(partsOf(live), live);
        expect(a).not.toBe(b);
        // The tell grows as it runs.
        expect(picture(partsOf({ ...tell, t: 0.9 }), tell)).not.toBe(a);
        seen.add(a).add(b);
      }
      expect(seen.size).toBe(DAMAGE_CLASSES.length * 2);
    }
    expect(LOOKS.hazards.length).toBe(HAZARD_SHAPES.length * DAMAGE_CLASSES.length);
    expect(() => hazardLook('no_such_shape', 'Hit')).toThrow(/no_such_shape/);
    expect(() => hazardLook('circle', 'NoSuchClass')).toThrow(/NoSuchClass/);
    expect(() => partsOf(item('hazard', { look: 'blob.Hit', form: 'live' }))).toThrow(/blob\.Hit/);
  });

  it('draws the warning of an event in each shape as a notice: its own colour, never a hurt\'s, a ring with its gap open', () => {
    const hurts = new Set<number>([...Object.values(COLOUR.tell), ...Object.values(COLOUR.strike)]);
    const pictures = new Set<string>();
    for (const shape of LOOKS.warnings) {
      // A solid's mark and a neutral's say their geometry in `shape` (kinds.ts, WARNING_SOLID, WARNING_NEUTRAL; neutral-hazard.test.ts has their drawing).
      const it = item('warning', { look: shape, form: 'tell', t: 0.5, x2: 6, y2: 2, size2: 0.8, arc: 0.3, angle: 1, ...(shape === WARNING_SOLID || shape === WARNING_NEUTRAL ? { shape: HAZARD_SHAPES[0] } : {}) });
      const parts = partsOf(it);
      sound(parts, `the warning ${shape}`);
      for (const p of parts) expect(hurts.has(p.colour), `the warning ${shape} is in no colour of a hurt`).toBe(false);
      pictures.add(picture(parts, it));
    }
    // An entry mark of a boss's call is drawn as a circle's warning is (R27: the word is for a painter), and
    // the stand-in draws a neutral's mark as it draws a solid's (kinds.ts, WARNING_NEUTRAL): two pairs of twins.
    const twins = [WARNING_ENTRY, WARNING_NEUTRAL];
    expect(pictures.size).toBe(LOOKS.warnings.length - twins.length);
    expect(LOOKS.warnings).toEqual([...HAZARD_SHAPES, WARNING_ENTRY, WARNING_SOLID, WARNING_NEUTRAL]);
    // The ring less its gap: one arc that faces away from the gap and stops at the gap's two sides.
    const gapDir = 1;
    const gapHalf = 0.3;
    const open = partsOf(item('warning', { look: 'ring', form: 'tell', t: 0.5, size: 5, size2: 4, angle: gapDir, arc: gapHalf }));
    expect(open.map((p) => p.shape)).toEqual(['sector']);
    expect(open[0]!.rot).toBeCloseTo(gapDir + Math.PI);
    expect(open[0]!.p0).toBeCloseTo(Math.PI - gapHalf);
    expect(open[0]!.p1).toBeCloseTo(4 / 5);
    expect(partsOf(item('warning', { look: 'ring', form: 'tell', t: 0.5, size: 5, size2: 4 })).map((p) => p.shape)).toEqual(['annulus']);
    // A lane's chevrons point the way it runs.
    const lane = partsOf(item('warning', { look: 'capsule', form: 'tell', t: 0.5, x: 0, y: 0, x2: 0, y2: 8, size: 1 }));
    const chevrons = lane.filter((p) => p.shape === 'tri');
    expect(chevrons.length).toBeGreaterThan(0);
    for (const p of chevrons) expect(p.rot).toBeCloseTo(Math.PI / 2);
    expect(() => partsOf(item('warning', { look: 'no_such_look' }))).toThrow(/no_such_look/);
  });

  it('draws the mount one L from rump to muzzle, and every body\'s mass on a dark rim laid before it', () => {
    for (const facing of [1, -1] as const) {
      const it = item('rider', { size: 0.3, size2: MOUNT_HALF_LENGTH_L, facing, x: 2, y: 1 });
      const horse = partsOf(it).filter((p) => p.colour === COLOUR.horse && p.shape === 'disc');
      const rump = Math.min(...horse.map((p) => p.x - Math.abs(p.sx)));
      const muzzle = Math.max(...horse.map((p) => p.x + Math.abs(p.sx)));
      expect(muzzle - rump).toBeCloseTo(2 * MOUNT_HALF_LENGTH_L);
      expect((muzzle + rump) / 2).toBeCloseTo(it.x);
      expect(partsOf(it).some((p) => p.colour === COLOUR.riderMark)).toBe(true);
    }
    for (const { body } of PHASE_1_BODIES) {
      const look = bodyLook(body);
      const parts = partsOf(item('enemy', { look: look.id, form: 'regular', size: 0.5 }));
      const rimAt = parts.findIndex((p) => p.colour === COLOUR.rim);
      const massAt = parts.findIndex((p) => p.colour === look.colour && p.shape === 'disc');
      expect(rimAt, `${body} has a rim`).toBeGreaterThanOrEqual(0);
      expect(rimAt, `${body}: the rim lies under the mass`).toBeLessThan(massAt);
    }
  });

  it('draws every gem tier, every gold look, every pickup, chest, prop and ring, each its own picture', () => {
    const groups: [string, DrawItem[]][] = [
      ['gem', Array.from({ length: gemTiers() }, (_, tier) => item('gem', { look: gemLook(tier) }))],
      ['coin', (['coin', 'pouch', 'purse'] as const).map((look) => item('coin', { look }))],
      ['pickup', PICKUP_LOOKS.map((look) => item('pickup', { look }))],
      ['chest', [...CHEST_SOURCES.map((form) => item('chest', { form })), item('chest', { form: CHEST_SOURCES[0], flags: FLAG.set })]],
      ['prop', PROP_LOOKS.map((look) => item('prop', { look }))],
      // A revive's stand-in is its floor item's (revive-floor.test.ts): the item over the knight lays nothing.
      ['ring', RING_LOOKS.filter((look) => look !== RING_REVIVE).map((look) => item('ring', { look, t: 0.5 }))],
    ];
    for (const [name, items] of groups) {
      const pictures = items.map((it) => {
        sound(partsOf(it), `${name} ${it.look}${it.form}`);
        return picture(partsOf(it), it);
      });
      expect(new Set(pictures).size, name).toBe(items.length);
    }
    expect(() => gemLook(gemTiers())).toThrow(/tier/);
    expect(() => gemLook(-1)).toThrow(/tier/);
    for (const kind of ['coin', 'pickup', 'prop', 'ring', 'gem'] as const) expect(() => partsOf(item(kind, { look: 'no_such_look' }))).toThrow(/no_such_look/);
    expect(() => partsOf(item('chest', { form: 'no_such_source' }))).toThrow(/no_such_source/);
  });

  it('draws a damage number as digit shapes of strokes: one for each digit, in order, with no typeface', () => {
    const it = item('number', { value: 1234567890, t: 0.2 });
    const parts = partsOf(it);
    // Each digit twice: its dark edge, then itself.
    const digits = parts.filter((_, i) => i % 2 === 1);
    expect(digits.map((p) => p.shape).sort((a, b) => digits.find((p) => p.shape === a)!.x - digits.find((p) => p.shape === b)!.x))
      .toEqual(['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd0']);
    expect(partsOf(item('number', { value: 7 })).map((p) => p.shape)).toEqual(['d7', 'd7']);
    expect(partsOf(item('number', { value: 0 })).map((p) => p.shape)).toEqual(['d0', 'd0']);
    // A big hit is larger and in the gold of the HUD's gold numerals; the others in the light of its small words.
    const plain = partsOf(item('number', { value: 7 }))[1]!;
    const big = partsOf(item('number', { value: 7, flags: FLAG.big }))[1]!;
    expect(big.sy).toBeGreaterThan(plain.sy);
    expect(big.colour).toBe(numberColours().big);
    expect(plain.colour).toBe(numberColours().plain);
    expect(big.colour).not.toBe(plain.colour);
    // A crit that is no big hit's flag changes nothing: the flag `big` alone says it.
    expect(partsOf(item('number', { value: 7, flags: FLAG.crit }))[1]).toEqual(plain);
  });

  it('lays a ground that covers the whole view in every window, with a pattern fixed to the world', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const { w, h } = dev.state.view;
      const groundAt = (x: number, y: number): Part[] => partsOf(item('ground', { x, y, x2: w, y2: h, size: 0 }));
      const here = groundAt(0, 0);
      const field = here[0]!;
      expect(field.shape).toBe('box');
      expect(field.alpha).toBe(1);
      expect(field.sx).toBeGreaterThanOrEqual(w);
      expect(field.sy).toBeGreaterThanOrEqual(h);
      // The camera a little on: the field goes with it, the pattern stays where it was on the ground.
      const dx = GROUND_TILE_L * 0.3;
      const there = groundAt(dx, -dx);
      expect(there[0]).toMatchObject({ x: dx, y: -dx });
      const key = (p: Part) => `${p.x},${p.y}`;
      const tilesHere = new Map(here.slice(1).map((p) => [key(p), p]));
      let shared = 0;
      for (const p of there.slice(1)) {
        const same = tilesHere.get(key(p));
        if (!same) continue;
        shared++;
        expect(p).toEqual(same);
      }
      expect(shared).toBeGreaterThan(0);
      // The pattern reaches past every edge of the view: no bare strip at a side.
      const xs = here.slice(1).map((p) => p.x);
      const ys = here.slice(1).map((p) => p.y);
      expect(Math.min(...xs) - GROUND_TILE_L / 2).toBeLessThanOrEqual(-w / 2);
      expect(Math.max(...xs) + GROUND_TILE_L / 2).toBeGreaterThanOrEqual(w / 2);
      expect(Math.min(...ys) - GROUND_TILE_L / 2).toBeLessThanOrEqual(-h / 2);
      expect(Math.max(...ys) + GROUND_TILE_L / 2).toBeGreaterThanOrEqual(h / 2);
      // Far from the start it is the same ground: endless.
      sound(groundAt(1e6 + 0.5, -1e6), `the ground far away in ${name}`);
    }
  });
});
