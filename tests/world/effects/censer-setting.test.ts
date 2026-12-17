// THE CENSER'S SMOKE IS HANDED ITS OWN SETTING, AND THE BLIGHT LINE'S PUFF KEEPS THE INKED CURLS.
//
// (1) kit/addenda/049, rule 5: "the smoke's painter is handed this setting by name" (the setting
// `censer_smoke_alpha_max_outside_mark`; the lead, Dec 8, 2026, 11:41 AM MT: "your read by name at index.ts l.153
// and l.309 can go"). Rule 3: "Every other ground effect keeps `weapon_ground_alpha_max` in every place".
// What the scene shows of it is the scene's (rule 5); held here is what this folder hands its painter.
// THE LEAD'S TERM (Dec 8, 2026, 11:57 AM MT): "every other ground effect keeps weapon_ground_alpha_max in every
// place, the smoke of the Cathedral of Dawn with them ... turn the name for the Censers own look alone, and say in
// the hand-in how the two are known apart, with a test for each." HOW THEY ARE KNOWN APART: by the look. The rules
// list every shape under its weapon's id (src/sim/weapons/frame.ts, show: `weapon: f.id`), the scene lists it under
// that id as the look (kit/REQUESTS.md R24), and this folder names a painter for a shape by its look alone
// (src/world/effects/index.ts: `paint(PACK, 'shape', l.look, any, l.painter)`). The Censer, base and evolved, is
// `censer`; the Cathedral of Dawn is a weapon of its own id, and since Dec 9, 2026 this folder names ONE line for
// it (src/world/effects/cathedral.ts), whose smoke is handed the plan's most by name and never the Censer's setting.
//
// (2) The lead, Dec 8, 2026, 11:41 AM MT, on the sheet of the puff with today's line and with the line at a third:
// "The puff keeps todays line: with the line at a third it is a smudge of no colour and no longer reads as the
// blight ... the frame curls-inked stands in part.json, and PUFF_FRAME reads it by your ONE line of
// src/world/effects/mutations.ts, failing test first". Held here: the frame the puff lays, that the part names
// it from the take's own original, that the packer makes it as large, in px and in L, and with the anchor of the
// Censer's own frame (so the puff lies where and as large as it lay), and that it is the one of the two with
// the ink in it. That the puff DRAWN from a pack with the frame is today's px for px is measured on stills of
// the built game by assets-src/fx-censer/soft_line_puff.py, not here.
//
// No number of the game is typed: the settings are read by name, the frames by the part's own file.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { CENSER_MOST_SETTING, censerPainter, mutationLines, weaponLines } from '../../../src/world/effects/index';
import { cathedralOfDawn } from '../../../src/sim/weapons/cathedral_of_dawn';
import { censer as censerOfTheRules } from '../../../src/sim/weapons/censer';
import { CATHEDRAL_LOOK, CATHEDRAL_MOST_SETTING } from '../../../src/world/effects/cathedral';
import { MUTATION_BLIGHT, PUFF_FRAME } from '../../../src/world/effects/mutations';
import { CENSER, CENSER_FRAME, CENSER_PART, CENSER_PART_SETTING } from '../../../src/world/effects/open';
import type { FrameBook, FrameFacts } from '../../../src/world/effects/steel';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import censerPart from '../../../assets-src/fx-censer/part.json';

// Every test of this file reads a carried file, the pack's own script or the data: its time limit is a named number of its own (the
// lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; alpha: number; sx: number; sy: number; ax: number; ay: number; add: boolean };
function run(painter: WorldPainter, item: WorldItem, now = 0, brightnessPct?: number): Laid[] {
  const laid: Laid[] = [];
  painter(item, {
    now, blood: true, ...(brightnessPct === undefined ? {} : { brightnessPct }), // the sink's own word of the slider, in hundredths (src/contracts/world.ts l.1475 to l.1480); none: the painter lays at the setting's start
    add: () => { throw new Error('the smoke lays no stand-in shape'); },
    picture: (frame: string, _x: number, _y: number, sx: number, sy: number, _rot: number, _tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.push({ frame, alpha, sx, sy, ax: ax ?? 0.5, ay: ay ?? 0.5, add: add === true }); },
  } as unknown as WorldSink);
  return laid;
}
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);

type Packed = { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number; data: Uint8Array } };
const read = readPart(join(ROOT, 'assets-src', CENSER_PART)) as { part: unknown; faults: string[] };
if (read.faults.length) throw new Error(read.faults.join('; '));
const FRAMES = new Map<string, Packed>();
// at the sharpest cut's px for one L, as the pack is laid: the frames with their pixels
for (const f of (buildPart(read.part, (sharpest() as { pxPerL: number }).pxPerL) as { frames: Packed[] }).frames) FRAMES.set(f.key, f);
const book: FrameBook = (name) => { const f = FRAMES.get(name); return f ? ({ wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } as FrameFacts) : null; };

describe("the Censer's smoke is handed its own setting outside a mark (kit/addenda/049, rule 5)", () => {
  const R = settingNumber(CENSER_PART_SETTING);
  const OWN = settingNumber('censer_smoke_alpha_max_outside_mark');
  const PLAN = settingNumber('weapon_ground_alpha_max');
  // the item as the scene lists the weapon's shape (kit/REQUESTS.md R24): the circle the rules hit by, listed and not ended
  const smoke = item({ look: 'censer', shape: 'circle', x: 3, y: 3, size: settingNumbers('w_censer_radius_L')[0]!, t: 0 } as Partial<WorldItem>);
  const line = (): WorldPainter => weaponLines(book).find((l) => l.look === 'censer')!.painter;

  it('the painter the register is given and the line of the weapons\' shapes lay the curls, on the tick of the damage and in whole light, at the Censer\'s share of the setting of the addendum, read by its name', () => {
    expect(OWN).toBeGreaterThan(0);
    expect(OWN).toBeLessThanOrEqual(1);
    for (const paint of [censerPainter(book), line()]) {
      const laid = run(paint, smoke);
      expect(laid.map((p) => p.frame)).toEqual([CENSER_FRAME]);
      expect(laid[0]!.add).toBe(false);
      expect(laid[0]!.alpha).toBeCloseTo(OWN * CENSER.under, 12);
    }
  });
  it('never over that setting, in the loudest light and between two ticks of the damage, and the player\'s slider dims it by its share: the sink is handed the slider in hundredths, as the contract writes it', () => {
    const START = settingNumber('vfx_brightness_pct');
    for (const paint of [censerPainter(book), line()]) {
      for (const t of [0, 0.25, 0.5, 1]) for (const b of [0.5, 1, 4]) {
        const sum = run(paint, { ...smoke, t } as WorldItem, 7, START * b).reduce((a, p) => a + p.alpha, 0);
        expect(sum, `t ${t} brightness ${b}`).toBeLessThanOrEqual(OWN + 1e-12);
        expect(sum, `t ${t} brightness ${b}`).toBeCloseTo(run(paint, { ...smoke, t } as WorldItem, 7).reduce((a, p) => a + p.alpha, 0) * Math.min(1, b), 12); // PICK (game-plan/BALANCE-weapons.md l.1209, "every weapon effect's opacity is multiplied by the player's slider"; game-plan/GAME-PLAN-settings.md l.34 gives the slider 25 to 100 and names no share for a test): the lights are the test's own shares of the slider's start, the half a place the slider allows, the fourfold a word over its top, which lifts nothing. To undo: any other place of the slider under the whole, and drop the fourfold.
      }
    }
  });
  it('the name is turned for the Censer\'s own look alone: ONE line of the weapons\' shapes is named for the rules\' id of the Censer, and the setting is read at the two calls of the Censer\'s smoke and nowhere else in this folder\'s register', () => {
    expect(CENSER_MOST_SETTING).toBe('censer_smoke_alpha_max_outside_mark');
    expect(weaponLines(book).filter((l) => l.look === censerOfTheRules.id).map((l) => l.look)).toEqual(['censer']);
    const src = readFileSync(join(ROOT, 'src/world/effects/index.ts'), 'utf8').split('\n');
    const reads = src.filter((l) => l.includes('settingNumber(CENSER_MOST_SETTING)'));
    expect(reads.length).toBe(2);
    for (const l of reads) expect(l).toContain('censerSmoke(');
    // the name itself stands once, where it is named
    expect(src.filter((l) => l.includes(`'${CENSER_MOST_SETTING}'`)).length).toBe(1);
    // rule 3 at the lines the lead read: the trail's two calls and the puff's keep the plan's name
    const others = src.filter((l) => /\b(trailFire|sporePuff)\(book/.test(l));
    expect(others.length).toBe(3);
    for (const l of others) { expect(l).toContain("settingNumber('weapon_ground_alpha_max')"); expect(l).not.toContain('CENSER_MOST_SETTING'); }
  });
  it('the Cathedral of Dawn\'s smoke is not the Censer\'s look: its shapes are listed under the id of a weapon of its own, ONE line of this folder is named for that id (since Dec 9, 2026, cathedral.ts), and its smoke is handed the plan\'s most of a ground effect by name, never the Censer\'s setting (rule 3)', () => {
    expect(cathedralOfDawn.id).not.toBe(censerOfTheRules.id);
    const named = [...weaponLines(book), ...mutationLines(book)].filter((l) => l.look === cathedralOfDawn.id);
    expect(named.map((l) => l.look)).toEqual([CATHEDRAL_LOOK]);
    expect(CATHEDRAL_MOST_SETTING).toBe('weapon_ground_alpha_max');
    expect(CATHEDRAL_MOST_SETTING).not.toBe(CENSER_MOST_SETTING);
    const src = readFileSync(join(ROOT, 'src/world/effects/index.ts'), 'utf8').split('\n');
    const calls = src.filter((l) => /\bcathedralSmoke\(book/.test(l));
    expect(calls.length).toBe(1);
    expect(calls[0]).toContain('settingNumber(CATHEDRAL_MOST_SETTING)');
    expect(calls[0]).not.toContain('CENSER_MOST_SETTING');
    // what it lays of it, on every tick and at every Area: tests/world/effects/cathedral.test.ts, NEVER OVER THE CAP OF A GROUND EFFECT
  });
  it('rule 3: the blight line\'s puff, which lays the same take\'s curls, keeps the plan\'s most of a ground effect', () => {
    const puff = mutationLines(book).find((l) => l.look === MUTATION_BLIGHT)!.painter;
    const r = settingNumbers('mutation_blight_plague_hide')[1]!;
    const laid = run(puff, item({ look: MUTATION_BLIGHT, shape: 'circle', id: 9, x: 4, y: 2, x2: 4, y2: 2, size: r, stateSince: 300, until: 300, t: 1 } as Partial<WorldItem>), 300);
    expect(laid.length).toBeGreaterThan(0);
    for (const p of laid) expect(p.alpha).toBeLessThanOrEqual(PLAN + 1e-12);
    expect(R).toBeGreaterThan(0);
  });
});

describe("the blight line's puff keeps the inked curls (the lead, Dec 8, 2026, 11:41 AM MT)", () => {
  const INKED = `${CENSER_PART}/curls-inked`;
  it('the puff lays the frame of the inked cut, not the Censer\'s own frame', () => {
    expect(PUFF_FRAME).toBe(INKED);
    expect(PUFF_FRAME).not.toBe(CENSER_FRAME);
    const puff = mutationLines(book).find((l) => l.look === MUTATION_BLIGHT)!.painter;
    const r = settingNumbers('mutation_blight_plague_hide')[1]!;
    const laid = run(puff, item({ look: MUTATION_BLIGHT, shape: 'circle', id: 9, x: 4, y: 2, x2: 4, y2: 2, size: r, stateSince: 300, until: 300, t: 1 } as Partial<WorldItem>), 300);
    expect(laid[0]!.frame).toBe(INKED);
    expect(laid.some((p) => p.frame === CENSER_FRAME)).toBe(false);
  });
  it('the part names both frames from the take\'s one original, each its own file', () => {
    const own = censerPart.frames.find((f) => `${CENSER_PART}/${f.name}` === CENSER_FRAME), inked = censerPart.frames.find((f) => `${CENSER_PART}/${f.name}` === INKED);
    expect(own).toBeDefined();
    expect(inked).toBeDefined();
    expect(inked!.from).toBe(own!.from);
    expect(inked!.file).not.toBe(own!.file);
  });
  it('the packer makes the two frames as large, in px and in L, with one anchor: the puff lies where and as large as it lay', () => {
    const own = FRAMES.get(CENSER_FRAME)!, inked = FRAMES.get(INKED)!;
    expect(inked).toBeDefined();
    expect((own?.img.width ?? 0) * (own?.img.height ?? 0)).toBeGreaterThan(0); // PICK (row O4448): a frame that is not in the pack reads here as no pixels, so this line falls red where it threw before; to undo, read own.img plainly as before
    expect([inked.img.width, inked.img.height]).toEqual([own.img.width, own.img.height]);
    expect([inked.wL, inked.hL, inked.ax, inked.ay]).toEqual([own.wL, own.hL, own.ax, own.ay]);
  });
  it('the ink is in the puff\'s frame and not in the Censer\'s: where both are painted at half strength or more, the darkest of the inked is darker than the darkest of the paled', () => {
    const own = FRAMES.get(CENSER_FRAME)!, inked = FRAMES.get(INKED)!;
    const HALF = 255 / 2;
    let darkOwn = Infinity, darkInked = Infinity, whole = 0;
    for (let i = 0; i < own.img.data.length; i += 4) {
      // a pixel painted at half a channel or more in both (a share of the picture's whole, this test's own: the cut's alpha is the
      // painted light, so few pixels are whole)
      if (own.img.data[i + 3]! < HALF || inked.img.data[i + 3]! < HALF) continue;
      whole++;
      darkOwn = Math.min(darkOwn, Math.max(own.img.data[i]!, own.img.data[i + 1]!, own.img.data[i + 2]!));
      darkInked = Math.min(darkInked, Math.max(inked.img.data[i]!, inked.img.data[i + 1]!, inked.img.data[i + 2]!));
    }
    expect(whole).toBeGreaterThan(0);
    expect(darkInked).toBeLessThan(darkOwn);
    console.log(`the curls' two frames: ${whole} px painted at half strength or more in both; the darkest light of the inked ${darkInked}, of the paled ${darkOwn}`);
  });
});
